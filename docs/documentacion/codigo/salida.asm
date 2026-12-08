; =====================================================================
; salida.asm  ::  Impresion en consola sin libreria C (solo sys_write)
; =====================================================================
bits 64
default rel

global imprimir, imprimir_cz, imprimir_entero, imprimir_decimal, imprimir_bits

SYS_WRITE equ 1
STDOUT    equ 1

section .data
punto        db '.'
menos        db '-'
txt_null     db 'null', 0
align 16
mascara_abs  dq 0x7FFFFFFFFFFFFFFF, 0x7FFFFFFFFFFFFFFF   ; apaga el bit de signo
limite       dq 1.0e9
; potencias de 10 en doble precision (QWORD IEEE 754) y en entero
pot10_d      dq 1.0, 10.0, 100.0, 1000.0, 10000.0, 100000.0, 1000000.0
             dq 10000000.0, 100000000.0, 1000000000.0
pot10_i      dq 1, 10, 100, 1000, 10000, 100000, 1000000
             dq 10000000, 100000000, 1000000000

section .bss
buf_num      resb 32                ; texto de un entero
buf_frac     resb 16                ; texto de la parte decimal
buf_bits     resb 64                ; texto de una cadena de bits

section .text

; imprimir(RSI = puntero, RDX = longitud)
imprimir:
    push    rax
    push    rdi
    push    rcx
    push    r11
    mov     eax, SYS_WRITE
    mov     edi, STDOUT
    syscall
    pop     r11
    pop     rcx
    pop     rdi
    pop     rax
    ret

; imprimir_cz(RSI = cadena terminada en 0)
imprimir_cz:
    push    rdx
    xor     edx, edx
.contar:
    cmp     byte [rsi + rdx], 0
    je      .escribir
    inc     rdx
    jmp     .contar
.escribir:
    call    imprimir
    pop     rdx
    ret

; imprimir_entero(RAX = entero con signo)
imprimir_entero:
    push    rax
    push    rbx
    push    rcx
    push    rdx
    push    rsi
    xor     ecx, ecx                ; bandera de negativo
    test    rax, rax
    jns     .positivo
    neg     rax                     ; valor absoluto (complemento a 2)
    mov     ecx, 1
.positivo:
    mov     rbx, 10
    lea     rsi, [buf_num + 32]
.digitos:
    xor     edx, edx
    div     rbx                     ; RAX = cociente, RDX = residuo
    add     dl, '0'
    dec     rsi
    mov     [rsi], dl
    test    rax, rax
    jnz     .digitos
    test    ecx, ecx
    jz      .mostrar
    dec     rsi
    mov     byte [rsi], '-'
.mostrar:
    lea     rdx, [buf_num + 32]
    sub     rdx, rsi
    call    imprimir
    pop     rsi
    pop     rdx
    pop     rcx
    pop     rbx
    pop     rax
    ret

; imprimir_decimal(XMM0 = double, EDI = cantidad de decimales 0..9)
imprimir_decimal:
    push    rax
    push    rbx
    push    rcx
    push    rdx
    push    rsi
    push    r8
    ; --- validar: si es NaN o muy grande se imprime null ---
    movsd   xmm1, xmm0
    andpd   xmm1, [mascara_abs]
    comisd  xmm1, [limite]
    jp      .invalido               ; NaN (no ordenado)
    jae     .invalido
    ; --- signo ---
    xor     r8d, r8d
    xorpd   xmm2, xmm2
    comisd  xmm0, xmm2
    jae     .escalar
    mov     r8d, 1
    movsd   xmm0, xmm1              ; usar valor absoluto
.escalar:
    mulsd   xmm0, [pot10_d + rdi*8]
    cvtsd2si rax, xmm0              ; redondeo al mas cercano
    mov     rbx, [pot10_i + rdi*8]
    xor     edx, edx
    div     rbx                     ; RAX = parte entera, RDX = fraccion
    mov     rcx, rdx
    test    r8d, r8d
    jz      .entera
    mov     rdx, rax
    or      rdx, rcx
    jz      .entera                 ; evitar "-0.000"
    lea     rsi, [menos]
    mov     edx, 1
    call    imprimir
.entera:
    call    imprimir_entero
    test    edi, edi
    jz      .fin
    lea     rsi, [punto]
    mov     edx, 1
    call    imprimir
    ; --- parte decimal con ceros a la izquierda ---
    mov     rax, rcx
    lea     rsi, [buf_frac + 16]
    mov     ecx, edi
    mov     rbx, 10
.frac:
    xor     edx, edx
    div     rbx
    add     dl, '0'
    dec     rsi
    mov     [rsi], dl
    dec     ecx
    jnz     .frac
    mov     edx, edi
    call    imprimir
    jmp     .fin
.invalido:
    lea     rsi, [txt_null]
    call    imprimir_cz
.fin:
    pop     r8
    pop     rsi
    pop     rdx
    pop     rcx
    pop     rbx
    pop     rax
    ret

; imprimir_bits(EDI = valor, ECX = cantidad de bits) - del mas significativo
; al menos significativo, usando SHR y AND (mascara de 1 bit)
imprimir_bits:
    push    rax
    push    rbx
    push    rcx
    push    rdx
    push    rsi
    lea     rsi, [buf_bits]
    mov     ebx, ecx
    xor     edx, edx
.bit:
    dec     ecx
    mov     eax, edi
    shr     eax, cl
    and     eax, 1
    add     al, '0'
    mov     [rsi + rdx], al
    inc     edx
    test    ecx, ecx
    jnz     .bit
    mov     edx, ebx
    call    imprimir
    pop     rsi
    pop     rdx
    pop     rcx
    pop     rbx
    pop     rax
    ret
