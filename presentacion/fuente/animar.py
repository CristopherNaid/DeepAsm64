"""Agrega transiciones y animaciones de entrada encadenadas a DeepAsm64_Presentacion.pptx.

Cada forma cuyo nombre empieza con  a<N>_<efecto>_  se anima en el grupo N.
Los grupos se reproducen solos uno tras otro (después de la anterior), así que
cada diapositiva avanza con un solo clic. Efectos: float (sube flotando),
zoom (aparece con zoom), wipe (se dibuja de abajo hacia arriba), fade y
appear (aparece; se usa para mostrar el código línea por línea).
"""
import re
import sys
import zipfile
import shutil
import os

ORIGEN = sys.argv[1]
DESTINO = sys.argv[2]
SECCIONES = {int(x) for x in sys.argv[3].split(",")} if len(sys.argv) > 3 else set()

DUR = {"float": 500, "zoom": 400, "wipe": 650, "fade": 350, "appear": 1}
PASO = {"float": 380, "zoom": 300, "wipe": 520, "fade": 260, "appear": 230}  # tiempo hasta el siguiente grupo
PRESET = {"float": (42, 0), "zoom": (53, 16), "wipe": (22, 4), "fade": (10, 0), "appear": (1, 0)}


class Ids:
    def __init__(self):
        self.n = 2

    def __call__(self):
        self.n += 1
        return self.n


def objetivo(spid):
    return f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'


def visible(nid, spid):
    return (f'<p:set><p:cBhvr><p:cTn id="{nid()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
            f'{objetivo(spid)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:to><p:strVal val="visible"/></p:to></p:set>')


def filtro(nid, spid, f, dur):
    return (f'<p:animEffect transition="in" filter="{f}"><p:cBhvr><p:cTn id="{nid()}" dur="{dur}"/>{objetivo(spid)}'
            f'</p:cBhvr></p:animEffect>')


def anim(nid, spid, attr, desde, hasta, dur):
    return (f'<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="{nid()}" dur="{dur}" fill="hold"/>'
            f'{objetivo(spid)}<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst>'
            f'<p:tav tm="0"><p:val><p:strVal val="{desde}"/></p:val></p:tav>'
            f'<p:tav tm="100000"><p:val><p:strVal val="{hasta}"/></p:val></p:tav></p:tavLst></p:anim>')


def efecto(nid, spid, tipo, primero, dur):
    pid, sub = PRESET[tipo]
    nodo = "afterEffect" if primero else "withEffect"
    hijos = visible(nid, spid)
    if tipo == "fade":
        hijos += filtro(nid, spid, "fade", dur)
    elif tipo == "wipe":
        hijos += filtro(nid, spid, "wipe(up)", dur)
    elif tipo == "float":
        hijos += filtro(nid, spid, "fade", dur)
        hijos += anim(nid, spid, "ppt_x", "#ppt_x", "#ppt_x", dur)
        hijos += anim(nid, spid, "ppt_y", "#ppt_y+.1", "#ppt_y", dur)
    elif tipo == "zoom":
        hijos += anim(nid, spid, "ppt_w", "0", "#ppt_w", dur)
        hijos += anim(nid, spid, "ppt_h", "0", "#ppt_h", dur)
        hijos += filtro(nid, spid, "fade", dur)
    cid = nid()
    return (f'<p:par><p:cTn id="{cid}" presetID="{pid}" presetClass="entr" presetSubtype="{sub}" fill="hold" '
            f'grpId="0" nodeType="{nodo}"><p:stCondLst><p:cond delay="0"/></p:stCondLst>'
            f'<p:childTnLst>{hijos}</p:childTnLst></p:cTn></p:par>')


def procesar(xml, numero):
    # formas animadas: (orden, efecto, id, tipo de elemento)
    formas = []
    for m in re.finditer(r'<p:(sp|pic|graphicFrame)>\s*<p:nv\w+>\s*<p:cNvPr id="(\d+)" name="a(\d+)_(float|zoom|wipe|fade|appear)_[^"]*"', xml):
        formas.append((int(m.group(3)), m.group(4), m.group(2), m.group(1)))
    transicion = ('<p:transition spd="slow"><p:push dir="u"/></p:transition>' if numero in SECCIONES
                  else '<p:transition spd="med"><p:fade/></p:transition>')
    tiempo = ""
    if formas:
        nid = Ids()
        grupos = {}
        for orden, tipo, spid, elem in formas:
            grupos.setdefault(orden, []).append((tipo, spid, elem))
        t = 0
        pars = []
        for orden in sorted(grupos):
            miembros = grupos[orden]
            dur_g = 0
            efectos = []
            for k, (tipo, spid, elem) in enumerate(miembros):
                dur = DUR[tipo] if not (tipo == "wipe" and elem == "graphicFrame") else 900
                dur_g = max(dur_g, PASO[tipo] if tipo != "wipe" or elem != "graphicFrame" else 750)
                efectos.append(efecto(nid, spid, tipo, k == 0, dur))
            pars.append(f'<p:par><p:cTn id="{nid()}" fill="hold"><p:stCondLst><p:cond delay="{t}"/></p:stCondLst>'
                        f'<p:childTnLst>{"".join(efectos)}</p:childTnLst></p:cTn></p:par>')
            t += dur_g
        bld = "".join(
            f'<p:bldP spid="{spid}" grpId="0" animBg="1"/>' if elem == "sp" else
            (f'<p:bldGraphic spid="{spid}" grpId="0"><p:bldAsOne/></p:bldGraphic>' if elem == "graphicFrame" else "")
            for _, _, spid, elem in formas)
        tiempo = ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
                  '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
                  f'<p:par><p:cTn id="{nid()}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/>'
                  '<p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst>'
                  f'<p:childTnLst>{"".join(pars)}</p:childTnLst></p:cTn></p:par>'
                  '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond>'
                  '</p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond>'
                  '</p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>'
                  + (f'<p:bldLst>{bld}</p:bldLst>' if bld else "") + '</p:timing>')
    xml = re.sub(r'<p:transition.*?</p:transition>|<p:timing>.*?</p:timing>', "", xml, flags=re.S)
    return xml.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + transicion + tiempo, 1), len(formas)


tmp = DESTINO + ".tmp"
with zipfile.ZipFile(ORIGEN) as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        datos = zin.read(item.filename)
        m = re.fullmatch(r"ppt/slides/slide(\d+)\.xml", item.filename)
        if m:
            xml, cant = procesar(datos.decode("utf-8"), int(m.group(1)))
            print(f"diapositiva {m.group(1)}: {cant} elementos animados")
            datos = xml.encode("utf-8")
        zout.writestr(item, datos)
shutil.move(tmp, DESTINO)
