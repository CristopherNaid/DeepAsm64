# Tutor de IA local para DeepAsm 64 (Ollama)

La diapositiva 14 de la presentación interactiva (**Pregúntale al Estatuto y al Reglamento**)
busca en el Estatuto Orgánico de la UAGRM y en el Reglamento General y de Debates del ICU, y una
**IA local** redacta la respuesta citando los artículos. Funciona **sin internet**: el modelo corre
en la misma laptop con **Ollama**. La guía completa, paso a paso, está en
`docs/GUIA_INSTALACION_DESDE_CERO.md` (y en PDF).

## 1. Instalar (una sola vez, con internet)

1. Descargar Ollama para Windows: https://ollama.com/download → ejecutar `OllamaSetup.exe` (siguiente, siguiente).
2. Abrir **CMD** y descargar el modelo (unos 2 GB):

   ```
   ollama pull qwen2.5:3b
   ```

   - Laptop con poca RAM (4–8 GB): usar `qwen2.5:1.5b` (1 GB, más rápido).
   - Laptop con 16 GB o tarjeta gráfica: se puede usar `qwen2.5:7b` (mejores respuestas).

3. Probar: `ollama run qwen2.5:3b "¿Qué hace la instrucción mulss en x86-64?"`

## 2. Usarlo en la feria

Doble clic en **`iniciar_tutor_ia.bat`** (está junto a la presentación). Ese archivo:

- permite que la presentación (un archivo HTML) se conecte con Ollama (`OLLAMA_ORIGINS=*`),
- reinicia Ollama con ese permiso,
- abre `DeepAsm64_Presentacion_Interactiva.html`.

En la diapositiva 14 debe aparecer el punto **verde "Ollama conectado"**. Si sale en rojo,
cerrar Ollama desde el ícono junto al reloj y volver a ejecutar el `.bat`.

## 3. Por qué mejora el proyecto

| Sin IA local | Con el tutor local |
|---|---|
| El visitante solo mira la demo | El visitante **pregunta** («¿por qué 2.5 es 40200000?») y recibe una explicación con los registros del proyecto |
| Depende de que el expositor sepa responder todo | El tutor apoya la exposición y la prueba de escritorio |
| Usar ChatGPT necesita internet y cuenta | Ollama es gratis, privado y funciona **sin internet** en la feria |

Ideas siguientes (para el informe o una versión 2):
- Agregar el mismo tutor a la página web (pestaña «Pregúntale al tutor»), llamando a Ollama desde el puente Node.js.
- Que el tutor explique **cada paso de la prueba de escritorio** generada (le pasamos la instrucción y los valores de los registros).
- Versión SIMD empaquetada (`addps`, `mulps`) que procese 4 ejemplos a la vez y comparar ciclos con RDTSC.
