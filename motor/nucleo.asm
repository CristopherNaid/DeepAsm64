; =====================================================================
; nucleo.asm  ::  DeepAsm 64 - Nucleo de la neurona (forward + gradiente)
; Registros XMM:  XMM0=X  XMM1=W  XMM2=B  XMM3=Y_pred  XMM4=alfa
;                 XMM5=Y_real  XMM6=Error  XMM7=Delta  XMM8=suma error^2
; =====================================================================
bits 64
default rel

global reiniciar_modelo, entrenar_epoca
global peso_w, sesgo_b, alfa, m_obj, b_obj, mse

N_DATOS equ 5                       ; cantidad de ejemplos de entrenamiento

section .data
datos_x     dd 0.0, 1.0, 2.0, 3.0, 4.0   ; entradas X (DWORD, IEEE 754)
n_datos_f   dd 5.0

section .bss                        ; variables de reserva
peso_w      resd 1                  ; W   (float 32 bits)
sesgo_b     resd 1                  ; B   (float 32 bits)
alfa        resd 1                  ; tasa de aprendizaje
m_obj       resd 1                  ; pendiente de la funcion objetivo
b_obj       resd 1                  ; intercepto de la funcion objetivo
mse         resd 1                  ; error cuadratico medio de la epoca

section .text

; ---------------------------------------------------------------------
; reiniciar_modelo: W = 0, B = 0  (XOR de un registro consigo mismo = 0)
; ---------------------------------------------------------------------
reiniciar_modelo:
    xorps   xmm1, xmm1              ; XMM1 = 0.0 (XOR consigo mismo)
    movss   [peso_w], xmm1          ; W = 0
    movss   [sesgo_b], xmm1         ; B = 0
    movss   [mse], xmm1
    ret

; ---------------------------------------------------------------------
; entrenar_epoca: recorre los 5 ejemplos, hace forward pass y ajusta
; W y B por descenso de gradiente. Deja el MSE de la epoca en [mse].
; ---------------------------------------------------------------------
entrenar_epoca:
    push    rcx
    push    rsi
    movss   xmm1, [peso_w]          ; XMM1 = W
    movss   xmm2, [sesgo_b]         ; XMM2 = B
    movss   xmm4, [alfa]            ; XMM4 = alfa
    xorps   xmm8, xmm8              ; suma de errores al cuadrado = 0
    lea     rsi, [datos_x]
    xor     rcx, rcx                ; indice i = 0
.bucle:
    movss   xmm0, [rsi + rcx*4]     ; XMM0 = X[i]
    ; --- salida deseada: Y_real = m*X + b ---
    movss   xmm5, [m_obj]
    mulss   xmm5, xmm0
    addss   xmm5, [b_obj]
    ; --- FORWARD PASS: Y_pred = X*W + B ---
    movss   xmm3, xmm0
    mulss   xmm3, xmm1
    addss   xmm3, xmm2
    ; --- ERROR = Y_real - Y_pred ---
    movss   xmm6, xmm5
    subss   xmm6, xmm3
    ; --- acumular error^2 para el MSE ---
    movss   xmm9, xmm6
    mulss   xmm9, xmm6
    addss   xmm8, xmm9
    ; --- GRADIENTE: B += alfa*Error ; W += alfa*Error*X ---
    movss   xmm7, xmm4
    mulss   xmm7, xmm6              ; XMM7 = alfa * Error
    addss   xmm2, xmm7              ; B = B + alfa*Error
    mulss   xmm7, xmm0              ; XMM7 = alfa * Error * X
    addss   xmm1, xmm7              ; W = W + Delta_W
    ; --- siguiente ejemplo ---
    inc     rcx
    cmp     rcx, N_DATOS
    jl      .bucle
    ; --- guardar resultados ---
    movss   [peso_w], xmm1
    movss   [sesgo_b], xmm2
    divss   xmm8, [n_datos_f]
    movss   [mse], xmm8
    pop     rsi
    pop     rcx
    ret
