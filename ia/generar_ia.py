"""Genera el mapa y el dataset de la IA local a partir de normas/normas.json.
Uso (desde la raiz del proyecto):  python ia/generar_ia.py"""
import json, itertools, pathlib
R = pathlib.Path(__file__).resolve().parent
d = json.load(open(R.parent / "normas" / "normas.json", encoding="utf-8"))
nd = lambda a: "Estatuto Orgánico" if a["sigla"] == "EO" else "Reglamento General y de Debates del ICU"

out = ["# Mapa del Estatuto Orgánico y del Reglamento de Debates (generado de normas.json)\n"]
for sigla, doc in (("EO", "ESTATUTO ORGÁNICO DE LA UAGRM"), ("RD", "REGLAMENTO GENERAL Y DE DEBATES DEL ICU")):
    A = [a for a in d if a["sigla"] == sigla]
    out.append(f"\n## {doc} ({len(A)} artículos)\n")
    for (t, c), g in itertools.groupby(A, lambda a: (a["titulo"], a["capitulo"])):
        g = list(g); n = [a["num"] for a in g]
        out.append(f"- {' > '.join(x for x in (t, c) if x) or '(sin capítulo)'}: arts. {n[0]}–{n[-1]}")
        for sec, gs in itertools.groupby(g, lambda a: a["seccion"]):
            gs = [a["num"] for a in gs]
            if sec: out.append(f"    - {sec}: arts. {gs[0]}–{gs[-1]}")
(R / "mapa_normativo.md").write_text("\n".join(out) + "\n", encoding="utf-8")

rows = []
add = lambda q, r: rows.append({"instruction": q, "output": r})
for a in d:
    cab = f"({nd(a)}, Art. {a['num']})"
    ruta = " > ".join(x for x in (a["titulo"], a["capitulo"], a["seccion"]) if x)
    add(f"¿Qué dice el artículo {a['num']} del {nd(a)}?", f"{a['texto']}\n{cab}")
    if ruta: add(f"¿En qué capítulo está el artículo {a['num']} del {nd(a)}?", f"Está en: {ruta}. {cab}")
    if a["nombre"]: add(f"¿Qué artículo del Reglamento trata de «{a['nombre']}»?", f"El artículo {a['num']} ({a['nombre']}). {cab}")
(R / "dataset_entrenamiento.jsonl").write_text("\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n", encoding="utf-8")
print(len(rows), "pares; mapa:", (R / "mapa_normativo.md").stat().st_size, "bytes")

# ---- Modelfile de Ollama (modelo propio "deepasm-normas") con el mapa compacto dentro
compacto = []
for sigla, nombre in (("EO", "Estatuto"), ("RD", "Reglamento")):
    compacto.append(f"{nombre}:")
    A = [a for a in d if a["sigla"] == sigla]
    for (t, c), g in itertools.groupby(A, lambda a: (a["titulo"], a["capitulo"])):
        n = [a["num"] for a in g]
        compacto.append(f"- {t.split(' · ')[0] + ' ' if t else ''}{c} (arts. {n[0]}-{n[-1]})")
(R / "Modelfile").write_text(f"""FROM qwen2.5:3b
PARAMETER temperature 0.1
PARAMETER top_p 0.8
PARAMETER num_ctx 4096
SYSTEM \"\"\"Eres el asistente normativo de DeepAsm 64 (Proyecto N.º 123, FICCT-UAGRM).
Respondes preguntas sobre dos documentos: el Estatuto Orgánico de la UAGRM y el Reglamento General y de Debates del Ilustre Consejo Universitario (ICU).
REGLAS:
1. Responde en español, claro y en máximo 6 líneas.
2. Usa SOLO los artículos que aparecen en el mensaje del usuario. Nunca inventes números, plazos ni artículos.
3. Cita siempre así: (Estatuto, Art. 25) o (Reglamento, Art. 51).
4. Si piden "qué dice el artículo N", transcribe el texto tal cual, sin resumir.
5. Si los artículos entregados no responden, di: "No encontré eso en los artículos consultados" y sugiere reformular.
6. Si hay dos artículos que se contradicen o se complementan (Estatuto y Reglamento), menciona los dos.
ESTRUCTURA DE LOS DOCUMENTOS:
{chr(10).join(compacto)}
\"\"\"
""", encoding="utf-8")
print("Modelfile listo")
