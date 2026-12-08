"""Abre el .docx en LibreOffice, actualiza índices y campos; devuelve las entradas y exporta PDF."""
import sys, json, subprocess, time, uno, os
from com.sun.star.beans import PropertyValue
def prop(n, v):
    p = PropertyValue(); p.Name = n; p.Value = v; return p
docx, salida_json, pdf = sys.argv[1], sys.argv[2], sys.argv[3]
proc = subprocess.Popen(["soffice", "--headless", "--invisible", "--norestore", "--accept=socket,host=localhost,port=2002;urp;"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
ctx = None
for _ in range(60):
    try:
        local = uno.getComponentContext()
        res = local.ServiceManager.createInstanceWithContext("com.sun.star.bridge.UnoUrlResolver", local)
        ctx = res.resolve("uno:socket,host=localhost,port=2002;urp;StarOffice.ComponentContext"); break
    except Exception: time.sleep(1)
desk = ctx.ServiceManager.createInstanceWithContext("com.sun.star.frame.Desktop", ctx)
doc = desk.loadComponentFromURL(uno.systemPathToFileUrl(os.path.abspath(docx)), "_blank", 0, (prop("Hidden", True),))
doc.getTextFields().refresh()
idx = doc.getDocumentIndexes()
out = []
for _ in range(2):
    for i in range(idx.getCount()): idx.getByIndex(i).update()
for i in range(idx.getCount()):
    x = idx.getByIndex(i)
    out.append({"nombre": x.getName(), "tipo": x.getImplementationName(), "texto": x.getAnchor().getString()})
json.dump(out, open(salida_json, "w"), ensure_ascii=False, indent=1)
doc.storeToURL(uno.systemPathToFileUrl(os.path.abspath(pdf)), (prop("FilterName", "writer_pdf_Export"),))
doc.close(True)
try: desk.terminate()
except Exception: pass
proc.wait(timeout=30)
