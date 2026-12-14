"""Extrae los artículos del Estatuto Orgánico y del Reglamento de Debates (PDF) a normas.json.
Uso: python3 parsear.py   (requiere pdftotext, de poppler-utils)"""
import re, json, subprocess, pathlib
AQUI = pathlib.Path(__file__).resolve().parent
def texto_pdf(nombre):
    return subprocess.run(["pdftotext", str(AQUI / "fuentes" / nombre), "-"], capture_output=True, text=True, check=True).stdout
def limpiar(t, ruido):
    out=[]
    for l in t.split("\n"):
        s=l.strip()
        if any(re.fullmatch(r, s) for r in ruido): continue
        if s=="\x0c": continue
        out.append(s.replace("\x0c",""))
    return out
RUIDO_E=[r"Estatuto Orgánico\s*\d*", r"\d*\s*Universidad Autónoma Gabriel René Moreno", r"\d+"]
RUIDO_R=[r"Universidad Autónoma “Gabriel René Moreno”", r"ILUSTRE CONSEJO UNIVERSITARIO", r"\d+"]
def parse(lineas, doc, sigla):
    arts=[]; ctx={"titulo":"","capitulo":"","seccion":""}; cur=None; pend=None
    for s in lineas:
        m=re.match(r"^Art[ií]culo\s+(\d+)\s*[°º]?\s*\.\s*[-–]?\s*(.*)$", s)
        if m:
            if cur: arts.append(cur)
            resto=m.group(2).strip(); nombre=""
            m2=re.match(r"^\(([^)]{2,70})\)\.?\s*(.*)$", resto) if sigla=="RD" else None
            if m2: nombre, resto = m2.group(1), m2.group(2)
            cur={"doc":doc,"sigla":sigla,"num":int(m.group(1)),"nombre":nombre,**ctx,"texto":resto}
            continue
        u=s.upper()
        if re.match(r"^T[IÍ]TULO\s+(PRIMERO|SEGUNDO|TERCERO|CUARTO|QUINTO|SEXTO|S[EÉ]PTIMO|OCTAVO|NOVENO|D[EÉ]CIMO|[IVX]+|[UÚ]NICO)\b", s): ctx["titulo"]=s; ctx["capitulo"]=""; ctx["seccion"]=""; pend="titulo"; 
        elif re.match(r"^CAP[IÍ]TULO\s+(PRIMERO|SEGUNDO|TERCERO|CUARTO|QUINTO|SEXTO|S[EÉ]PTIMO|OCTAVO|NOVENO|D[EÉ]CIMO|[IVX]+|[UÚ]NICO)\b", s): ctx["capitulo"]=s; ctx["seccion"]=""; pend="capitulo"
        elif re.match(r"^SECCI[OÓ]N\b", u): ctx["seccion"]=s; pend="seccion"
        elif pend and s and len(s)<90 and (s.isupper() or (cur is None) or not cur["texto"] or True) and not s.endswith(".") and len(s.split())<=10 and pend:
            ctx[pend]+=" · "+s; pend=None; 
            if cur: pass
            continue
        else:
            pend=None
            if cur and s: cur["texto"]+=" "+s
            continue
        if cur: arts.append(cur); cur=None
    if cur: arts.append(cur)
    for a in arts: a["texto"]=re.sub(r"\s+"," ",a["texto"]).strip()
    return arts
E=parse(limpiar(texto_pdf("Estatuto_Organico_UAGRM.pdf"),RUIDO_E),"Estatuto Orgánico de la UAGRM","EO")
R=parse(limpiar(texto_pdf("Reglamento_General_y_de_Debates_ICU.pdf"),RUIDO_R),"Reglamento General y de Debates del ICU","RD")
print(len(E),len(R))
nums=[a["num"] for a in E]; print("E faltan", sorted(set(range(1,max(nums)+1))-set(nums))[:40], "dup", len(nums)-len(set(nums)))
nums=[a["num"] for a in R]; print("R faltan", sorted(set(range(1,max(nums)+1))-set(nums))[:40], "dup", len(nums)-len(set(nums)))
json.dump(E+R,open(AQUI / "normas.json","w"),ensure_ascii=False,indent=0)
print("normas.json:", len(E), "artículos del Estatuto y", len(R), "del Reglamento")
