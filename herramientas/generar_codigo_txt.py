"""Regenera CODIGO_FUENTE_TXT/ (copias en texto del código) y presentacion/CONTENIDO_DIAPOSITIVAS.txt.
Uso, desde la raíz del proyecto:  python herramientas/generar_codigo_txt.py
"""
import pathlib, shutil

R = pathlib.Path(__file__).resolve().parent.parent
OUT = R / "CODIGO_FUENTE_TXT"
EXT = {".asm", ".js", ".mjs", ".py", ".sql", ".css", ".html", ".tex", ".bat", ".sh", ".json", ".md"}
GRUPOS = [("1_motor_NASM", ["motor"]), ("2_normativa_busqueda", ["normas"]), ("3_puente_servidor", ["puente"]),
          ("4_web_NextJS", ["web"]), ("5_base_de_datos", ["supabase"]),
          ("6_presentacion", ["presentacion/fuente", "presentacion/iniciar_tutor_ia.bat"]),
          ("7_feria_banner_triptico", ["feria/fuente"]), ("8_documentacion_LaTeX", ["docs/documentacion"]),
          ("9_herramientas", ["herramientas"])]
SALTAR_DIR = {"node_modules", ".next", "__pycache__", "img", "capturas", "diagramas", "fuentes", "public",
              "tikz", "_post", "cred", "firmas", "hojas", "entrega",
              "carta"}  # herramientas/carta es privada (firmas, fotos, telefonos): no se copia
SALTAR = {"main.tex", "package-lock.json", "normas.json", "modelo.json"}
PROGRAMA = {".asm", ".js", ".mjs", ".py", ".sql", ".bat", ".sh", ".css"}
SEP = "=" * 78


def archivos(rutas):
    for p in rutas:
        p = R / p
        if p.is_file():
            yield p
            continue
        for f in sorted(p.rglob("*")):
            if not f.is_file() or set(f.relative_to(R).parts) & SALTAR_DIR:
                continue
            if (f.name == "Makefile" or (f.suffix in EXT and f.name not in SALTAR)) and f.stat().st_size < 250_000:
                yield f


def bloque(lista):
    return "".join(f"\n\n{SEP}\n ARCHIVO: {r}\n{SEP}\n\n{t}" for r, t in lista)


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    todo, indice = [], []
    for g, rutas in GRUPOS:
        for f in archivos(rutas):
            rel = f.relative_to(R).as_posix()
            txt = f.read_text(encoding="utf-8", errors="replace")
            dst = OUT / g / (rel.replace("/", "__") + ".txt")
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_text(f"// Archivo original: {rel}\n// (copia en texto; el archivo que se edita y ejecuta es el original)\n\n{txt}", encoding="utf-8")
            indice.append(f"{g:28s} {rel:60s} {txt.count(chr(10)) + 1:6d} líneas")
            if f.suffix in PROGRAMA or f.name == "Makefile":
                todo.append((rel, txt))
    (OUT / "INDICE.txt").write_text("CÓDIGO FUENTE DE DeepAsm 64 (Proyecto N.º 123) EN TEXTO\n" + "=" * 70 +
                                    "\nCada .txt es una copia de un archivo del proyecto. Para modificar, editar el ORIGINAL"
                                    " (la ruta está en la primera línea de cada txt).\n\n" + "\n".join(indice) + "\n", encoding="utf-8")
    (OUT / "TODO_EL_CODIGO.txt").write_text("DeepAsm 64 — Proyecto N.º 123 — TODO EL CÓDIGO FUENTE (programas)\n" + bloque(todo), encoding="utf-8")
    (OUT / "MOTOR_NASM_COMPLETO.txt").write_text("DeepAsm 64 — Motor en ensamblador x86-64 (NASM)\n" +
                                                 bloque([x for x in todo if x[0].startswith("motor/")]), encoding="utf-8")
    contenido_pptx()
    print(f"Listo: {len(indice)} archivos en CODIGO_FUENTE_TXT/")


def contenido_pptx():
    try:
        from pptx import Presentation  # pip install python-pptx
    except ImportError:
        print("(sin python-pptx: no se regeneró CONTENIDO_DIAPOSITIVAS.txt)")
        return
    pres = Presentation(R / "presentacion" / "DeepAsm64_Presentacion.pptx")
    out = ["DeepAsm 64 — Proyecto N.º 123 — TEXTO DE CADA DIAPOSITIVA Y NOTAS DEL ORADOR",
           "(sacado de presentacion/DeepAsm64_Presentacion.pptx)", ""]
    for i, s in enumerate(pres.slides, 1):
        out += ["=" * 70, f"DIAPOSITIVA {i}", "=" * 70]
        for sh in s.shapes:
            if sh.has_text_frame:
                t = " ".join(x.strip() for x in sh.text_frame.text.splitlines() if x.strip())
                if t:
                    out.append("• " + t)
            if getattr(sh, "has_table", False) and sh.has_table:
                for r in sh.table.rows:
                    out.append("  | " + " | ".join(c.text for c in r.cells))
        if s.has_notes_slide:
            n = s.notes_slide.notes_text_frame.text.strip()
            if n:
                out += ["", "NOTAS DEL ORADOR:", n]
        out.append("")
    texto = "\n".join(out)
    (R / "presentacion" / "CONTENIDO_DIAPOSITIVAS.txt").write_text(texto, encoding="utf-8")
    (OUT / "6_presentacion" / "CONTENIDO_DIAPOSITIVAS.txt").write_text(texto, encoding="utf-8")


if __name__ == "__main__":
    main()
