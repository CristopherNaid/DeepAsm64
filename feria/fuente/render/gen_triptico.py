"""Tríptico de DeepAsm 64: carta horizontal, 2 caras (exterior e interior), 3 paneles por cara."""
import pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
R = pathlib.Path(__file__).resolve().parent.parent
NUMERO_PROYECTO = "123"          # escriba aquí el número asignado

def svg(nombre, clase=""):
    t = (R / "logos" / f"{nombre}.svg").read_text()
    t = re.sub(r'<svg([^>]*?) width="[^"]*" height="[^"]*"', rf'<svg\1 class="{clase}"', t, count=1)
    return t.replace('id="c"', f'id="c_{clase}"').replace('url(#c)', f'url(#c_{clase})').replace('id="area"', f'id="area_{clase}"').replace('url(#area)', f'url(#area_{clase})').replace('id="chip"', f'id="chip_{clase}"').replace('url(#chip)', f'url(#chip_{clase})')

def bits_ieee(valor_bits, etiquetas=True):
    celdas = []
    for i, b in enumerate(valor_bits):
        t = "s" if i == 0 else ("e" if i < 9 else "m")
        celdas.append(f'<span class="bit {t}{" uno" if b == "1" else ""}">{b}</span>')
        if i in (0, 8): celdas.append('<span class="sepb"></span>')
    return "".join(celdas)

W25 = "0" + "10000000" + "01000000000000000000000"

def grafica_entrenamiento():
    """Simula el mismo algoritmo del motor (float32) y dibuja W y B en las primeras 60 épocas."""
    import numpy as np
    f = np.float32; W = f(0); B = f(0); a = f(0.01); X = [f(x) for x in range(5)]
    puntos = [(0, 0.0, 0.0)]
    for ep in range(1, 61):
        for x in X:
            y = f(2.5) * x + f(1.0); e = f(y - (x * W + B)); d = f(a * e); B = f(B + d); W = f(W + f(d * x))
        puntos.append((ep, float(W), float(B)))
    ancho, alto, ml, mb, mt = 300, 150, 26, 18, 8
    X_ = lambda ep: ml + ep / 60 * (ancho - ml - 6)
    Y_ = lambda v: mt + (1 - v / 3.0) * (alto - mt - mb)
    linea = lambda k: "M" + " L".join(f"{X_(e):.1f},{Y_(v[k]):.1f}" for e, *v in [(q[0], q[1], q[2]) for q in puntos])
    rej = "".join(f'<line x1="{ml}" x2="{ancho-6}" y1="{Y_(v):.1f}" y2="{Y_(v):.1f}" stroke="#d4dde6" stroke-width="0.8"/><text x="{ml-4}" y="{Y_(v)+3:.1f}" text-anchor="end">{v:g}</text>' for v in (0, 1, 2, 3))
    ejes = "".join(f'<text x="{X_(e):.1f}" y="{alto-5}" text-anchor="middle">{e}</text>' for e in (0, 20, 40, 60))
    return f'''<svg viewBox="0 0 {ancho} {alto}" class="graf" font-family="InterL" font-size="9" fill="#4a5866">{rej}{ejes}
<line x1="{ml}" x2="{ancho-6}" y1="{Y_(2.5):.1f}" y2="{Y_(2.5):.1f}" stroke="#1b7f8c" stroke-width="1" stroke-dasharray="4 3"/>
<line x1="{ml}" x2="{ancho-6}" y1="{Y_(1.0):.1f}" y2="{Y_(1.0):.1f}" stroke="#f39a1e" stroke-width="1" stroke-dasharray="4 3"/>
<path d="{linea(0)}" fill="none" stroke="#1b7f8c" stroke-width="2.6" stroke-linejoin="round"/>
<path d="{linea(1)}" fill="none" stroke="#f39a1e" stroke-width="2.6" stroke-linejoin="round"/>
<text x="{ancho-8}" y="{Y_(2.5)-5:.1f}" text-anchor="end" fill="#1b7f8c" font-weight="700">W → 2,5</text>
<text x="{ancho-8}" y="{Y_(1.0)-5:.1f}" text-anchor="end" fill="#c87a0c" font-weight="700">B → 1,0</text>
</svg>'''

F = (R / "fuentes" / "fuentes.css").as_uri()
ESC = (R / "logos" / "escudo_ficct_hd.png").as_uri()

ondas = '''<svg class="ola" viewBox="0 0 100 18" preserveAspectRatio="none"><path d="M0,0 H100 V9 C78,17 55,3 32,9 C18,12 8,12 0,10 Z" fill="#12305e"/><path d="M0,10 C8,12 18,12 32,9 C55,3 78,17 100,9 V11.5 C78,19.5 55,5.5 32,11.5 C18,14.5 8,14.5 0,12.5 Z" fill="#1b7f8c"/><path d="M0,12.5 C8,14.5 18,14.5 32,11.5 C55,5.5 78,19.5 100,11.5 V13 C78,21 55,7 32,13 C18,16 8,16 0,14 Z" fill="#f39a1e"/></svg>'''
ondas_ab = ondas.replace('class="ola"', 'class="ola ab"')

css = '''
@page { size: 279.4mm 215.9mm; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
html, body { background: #fff }
body { font-family: InterL, sans-serif; color: #1c2733; font-size: 9.5pt; line-height: 1.45; -webkit-print-color-adjust: exact }
.cara { width: 279.4mm; height: 215.9mm; display: grid; grid-template-columns: repeat(3, 1fr); page-break-after: always; overflow: hidden }
.panel { position: relative; padding: 9mm 8.5mm 8mm; overflow: hidden; display: flex; flex-direction: column }
.tinte { background: #f1f7f8 }
.azul { background: #12305e; color: #e6edf7 }
h2 { font-family: Slab; font-weight: 800; color: #12305e; font-size: 19.5pt; line-height: 1.08; margin-bottom: 3.6mm }
h2::after { content: ""; display: block; width: 16mm; height: 1.3mm; margin-top: 2.2mm; background: linear-gradient(90deg, #1b7f8c 0 55%, #f39a1e 55%) }
.azul h2 { color: #fff }
h3 { font-family: Slab; font-weight: 700; color: #1b7f8c; font-size: 11.4pt; margin: 4mm 0 1.8mm }
p { margin-bottom: 2.6mm; text-align: left }
ul { padding-left: 4.2mm; margin-bottom: 2mm } li { margin-bottom: 1.5mm } li::marker { color: #f39a1e }
b { color: #12305e } .azul b { color: #fff }
.ola { position: absolute; left: 0; top: 0; width: 100%; height: 15mm }
.ola.ab { top: auto; bottom: 0; transform: scaleY(-1) }
.mono { font-family: Mono }
/* ---------- portada */
.portada { text-align: center; padding-top: 17mm; align-items: center }
.uni { font-family: Slab; font-weight: 800; font-size: 7.6pt; line-height: 1.3; color: #12305e; letter-spacing: .15mm }
.escudos { display: flex; align-items: center; justify-content: center; gap: 6mm; margin: 3.6mm 0 1mm }
.escudos img { height: 25mm }
.escudos .iicct { width: 40mm; height: auto }
.tit { font-family: Slab; font-weight: 900; font-size: 26pt; color: #12305e; line-height: 1; margin-top: 2.6mm }
.sub { font-family: HerosCn; font-weight: 700; font-size: 9.6pt; letter-spacing: .5mm; color: #1b7f8c; margin-top: 1.4mm }
.logo { width: 52mm; height: 52mm; margin: 3mm auto 2.6mm; display: block }
.ficha { width: 100%; text-align: left; font-size: 8pt; border-top: .4mm solid #d4dde6; padding-top: 2.4mm }
.ficha .f { display: grid; grid-template-columns: 22mm 1fr; gap: 1.5mm; margin-bottom: 1mm }
.ficha .f span:first-child { font-weight: 700; color: #1b7f8c }
.ficha ol { padding-left: 4mm; margin: 0 } .ficha li { margin: 0 }
.num { display: inline-block; min-width: 16mm; border-bottom: .4mm solid #f39a1e; font-weight: 800; color: #12305e }
.anio { font-family: Slab; font-weight: 900; font-size: 15pt; color: #12305e; margin-top: auto; padding-bottom: 12mm }
/* ---------- resultados */
table { width: 100%; border-collapse: collapse; font-size: 8.8pt; margin: 1.4mm 0 3.4mm }
th { background: #12305e; color: #fff; text-align: left; padding: 1.7mm 2.2mm; font-weight: 600 }
td { padding: 1.7mm 2.2mm; border-bottom: .3mm solid #d4dde6 } td:last-child { text-align: right; font-weight: 700; color: #12305e; white-space: nowrap }
tr:nth-child(even) td { background: #f3f7fa }
.dato { display: flex; gap: 2.5mm; margin-bottom: 2.6mm }
.dato > div { flex: 1; background: #12305e; color: #fff; border-radius: 2.4mm; padding: 2.2mm 2.4mm; text-align: center }
.dato .v { font-family: Slab; font-weight: 900; font-size: 18pt; line-height: 1.05; color: #fbc069 }
.dato .t { font-size: 7.4pt; line-height: 1.2; color: #d6e0ee }
.qrfila { display: flex; gap: 3.4mm; align-items: center; margin-top: auto; background: #fff; border: .6mm solid #1b7f8c; border-radius: 3mm; padding: 2.4mm }
.qrfila svg.qr { width: 30mm; height: 30mm; flex: none }
.qrfila .t1 { font-family: Slab; font-weight: 800; color: #12305e; font-size: 10pt; line-height: 1.15 }
.qrfila .t2 { font-size: 7.2pt; color: #1b7f8c; font-weight: 700; margin-top: 1.4mm; line-height: 1.25; word-break: break-all }
.qrfila .t2 svg { width: 3.4mm; height: 3.4mm; vertical-align: -0.6mm; margin-right: .8mm }
/* ---------- interior */
.formulaX { background: #12305e; color: #fff; border-radius: 2.6mm; padding: 2.6mm 3mm; font-family: Mono; font-size: 7.6pt; line-height: 1.6; margin: 1.6mm 0 2.6mm }
.formula .c { color: #8fb6d8 } .formula .k { color: #fbc069 }
.paso { display: grid; grid-template-columns: 7mm 1fr; gap: 2.4mm; margin-bottom: 2.6mm; align-items: start }
.paso .n { width: 7mm; height: 7mm; border-radius: 50%; background: #f39a1e; color: #12305e; font-family: Slab; font-weight: 900; font-size: 9pt; display: grid; place-items: center }
.paso p { margin: 0; text-align: left }
pre { font-family: Mono; font-size: 7.7pt; line-height: 1.55; background: #0f1e33; color: #dbe6f3; border-radius: 2.4mm; padding: 3mm 3.2mm; margin: 2.4mm 0 3.4mm; white-space: pre; border-left: 1.4mm solid #f39a1e }
pre .i { color: #6fd0dc } pre .r { color: #fbc069 } pre .c { color: #7f93ad }
.reg { background: #fff; border: .4mm solid #d4dde6; border-radius: 2.4mm; padding: 2.2mm }
.reg .cab { display: flex; justify-content: space-between; font-size: 8.2pt; font-weight: 700; color: #12305e; margin-bottom: 1.4mm }
.bits { display: flex; gap: .35mm; justify-content: center }
.bit { width: 2.05mm; height: 6mm; border-radius: .4mm; font-family: Mono; font-size: 4.6pt; line-height: 6mm; text-align: center; color: #12305e }
.bit.s { background: #f6cdca } .bit.e { background: #fde3bd } .bit.m { background: #cfe7ea }
.bit.s.uno { background: #d6362f; color: #fff } .bit.e.uno { background: #f39a1e; color: #fff } .bit.m.uno { background: #1b7f8c; color: #fff }
.sepb { width: .9mm }
.ley { display: flex; justify-content: center; gap: 3mm; font-size: 7.4pt; margin-top: 1.4mm }
.ley i { display: inline-block; width: 2.4mm; height: 2.4mm; border-radius: .5mm; margin-right: .8mm; vertical-align: -.3mm }
.flujo { display: flex; flex-direction: column; gap: 0; margin: 1mm 0 2.6mm }
.nodo { display: grid; grid-template-columns: 11mm 1fr; gap: 2.8mm; align-items: center; background: #fff; border: .4mm solid #d4dde6; border-left: 1.4mm solid #1b7f8c; border-radius: 2mm; padding: 2.4mm 2.6mm }
.nodo .ic { width: 11mm; height: 11mm; border-radius: 2mm; background: #12305e; color: #fbc069; font-family: Mono; font-weight: 700; font-size: 7.4pt; display: grid; place-items: center }
.nodo .nt { font-weight: 700; color: #12305e; font-size: 9pt; line-height: 1.2 } .nodo .ns { font-size: 7.8pt; color: #4a5866; line-height: 1.3 }
.flecha { height: 5mm; position: relative } .flecha::before { content: ""; position: absolute; left: 7.8mm; top: 0; bottom: 0; border-left: .6mm dashed #f39a1e }
.chips { display: flex; flex-wrap: wrap; gap: 1.6mm }
.chips span { background: #e3eef1; color: #12305e; border-radius: 1.2mm; padding: .9mm 2mm; font-size: 7.8pt; font-weight: 600 }
.mod { display: grid; grid-template-columns: 1fr 1fr; gap: 2.2mm; margin-top: 1mm }
.mod div { background: #fff; border: .4mm solid #d4dde6; border-top: 1.2mm solid #1b7f8c; border-radius: 1.8mm; padding: 2mm 2.4mm; font-size: 7.8pt; line-height: 1.3 }
.mod div b { display: block; font-size: 8.6pt; margin-bottom: .4mm }
.cita { font-size: 10.6pt !important; border-left: 1.2mm solid #f39a1e; padding: 1.4mm 0 1.4mm 2.6mm; font-family: Slab; font-weight: 700; color: #12305e; font-size: 9.4pt; line-height: 1.3; margin: 2mm 0 2.6mm }
.uagrm { width: 34mm; height: auto; margin: auto auto 0; display: block }
.conclu li { text-align: left }
.graf { width: 100%; height: auto; display: block; margin-top: 1mm }
.cajag { background: #fff; border: .4mm solid #d4dde6; border-radius: 2.4mm; padding: 2.2mm 2.4mm 1mm; margin-top: 3mm }
.cajag .cab { font-size: 8.2pt; font-weight: 700; color: #12305e; display: flex; justify-content: space-between }
.cajag .cab span:last-child { font-weight: 400; color: #4a5866; font-size: 7.4pt }
.datos { width: 100%; table-layout: fixed; border-collapse: separate; border-spacing: 1mm; font-family: Mono; font-size: 8.2pt; margin: 1mm 0 0 }
.datos td, .datos th { text-align: center !important; border: 0; padding: 1.2mm 0; border-radius: 1mm }
.datos th { background: #12305e; color: #fff; font-family: InterL }
.datos td { background: #e3eef1; color: #12305e; font-weight: 700 }
.cara { position: relative }
.olapie { position: absolute; left: 0; right: 0; bottom: 0; height: 11mm; width: 100%; z-index: 0 }
.panel { z-index: 1 }
.cara.int .panel { padding-bottom: 14mm }
.cara.int h3 { margin-top: 3mm }
.cara.int .mod div { padding: 1.6mm 2.2mm }
.cara.int .flecha { height: 7mm }
.cara.int .flujo { margin-bottom: 4mm }
.cajag .graf { max-height: 34mm }
'''

exterior = f'''<section class="cara">
  <!-- Panel 1: solapa interior (se ve al abrir la tapa) -->
  <div class="panel tinte">
    <h2>Impacto educativo y aplicaciones</h2>
    <h3>Para los estudiantes</h3>
    <ul>
      <li>Ver cómo <b>aprende una neurona</b> dentro de los registros XMM del procesador, época por época.</li>
      <li>Entender el estándar <b>IEEE 754</b> mirando cambiar el signo, el exponente y la mantisa del peso.</li>
      <li>Comprobar con <b>RDTSC</b> cuántos ciclos de reloj cuesta cada iteración.</li>
      <li>Obtener la <b>prueba de escritorio</b> (hojas de memoria y de registros) en PDF, lista para estudiar.</li>
    </ul>
    <h3>Para la FICCT y la UAGRM</h3>
    <ul>
      <li>Material didáctico para Programación Ensamblador y Arquitectura de Computadoras.</li>
      <li>Une la inteligencia artificial con la programación de bajo nivel.</li>
      <li>Código abierto y documentado, fácil de replicar y ampliar.</li>
      <li>Proyección del trabajo estudiantil en ferias académicas.</li>
    </ul>
    <div class="cita">“La inteligencia artificial también se puede entender bit por bit.”</div>
    {svg("logo_uagrm","uagrm")}
  </div>

  <!-- Panel 2: contratapa -->
  <div class="panel">
    <h2>Resultados</h2>
    <p>Entrenamiento de la función <b>Y = 2,5X + 1,0</b> con tasa de aprendizaje α = 0,01 y cinco ejemplos.</p>
    <div class="dato">
      <div><div class="v">12</div><div class="t">ciclos de reloj por iteración</div></div>
      <div><div class="v">170 M</div><div class="t">iteraciones por segundo</div></div>
    </div>
    <table>
      <tr><th>Medición</th><th style="text-align:right">Valor</th></tr>
      <tr><td>Peso W (época 400)</td><td>2,500069</td></tr>
      <tr><td>Sesgo B (época 400)</td><td>1,000</td></tr>
      <tr><td>Error MSE (época 1 → 400)</td><td>39,3 → 1,5×10⁻⁸</td></tr>
      <tr><td>Convergencia en consola</td><td>261 épocas</td></tr>
      <tr><td>Tamaño en memoria</td><td>3 983 bytes</td></tr>
    </table>
    <h2 style="margin-top:1mm">Conclusiones</h2>
    <ul class="conclu">
      <li>Una neurona puede entrenarse con solo instrucciones SSE escalares, sin librerías.</li>
      <li>El peso converge al valor exacto (2,5) y el error baja casi a cero.</li>
      <li>El código nativo es extremadamente rápido y ocupa menos de 4 KB.</li>
    </ul>
    <div class="qrfila">{svg("qr_github","qr")}<div><div class="t1">Escanea y prueba DeepAsm 64</div><div class="t2">{svg("github_mark","gh")}github.com/<br>CristopherNaid/DeepAsm64</div></div></div>
  </div>

  <!-- Panel 3: portada -->
  <div class="panel portada">
    {ondas}
    <div class="uni">UNIVERSIDAD AUTÓNOMA GABRIEL RENÉ MORENO<br>FACULTAD DE INGENIERÍA EN CIENCIAS<br>DE LA COMPUTACIÓN Y TELECOMUNICACIONES</div>
    <div class="escudos"><img src="{ESC}">{svg("logo_iicct","iicct")}</div>
    <div class="tit">DeepAsm 64</div>
    <div class="sub">MOTOR DE IA EN ENSAMBLADOR x86-64</div>
    {svg("logo_deepasm64","logo")}
    <div class="ficha">
      <div class="f"><span>Asignatura</span><span>Programación Ensamblador (INF221)</span></div>
      <div class="f"><span>N.º de proyecto</span><span><span class="num">{NUMERO_PROYECTO or "&nbsp;"}</span></span></div>
      <div class="f"><span>Tutor</span><span>MSc. Ing. Valentín Guzmán Flores</span></div>
      <div class="f"><span>Integrantes</span><ol>
        <li>Carballo Lopez Cristopher Naid</li><li>Guzmán Colque Ruth Esther</li><li>Azurduy Zambrana Angel Moisés</li>
        <li>Rosa Cruz José María</li><li>Magne Manzano Víctor Alejandro</li></ol></div>
    </div>
    <div class="anio">2026</div>
    {ondas_ab}
  </div>
</section>'''

interior = f'''<section class="cara int">\n  <svg class="olapie" viewBox="0 0 300 11" preserveAspectRatio="none"><path d="M0,11 V6 C60,1 120,10 180,5 C230,1 270,3 300,6 V11 Z" fill="#12305e"/><path d="M0,6 C60,1 120,10 180,5 C230,1 270,3 300,6 V4.6 C270,1.6 230,-0.4 180,3.6 C120,8.6 60,-0.4 0,4.6 Z" fill="#f39a1e"/></svg>
  <div class="panel">
    <h2>Introducción</h2>
    <p><b>DeepAsm 64</b> es una neurona artificial (perceptrón) escrita en <b>ensamblador x86-64 puro</b> con NASM.
    Aprende <b>dentro de los registros XMM</b> del procesador usando solo instrucciones SSE escalares:
    <span class="mono">movss, addss, subss, mulss, divss</span> y <span class="mono">comiss</span>, sin librerías, ni siquiera la de C.</p>
    <p>Las librerías de IA esconden lo que pasa en el hardware; DeepAsm 64 lo muestra bit por bit.</p>
    <h3>Objetivo</h3>
    <p>Entrenar el modelo de regresión lineal <b>Y = m·X + b</b> por descenso de gradiente y visualizar el aprendizaje a nivel de
    bits, registros e IEEE 754, desde la consola o desde el celular.</p>
    <h3>Datos de entrenamiento</h3>
    <table class="datos"><tr><th>X</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td></tr>
      <tr><th>Y</th><td>1</td><td>3,5</td><td>6</td><td>8,5</td><td>11</td></tr></table>
    <h3>Módulos de la página web</h3>
    <div class="mod">
      <div><b>Entrenar</b>Gráficas de W, B y del error por época.</div>
      <div><b>Registro de bits</b>W y B en IEEE 754, bit a bit y a color.</div>
      <div><b>Laboratorio</b>Escribe un número y mira cómo se guarda.</div>
      <div><b>Velocidad</b>Ciclos de reloj medidos con RDTSC.</div>
      <div><b>Prueba de escritorio</b>Hojas de memoria y registros en PDF.</div>
      <div><b>Historial</b>Entrenamientos guardados en Supabase.</div>
    </div>
  </div>

  <div class="panel tinte">
    <h2>Cómo aprende la neurona</h2>
    <div class="paso"><div class="n">1</div><p><b>Predicción.</b> Y<sub>pred</sub> = X·W + B &nbsp;(XMM3 = XMM0·XMM1 + XMM2)</p></div>
    <div class="paso"><div class="n">2</div><p><b>Error.</b> E = Y<sub>real</sub> − Y<sub>pred</sub> &nbsp;(XMM6)</p></div>
    <div class="paso"><div class="n">3</div><p><b>Ajuste.</b> B ← B + α·E &nbsp; y &nbsp; W ← W + α·E·X</p></div>
    <div class="paso"><div class="n">4</div><p><b>Repetir</b> con los cinco ejemplos y calcular el error cuadrático medio de la época.</p></div>
<pre><span class="c">; nucleo.asm : forward pass y gradiente</span>
<span class="i">movss</span>  <span class="r">xmm3</span>, <span class="r">xmm0</span>    <span class="c">; Y_pred = X</span>
<span class="i">mulss</span>  <span class="r">xmm3</span>, <span class="r">xmm1</span>    <span class="c">;        * W</span>
<span class="i">addss</span>  <span class="r">xmm3</span>, <span class="r">xmm2</span>    <span class="c">;        + B</span>
<span class="i">movss</span>  <span class="r">xmm6</span>, <span class="r">xmm5</span>    <span class="c">; Error = Y_real</span>
<span class="i">subss</span>  <span class="r">xmm6</span>, <span class="r">xmm3</span>    <span class="c">;       - Y_pred</span>
<span class="i">movss</span>  <span class="r">xmm7</span>, <span class="r">xmm4</span>    <span class="c">; alfa</span>
<span class="i">mulss</span>  <span class="r">xmm7</span>, <span class="r">xmm6</span>    <span class="c">; alfa * Error</span>
<span class="i">addss</span>  <span class="r">xmm2</span>, <span class="r">xmm7</span>    <span class="c">; B += alfa*Error</span>
<span class="i">mulss</span>  <span class="r">xmm7</span>, <span class="r">xmm0</span>    <span class="c">; * X</span>
<span class="i">addss</span>  <span class="r">xmm1</span>, <span class="r">xmm7</span>    <span class="c">; W += alfa*Error*X</span></pre>
    <div class="reg">
      <div class="cab"><span>XMM1 = W = 2,5</span><span class="mono">0x40200000</span></div>
      <div class="bits">{bits_ieee(W25)}</div>
      <div class="ley"><span><i style="background:#d6362f"></i>signo</span><span><i style="background:#f39a1e"></i>exponente (8)</span><span><i style="background:#1b7f8c"></i>mantisa (23)</span></div>
    </div>
    <div class="cajag"><div class="cab"><span>W y B durante el entrenamiento</span><span>épocas</span></div>{grafica_entrenamiento()}</div>
  </div>

  <div class="panel">
    <h2>Arquitectura y tecnología</h2>
    <div class="flujo">
      <div class="nodo"><div class="ic">ASM</div><div><div class="nt">Motor en NASM x86-64</div><div class="ns">Neurona en registros XMM, salida en JSON y medición con RDTSC.</div></div></div>
      <div class="flecha"></div>
      <div class="nodo"><div class="ic">API</div><div><div class="nt">Puente Node.js (Express)</div><div class="ns">Ejecuta el motor en un servidor Linux de AWS EC2.</div></div></div>
      <div class="flecha"></div>
      <div class="nodo"><div class="ic">WEB</div><div><div class="nt">Página Next.js responsive</div><div class="ns">Publicada en Vercel; se usa desde el celular.</div></div></div>
      <div class="flecha"></div>
      <div class="nodo"><div class="ic">DB</div><div><div class="nt">Supabase (PostgreSQL)</div><div class="ns">Historial de entrenamientos con seguridad RLS.</div></div></div>
    </div>
    <h3>Herramientas</h3>
    <div class="chips"><span>NASM</span><span>GNU ld</span><span>Make</span><span>GDB</span><span>Linux x86-64</span><span>Node.js</span><span>Next.js 15</span><span>React 19</span><span>Recharts</span><span>Supabase</span><span>AWS EC2</span><span>Vercel</span><span>LaTeX</span><span>draw.io</span></div>
    <h3>Uso rápido</h3>
<pre style="border-left-color:#1b7f8c"><span class="c"># Linux x86-64 o WSL</span>
<span class="i">make</span>
./deepasm64                <span class="c"># consola</span>
./deepasm64 <span class="r">bench</span> 1000000  <span class="c"># RDTSC</span></pre>
  </div>
</section>'''

html = f'<!doctype html><html lang="es"><head><meta charset="utf-8"><link rel="stylesheet" href="{F}"><style>{css}</style></head><body>{exterior}{interior}</body></html>'
(R / "triptico").mkdir(exist_ok=True)
(R / "triptico" / "triptico.html").write_text(html)
