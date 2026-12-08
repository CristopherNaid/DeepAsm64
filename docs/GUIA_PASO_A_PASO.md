# DeepAsm 64: guía paso a paso desde cero

Esta guía lleva el proyecto desde una computadora vacía hasta una página web pública que funciona en cualquier celular. Sigan los pasos **en orden**. Cada paso dice quién del equipo conviene que lo haga.

## Cómo funciona el sistema completo

```
 Celular / PC del jurado
        │  abre la página (HTTPS)
        ▼
 Vercel  ── página web Next.js (responsive) + rutas /api/entrenar y /api/bench
        │  reenvía el pedido con una clave secreta (TOKEN)
        ▼
 AWS EC2 (Ubuntu x86-64) ── servidor puente Node.js ──► ejecuta ./deepasm64 (NASM)
        │  guarda cada resultado
        ▼
 Supabase (PostgreSQL) ── historial de entrenamientos y benchmarks
```

- El **cálculo de la IA siempre lo hace el binario en ensamblador**, dentro de AWS.
- La web solo envía los parámetros y dibuja los resultados.
- Supabase guarda el historial; la web solo lo lee.

**Por qué EC2 y no solo Vercel:** el motor es código x86-64 para Linux con llamadas al sistema propias. Necesita una máquina Linux real que podamos controlar, y eso es EC2.

## Estructura del repositorio

```
DeepAsm64/
├── motor/      programa en ensamblador NASM (main, nucleo, ieee754, salida, sistema) + Makefile
├── puente/     servidor Node.js que ejecuta el motor (va en AWS EC2)
├── web/        página Next.js responsive (va en Vercel)
├── supabase/   esquema.sql con las tablas
└── docs/       esta guía
```

---

## Paso 1: instalar las herramientas en la computadora (todos)

### 1.1 Visual Studio Code
1. Descarguen VS Code desde https://code.visualstudio.com e instálenlo.
2. Abran VS Code y vayan a **Extensiones** (Ctrl+Shift+X). Instalen:
   - **x86 and x86_64 Assembly** (resaltado de NASM).
   - **WSL** (solo en Windows).
   - **Remote - SSH** (para conectarse al servidor de AWS).

### 1.2 Git
- Descarguen el instalador desde https://git-scm.com y dejen las opciones por defecto.
- Configuren su nombre y correo (una sola vez):
  ```bash
  git config --global user.name "Su Nombre"
  git config --global user.email "su-correo@gmail.com"
  ```

### 1.3 Node.js
Descarguen la versión **LTS** desde https://nodejs.org e instálenla. Comprueben en una terminal:
```bash
node -v
npm -v
```

### 1.4 Linux para compilar el ensamblador (solo Windows)
El motor usa llamadas al sistema de **Linux**, así que en Windows se compila dentro de **WSL** (Linux dentro de Windows).
1. Abran **PowerShell como administrador** y ejecuten:
   ```powershell
   wsl --install
   ```
2. Reinicien la PC. Se abrirá **Ubuntu** y les pedirá crear un usuario y una contraseña de Linux.
3. Dentro de Ubuntu instalen NASM y las herramientas de compilación:
   ```bash
   sudo apt update
   sudo apt install -y nasm build-essential git
   ```
4. En VS Code: abajo a la izquierda, botón **><** → **Connect to WSL**. Así editan y compilan dentro de Linux.

> En Linux nativo solo hace falta el punto 3. En Mac con chip Apple (ARM) el motor **no** corre localmente: usen el servidor de AWS para probarlo.

### 1.5 Probar el motor en la propia PC
```bash
cd DeepAsm64/motor
make            # ensambla con NASM y enlaza con ld
./deepasm64     # modo consola: ENTER = siguiente época, r + ENTER = continuo, q = salir
make json       # 20 épocas en formato JSON
make bench      # 100 000 épocas midiendo ciclos con RDTSC
```

---

## Paso 2: GitHub (responsable: Azurduy)

1. Creen una cuenta en https://github.com (si no la tienen).
2. Arriba a la derecha: **+** → **New repository**.
   - Nombre: `DeepAsm64`
   - Visibilidad: **Public** (para que el jurado y el QR puedan verlo).
   - **No** marquen "Add a README", porque el proyecto ya tiene uno.
3. En la carpeta del proyecto, en la terminal:
   ```bash
   cd DeepAsm64
   git init
   git add .
   git commit -m "Primera version de DeepAsm 64"
   git branch -M main
   git remote add origin https://github.com/CristopherNaid/DeepAsm64.git
   git push -u origin main
   ```
   Si pide contraseña, GitHub ya no acepta la contraseña normal: usen **GitHub Desktop** o creen un *Personal Access Token* (Settings → Developer settings → Personal access tokens) y péguenlo como contraseña.
4. Agreguen al equipo: **Settings → Collaborators → Add people**, con el usuario de GitHub de cada integrante.
5. **Nunca suban archivos `.env` ni la clave `.pem`.** Ya están en `.gitignore`, pero revisen antes de cada `git push`.

Cuando tengan el enlace del repositorio, pásenlo para generar el **código QR**.

---

## Paso 3: Supabase, la base de datos (responsable: Cris)

1. Entren a https://supabase.com → **Start your project** → inicien sesión **con GitHub**.
2. **New project**:
   - Name: `deepasm64`
   - Database password: inventen una fuerte y **guárdenla**.
   - Region: la más cercana disponible (por ejemplo, São Paulo).
   - Plan: **Free**.
3. Esperen 1 a 2 minutos a que se cree.
4. Menú izquierdo → **SQL Editor** → **New query**. Copien **todo** el archivo `supabase/esquema.sql`, péguenlo y presionen **Run**. Debe decir *Success*.
5. Comprueben en **Table Editor** que existan las tablas `entrenamientos` y `benchmarks`.
6. Copien las claves desde **Project Settings → API** (o **API Keys**):

   | Dato | Dónde se usa | ¿Es secreto? |
   |---|---|---|
   | **Project URL** | Vercel y AWS | No |
   | **anon / publishable key** | Vercel (la web solo lee) | No es secreta, la ve el navegador |
   | **service_role / secret key** | **Solo** en AWS (el puente escribe) | **SÍ. Jamás en la web ni en GitHub** |

   Supabase muestra a veces las claves nuevas (`sb_publishable_...` y `sb_secret_...`) y otras las antiguas (`anon` y `service_role`). Cualquiera de las dos parejas funciona.

**Por qué es seguro:** las tablas tienen **RLS** (seguridad por filas). Con la clave anon solo se puede **leer**. Solo el servidor de AWS, con la clave secreta, puede **escribir**.

---

## Paso 4: AWS, el servidor que corre el ensamblador (responsables: Cris y Magne)

### 4.1 Crear la cuenta
1. Entren a https://aws.amazon.com → **Create an AWS account**.
2. Se pide correo, **tarjeta de débito o crédito** (para verificar identidad) y verificación por teléfono.
3. Elijan el plan **gratuito** (Free) y el soporte **Basic (gratis)**.

### 4.2 Poner una alerta de gastos (MUY IMPORTANTE, háganlo primero)
1. En el buscador de la consola escriban **Budgets** → **Create budget**.
2. Elijan la plantilla **Zero spend budget** (avisa al correo apenas haya cualquier cobro).
3. Pongan su correo y créenla.

> Las condiciones de la capa gratuita de AWS cambian con el tiempo. Revisen en https://aws.amazon.com/free qué incluye su cuenta. Con la alerta activada se enteran antes de que cueste algo.

### 4.3 Crear la máquina virtual (EC2)
1. Arriba a la derecha elijan la **región**, por ejemplo *South America (São Paulo) sa-east-1*.
2. Busquen **EC2** → **Launch instance**.
3. Configuren:
   - **Name:** `deepasm64-motor`
   - **AMI:** *Ubuntu Server 24.04 LTS*
   - **Architecture:** **64-bit (x86)**. ⚠️ **No elijan Arm**: el ensamblador es x86-64 y no correría.
   - **Instance type:** una que diga **Free tier eligible** (por ejemplo `t2.micro` o `t3.micro`).
   - **Key pair:** **Create new key pair** → nombre `deepasm64-clave`, tipo RSA, formato `.pem` → se descarga un archivo. **Guárdenlo bien**; sin él no pueden entrar por SSH.
   - **Network settings → Edit:**
     - Regla 1 (ya viene): **SSH**, puerto 22, origen **My IP**.
     - **Add security group rule:** tipo **Custom TCP**, puerto **3001**, origen **Anywhere (0.0.0.0/0)**. Es el puerto del servidor puente.
   - **Storage:** dejen 8 GB.
4. **Launch instance**. Esperen a que el estado diga **Running**.
5. Copien la **Public IPv4 address** (por ejemplo `18.228.x.x`).

### 4.4 (Opcional) IP fija con Elastic IP
Si apagan y prenden la instancia, la IP pública **cambia**. Para que no cambie: **EC2 → Elastic IPs → Allocate → Associate** a la instancia. Revisen en la página de precios de AWS si las IP públicas tienen costo en su cuenta.

### 4.5 Conectarse al servidor
- **Opción fácil (desde el navegador):** EC2 → seleccionen la instancia → **Connect** → **EC2 Instance Connect** → **Connect**.
- **Opción VS Code:** extensión *Remote - SSH* → `ssh -i deepasm64-clave.pem ubuntu@IP-PUBLICA`.
  En Linux/Mac/WSL primero ejecuten: `chmod 400 deepasm64-clave.pem`.

### 4.6 Instalar todo en el servidor
Peguen estos comandos dentro del servidor:
```bash
# herramientas de compilacion
sudo apt update && sudo apt upgrade -y
sudo apt install -y nasm build-essential git

# Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# LaTeX, para que el servidor arme el PDF de la prueba de escritorio
sudo apt install -y texlive-latex-recommended texlive-latex-extra texlive-fonts-recommended texlive-lang-spanish

# descargar el proyecto
git clone https://github.com/CristopherNaid/DeepAsm64.git
cd DeepAsm64/motor
make
./deepasm64 bench 100000      # debe mostrar los ciclos medidos con RDTSC
```

### 4.7 Configurar y encender el servidor puente
```bash
cd ~/DeepAsm64/puente
npm install
cp .env.example .env
nano .env
```
Completen el archivo `.env`:
```
PUERTO=3001
TOKEN_PUENTE=una-clave-larga-inventada-por-ustedes-123abc
SUPABASE_URL=https://xxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=la-clave-secreta-de-supabase
```
Guarden con **Ctrl+O**, **Enter** y salgan con **Ctrl+X**.

Para que el puente quede encendido siempre (incluso si se reinicia la máquina), usen **pm2**:
```bash
sudo npm install -g pm2
pm2 start servidor.js --name deepasm64-puente
pm2 save
pm2 startup          # copien y ejecuten el comando que muestra
```

### 4.8 Probar desde su PC o celular
Abran en el navegador: `http://IP-PUBLICA:3001/salud`. Debe aparecer algo como:
```json
{"ok":true,"motor":".../motor/deepasm64","supabase":true,"enCurso":0}
```

Para probar el PDF de la prueba de escritorio desde el servidor:
```bash
curl -X POST http://localhost:3001/prueba \
  -H "authorization: Bearer SU-TOKEN" -H "content-type: application/json" \
  -d '{"codigo":"section .text\n_start:\n mov rax, 5\n add rax, 3\n mov rax, 60\n syscall","meta":{"nombre":"Prueba"}}' \
  -o prueba.pdf
```
Si se crea `prueba.pdf`, LaTeX quedó bien instalado.

### 4.9 Cuando cambien el código
```bash
cd ~/DeepAsm64
git pull
cd motor && make && cd ..
pm2 restart deepasm64-puente
```

---

## Paso 5: Vercel, la página web (responsable: Cris)

1. Entren a https://vercel.com → **Sign Up** → **Continue with GitHub** (plan **Hobby**, gratis).
2. **Add New… → Project** → elijan el repositorio `DeepAsm64` → **Import**.
3. **MUY IMPORTANTE:** en **Root Directory** presionen **Edit** y elijan la carpeta **`web`**. El framework se detecta solo como **Next.js**.
4. Abran **Environment Variables** y agreguen las cuatro:

   | Nombre | Valor |
   |---|---|
   | `MOTOR_URL` | `http://IP-PUBLICA:3001` |
   | `MOTOR_TOKEN` | la **misma** clave que `TOKEN_PUENTE` en AWS |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL de Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | clave **anon / publishable** (nunca la secreta) |

5. **Deploy**. En 1 a 2 minutos les da un enlace del tipo `https://deepasm64.vercel.app`.
6. Si cambian una variable después: **Settings → Environment Variables**, y luego **Deployments → … → Redeploy**.
7. Cada `git push` a `main` vuelve a publicar la web automáticamente.

---

## Paso 6: probar todo en el celular (todos)

1. Abran el enlace de Vercel en el celular.
2. **Entrenar:** presionen *Entrenar en ensamblador* y vean los bits de XMM1 cambiar y las gráficas.
3. **IEEE 754:** toquen bits y vean cambiar el número.
4. **Velocidad:** midan 1 000 000 de épocas con RDTSC.
5. **Historial:** deben aparecer los entrenamientos guardados en Supabase.

Pasen el enlace de Vercel y el de GitHub para generar los **códigos QR** del documento y del póster.

---

## Paso 7: desarrollo en la propia computadora (opcional)

Con tres terminales (en Linux o WSL):
```bash
# terminal 1: motor
cd motor && make

# terminal 2: puente
cd puente && npm install && cp .env.example .env   # pongan TOKEN_PUENTE=prueba
npm start

# terminal 3: web
cd web && npm install
cp .env.example .env.local   # MOTOR_URL=http://localhost:3001 y MOTOR_TOKEN=prueba
npm run dev                  # abrir http://localhost:3000
```

---

## Día de la feria

- [ ] La instancia EC2 está **Running** y `http://IP:3001/salud` responde.
- [ ] La web de Vercel entrena y el historial carga.
- [ ] Una laptop con el **modo consola** (`./deepasm64`) lista para la demostración en vivo.
- [ ] QR impresos (web y GitHub).
- [ ] Datos móviles de respaldo por si falla el WiFi.
- [ ] **Después de la feria:** detengan (*Stop*) o eliminen (*Terminate*) la instancia EC2 si ya no la usarán, para evitar cobros.

## Problemas comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| La web dice "No se pudo conectar con el motor en AWS" | EC2 apagada, puerto 3001 cerrado o IP cambiada | Encender la instancia, revisar el Security Group y actualizar `MOTOR_URL` en Vercel |
| "No autorizado" | `MOTOR_TOKEN` distinto de `TOKEN_PUENTE` | Poner exactamente la misma clave en ambos lados y hacer Redeploy |
| `exec format error` al correr el motor | La instancia es ARM | Crear otra instancia con arquitectura **64-bit (x86)** |
| `make: nasm: not found` | NASM no instalado | `sudo apt install -y nasm` |
| El historial no carga | Claves de Supabase mal puestas o no se ejecutó `esquema.sql` | Revisar las variables `NEXT_PUBLIC_...` y volver a correr el SQL |
| Supabase "pausado" | Los proyectos gratuitos se pausan tras días sin uso | Entrar al panel de Supabase y presionar *Restore* |
| "No se pudo generar el PDF" en Prueba de escritorio | Falta LaTeX en la EC2 | Instalar los paquetes `texlive-…` del paso 4.6. Mientras tanto, usar *Descargar .tex* y compilar en Overleaf |
| No se puede entrar por SSH | IP de casa cambió | Editar la regla SSH del Security Group → My IP |
