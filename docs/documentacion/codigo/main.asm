; =====================================================================
;  DEEPASM 64 :: Neurona artificial en Ensamblador x86-64 (SSE)
;  FICCT - UAGRM :: Feria Facultativa Ensamblador
;
;  Uso:
;    ./deepasm64                          modo consola interactivo
;    ./deepasm64 json M B ALFA EPOCAS     salida JSON por epoca (para la web)
;    ./deepasm64 bench EPOCAS             benchmark sin salida por epoca
;
;  M y B se pasan en milesimas (2500 = 2.5), ALFA en millonesimas
;  (10000 = 0.01). Ejemplo: ./deepasm64 json 2500 1000 10000 400
; =====================================================================
bits 64
default rel

global _start

extern reiniciar_modelo, entrenar_epoca
extern peso_w, sesgo_b, alfa, m_obj, b_obj, mse
extern imprimir, imprimir_cz, imprimir_entero, imprimir_decimal, imprimir_bits
extern imprimir_ieee_color
extern leer_ciclos, leer_ns, leer_linea, texto_a_entero, limitar, salir

section .data
; ---- tipos de datos de la asignatura: BYTE, WORD, DWORD, QWORD ----
version      db 1                   ; BYTE
max_epocas   dw 2000                ; WORD  (limite del modo consola)
tolerancia   dd 0.000001            ; DWORD (float IEEE 754 de 32 bits)
mil_f        dd 1000.0
millon_f     dd 1000000.0
m_defecto    dd 2.5
b_defecto    dd 1.0
alfa_defecto dd 0.01
max_ciclos   dq 0xFFFFFFFFFFFFFFFF  ; QWORD

; ---- textos de la consola ----
t_limpiar db `\e[2J\e[H`, 0
t_linea   db `\e[1;36m======================================================================\e[0m\n`, 0
t_titulo  db `\e[1;37m  DEEPASM 64 :: NEURONA ARTIFICIAL EN ENSAMBLADOR x86-64 (SSE)\e[0m\n`, 0
t_func1   db ` Funcion objetivo: Y = `, 0
t_func2   db ` * X + `, 0
t_epoca   db `\n\e[1;33m [ EPOCA #`, 0
t_epoca2  db ` ]\e[0m\n`, 0
t_w       db `  -> Peso W   (XMM1)        : `, 0
t_b       db `  -> Sesgo B  (XMM2)        : `, 0
t_mse     db `  -> Error cuadratico medio : `, 0
t_regs    db `\n\e[1;33m [ REGISTROS XMM - FORMATO IEEE 754 (32 BITS) ]\e[0m\n          S   EXPONENTE   MANTISA\n`, 0
t_xmm1    db `  XMM1 W: `, 0
t_xmm2    db `  XMM2 B: `, 0
t_c2      db `\n\e[1;33m [ COMPLEMENTO A 2 ]\e[0m\n  -epoca en 16 bits: `, 0
t_rdtsc   db `\n\e[1;33m [ METRICAS RDTSC ]\e[0m\n  -> Ciclos de entrenamiento: `, 0
t_ayuda   db `\n\n\e[1;36m [ ENTER = siguiente | r + ENTER = continuo | q + ENTER = salir ]\e[0m\n`, 0
t_fin     db `\n\e[1;32m ENTRENAMIENTO FINALIZADO en `, 0
t_fin2    db ` epocas.\e[0m\n`, 0
t_salto   db `\n`, 0
t_uso     db `Uso: deepasm64 | deepasm64 json M B ALFA EPOCAS | deepasm64 bench EPOCAS\n`, 0

; ---- fragmentos JSON ----
j_epoca   db `{"epoca":`, 0
j_w       db `,"w":`, 0
j_b       db `,"b":`, 0
j_mse     db `,"mse":`, 0
j_bw      db `,"bits_w":"`, 0
j_bb      db `","bits_b":"`, 0
j_ciclos  db `","ciclos":`, 0
j_cierre  db `}\n`, 0
j_fin     db `{"fin":true,"epocas":`, 0
j_ctot    db `,"ciclos_total":`, 0
j_ns      db `,"ns_total":`, 0
j_bench   db `{"bench":true,"epocas":`, 0
j_iter    db `,"iteraciones":`, 0
j_ciclos2 db `,"ciclos":`, 0

section .bss
argc_val     resq 1
argv_ptr     resq 1
epocas       resq 1
continuo     resb 1
buf_linea    resb 16

section .text

_start:
    mov     rax, [rsp]              ; argc
    mov     [argc_val], rax
    lea     rax, [rsp + 8]          ; &argv[0]
    mov     [argv_ptr], rax
    cmp     qword [argc_val], 1
    je      modo_consola
    mov     rax, [argv_ptr]
    mov     rsi, [rax + 8]          ; argv[1]
    mov     al, [rsi]
    cmp     al, 'j'
    je      modo_json
    cmp     al, 'b'
    je      modo_bench
    jmp     mostrar_uso

; ---------------------------------------------------------------------
; argumento(RCX = indice) -> RAX = entero leido de argv[indice]
; ---------------------------------------------------------------------
argumento:
    push    rsi
    mov     rax, [argv_ptr]
    mov     rsi, [rax + rcx*8]
    call    texto_a_entero
    pop     rsi
    ret

; cargar_milesimas(RAX = entero) -> XMM0 = RAX / 1000
cargar_milesimas:
    cvtsi2ss xmm0, rax
    divss   xmm0, [mil_f]
    ret

; =====================================================================
; MODO JSON: una linea JSON por epoca (lo consume el servidor puente)
; =====================================================================
modo_json:
    cmp     qword [argc_val], 6
    jl      mostrar_uso
    ; --- M (milesimas) limitado a [-10000, 10000] ---
    mov     rcx, 2
    call    argumento
    mov     rdi, -10000
    mov     rsi, 10000
    call    limitar
    call    cargar_milesimas
    movss   [m_obj], xmm0
    ; --- B (milesimas) ---
    mov     rcx, 3
    call    argumento
    mov     rdi, -10000
    mov     rsi, 10000
    call    limitar
    call    cargar_milesimas
    movss   [b_obj], xmm0
    ; --- ALFA (millonesimas) limitado a [1, 50000] ---
    mov     rcx, 4
    call    argumento
    mov     rdi, 1
    mov     rsi, 50000
    call    limitar
    cvtsi2ss xmm0, rax
    divss   xmm0, [millon_f]
    movss   [alfa], xmm0
    ; --- EPOCAS limitado a [1, 5000] ---
    mov     rcx, 5
    call    argumento
    mov     rdi, 1
    mov     rsi, 5000
    call    limitar
    mov     [epocas], rax

    call    reiniciar_modelo
    call    leer_ns
    mov     r15, rax                ; tiempo inicial
    xor     r12, r12                ; epoca actual
    xor     r14, r14                ; ciclos acumulados
.bucle:
    inc     r12
    call    leer_ciclos
    mov     r13, rax
    call    entrenar_epoca
    call    leer_ciclos
    sub     rax, r13
    mov     rbx, rax                ; ciclos de esta epoca
    add     r14, rax
    ; --- {"epoca":N,"w":..,"b":..,"mse":..,"bits_w":"..","bits_b":"..","ciclos":C}
    lea     rsi, [j_epoca]
    call    imprimir_cz
    mov     rax, r12
    call    imprimir_entero
    lea     rsi, [j_w]
    call    imprimir_cz
    cvtss2sd xmm0, [peso_w]
    mov     edi, 6
    call    imprimir_decimal
    lea     rsi, [j_b]
    call    imprimir_cz
    cvtss2sd xmm0, [sesgo_b]
    mov     edi, 6
    call    imprimir_decimal
    lea     rsi, [j_mse]
    call    imprimir_cz
    cvtss2sd xmm0, [mse]
    mov     edi, 9
    call    imprimir_decimal
    lea     rsi, [j_bw]
    call    imprimir_cz
    mov     edi, [peso_w]
    mov     ecx, 32
    call    imprimir_bits
    lea     rsi, [j_bb]
    call    imprimir_cz
    mov     edi, [sesgo_b]
    mov     ecx, 32
    call    imprimir_bits
    lea     rsi, [j_ciclos]
    call    imprimir_cz
    mov     rax, rbx
    call    imprimir_entero
    lea     rsi, [j_cierre]
    call    imprimir_cz
    cmp     r12, [epocas]
    jl      .bucle
    ; --- linea final ---
    call    leer_ns
    sub     rax, r15
    mov     rbx, rax
    lea     rsi, [j_fin]
    call    imprimir_cz
    mov     rax, r12
    call    imprimir_entero
    lea     rsi, [j_ctot]
    call    imprimir_cz
    mov     rax, r14
    call    imprimir_entero
    lea     rsi, [j_ns]
    call    imprimir_cz
    mov     rax, rbx
    call    imprimir_entero
    lea     rsi, [j_cierre]
    call    imprimir_cz
    xor     edi, edi
    call    salir

; =====================================================================
; MODO BENCH: entrena sin imprimir y mide ciclos (RDTSC) y nanosegundos
; =====================================================================
modo_bench:
    cmp     qword [argc_val], 3
    jl      mostrar_uso
    mov     rcx, 2
    call    argumento
    mov     rdi, 1
    mov     rsi, 1000000
    call    limitar
    mov     [epocas], rax
    call    valores_defecto
    call    reiniciar_modelo
    call    leer_ns
    mov     r15, rax
    call    leer_ciclos
    mov     r13, rax
    xor     r12, r12
.bucle:
    call    entrenar_epoca
    inc     r12
    cmp     r12, [epocas]
    jl      .bucle
    call    leer_ciclos
    sub     rax, r13
    mov     r14, rax                ; ciclos totales
    call    leer_ns
    sub     rax, r15
    mov     rbx, rax                ; nanosegundos
    lea     rsi, [j_bench]
    call    imprimir_cz
    mov     rax, r12
    call    imprimir_entero
    lea     rsi, [j_iter]
    call    imprimir_cz
    mov     rax, r12
    imul    rax, rax, 5             ; 5 ejemplos por epoca
    call    imprimir_entero
    lea     rsi, [j_ciclos2]
    call    imprimir_cz
    mov     rax, r14
    call    imprimir_entero
    lea     rsi, [j_ns]
    call    imprimir_cz
    mov     rax, rbx
    call    imprimir_entero
    lea     rsi, [j_w]
    call    imprimir_cz
    cvtss2sd xmm0, [peso_w]
    mov     edi, 6
    call    imprimir_decimal
    lea     rsi, [j_b]
    call    imprimir_cz
    cvtss2sd xmm0, [sesgo_b]
    mov     edi, 6
    call    imprimir_decimal
    lea     rsi, [j_cierre]
    call    imprimir_cz
    xor     edi, edi
    call    salir

; valores por defecto: Y = 2.5 X + 1.0, alfa = 0.01
valores_defecto:
    movss   xmm0, [m_defecto]
    movss   [m_obj], xmm0
    movss   xmm0, [b_defecto]
    movss   [b_obj], xmm0
    movss   xmm0, [alfa_defecto]
    movss   [alfa], xmm0
    ret

; =====================================================================
; MODO CONSOLA: demostracion interactiva con colores ANSI
; =====================================================================
modo_consola:
    call    valores_defecto
    call    reiniciar_modelo
    xor     r12, r12                ; epoca
    xor     r14, r14                ; ciclos acumulados
    mov     byte [continuo], 0
.paso:
    inc     r12
    call    leer_ciclos
    mov     r13, rax
    call    entrenar_epoca
    call    leer_ciclos
    sub     rax, r13
    add     r14, rax
    cmp     byte [continuo], 1
    je      .verificar
    call    mostrar_estado
    lea     rsi, [t_ayuda]
    call    imprimir_cz
    call    pedir_tecla
.verificar:
    movss   xmm0, [mse]
    comiss  xmm0, [tolerancia]      ; comparar flotantes
    jb      .terminar               ; error menor a la tolerancia
    movzx   eax, word [max_epocas]
    cmp     r12, rax
    jl      .paso
.terminar:
    call    mostrar_estado
    lea     rsi, [t_fin]
    call    imprimir_cz
    mov     rax, r12
    call    imprimir_entero
    lea     rsi, [t_fin2]
    call    imprimir_cz
    xor     edi, edi
    call    salir

; lee una linea: 'r' activa el modo continuo, 'q' sale
pedir_tecla:
    lea     rsi, [buf_linea]
    mov     edx, 16
    call    leer_linea
    test    rax, rax
    jle     .salir                  ; fin de entrada
    mov     al, [buf_linea]
    or      al, 0x20                ; a minuscula
    cmp     al, 'r'
    jne     .no_r
    mov     byte [continuo], 1
    ret
.no_r:
    cmp     al, 'q'
    jne     .volver
.salir:
    xor     edi, edi
    call    salir
.volver:
    ret

; muestra el estado completo de la neurona
mostrar_estado:
    lea     rsi, [t_limpiar]
    call    imprimir_cz
    lea     rsi, [t_linea]
    call    imprimir_cz
    lea     rsi, [t_titulo]
    call    imprimir_cz
    lea     rsi, [t_linea]
    call    imprimir_cz
    lea     rsi, [t_func1]
    call    imprimir_cz
    cvtss2sd xmm0, [m_obj]
    mov     edi, 3
    call    imprimir_decimal
    lea     rsi, [t_func2]
    call    imprimir_cz
    cvtss2sd xmm0, [b_obj]
    mov     edi, 3
    call    imprimir_decimal
    lea     rsi, [t_epoca]
    call    imprimir_cz
    mov     rax, r12
    call    imprimir_entero
    lea     rsi, [t_epoca2]
    call    imprimir_cz
    lea     rsi, [t_w]
    call    imprimir_cz
    cvtss2sd xmm0, [peso_w]
    mov     edi, 6
    call    imprimir_decimal
    lea     rsi, [t_salto]
    call    imprimir_cz
    lea     rsi, [t_b]
    call    imprimir_cz
    cvtss2sd xmm0, [sesgo_b]
    mov     edi, 6
    call    imprimir_decimal
    lea     rsi, [t_salto]
    call    imprimir_cz
    lea     rsi, [t_mse]
    call    imprimir_cz
    cvtss2sd xmm0, [mse]
    mov     edi, 9
    call    imprimir_decimal
    lea     rsi, [t_regs]
    call    imprimir_cz
    lea     rsi, [t_xmm1]
    call    imprimir_cz
    movss   xmm0, [peso_w]
    call    imprimir_ieee_color
    lea     rsi, [t_salto]
    call    imprimir_cz
    lea     rsi, [t_xmm2]
    call    imprimir_cz
    movss   xmm0, [sesgo_b]
    call    imprimir_ieee_color
    ; --- complemento a 2: -epoca en 16 bits ---
    lea     rsi, [t_c2]
    call    imprimir_cz
    mov     rax, r12
    neg     ax                      ; complemento a 2
    movzx   edi, ax
    mov     ecx, 16
    call    imprimir_bits
    ; --- ciclos ---
    lea     rsi, [t_rdtsc]
    call    imprimir_cz
    mov     rax, r14
    call    imprimir_entero
    ret

mostrar_uso:
    lea     rsi, [t_uso]
    call    imprimir_cz
    mov     edi, 1
    call    salir
