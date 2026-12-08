; =====================================================================
; ieee754.asm  ::  Decodificacion de flotantes de 32 bits (IEEE 754)
;   Bit 31      : signo     (1 bit)   -> azul
;   Bits 30..23 : exponente (8 bits)  -> rojo
;   Bits 22..0  : mantisa   (23 bits) -> verde
; =====================================================================
bits 64
default rel

global decodificar_ieee, imprimir_ieee_color
extern imprimir_cz, imprimir_bits

section .data
c_azul   db `\e[1;34m[`, 0
c_rojo   db `\e[0m \e[1;31m[`, 0
c_verde  db `\e[0m \e[1;32m[`, 0
c_cierre db `]`, 0
c_reset  db `]\e[0m`, 0

section .text

; decodificar_ieee(XMM0 = float) -> EAX = 32 bits crudos,
;   EBX = signo, ECX = exponente con sesgo 127, EDX = mantisa
decodificar_ieee:
    movd    eax, xmm0               ; copiar los 32 bits del flotante
    mov     ebx, eax
    shr     ebx, 31
    and     ebx, 1                  ; signo
    mov     ecx, eax
    shr     ecx, 23
    and     ecx, 0xFF               ; exponente
    mov     edx, eax
    and     edx, 0x7FFFFF           ; mantisa
    ret

; imprimir_ieee_color(XMM0 = float) -> "[S] [EEEEEEEE] [MMMM...]" en color
imprimir_ieee_color:
    push    rax
    push    rbx
    push    rcx
    push    rdx
    push    rsi
    push    rdi
    push    r12
    push    r13
    push    r14
    call    decodificar_ieee
    mov     r12d, ebx
    mov     r13d, ecx
    mov     r14d, edx
    lea     rsi, [c_azul]
    call    imprimir_cz
    mov     edi, r12d
    mov     ecx, 1
    call    imprimir_bits           ; signo
    lea     rsi, [c_cierre]
    call    imprimir_cz
    lea     rsi, [c_rojo]
    call    imprimir_cz
    mov     edi, r13d
    mov     ecx, 8
    call    imprimir_bits           ; exponente
    lea     rsi, [c_cierre]
    call    imprimir_cz
    lea     rsi, [c_verde]
    call    imprimir_cz
    mov     edi, r14d
    mov     ecx, 23
    call    imprimir_bits           ; mantisa
    lea     rsi, [c_reset]
    call    imprimir_cz
    pop     r14
    pop     r13
    pop     r12
    pop     rdi
    pop     rsi
    pop     rdx
    pop     rcx
    pop     rbx
    pop     rax
    ret
