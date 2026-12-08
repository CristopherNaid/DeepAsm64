"""Genera los diagramas de DeepAsm 64 como archivos .drawio (mxGraphModel sin comprimir)."""
from xml.sax.saxutils import escape
import os

SALIDA = os.path.join(os.path.dirname(__file__), "diagramas")
os.makedirs(SALIDA, exist_ok=True)

FUENTE = "fontFamily=Helvetica;"
AZUL = ("#dae8fc", "#6c8ebf")
NARANJA = ("#ffe6cc", "#d79b00")
VERDE = ("#d5e8d4", "#82b366")
ROJO = ("#f8cecc", "#b85450")
MORADO = ("#e1d5e7", "#9673a6")
AMARILLO = ("#fff2cc", "#d6b656")
GRIS = ("#f5f5f5", "#666666")
MARINO = ("#14213d", "#14213d")


class Diagrama:
    def __init__(self, nombre, ancho=1200, alto=900):
        self.nombre = nombre
        self.celdas = []
        self.n = 2
        self.ancho = ancho
        self.alto = alto

    def _id(self):
        self.n += 1
        return f"c{self.n}"

    def nodo(self, texto, x, y, w, h, estilo, padre="1"):
        i = self._id()
        self.celdas.append(
            f'<mxCell id="{i}" value="{escape(texto, {chr(34): "&quot;"})}" style="{estilo}" vertex="1" parent="{padre}">'
            f'<mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry"/></mxCell>'
        )
        return i

    def caja(self, texto, x, y, w, h, color=AZUL, extra="", padre="1"):
        f, b = color
        est = (f"rounded=1;whiteSpace=wrap;html=1;arcSize=12;fillColor={f};strokeColor={b};"
               f"strokeWidth=1.5;fontSize=13;{FUENTE}{extra}")
        return self.nodo(texto, x, y, w, h, est, padre)

    def texto(self, texto, x, y, w, h, extra="", padre="1"):
        est = f"text;html=1;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=12;{FUENTE}{extra}"
        return self.nodo(texto, x, y, w, h, est, padre)

    def carril(self, titulo, x, y, w, h, color=AZUL, extra=""):
        f, b = color
        est = (f"swimlane;horizontal=0;html=1;startSize=36;fillColor={f};strokeColor={b};swimlaneFillColor=#ffffff;"
               f"fontStyle=1;fontSize=14;strokeWidth=1.5;rounded=1;arcSize=3;{FUENTE}{extra}")
        return self.nodo(titulo, x, y, w, h, est)

    def contenedor(self, titulo, x, y, w, h, color=GRIS, extra=""):
        f, b = color
        est = (f"rounded=1;whiteSpace=wrap;html=1;arcSize=4;fillColor={f};strokeColor={b};dashed=1;strokeWidth=1.5;"
               f"verticalAlign=top;align=left;spacingLeft=10;spacingTop=6;fontStyle=1;fontSize=13;{FUENTE}{extra}")
        return self.nodo(titulo, x, y, w, h, est)

    def clase(self, nombre, atributos, metodos, x, y, w, color=AZUL, estereotipo=None):
        f, b = color
        alto_fila = 22
        cab = 46 if estereotipo else 30
        h = cab + alto_fila * (len(atributos) + len(metodos)) + 12
        titulo = (f"«{estereotipo}»<br><b>{nombre}</b>" if estereotipo else f"<b>{nombre}</b>")
        titulo = escape(titulo, {chr(34): "&quot;"})
        i = self._id()
        est = (f"swimlane;fontStyle=0;childLayout=stackLayout;horizontal=1;startSize={cab};fillColor={f};"
               f"strokeColor={b};horizontalStack=0;resizeParent=1;resizeLast=0;collapsible=0;marginBottom=0;"
               f"html=1;fontSize=13;swimlaneFillColor=#ffffff;strokeWidth=1.5;{FUENTE}")
        self.celdas.append(
            f'<mxCell id="{i}" value="{titulo}" style="{est}" vertex="1" parent="1">'
            f'<mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry"/></mxCell>'
        )
        yy = cab
        fila = (f"text;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=6;"
                f"html=1;fontSize=12;fontFamily=Courier New;")
        for a in atributos:
            self.nodo(a, 0, yy, w, alto_fila, fila, i)
            yy += alto_fila
        self.nodo("", 0, yy, w, 8, f"line;strokeWidth=1;fillColor=none;align=left;verticalAlign=middle;"
                                     f"spacingTop=-1;spacingLeft=3;spacingRight=3;strokeColor={b};html=1;", i)
        yy += 8
        for m in metodos:
            self.nodo(m, 0, yy, w, alto_fila, fila, i)
            yy += alto_fila
        return i

    def flecha(self, a, b, texto="", estilo="", puntos=None, salida=None, entrada=None, pos=None):
        i = self._id()
        est = (f"edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=block;endFill=1;strokeWidth=1.5;"
               f"strokeColor=#333333;fontSize=12;labelBackgroundColor=#ffffff;{FUENTE}")
        if salida:
            est += f"exitX={salida[0]};exitY={salida[1]};exitDx=0;exitDy=0;"
        if entrada:
            est += f"entryX={entrada[0]};entryY={entrada[1]};entryDx=0;entryDy=0;"
        est += estilo
        geo = '<mxGeometry relative="1" as="geometry">' if pos is None else f'<mxGeometry x="{pos}" relative="1" as="geometry">'
        if puntos:
            geo += '<Array as="points">' + "".join(f'<mxPoint x="{px}" y="{py}"/>' for px, py in puntos) + "</Array>"
        geo += "</mxGeometry>"
        self.celdas.append(
            f'<mxCell id="{i}" value="{escape(texto)}" style="{est}" edge="1" parent="1" source="{a}" target="{b}">'
            f"{geo}</mxCell>"
        )
        return i

    def linea(self, x1, y1, x2, y2, texto="", estilo=""):
        i = self._id()
        est = (f"html=1;endArrow=block;endFill=1;strokeWidth=1.5;strokeColor=#333333;fontSize=12;"
               f"labelBackgroundColor=#ffffff;{FUENTE}{estilo}")
        self.celdas.append(
            f'<mxCell id="{i}" value="{escape(texto)}" style="{est}" edge="1" parent="1">'
            f'<mxGeometry relative="1" as="geometry"><mxPoint x="{x1}" y="{y1}" as="sourcePoint"/>'
            f'<mxPoint x="{x2}" y="{y2}" as="targetPoint"/></mxGeometry></mxCell>'
        )
        return i

    def guardar(self):
        xml = (
            f'<mxfile host="app.diagrams.net" agent="DeepAsm64"><diagram id="{self.nombre}" name="{self.nombre}">'
            f'<mxGraphModel dx="{self.ancho}" dy="{self.alto}" grid="1" gridSize="10" guides="1" tooltips="1" '
            f'connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="{self.ancho}" pageHeight="{self.alto}" '
            f'math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>'
            + "".join(self.celdas)
            + "</root></mxGraphModel></diagram></mxfile>"
        )
        with open(os.path.join(SALIDA, f"{self.nombre}.drawio"), "w", encoding="utf-8") as fh:
            fh.write(xml)


# =====================================================================
# 1. ARQUITECTURA EN TRES CAPAS
# =====================================================================
d = Diagrama("arquitectura_3capas", 1240, 900)
d.carril("Capa de Presentación<br><span style='font-weight:normal;font-size:12px'>Vercel</span>", 0, 0, 1200, 220, AZUL)
d.carril("Capa de Lógica de Negocio<br><span style='font-weight:normal;font-size:12px'>Vercel + AWS EC2</span>", 0, 250, 1200, 330, NARANJA)
d.carril("Capa de Datos<br><span style='font-weight:normal;font-size:12px'>Supabase</span>", 0, 610, 1200, 220, VERDE)

usr = d.caja("<b>Usuario</b><br>celular o computadora", 70, 70, 170, 80, GRIS)
web = d.caja("<b>Página Next.js responsive</b><br>React, CSS Grid, gráficas SVG", 300, 40, 340, 140, AZUL,
             "verticalAlign=top;spacingTop=8;")
for k, nom in enumerate(["Entrenar", "IEEE 754", "Velocidad", "Historial"]):
    d.caja(nom, 315 + k * 80, 110, 74, 46, ("#ffffff", "#6c8ebf"), "fontSize=11;")
comp = d.caja("<b>Componentes</b><br>RegistroBits<br>Grafica<br>Reproductor de épocas", 710, 50, 200, 120, AZUL)
cli = d.caja("<b>Cliente Supabase</b><br>clave anon<br>(solo lectura)", 990, 60, 180, 100, AZUL)

api = d.caja("<b>API Routes (Vercel)</b><br>/api/entrenar<br>/api/bench<br><i>agrega MOTOR_TOKEN</i>", 300, 290, 230, 110, NARANJA)
pm2 = d.caja("<b>pm2</b><br>mantiene el puente activo", 330, 455, 170, 70, GRIS, "fontSize=12;")
d.contenedor("AWS EC2 · Ubuntu 24.04 · x86-64", 595, 275, 525, 290, GRIS)
pue = d.caja("<b>Servidor puente</b><br>Node.js + Express<br><span style='font-size:11px'>verificarToken · limitarCarga<br>ejecutarMotor · registrar</span>",
             615, 315, 200, 110, NARANJA)
mot = d.caja("<b>Motor NASM</b><br><span style='font-family:Courier New'>./deepasm64</span><br><span style='font-size:11px'>modos consola · json · bench</span>",
             895, 315, 205, 110, ROJO)
mods = d.caja("<span style='font-family:Courier New;font-size:11px'>main · nucleo · ieee754<br>salida · sistema (.asm)</span><br><span style='font-size:11px'>XMM0–XMM9 · RDTSC · syscalls</span>",
              895, 455, 205, 90, ("#ffffff", "#b85450"), "dashed=1;")

t1 = d.caja("<b>Tabla entrenamientos</b><br>m, b, alfa, epocas,<br>w_final, b_final, mse_final,<br>ciclos_total, ns_total",
            300, 650, 290, 130, VERDE)
t2 = d.caja("<b>Tabla benchmarks</b><br>epocas, iteraciones,<br>ciclos, ns_total", 640, 650, 240, 130, VERDE)
rls = d.caja("<b>Row Level Security</b><br>anon: SELECT<br>service_role: INSERT", 930, 650, 220, 130, VERDE)

d.flecha(usr, web, "HTTPS")
d.flecha(web, api, "fetch (JSON)", salida=(0.25, 1), entrada=(0.3, 0))
d.flecha(api, web, "respuesta", salida=(0.75, 0), entrada=(0.65, 1), estilo="dashed=1;")
d.flecha(api, pue, "HTTP + Bearer", entrada=(0, 0.3), salida=(1, 0.3))
d.flecha(pue, mot, "execFile")
d.flecha(mot, pue, "líneas JSON", salida=(0.5, 1), entrada=(0.8, 1), puntos=[(997, 440), (775, 440)],
         estilo="dashed=1;")
d.flecha(pm2, pue, "inicia", estilo="dashed=1;endArrow=open;", salida=(1, 0.5), entrada=(0, 0.8),
         puntos=[(570, 490), (570, 403)])
d.flecha(pue, t1, "INSERT (service_role)", salida=(0.3, 1), entrada=(0.5, 0), puntos=[(675, 610), (445, 610)], pos=0.35)
d.flecha(pue, t2, "INSERT", salida=(0.7, 1), entrada=(0.36, 0))
d.flecha(rls, cli, "SELECT (anon)", salida=(0.95, 0), entrada=(0.83, 1), estilo="dashed=1;", pos=0.55)
d.flecha(cli, comp, "", estilo="dashed=1;endArrow=open;")
d.guardar()

# =====================================================================
# 2. DIAGRAMA DE CLASES DEL MOTOR (modulos NASM)
# =====================================================================
d = Diagrama("clases_motor", 1260, 900)
mn = d.clase("main.asm", [
    "- argc_val : resq 1", "- argv_ptr : resq 1", "- epocas : resq 1", "- continuo : resb 1",
    "- version : db = 1", "- max_epocas : dw = 2000", "- tolerancia : dd = 1e-6", "- max_ciclos : dq",
], [
    "+ _start()", "- modo_consola()", "- modo_json(M, B, ALFA, EPOCAS)", "- modo_bench(EPOCAS)",
    "- mostrar_estado()", "- pedir_tecla()", "- argumento(rcx) : rax", "- valores_defecto()",
], 420, 0, 360, MARINO and ("#dae8fc", "#14213d"), "módulo principal")
nc = d.clase("nucleo.asm", [
    "- datos_x : dd[5] = {0,1,2,3,4}", "+ peso_w : resd 1      (XMM1)", "+ sesgo_b : resd 1     (XMM2)",
    "+ alfa : resd 1        (XMM4)", "+ m_obj : resd 1", "+ b_obj : resd 1", "+ mse : resd 1",
], ["+ reiniciar_modelo()", "+ entrenar_epoca()"], 0, 540, 330, ROJO, "módulo")
ie = d.clase("ieee754.asm", [
    "- c_azul : db   (signo)", "- c_rojo : db   (exponente)", "- c_verde : db  (mantisa)",
], ["+ decodificar_ieee(xmm0) : eax,ebx,ecx,edx", "+ imprimir_ieee_color(xmm0)"], 370, 540, 340, MORADO, "módulo")
sa = d.clase("salida.asm", [
    "- buf_num : resb 32", "- buf_frac : resb 16", "- buf_bits : resb 64", "- pot10_d : dq[10]",
], ["+ imprimir(rsi, rdx)", "+ imprimir_cz(rsi)", "+ imprimir_entero(rax)", "+ imprimir_decimal(xmm0, edi)",
    "+ imprimir_bits(edi, ecx)"], 770, 540, 290, AMARILLO, "módulo")
si = d.clase("sistema.asm", ["- tiempo : resq 2   (timespec)"], [
    "+ leer_ciclos() : rax", "+ leer_ns() : rax", "+ leer_linea(rsi, rdx) : rax", "+ texto_a_entero(rsi) : rax",
    "+ limitar(rax, rdi, rsi) : rax", "+ salir(edi)",
], 1110, 540, 280, VERDE, "módulo")
dep = "dashed=1;endArrow=open;endFill=0;"
d.flecha(mn, nc, "«usa»", estilo=dep, salida=(0.1, 1), entrada=(0.5, 0), puntos=[(456, 450), (165, 450)])
d.flecha(mn, ie, "«usa»", estilo=dep, salida=(0.3, 1), entrada=(0.5, 0), puntos=[(528, 480), (540, 480)])
d.flecha(mn, sa, "«usa»", estilo=dep, salida=(0.65, 1), entrada=(0.5, 0), puntos=[(654, 470), (915, 470)])
d.flecha(mn, si, "«usa»", estilo=dep, salida=(0.9, 1), entrada=(0.5, 0), puntos=[(744, 440), (1250, 440)])
d.flecha(ie, sa, "«usa»", estilo=dep, salida=(1, 0.75), entrada=(0, 0.75))
d.guardar()

# =====================================================================
# 3. DIAGRAMA DE CLASES DE LA PLATAFORMA (web + puente + datos)
# =====================================================================
d = Diagrama("clases_plataforma", 1500, 1150)
# fila 1: pagina principal
ini = d.clase("Inicio (page.js)", ["- activa : string", "- SECCIONES : Seccion[4]"], ["+ render()"], 560, 0, 260, AZUL,
              "componente")
# fila 2: secciones
en = d.clase("Entrenar", ["- m, b, alfa : number", "- epocas : number", "- datos : RespuestaEntrenar",
                          "- indice : number", "- reproduciendo : bool"],
             ["+ entrenar(evento)", "- reproducir()"], 0, 210, 290, AZUL, "componente")
lab = d.clase("Laboratorio", ["- bits : string[32]", "- texto : string"],
              ["+ escribirNumero(evento)", "+ invertir(i)"], 340, 210, 270, AZUL, "componente")
vel = d.clase("Velocidad", ["- epocas : number", "- resultado : Benchmark"], ["+ medir()"], 660, 210, 260, AZUL,
              "componente")
his = d.clase("Historial", ["- entrenamientos : Entrenamiento[]", "- benchmarks : Benchmark[]", "- estado : string"],
              ["+ cargar()"], 970, 210, 330, AZUL, "componente")
# fila 3: componentes reutilizables y utilidades
rb = d.clase("RegistroBits", ["- nombre : string", "- bits : string", "- anterior : string"],
             ["+ campoDe(i) : string"], 0, 520, 250, ("#ffffff", "#6c8ebf"), "componente")
gr = d.clase("Grafica", ["- titulo : string", "- series : Serie[]", "- log : bool"],
             ["- reducir(puntos)", "- marcasLineales(min, max)"], 280, 520, 270, ("#ffffff", "#6c8ebf"), "componente")
ie = d.clase("ieee754.js", ["(funciones puras)"], ["+ bitsDeFloat(n) : string", "+ floatDeBits(bits) : number",
                                                  "+ decodificar(bits) : Campos"], 580, 520, 290, ("#ffffff", "#6c8ebf"),
             "utilidad")
sb = d.clase("supabase.js", ["- url : env", "- clave anon : env"], ["+ supabase : Cliente"], 1040, 520, 260,
             ("#ffffff", "#6c8ebf"), "utilidad")
# fila 4: servidor
rut = d.clase("Rutas API (Vercel)", ["- MOTOR_URL : env", "- MOTOR_TOKEN : env"],
              ["+ POST /api/entrenar", "+ POST /api/bench", "+ llamarMotor(ruta, cuerpo)"], 300, 790, 290, NARANJA,
              "servidor")
pu = d.clase("ServidorPuente (servidor.js)", ["- PUERTO : 3001", "- TOKEN : string", "- enCurso : number"],
             ["+ GET /salud", "+ POST /entrenar", "+ POST /bench", "- verificarToken()", "- limitarCarga()",
              "- ejecutarMotor(args)", "- registrar(tabla, fila)"], 660, 790, 300, NARANJA, "servidor")
# datos
re = d.clase("ResultadoEpoca", ["+ epoca : int", "+ w, b : float", "+ mse : float", "+ bits_w, bits_b : string",
                                "+ ciclos : int"], [], 0, 790, 250, AMARILLO, "dato")
ent = d.clase("Entrenamiento", ["+ id : bigint", "+ creado_en : timestamptz", "+ m, b, alfa : real",
                                "+ epocas : int", "+ w_final, b_final : real", "+ mse_final : double",
                                "+ ciclos_total, ns_total : bigint"], [], 1040, 750, 300, VERDE, "tabla")
ben = d.clase("Benchmark", ["+ id : bigint", "+ creado_en : timestamptz", "+ epocas : int",
                            "+ iteraciones : int", "+ ciclos, ns_total : bigint"], [], 1040, 1000, 300, VERDE, "tabla")

comp = "endArrow=diamondThin;endFill=1;endSize=16;"
d.flecha(en, ini, "", estilo=comp, salida=(0.5, 0), entrada=(0.15, 1), puntos=[(145, 160), (599, 160)])
d.flecha(lab, ini, "", estilo=comp, salida=(0.5, 0), entrada=(0.38, 1), puntos=[(475, 175), (659, 175)])
d.flecha(vel, ini, "", estilo=comp, salida=(0.5, 0), entrada=(0.62, 1), puntos=[(790, 175), (721, 175)])
d.flecha(his, ini, "", estilo=comp, salida=(0.5, 0), entrada=(0.85, 1), puntos=[(1135, 160), (781, 160)])
dep = "dashed=1;endArrow=open;endFill=0;"
d.flecha(en, rb, "«usa»", estilo=dep, salida=(0.25, 1), entrada=(0.29, 0))
d.flecha(en, gr, "«usa»", estilo=dep, salida=(0.85, 1), entrada=(0.25, 0), puntos=[(246, 470), (347, 470)])
d.flecha(lab, rb, "«usa»", estilo=dep, salida=(0.1, 1), entrada=(0.85, 0), puntos=[(367, 495), (212, 495)])
d.flecha(lab, ie, "«usa»", estilo=dep, salida=(0.75, 1), entrada=(0.35, 0), puntos=[(542, 490), (681, 490)])
d.flecha(his, sb, "«usa»", estilo=dep, salida=(0.3, 1), entrada=(0.5, 0), puntos=[(1069, 490), (1170, 490)])
d.flecha(en, rut, "fetch", estilo=dep, salida=(0, 0.6), entrada=(0, 0.3), puntos=[(-25, 330), (-25, 760), (270, 760), (270, 836)])
d.flecha(vel, rut, "fetch", estilo=dep, salida=(0.85, 1), entrada=(0.8, 0), puntos=[(881, 465), (930, 465), (930, 740), (532, 740)])
d.flecha(rut, pu, "HTTP + Bearer", estilo=dep, salida=(1, 0.4), entrada=(0, 0.25))
d.flecha(pu, ent, "registra", estilo=dep, salida=(1, 0.3), entrada=(0, 0.35))
d.flecha(pu, ben, "registra", estilo=dep, salida=(1, 0.8), entrada=(0, 0.5))
d.flecha(sb, ent, "lee", estilo=dep, salida=(0.5, 1), entrada=(0.43, 0))
d.flecha(rut, re, "1..* (JSON)", estilo="endArrow=open;endFill=0;", salida=(0, 0.75), entrada=(1, 0.5))
d.guardar()

# =====================================================================
# 4. MODELO DE DATOS (Supabase)
# =====================================================================
d = Diagrama("modelo_datos", 1100, 620)


def tabla(dg, nombre, columnas, x, y, w, color=VERDE):
    f, b = color
    i = dg._id()
    h = 34 + 26 * len(columnas)
    est = (f"shape=table;startSize=34;container=1;collapsible=0;childLayout=tableLayout;fixedRows=1;"
           f"rowLines=0;fontStyle=1;align=center;resizeLast=1;html=1;fillColor={f};strokeColor={b};"
           f"fontSize=14;strokeWidth=1.5;{FUENTE}")
    dg.celdas.append(f'<mxCell id="{i}" value="{nombre}" style="{est}" vertex="1" parent="1">'
                     f'<mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry"/></mxCell>')
    yy = 34
    for clave, col, tipo in columnas:
        fila = dg.nodo("", 0, yy, w, 26, "shape=tableRow;horizontal=0;startSize=0;swimlaneHead=0;swimlaneBody=0;"
                                         "fillColor=#ffffff;collapsible=0;dropTarget=0;points=[[0,0.5],[1,0.5]];"
                                         "portConstraint=eastwest;top=0;left=0;right=0;bottom=0;html=1;", i)
        dg.nodo(clave, 0, 0, 40, 26, "shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;bottom=0;"
                                    "right=0;fontStyle=1;overflow=hidden;html=1;fontSize=11;", fila)
        dg.nodo(f"<span style='font-family:Courier New'>{col}</span>", 40, 0, w - 170, 26,
                "shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;bottom=0;right=0;align=left;"
                "spacingLeft=6;overflow=hidden;html=1;fontSize=12;", fila)
        dg.nodo(f"<span style='color:#555555'>{tipo}</span>", w - 130, 0, 130, 26,
                "shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;bottom=0;right=0;align=left;"
                "spacingLeft=6;overflow=hidden;html=1;fontSize=12;", fila)
        yy += 26
    return i


te = tabla(d, "entrenamientos", [
    ("PK", "id", "bigint identity"), ("", "creado_en", "timestamptz"), ("", "m", "real"), ("", "b", "real"),
    ("", "alfa", "real"), ("", "epocas", "integer"), ("", "w_final", "real"), ("", "b_final", "real"),
    ("", "mse_final", "double precision"), ("", "ciclos_total", "bigint"), ("", "ns_total", "bigint"),
], 330, 20, 380)
tb = tabla(d, "benchmarks", [
    ("PK", "id", "bigint identity"), ("", "creado_en", "timestamptz"), ("", "epocas", "integer"),
    ("", "iteraciones", "integer"), ("", "ciclos", "bigint"), ("", "ns_total", "bigint"),
], 330, 380, 380)
pw = d.caja("<b>Servidor puente</b><br>(AWS EC2)<br><span style='font-size:11px'>clave service_role</span>",
            20, 220, 200, 90, NARANJA)
ww = d.caja("<b>Página web</b><br>(Vercel)<br><span style='font-size:11px'>clave anon</span>", 840, 220, 200, 90, AZUL)
d.flecha(pw, te, "INSERT", entrada=(0, 0.3), salida=(0.5, 0), puntos=[(120, 120)])
d.flecha(pw, tb, "INSERT", entrada=(0, 0.4), salida=(0.5, 1), puntos=[(120, 450)])
d.flecha(te, ww, "SELECT", salida=(1, 0.3), entrada=(0.5, 0), puntos=[(940, 120)], estilo="dashed=1;")
d.flecha(tb, ww, "SELECT", salida=(1, 0.4), entrada=(0.5, 1), puntos=[(940, 450)], estilo="dashed=1;")
d.caja("<b>Políticas RLS</b><br>anon, authenticated → SELECT (using true)<br>service_role → omite RLS (escritura)<br>"
       "Índices por creado_en DESC", 760, 470, 300, 100, ("#ffffff", "#82b366"), "align=left;spacingLeft=10;dashed=1;")
d.guardar()

# =====================================================================
# 5. DIAGRAMA DE FLUJO DEL MODO CONSOLA (fiel a main.asm)
# =====================================================================
SOMBRA = "shadow=1;"
def est_term(c=VERDE):
    return f"ellipse;whiteSpace=wrap;html=1;fillColor={c[0]};strokeColor={c[1]};strokeWidth=2;fontSize=14;fontStyle=1;{FUENTE}{SOMBRA}"
def est_proc(c=AZUL):
    return f"rounded=1;arcSize=10;whiteSpace=wrap;html=1;fillColor={c[0]};strokeColor={c[1]};strokeWidth=1.5;fontSize=13;{FUENTE}{SOMBRA}"
def est_sub(c=ROJO):
    return f"shape=process;whiteSpace=wrap;html=1;fillColor={c[0]};strokeColor={c[1]};strokeWidth=1.5;fontSize=13;{FUENTE}{SOMBRA}"
def est_deci(c=NARANJA):
    return f"rhombus;whiteSpace=wrap;html=1;fillColor={c[0]};strokeColor={c[1]};strokeWidth=1.5;fontSize=12;{FUENTE}{SOMBRA}"
def est_io(c=AMARILLO):
    return f"shape=parallelogram;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fixedSize=1;fillColor={c[0]};strokeColor={c[1]};strokeWidth=1.5;fontSize=13;{FUENTE}{SOMBRA}"
EST_UNION = "ellipse;html=1;fillColor=#333333;strokeColor=#333333;"
EST_NOTA = f"rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#9aa5b8;dashed=1;fontSize=11;fontFamily=Courier New;align=left;spacingLeft=8;"
SIN_PUNTA = "endArrow=none;"

d = Diagrama("flujo_entrenamiento", 1000, 1560)
cx, W = 470, 330
caja = lambda txt, y, h, est, w=W: d.nodo(txt, cx - w // 2, y, w, h, est)
inicio = caja("Inicio (modo consola)", 0, 56, est_term(), 220)
p1 = caja("<b>valores_defecto</b><br>m = 2.5 · b = 1.0 · α = 0.01", 100, 64, est_proc())
p2 = caja("<b>reiniciar_modelo</b><br>W = B = 0 (xorps) · continuo = 0", 206, 64, est_proc())
p3 = caja("<b>t0 ← RDTSC</b><br>entrenar_epoca (Figura del bucle interno)<br>ciclos ← RDTSC − t0 · época ← época + 1", 314, 96, est_sub(), 380)
d1 = caja("¿continuo = 1?", 456, 104, est_deci(), 210)
io1 = caja("<b>mostrar_estado</b><br>W, B, MSE, bits IEEE 754 de XMM1 y XMM2,<br>complemento a 2 y ciclos (colores ANSI)", 610, 84, est_io(), 400)
io2 = caja("<b>pedir_tecla</b> (sys_read)", 744, 60, est_io(), 280)
d2 = caja("¿Tecla?", 846, 100, est_deci(), 170)
salir = d.nodo("Salir<br>(sys_exit)", 120, 866, 170, 60, est_term(ROJO))
cont = d.nodo("continuo ← 1", 690, 866, 170, 60, est_proc(GRIS))
union = d.nodo("", cx - 7, 1000, 14, 14, EST_UNION)
d3 = caja("¿MSE &lt; tolerancia?<br><font style='font-size:11px'>comiss · jb</font>", 1050, 124, est_deci(), 250)
d4 = caja("¿época &lt; 2000?<br><font style='font-size:11px'>cmp · jl</font>", 1224, 124, est_deci(), 250)
io3 = caja("<b>mostrar_estado</b> final<br>y total de épocas", 1400, 70, est_io(), 320)
fin = caja("Fin", 1504, 52, est_term(ROJO), 180)

d.flecha(inicio, p1); d.flecha(p1, p2); d.flecha(p2, p3); d.flecha(p3, d1)
d.flecha(d1, io1, "No"); d.flecha(io1, io2); d.flecha(io2, d2)
d.flecha(d2, salir, "q", salida=(0, 0.5), entrada=(1, 0.5))
d.flecha(d2, cont, "r", salida=(1, 0.5), entrada=(0, 0.5))
d.flecha(d2, union, "ENTER", estilo=SIN_PUNTA, entrada=(0.5, 0))
d.flecha(cont, union, "", estilo=SIN_PUNTA, salida=(0.5, 1), entrada=(1, 0.5), puntos=[(775, 1007)])
d.flecha(d1, union, "Sí", estilo=SIN_PUNTA, salida=(1, 0.5), entrada=(1, 0.5), puntos=[(940, 508), (940, 1007)], pos=-0.85)
d.flecha(union, d3)
d.flecha(d3, d4, "No")
d.flecha(d3, io3, "Sí", salida=(1, 0.5), entrada=(1, 0.5), puntos=[(800, 1112), (800, 1435)])
d.flecha(d4, io3, "No")
d.flecha(d4, p3, "Sí (siguiente época)", salida=(0, 0.5), entrada=(0, 0.5), puntos=[(70, 1286), (70, 362)], pos=-0.82)
d.flecha(io3, fin)
d.guardar()

# =====================================================================
# 5b. DIAGRAMA DE FLUJO DE entrenar_epoca (nucleo.asm), con instrucciones
# =====================================================================
d = Diagrama("flujo_epoca", 1060, 1500)
cx, W = 330, 360
caja = lambda txt, y, h, est, w=W: d.nodo(txt, cx - w // 2, y, w, h, est)
pasos = []
e0 = caja("entrenar_epoca", 0, 54, est_term(), 220)
e1 = caja("Guardar RCX y RSI en la pila", 96, 56, est_proc(GRIS))
e2 = caja("<b>Cargar el modelo en registros</b><br>XMM1 ← W · XMM2 ← B · XMM4 ← α<br>XMM8 ← 0 (suma de errores²)", 194, 84, est_proc())
e3 = caja("<b>Preparar el recorrido</b><br>RSI ← dirección de datos_x · RCX ← 0", 320, 64, est_proc())
e4 = caja("<b>Leer el ejemplo i</b><br>XMM0 ← X[i]", 428, 64, est_proc(MORADO))
e5 = caja("<b>Salida deseada</b><br>XMM5 ← m·X + b", 534, 64, est_proc(MORADO))
e6 = caja("<b>Forward pass</b><br>XMM3 ← X·W + B  (Ŷ)", 640, 64, est_proc(ROJO))
e7 = caja("<b>Error y su cuadrado</b><br>XMM6 ← Y − Ŷ · XMM8 ← XMM8 + Error²", 746, 64, est_proc(ROJO))
e8 = caja("<b>Descenso de gradiente</b><br>B ← B + α·Error<br>W ← W + α·Error·X", 852, 84, est_proc(VERDE))
e9 = caja("RCX ← RCX + 1", 978, 50, est_proc(GRIS))
e10 = caja("¿RCX &lt; 5?", 1070, 104, est_deci(), 200)
e11 = caja("<b>Guardar resultados</b><br>[peso_w] ← XMM1 · [sesgo_b] ← XMM2<br>[mse] ← XMM8 / 5", 1218, 84, est_proc())
e12 = caja("Recuperar RSI y RCX de la pila", 1344, 56, est_proc(GRIS))
e13 = caja("ret", 1442, 50, est_term(ROJO), 160)
seq = [e0, e1, e2, e3, e4, e5, e6, e7, e8, e9, e10]
for a, b in zip(seq, seq[1:]):
    d.flecha(a, b)
d.flecha(e10, e11, "No"); d.flecha(e11, e12); d.flecha(e12, e13)
d.flecha(e10, e4, "Sí", salida=(0, 0.5), entrada=(0, 0.5), puntos=[(60, 1122), (60, 460)], pos=-0.9)
# notas con la instrucción NASM de cada paso (columna derecha)
notas = [
    (e1, "push rcx\npush rsi"),
    (e2, "movss xmm1, [peso_w]\nmovss xmm2, [sesgo_b]\nmovss xmm4, [alfa]\nxorps xmm8, xmm8"),
    (e3, "lea rsi, [datos_x]\nxor rcx, rcx"),
    (e4, "movss xmm0, [rsi + rcx*4]"),
    (e5, "movss xmm5, [m_obj]\nmulss xmm5, xmm0\naddss xmm5, [b_obj]"),
    (e6, "movss xmm3, xmm0\nmulss xmm3, xmm1\naddss xmm3, xmm2"),
    (e7, "movss xmm6, xmm5 / subss xmm6, xmm3\nmovss xmm9, xmm6 / mulss xmm9, xmm6\naddss xmm8, xmm9"),
    (e8, "movss xmm7, xmm4 / mulss xmm7, xmm6\naddss xmm2, xmm7\nmulss xmm7, xmm0 / addss xmm1, xmm7"),
    (e9, "inc rcx"),
    (e10, "cmp rcx, N_DATOS\njl .bucle"),
    (e11, "movss [peso_w], xmm1\nmovss [sesgo_b], xmm2\ndivss xmm8, [n_datos_f]\nmovss [mse], xmm8"),
    (e12, "pop rsi\npop rcx"),
]
alturas = {e1: (96, 56), e2: (194, 84), e3: (320, 64), e4: (428, 64), e5: (534, 64), e6: (640, 64), e7: (746, 64),
           e8: (852, 84), e9: (978, 50), e10: (1070, 104), e11: (1218, 84), e12: (1344, 56)}
for nodo, txt in notas:
    y, h = alturas[nodo]
    lineas = txt.count("\n") + 1
    hn = max(h, 18 * lineas + 14)
    n = d.nodo(txt.replace("\n", "<br>"), 610, y + h / 2 - hn / 2, 420, hn, EST_NOTA)
    d.flecha(nodo, n, "", estilo="endArrow=none;dashed=1;strokeColor=#9aa5b8;strokeWidth=1;",
             salida=(1, 0.5), entrada=(0, 0.5))
d.guardar()

# =====================================================================
# 5c. MODOS DE EJECUCIÓN (despacho de main.asm)
# =====================================================================
d = Diagrama("flujo_modos", 1240, 1020)
cx = 620
ini = d.nodo("Inicio (_start)", cx - 110, 0, 220, 54, est_term())
leer = d.nodo("Leer argc y argv<br>desde la pila", cx - 140, 96, 280, 62, est_io())
q1 = d.nodo("¿argc = 1?", cx - 100, 200, 200, 104, est_deci())
q2 = d.nodo("¿Primera letra<br>de argv[1]?", cx - 110, 360, 220, 120, est_deci())
cons = d.nodo("<b>Modo consola</b><br>(Figura del modo consola)", 60, 222, 260, 62, est_sub(AZUL))
# columna json (izquierda), bench (centro), uso (derecha)
xj, xb, xu, wcol = 60, cx - 150, 900, 300
j1 = d.nodo("<b>Modo JSON</b><br>si faltan argumentos → uso", xj, 540, wcol, 64, est_proc(MORADO))
j2 = d.nodo("texto_a_entero + limitar<br>m, b en milésimas · α en millonésimas<br>cvtsi2ss · divss", xj, 646, wcol, 84, est_proc(MORADO))
j3 = d.nodo("reiniciar_modelo y, por cada época:<br>entrenar_epoca + RDTSC", xj, 772, wcol, 70, est_sub())
j4 = d.nodo("Imprimir una línea JSON por época<br>y el resumen final", xj, 884, wcol, 70, est_io())
b1 = d.nodo("<b>Modo bench</b><br>si faltan argumentos → uso", xb, 540, wcol, 64, est_proc(VERDE))
b2 = d.nodo("valores_defecto<br>reiniciar_modelo", xb, 646, wcol, 64, est_proc(VERDE))
b3 = d.nodo("t0 ← RDTSC · N × entrenar_epoca<br>sin imprimir · ciclos ← RDTSC − t0", xb, 752, wcol, 70, est_sub())
b4 = d.nodo("Imprimir épocas, ciclos<br>y nanosegundos (JSON)", xb, 864, wcol, 70, est_io())
u1 = d.nodo("<b>Otro</b><br>Mostrar el modo de uso", xu, 540, wcol, 64, est_io())
fin = d.nodo("Fin (sys_exit)", xu + 40, 869, 220, 60, est_term(ROJO))
d.flecha(ini, leer); d.flecha(leer, q1)
d.flecha(q1, cons, "Sí", salida=(0, 0.5), entrada=(1, 0.5))
d.flecha(q1, q2, "No")
d.flecha(q2, j1, "'j'", salida=(0, 0.5), entrada=(0.5, 0), puntos=[(xj + wcol / 2, 420)])
d.flecha(q2, b1, "'b'", salida=(0.5, 1), entrada=(0.5, 0))
d.flecha(q2, u1, "otra", salida=(1, 0.5), entrada=(0.5, 0), puntos=[(xu + wcol / 2, 420)])
d.flecha(j1, j2); d.flecha(j2, j3); d.flecha(j3, j4)
d.flecha(b1, b2); d.flecha(b2, b3); d.flecha(b3, b4)
d.flecha(u1, fin)
d.flecha(j4, fin, "", salida=(0.5, 1), entrada=(0.5, 1), puntos=[(xj + wcol / 2, 990), (xu + 150, 990)])
d.flecha(b4, fin, "", salida=(1, 0.5), entrada=(0, 0.5))
d.guardar()

# =====================================================================
# 6. DIAGRAMA DE SECUENCIA (entrenar desde el celular)
# =====================================================================
d = Diagrama("secuencia_entrenar", 1300, 820)
part = [("Usuario", GRIS), ("Página web\n(navegador)", AZUL), ("API Route\n(Vercel)", AZUL),
        ("Servidor puente\n(EC2)", NARANJA), ("Motor NASM\n(EC2)", ROJO), ("Supabase", VERDE)]
xs = []
for k, (nom, col) in enumerate(part):
    x = 20 + k * 210
    d.caja("<b>" + nom.replace("\n", "</b><br>") + ("</b>" if "\n" not in nom else ""), x, 0, 170, 56, col)
    xs.append(x + 85)
    d.linea(x + 85, 56, x + 85, 790, "", "endArrow=none;dashed=1;strokeColor=#888888;strokeWidth=1;")
act = lambda k, y1, y2, c: d.nodo("", xs[k] - 7, y1, 14, y2 - y1, f"rounded=0;html=1;fillColor={c[0]};strokeColor={c[1]};")
act(1, 100, 760, AZUL)
act(2, 170, 690, AZUL)
act(3, 240, 620, NARANJA)
act(4, 340, 460, ROJO)
act(5, 520, 580, VERDE)
msgs = [
    (0, 1, 100, "1. Elige m, b, α, épocas y presiona «Entrenar»", ""),
    (1, 2, 170, "2. POST /api/entrenar {m, b, alfa, epocas}", ""),
    (2, 3, 240, "3. POST /entrenar + Authorization: Bearer", ""),
    (3, 3, 290, "4. verificarToken()<br>limitarCarga() · rangos", "self"),
    (3, 4, 340, "5. execFile(./deepasm64 json M B ALFA EPOCAS)", ""),
    (4, 4, 390, "6. entrenar_epoca() × N<br>(SSE, RDTSC)", "self"),
    (4, 3, 460, "7. N líneas JSON (w, b, mse, bits, ciclos)", "dashed=1;endArrow=open;"),
    (3, 5, 520, "8. INSERT entrenamientos (service_role)", ""),
    (5, 3, 580, "9. OK", "dashed=1;endArrow=open;"),
    (3, 2, 620, "10. {parametros, epocas[], resumen}", "dashed=1;endArrow=open;"),
    (2, 1, 690, "11. JSON", "dashed=1;endArrow=open;"),
    (1, 0, 760, "12. Registros XMM animados y gráficas", "dashed=1;endArrow=open;"),
]
for a, b, y, txt, est in msgs:
    if est == "self":
        x0 = xs[a] + 7
        i = d._id()
        d.celdas.append(
            f'<mxCell id="{i}" value="" style="html=1;endArrow=block;endFill=1;strokeWidth=1.5;strokeColor=#333333;" '
            f'edge="1" parent="1"><mxGeometry relative="1" as="geometry">'
            f'<mxPoint x="{x0}" y="{y - 14}" as="sourcePoint"/><mxPoint x="{x0}" y="{y + 14}" as="targetPoint"/>'
            f'<Array as="points"><mxPoint x="{x0 + 40}" y="{y - 14}"/><mxPoint x="{x0 + 40}" y="{y + 14}"/></Array>'
            f'</mxGeometry></mxCell>')
        d.texto(txt, x0 + 48, y - 14, 200, 28, "align=left;fillColor=#ffffff;fontSize=12;")
    else:
        x1 = xs[a] + (7 if b > a else -7)
        x2 = xs[b] + (-7 if b > a else 7)
        d.linea(x1, y, x2, y, txt, est + "verticalAlign=bottom;")
d.guardar()

# =====================================================================
# 7. CASOS DE USO
# =====================================================================
d = Diagrama("casos_uso", 1100, 720)
actor = f"shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;strokeWidth=1.5;fontSize=13;fontStyle=1;{FUENTE}"
a1 = d.nodo("Jurado / visitante", 30, 230, 40, 80, actor)
a2 = d.nodo("Expositor del equipo", 30, 560, 40, 80, actor)
d.nodo("Sistema DeepAsm 64", 200, 10, 820, 690,
       f"rounded=1;arcSize=2;whiteSpace=wrap;html=1;fillColor=#fafafa;strokeColor=#14213d;strokeWidth=2;verticalAlign=top;fontStyle=1;fontSize=15;{FUENTE}")
uc = lambda t, x, y, c=AZUL: d.nodo(t, x, y, 220, 70, f"ellipse;whiteSpace=wrap;html=1;fillColor={c[0]};strokeColor={c[1]};strokeWidth=1.5;fontSize=13;{FUENTE}")
u1 = uc("Entrenar la neurona", 260, 60)
u2 = uc("Configurar función objetivo (m, b, α, épocas)", 640, 40)
u3 = uc("Ver registros XMM bit a bit", 640, 140)
u4 = uc("Reproducir y recorrer épocas", 640, 240)
u5 = uc("Explorar el formato IEEE 754", 260, 230)
u6 = uc("Medir velocidad con RDTSC", 260, 470, MORADO)
u7 = uc("Consultar historial", 260, 350, VERDE)
u8 = uc("Demostrar en consola (paso a paso / continuo)", 260, 590, ROJO)
u9 = uc("Ver complemento a 2", 640, 590, ROJO)
u10 = uc("Guardar resultado en Supabase", 640, 410, VERDE)
for u in (u1, u5, u6, u7):
    d.flecha(a1, u, "", estilo="edgeStyle=none;endArrow=none;")
for u in (u8, u6):
    d.flecha(a2, u, "", estilo="edgeStyle=none;endArrow=none;")
inc = "edgeStyle=none;dashed=1;endArrow=open;endFill=0;"
d.flecha(u1, u2, "«include»", estilo=inc)
d.flecha(u1, u3, "«include»", estilo=inc)
d.flecha(u1, u4, "«extend»", estilo=inc)
d.flecha(u1, u10, "«include»", estilo=inc)
d.flecha(u6, u10, "«include»", estilo=inc)
d.flecha(u8, u9, "«include»", estilo=inc)
d.guardar()

# =====================================================================
# 8. DIAGRAMA DE DESPLIEGUE
# =====================================================================
d = Diagrama("despliegue", 1200, 640)
nodo3d = lambda t, x, y, w, h, c: d.nodo(t, x, y, w, h,
                                         f"shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.05;darkOpacity2=0.1;size=14;"
                                         f"fillColor={c[0]};strokeColor={c[1]};strokeWidth=1.5;verticalAlign=top;fontSize=13;spacingTop=6;{FUENTE}")
n1 = nodo3d("<b>«dispositivo»</b><br>Celular o PC", 0, 200, 190, 170, GRIS)
d.caja("Navegador web", 20, 270, 150, 50, ("#ffffff", "#666666"))
n2 = nodo3d("<b>«nube» Vercel</b>", 260, 180, 250, 210, AZUL)
d.caja("Next.js (página + API Routes)", 280, 240, 210, 50, ("#ffffff", "#6c8ebf"))
d.caja("Variables: MOTOR_URL, MOTOR_TOKEN,<br>SUPABASE_URL, ANON_KEY", 280, 305, 210, 60, ("#ffffff", "#6c8ebf"), "fontSize=11;")
n3 = nodo3d("<b>«servidor» AWS EC2</b><br>Ubuntu 24.04 · x86-64", 590, 120, 300, 330, NARANJA)
d.caja("pm2", 610, 200, 260, 40, ("#ffffff", "#d79b00"))
d.caja("servidor.js (Node.js, puerto 3001)", 610, 255, 260, 50, ("#ffffff", "#d79b00"))
d.caja("deepasm64 (ELF64, NASM + ld)", 610, 320, 260, 50, ("#ffffff", "#b85450"))
d.caja("Security Group: 22 (SSH), 3001", 610, 385, 260, 45, ("#ffffff", "#666666"), "fontSize=11;")
n4 = nodo3d("<b>«nube» Supabase</b>", 1000, 180, 210, 210, VERDE)
d.caja("PostgreSQL<br>entrenamientos<br>benchmarks<br>RLS", 1015, 240, 170, 110, ("#ffffff", "#82b366"))
n5 = nodo3d("<b>«repositorio» GitHub</b><br>deepasm64", 590, 520, 300, 100, MORADO)
d.flecha(n1, n2, "HTTPS", estilo="edgeStyle=none;", salida=(1, 0.55), entrada=(0, 0.55))
d.flecha(n2, n3, "HTTP :3001", estilo="edgeStyle=none;", salida=(1, 0.55), entrada=(0, 0.5))
d.flecha(n3, n4, "HTTPS<br>(service_role)", estilo="edgeStyle=none;verticalAlign=bottom;labelBackgroundColor=none;", salida=(1, 0.5), entrada=(0, 0.55))
d.flecha(n2, n4, "HTTPS (anon)", estilo="dashed=1;", salida=(0.5, 0), entrada=(0.5, 0), puntos=[(385, 70), (1105, 70)])
d.flecha(n5, n2, "despliegue automático", estilo="dashed=1;", salida=(0, 0.5), entrada=(0.5, 1), puntos=[(385, 570)])
d.flecha(n5, n3, "git pull + make", estilo="dashed=1;", salida=(0.5, 0), entrada=(0.5, 1))
d.guardar()

print("diagramas generados:", sorted(os.listdir(SALIDA)))

# =====================================================================
# 9. MAPA DE MEMORIA DEL MOTOR (.data y .bss, little endian)
# =====================================================================
d = Diagrama("mapa_memoria", 1320, 760)
CEL = "rounded=0;whiteSpace=wrap;html=1;fontFamily=Courier New;fontSize=12;strokeColor=#5b6b82;strokeWidth=1;"
def fila_mem(y, x0, direccion, bytes4, nombre, valor, color, alto=30):
    d.nodo(direccion, x0, y, 170, alto, CEL + "fillColor=#ffffff;")
    for k, b in enumerate(bytes4):
        d.nodo(b, x0 + 170 + 52 * k, y, 52, alto, CEL + f"fillColor={color[0]};")
    d.nodo(nombre, x0 + 378, y, 120, alto, CEL + "fillColor=#ffffff;align=left;spacingLeft=6;fontStyle=1;")
    d.nodo(valor, x0 + 498, y, 100, alto, CEL + "fillColor=#ffffff;fontFamily=Helvetica;")
# encabezados
for x0, titulo, color in [(20, "section .data — desde 0x403010", AZUL), (700, "section .bss — desde 0x407030", VERDE)]:
    d.nodo(f"<b>{titulo}</b>", x0, 0, 598, 36, f"rounded=1;html=1;fillColor={color[1]};strokeColor={color[1]};fontColor=#ffffff;fontSize=14;{FUENTE}")
    cab = "rounded=0;html=1;fillColor=#eef1f6;strokeColor=#5b6b82;fontSize=12;fontStyle=1;" + FUENTE
    d.nodo("Dirección", x0, 46, 170, 28, cab)
    for k in range(4):
        d.nodo(f"+{k}", x0 + 170 + 52 * k, 46, 52, 28, cab)
    d.nodo("Variable", x0 + 378, 46, 120, 28, cab)
    d.nodo("Valor", x0 + 498, 46, 100, 28, cab)
datos = [("0x403010", ["00", "00", "00", "00"], "datos_x[0]", "0.0"),
         ("0x403014", ["00", "00", "80", "3F"], "datos_x[1]", "1.0"),
         ("0x403018", ["00", "00", "00", "40"], "datos_x[2]", "2.0"),
         ("0x40301C", ["00", "00", "40", "40"], "datos_x[3]", "3.0"),
         ("0x403020", ["00", "00", "80", "40"], "datos_x[4]", "4.0"),
         ("0x403024", ["00", "00", "A0", "40"], "n_datos_f", "5.0"),
         ("0x403028", ["00", "00", "7A", "44"], "mil_f", "1000.0"),
         ("0x40302C", ["00", "24", "74", "49"], "millon_f", "1000000.0")]
for k, (dr, bs, nom, val) in enumerate(datos):
    fila_mem(84 + 34 * k, 20, dr, bs, nom, val, AZUL)
bss = [("0x407030", ["20", "CB", "42", "3F"], "peso_w", "0.760912"),
       ("0x407034", ["59", "25", "8D", "3E"], "sesgo_b", "0.275676"),
       ("0x407038", ["0A", "D7", "23", "3C"], "alfa", "0.01"),
       ("0x40703C", ["00", "00", "20", "40"], "m_obj", "2.5"),
       ("0x407040", ["00", "00", "80", "3F"], "b_obj", "1.0"),
       ("0x407044", ["D1", "2C", "1D", "42"], "mse", "39.29377")]
for k, (dr, bs, nom, val) in enumerate(bss):
    fila_mem(84 + 34 * k, 700, dr, bs, nom, val, VERDE)
# acceso con base + índice*escala
d.nodo("<b>RSI = 0x403010</b> (lea rsi, [datos_x])<br>movss xmm0, [rsi + rcx*4]", 20, 380, 360, 56,
       est_proc(MORADO))
for i in range(5):
    t = d.nodo(f"RCX={i} → 0x{0x403010 + 4 * i:X}", 400 + 0 * i, 0, 10, 10, "text;html=1;")
d.celdas = d.celdas[:-5]
d.nodo("RCX = 0 → 0x403010<br>RCX = 1 → 0x403014<br>RCX = 2 → 0x403018<br>RCX = 3 → 0x40301C<br>RCX = 4 → 0x403020",
       400, 372, 220, 110, EST_NOTA.replace("align=left", "align=left"))
# little endian explicado
le = d.nodo("<b>Little endian</b>: 1.0 = 0x3F800000 se guarda<br>con el byte menos significativo primero:<br>"
            "<font face='Courier New'>0x403014: 00 · 0x403015: 00 · 0x403016: 80 · 0x403017: 3F</font>",
            700, 300, 598, 84, est_proc(AMARILLO))
nota_bss = d.nodo("Al cargar el programa toda la sección .bss vale 00.<br>Los valores mostrados son los que deja "
                  "<b>una época</b> de entrenar_epoca.", 700, 400, 598, 60, est_proc(GRIS))
# leyenda IEEE de W final
d.nodo("<b>W final = 0x3F42CB20</b>", 20, 520, 1278, 34, f"rounded=1;html=1;fillColor={MARINO[0]};strokeColor={MARINO[1]};fontColor=#ffffff;fontSize=14;{FUENTE}")
bits = format(0x3F42CB20, "032b")
for k, b in enumerate(bits):
    color = ("#dbe7ff", "#1e5ac8") if k == 0 else (("#fde2e2", "#c82828") if k < 9 else ("#dff3e4", "#1e8c3c"))
    d.nodo(b, 20 + k * 39.9, 564, 39.9, 40, f"rounded=0;html=1;fontFamily=Courier New;fontSize=15;fontStyle=1;fillColor={color[0]};strokeColor={color[1]};")
d.nodo("Signo<br>0 → +", 20, 614, 39.9, 56, "text;html=1;fontSize=11;" + FUENTE)
d.nodo("Exponente 01111110 = 126 → 126 − 127 = −1", 60, 614, 319, 56, "text;html=1;fontSize=12;fontColor=#c82828;" + FUENTE)
d.nodo("Mantisa (23 bits): 1.521824… → W = +1.521824 × 2<sup>−1</sup> = 0.760912", 380, 614, 918, 56, "text;html=1;fontSize=12;fontColor=#1e8c3c;" + FUENTE)
d.guardar()

# =====================================================================
# 10. LA PILA EN entrenar_epoca (call / push / pop / ret)
# =====================================================================
d = Diagrama("pila", 1240, 520)
CELP = "rounded=0;whiteSpace=wrap;html=1;fontFamily=Courier New;fontSize=12;strokeColor=#5b6b82;"
estados = [
    ("1. Antes de call", [], "0x7FFFFFFDE000"),
    ("2. call entrenar_epoca", [("dirección de retorno", ROJO)], "0x7FFFFFFDDFF8"),
    ("3. push rcx · push rsi", [("dirección de retorno", ROJO), ("RCX = 0", AZUL), ("RSI = 0", MORADO)], "0x7FFFFFFDDFE8"),
    ("4. pop rsi · pop rcx · ret", [], "0x7FFFFFFDE000"),
]
dirs = ["0x7FFFFFFDDFF8", "0x7FFFFFFDDFF0", "0x7FFFFFFDDFE8"]
for k, (titulo, celdas, rsp) in enumerate(estados):
    x0 = 20 + k * 305
    d.nodo(f"<b>{titulo}</b>", x0, 0, 280, 40, f"rounded=1;html=1;fillColor={MARINO[0]};strokeColor={MARINO[0]};fontColor=#ffffff;fontSize=13;{FUENTE}")
    d.nodo("direcciones altas ↑", x0, 48, 280, 22, "text;html=1;fontSize=11;fontColor=#666666;" + FUENTE)
    for j in range(3):
        y = 80 + 60 * j
        d.nodo(dirs[j], x0, y, 120, 60, "text;html=1;fontSize=11;fontFamily=Courier New;align=right;spacingRight=6;")
        if j < len(celdas):
            nom, col = celdas[j]
            d.nodo(nom, x0 + 120, y, 160, 60, CELP + f"fillColor={col[0]};")
        else:
            d.nodo("libre", x0 + 120, y, 160, 60, CELP + "fillColor=#ffffff;fontColor=#9aa5b8;dashed=1;")
    tope = len(celdas)
    y_rsp = 80 + 60 * (tope - 1) + 30 if tope else 62
    d.nodo(f"<b>RSP</b> = {rsp}", x0 + 60, 290, 220, 40, est_proc(AMARILLO))
    d.nodo("crece hacia abajo ↓", x0, 336, 280, 22, "text;html=1;fontSize=11;fontColor=#666666;" + FUENTE)
d.nodo("Cada push resta 8 a RSP y escribe 8 bytes; cada pop lee 8 bytes y suma 8. "
       "Por eso entrenar_epoca devuelve RCX y RSI con el mismo valor que tenían antes de llamarla.",
       20, 380, 1195, 56, est_proc(GRIS))
d.guardar()

# =====================================================================
# 11. ALGORITMO DE LA PRUEBA DE ESCRITORIO AUTOMÁTICA (simulador.mjs)
# =====================================================================
d = Diagrama("flujo_simulador", 1260, 1140)
cx, W = 560, 400
caja = lambda txt, y, h, est, w=W: d.nodo(txt, cx - w // 2, y, w, h, est)
s0 = caja("Código NASM del usuario", 0, 56, est_io(), 300)
s1 = caja("<b>ensamblar()</b> · recorrer cada línea", 100, 56, est_proc())
s2 = caja("¿Sección?", 196, 104, est_deci(), 180)
da = d.nodo("<b>.data</b>: convertir cada valor a bytes<br>(enteros, cadenas, reales IEEE 754)<br>y asignar direcciones desde 0x403010", 40, 340, 330, 84, est_proc(AZUL))
bs = d.nodo("<b>.bss</b>: reservar bytes en cero<br>desde 0x407030", cx - 130, 340, 260, 84, est_proc(VERDE))
tx = d.nodo("<b>.text</b>: guardar etiquetas<br>e instrucciones", 760, 340, 300, 84, est_proc(MORADO))
s3 = caja("<b>ejecutar()</b> · PC ← _start o main", 490, 56, est_proc())
s4 = caja("Leer operandos: registro, XMM,<br>memoria [base + índice·escala] o inmediato", 590, 64, est_proc())
s5 = caja("Ejecutar la instrucción y<br>actualizar banderas ZF, SF, CF, OF", 698, 64, est_sub(ROJO))
s6 = caja("Anotar los registros y bytes que cambiaron<br>(nueva casilla en su columna)", 806, 64, est_proc(AMARILLO))
s7 = caja("¿Fin?<br><font style='font-size:11px'>syscall 60 · ret final</font>", 910, 116, est_deci(), 220)
s8 = d.nodo("<b>Armar las hojas</b><br>filas = bytes declarados<br>columnas = registros usados<br>paginar si no caben", 920, 640, 300, 110, est_proc(VERDE))
s9 = d.nodo("<b>generarLatex()</b><br>carátula · hoja de memoria ·<br>hoja de registros · anexo", 920, 790, 300, 84, est_proc(AZUL))
s10 = d.nodo("pdflatex en el servidor<br>→ PDF", 920, 914, 300, 64, est_io())
d.flecha(s0, s1); d.flecha(s1, s2)
d.flecha(s2, da, "data", salida=(0, 0.5), entrada=(0.5, 0), puntos=[(205, 248)])
d.flecha(s2, bs, "bss", salida=(0.5, 1), entrada=(0.5, 0))
d.flecha(s2, tx, "text", salida=(1, 0.5), entrada=(0.5, 0), puntos=[(910, 248)])
d.flecha(da, s3, "", salida=(0.5, 1), entrada=(0.5, 0), puntos=[(205, 458), (cx, 458)])
d.flecha(bs, s3, "", salida=(0.5, 1), entrada=(0.5, 0))
d.flecha(tx, s3, "", salida=(0.5, 1), entrada=(0.5, 0), puntos=[(910, 458), (cx, 458)])
d.flecha(s3, s4); d.flecha(s4, s5); d.flecha(s5, s6); d.flecha(s6, s7)
d.flecha(s7, s4, "No (siguiente instrucción)", salida=(0, 0.5), entrada=(0, 0.5), puntos=[(250, 968), (250, 622)], pos=-0.6)
d.flecha(s7, s8, "Sí", salida=(1, 0.5), entrada=(0, 0.5), puntos=[(850, 968), (850, 695)], pos=-0.6)
d.flecha(s8, s9); d.flecha(s9, s10)
d.guardar()
