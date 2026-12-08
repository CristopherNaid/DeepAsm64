; =====================================================================
; consulta.asm  ::  DeepAsm 64 - Aplicacion "Consulta normativa"
; Busca los articulos del Estatuto Organico y del Reglamento de Debates
; mas parecidos a una pregunta. Cada pasaje es un vector de D floats
; (pesos BM25) y la pregunta otro vector de D floats: el puntaje es el
; PRODUCTO PUNTO, calculado con SSE empaquetado (4 floats por instruccion):
;     movaps xmm1, [articulo]  ->  mulps xmm1, [pregunta]  ->  addps xmm0, xmm1
;
; Uso:   ./consulta indice.bin [K]  <  pregunta.bin
;        indice.bin   = [N:int32][D:int32][0][0] + N*D float32
;        pregunta.bin = D float32 (stdin)
; Sale:  {"n":N,"d":D,"k":K,"ciclos":C,"top":[{"p":pasaje,"s":puntaje},...]}
; =====================================================================
bits 64
default rel

global _start
extern imprimir, imprimir_entero, imprimir_decimal, leer_ciclos, texto_a_entero, salir

SYS_READ   equ 0
SYS_OPEN   equ 2
SYS_CLOSE  equ 3
O_RDONLY   equ 0
MAX_INDICE equ 16*1024*1024         ; 16 MB para el indice
D_MAX      equ 8192                 ; dimensiones maximas
N_MAX      equ 16384                ; pasajes maximos
K_MAX      equ 50

%macro TEXTO 2+                     ; TEXTO etiqueta, "cadena"[, 10]
%1      db %2
%1_len  equ $ - %1
%endmacro
%macro ESCRIBIR 1
    lea     rsi, [%1]
    mov     edx, %1_len
    call    imprimir
%endmacro

section .data
TEXTO j_n,      '{"n":'
TEXTO j_d,      ',"d":'
TEXTO j_k,      ',"k":'
TEXTO j_ciclos, ',"ciclos":'
TEXTO j_top,    ',"top":['
TEXTO j_p,      '{"p":'
TEXTO j_s,      ',"s":'
TEXTO j_cierra, '}'
TEXTO j_coma,   ','
TEXTO j_fin,    ']}', 10
TEXTO e_uso,    '{"error":"uso: consulta indice.bin [K] < pregunta.bin"}', 10
TEXTO e_indice, '{"error":"no se pudo leer el indice"}', 10
TEXTO e_tam,    '{"error":"indice o pregunta con tamano invalido"}', 10

section .bss
alignb 16
indice     resb MAX_INDICE          ; cabecera (16 bytes) + matriz N x D
alignb 16
pregunta   resb D_MAX*4             ; vector de la pregunta
puntajes   resd N_MAX               ; un float por pasaje
usado      resb N_MAX               ; marca para elegir los K mejores
n_pas      resq 1
d_dim      resq 1
k_top      resq 1
ciclos     resq 1

section .text
_start:
    mov     rax, [rsp]              ; argc
    cmp     rax, 2
    jb      .uso
    mov     qword [k_top], 5
    cmp     rax, 3
    jb      .abrir
    mov     rsi, [rsp + 24]         ; argv[2] = K
    call    texto_a_entero
    cmp     rax, 1
    jl      .abrir
    cmp     rax, K_MAX
    jle     .k_ok
    mov     rax, K_MAX
.k_ok:
    mov     [k_top], rax

; ---------- leer el indice desde el archivo argv[1] ----------
.abrir:
    mov     rdi, [rsp + 16]         ; argv[1]
    mov     eax, SYS_OPEN
    mov     esi, O_RDONLY
    xor     edx, edx
    syscall
    test    rax, rax
    js      .error_indice
    mov     r12, rax                ; descriptor
    lea     rsi, [indice]
    mov     rdx, MAX_INDICE
    mov     rdi, r12
    call    leer_todo
    mov     r13, rax                ; bytes leidos
    mov     rdi, r12
    mov     eax, SYS_CLOSE
    syscall

    movsxd  rax, dword [indice]     ; N
    movsxd  rbx, dword [indice + 4] ; D
    mov     [n_pas], rax
    mov     [d_dim], rbx
    test    rax, rax
    jle     .error_tam
    cmp     rax, N_MAX
    ja      .error_tam
    test    rbx, rbx
    jle     .error_tam
    test    rbx, 3                  ; D debe ser multiplo de 4
    jnz     .error_tam
    cmp     rbx, D_MAX
    ja      .error_tam
    imul    rax, rbx
    shl     rax, 2
    add     rax, 16
    cmp     r13, rax                ; el archivo debe traer toda la matriz
    jb      .error_tam

; ---------- leer la pregunta (D floats) desde stdin ----------
    xor     edi, edi                ; fd 0 = stdin
    lea     rsi, [pregunta]
    mov     rdx, [d_dim]
    shl     rdx, 2
    mov     r14, rdx
    call    leer_todo
    cmp     rax, r14
    jb      .error_tam

; ---------- producto punto de la pregunta con cada pasaje (SIMD) ----------
    call    leer_ciclos
    mov     r15, rax                ; ciclos al inicio (RDTSC)
    lea     rsi, [indice + 16]      ; primera fila (alineada a 16 bytes)
    xor     rcx, rcx                ; pasaje i = 0
.pasaje:
    xorps   xmm0, xmm0              ; 4 sumas parciales = 0
    lea     rdi, [pregunta]
    mov     rdx, [d_dim]
    shr     rdx, 2                  ; D/4 bloques de 4 floats
.bloque:
    movaps  xmm1, [rsi]             ; 4 pesos del pasaje
    mulps   xmm1, [rdi]             ; x 4 pesos de la pregunta
    addps   xmm0, xmm1              ; acumula en 4 carriles
    add     rsi, 16
    add     rdi, 16
    dec     rdx
    jnz     .bloque
    ; suma horizontal de los 4 carriles: xmm0 = [a b c d]
    movaps  xmm1, xmm0
    movhlps xmm1, xmm0              ; xmm1 = [c d . .]
    addps   xmm0, xmm1              ; [a+c b+d . .]
    movaps  xmm1, xmm0
    shufps  xmm1, xmm1, 0x55        ; xmm1 = [b+d ...]
    addss   xmm0, xmm1              ; a+b+c+d
    lea     rax, [puntajes]
    movss   [rax + rcx*4], xmm0
    inc     rcx
    cmp     rcx, [n_pas]
    jl      .pasaje
    call    leer_ciclos
    sub     rax, r15
    mov     [ciclos], rax

; ---------- salida JSON ----------
    ESCRIBIR j_n
    mov     rax, [n_pas]
    call    imprimir_entero
    ESCRIBIR j_d
    mov     rax, [d_dim]
    call    imprimir_entero
    ESCRIBIR j_k
    mov     rax, [k_top]
    call    imprimir_entero
    ESCRIBIR j_ciclos
    mov     rax, [ciclos]
    call    imprimir_entero
    ESCRIBIR j_top

; ---------- elegir los K mejores (K pasadas buscando el maximo) ----------
    xor     r12, r12                ; r = 0
.ronda:
    cmp     r12, [k_top]
    jge     .terminar
    cmp     r12, [n_pas]
    jge     .terminar
    mov     r13, -1                 ; indice del maximo
    xor     rcx, rcx
    lea     rbx, [puntajes]
    lea     r8, [usado]
.revisar:
    cmp     byte [r8 + rcx], 0
    jne     .siguiente
    cmp     r13, -1
    je      .tomar
    movss   xmm0, [rbx + rcx*4]
    comiss  xmm0, [rbx + r13*4]     ; CF=0 y ZF=0 si es mayor
    jbe     .siguiente
.tomar:
    mov     r13, rcx
.siguiente:
    inc     rcx
    cmp     rcx, [n_pas]
    jl      .revisar
    mov     byte [r8 + r13], 1
    test    r12, r12
    jz      .sin_coma
    ESCRIBIR j_coma
.sin_coma:
    ESCRIBIR j_p
    mov     rax, r13
    call    imprimir_entero
    ESCRIBIR j_s
    lea     rbx, [puntajes]
    cvtss2sd xmm0, [rbx + r13*4]    ; float -> double para imprimir
    mov     edi, 4
    call    imprimir_decimal
    ESCRIBIR j_cierra
    inc     r12
    jmp     .ronda
.terminar:
    ESCRIBIR j_fin
    xor     edi, edi
    call    salir

.uso:
    ESCRIBIR e_uso
    mov     edi, 1
    call    salir
.error_indice:
    ESCRIBIR e_indice
    mov     edi, 2
    call    salir
.error_tam:
    ESCRIBIR e_tam
    mov     edi, 3
    call    salir

; leer_todo(RDI = descriptor, RSI = buffer, RDX = maximo) -> RAX = bytes leidos
leer_todo:
    push    rbx
    push    r12
    mov     rbx, rsi                ; inicio del buffer
    mov     r12, rdx                ; maximo
    xor     r8, r8                  ; total leido
.otra:
    mov     rax, r12
    sub     rax, r8
    jz      .listo
    mov     rdx, rax
    lea     rsi, [rbx + r8]
    push    rdi
    push    r8
    mov     eax, SYS_READ
    syscall
    pop     r8
    pop     rdi
    test    rax, rax
    jle     .listo                  ; 0 = fin de archivo, negativo = error
    add     r8, rax
    jmp     .otra
.listo:
    mov     rax, r8
    pop     r12
    pop     rbx
    ret
