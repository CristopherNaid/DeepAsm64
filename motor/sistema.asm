; =====================================================================
; sistema.asm  ::  Llamadas al sistema Linux x86-64, RDTSC y conversion
; =====================================================================
bits 64
default rel

global leer_ciclos, leer_ns, leer_linea, texto_a_entero, limitar, salir

SYS_READ          equ 0
SYS_EXIT          equ 60
SYS_CLOCK_GETTIME equ 228
CLOCK_MONOTONIC   equ 1

section .bss
tiempo  resq 2                      ; struct timespec { segundos, nanosegundos }

section .text

; leer_ciclos -> RAX = contador de ciclos (EDX:EAX unidos en 64 bits)
leer_ciclos:
    push    rdx
    rdtsc
    shl     rdx, 32
    or      rax, rdx
    pop     rdx
    ret

; leer_ns -> RAX = tiempo monotono en nanosegundos
leer_ns:
    push    rdi
    push    rsi
    push    rcx
    push    r11
    mov     eax, SYS_CLOCK_GETTIME
    mov     edi, CLOCK_MONOTONIC
    lea     rsi, [tiempo]
    syscall
    mov     rax, [tiempo]
    imul    rax, rax, 1000000000
    add     rax, [tiempo + 8]
    pop     r11
    pop     rcx
    pop     rsi
    pop     rdi
    ret

; leer_linea(RSI = buffer, RDX = maximo) -> RAX = bytes leidos de stdin
leer_linea:
    push    rdi
    push    rcx
    push    r11
    mov     eax, SYS_READ
    xor     edi, edi                ; fd 0 = stdin
    syscall
    pop     r11
    pop     rcx
    pop     rdi
    ret

; texto_a_entero(RSI = texto ASCII) -> RAX = entero con signo
; Los negativos se obtienen con NEG (complemento a 2).
texto_a_entero:
    push    rbx
    push    rcx
    push    rsi
    xor     eax, eax
    xor     ebx, ebx                ; bandera de signo
    cmp     byte [rsi], '-'
    jne     .digito
    mov     ebx, 1
    inc     rsi
.digito:
    movzx   ecx, byte [rsi]
    sub     ecx, '0'
    cmp     ecx, 9
    ja      .fin                    ; no es digito (comparacion sin signo)
    imul    rax, rax, 10
    add     rax, rcx
    inc     rsi
    jmp     .digito
.fin:
    test    ebx, ebx
    jz      .listo
    neg     rax                     ; complemento a 2
.listo:
    pop     rsi
    pop     rcx
    pop     rbx
    ret

; limitar(RAX = valor, RDI = minimo, RSI = maximo) -> RAX dentro del rango
limitar:
    cmp     rax, rdi
    jge     .no_menor
    mov     rax, rdi
.no_menor:
    cmp     rax, rsi
    jle     .no_mayor
    mov     rax, rsi
.no_mayor:
    ret

; salir(EDI = codigo)
salir:
    mov     eax, SYS_EXIT
    syscall
