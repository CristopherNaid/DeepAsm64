# Cómo subir este proyecto a GitHub

Repositorio: **https://github.com/CristopherNaid/DeepAsm64** (sin la «P» al final).

> No ejecute el `echo "# DeepAsm64P" >> README.md` que sugiere GitHub: este proyecto ya trae su propio
> `README.md` con los logos, y ese comando le agregaría una línea de más.

> Solo puede subir el dueño (Cristopher) o quien él agregue como colaborador:
> en el repositorio → **Settings → Collaborators → Add people**.

## Opción A (recomendada): con Git

1. Instalar Git: https://git-scm.com/downloads (en Windows, dejar todo por defecto).
2. Descomprimir `DeepAsm64.zip`. Queda una carpeta `DeepAsm64` con `README.md`, `motor`, `web`, etc.
3. Abrir una terminal **dentro** de esa carpeta
   (Windows: clic derecho dentro de la carpeta → *Open Git Bash here*, o abrirla en VS Code → *Terminal → New Terminal*).
4. Ejecutar, uno por uno:

```bash
git config --global user.name "Cristopher Naid Carballo Lopez"
git config --global user.email "CORREO-DE-GITHUB"
git init
git add .
git commit -m "DeepAsm 64: motor NASM, web, documentación y presentación"
git branch -M main
git remote add origin https://github.com/CristopherNaid/DeepAsm64.git
git push -u origin main
```

5. Si pide iniciar sesión, elegir **Sign in with your browser** y aceptar.
   - Si aparece `remote origin already exists`, ejecutar `git remote set-url origin https://github.com/CristopherNaid/DeepAsm64.git` y repetir el `git push`.
   - Si el `push` es rechazado (`rejected ... fetch first`) es porque el repositorio ya tenía archivos.
     Para reemplazarlos por esta versión completa: `git push -u origin main --force`.
6. Recargar https://github.com/CristopherNaid/DeepAsm64: debe verse el README con el escudo y el QR.

**Cambios posteriores:**

```bash
git add .
git commit -m "describir el cambio"
git push
```

## Opción B: con GitHub Desktop (sin comandos)

1. Instalar https://desktop.github.com e iniciar sesión.
2. **File → Add local repository** → elegir la carpeta `DeepAsm64` → *create a repository* si lo pide.
3. Escribir un mensaje en *Summary* → **Commit to main** → **Publish / Push origin**.
   Si pregunta el destino, elegir el repositorio existente `CristopherNaid/DeepAsm64`.

## Opción C: desde la página web (solo si no se puede instalar nada)

1. En el repositorio vacío, hacer clic en **uploading an existing file**.
2. Arrastrar el **contenido** de la carpeta `DeepAsm64` (no la carpeta en sí) usando Chrome o Edge.
3. GitHub acepta hasta 100 archivos por subida: este proyecto tiene unos 130, así que conviene
   subir primero la carpeta `web` y luego el resto en una segunda subida.
4. El archivo oculto `.gitignore` a veces no se arrastra: crearlo luego con **Add file → Create new file**
   copiando su contenido.

## Antes de subir, comprobar

- No deben subirse `node_modules`, `.next`, `.env`, `.env.local` ni archivos `.pem` (el `.gitignore` ya los excluye).
- Las claves reales (Supabase `service_role`, `TOKEN_PUENTE`) van solo en el servidor de AWS y en Vercel, **nunca en GitHub**.
  En el repositorio solo están las plantillas `.env.example`.

## Después de subir

- Vercel: **Add New → Project → importar `DeepAsm64`**, con *Root Directory* = `web` (ver `docs/GUIA_PASO_A_PASO.md`, paso 5).
- AWS EC2: `git clone https://github.com/CristopherNaid/DeepAsm64.git` (paso 4 de la guía).
