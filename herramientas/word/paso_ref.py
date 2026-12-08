"""Crea reference.docx con los estilos de la documentación LaTeX (Times 12, interlineado 1,5 de LaTeX, títulos en negrita)."""
import zipfile, shutil, pathlib
F = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>'
M = '<w:rFonts w:ascii="Courier New" w:hAnsi="Courier New" w:eastAsia="Courier New" w:cs="Courier New"/>'
def ps(i, nombre, ppr="", rpr="", base="Normal", sig=None, tipo="paragraph", extra=""):
    b = f'<w:basedOn w:val="{base}"/>' if base else ""
    n = f'<w:next w:val="{sig}"/>' if sig else ""
    return (f'<w:style w:type="{tipo}" w:styleId="{i}"{" w:customStyle=\"1\"" if extra=="c" else ""}><w:name w:val="{nombre}"/>{b}{n}<w:qFormat/>'
            + (f"<w:pPr>{ppr}</w:pPr>" if ppr else "") + (f"<w:rPr>{rpr}</w:rPr>" if rpr else "") + "</w:style>")
LIN = '<w:spacing w:before="0" w:after="0" w:line="312" w:lineRule="auto"/>'
def tit(n, antes, despues, salto=False):
    return ps(f"Heading{n}", f"heading {n}",
              f'<w:keepNext/><w:keepLines/>{"<w:pageBreakBefore/>" if salto else ""}<w:spacing w:before="{antes}" w:after="{despues}" w:line="312" w:lineRule="auto"/><w:jc w:val="left"/><w:outlineLvl w:val="{n-1}"/>',
              f'{F}<w:b/><w:bCs/><w:color w:val="000000"/><w:sz w:val="24"/><w:szCs w:val="24"/>', sig="FirstParagraph")
estilos = "".join([
    ps("Normal", "Normal", LIN + '<w:jc w:val="both"/>', F + '<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="es-BO"/>', base=None),
    ps("BodyText", "Body Text", '<w:ind w:firstLine="360"/>', sig="BodyText"),
    ps("FirstParagraph", "First Paragraph", '', base="BodyText", sig="BodyText"),
    ps("Compact", "Compact", '<w:spacing w:before="0" w:after="100"/><w:ind w:firstLine="0"/>', base="BodyText"),
    tit(1, 420, 280, True), tit(2, 390, 180), tit(3, 300, 140), tit(4, 240, 120),
    ps("BlockText", "Block Text", '<w:ind w:left="567" w:right="567"/>'),
    ps("Caption", "caption", '<w:keepLines/><w:spacing w:before="140" w:after="200"/><w:jc w:val="center"/>', '<w:sz w:val="24"/>'),
    ps("TableCaption", "Table Caption", '<w:keepNext/><w:spacing w:before="200" w:after="140"/>', base="Caption"),
    ps("ImageCaption", "Image Caption", '', base="Caption"),
    ps("LeyendaCodigo", "Leyenda Codigo", '<w:spacing w:before="120" w:after="240"/>', base="Caption", extra="c"),
    ps("Figure", "Figure", '<w:keepNext/><w:spacing w:before="200" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>'),
    ps("CaptionedFigure", "Captioned Figure", '', base="Figure"),
    ps("CodigoLinea", "Codigo Linea", '<w:suppressAutoHyphens/><w:spacing w:before="0" w:after="0" w:line="291" w:lineRule="exact"/><w:jc w:val="left"/>', M + '<w:sz w:val="20"/>', extra="c"),
    ps("Titulo Indice".replace(" ", ""), "Titulo Indice", '<w:spacing w:before="0" w:after="300"/><w:jc w:val="center"/>', '<w:b/><w:sz w:val="34"/><w:szCs w:val="34"/>', extra="c"),
    ps("Encabezado", "Encabezado Doc", '<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="3" w:color="000000"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="9356"/></w:tabs><w:spacing w:line="240" w:lineRule="auto"/><w:jc w:val="left"/>', '<w:sz w:val="20"/><w:szCs w:val="20"/>', extra="c"),
    ps("PiePagina", "Pie Doc", '<w:pBdr><w:top w:val="single" w:sz="4" w:space="3" w:color="000000"/></w:pBdr><w:spacing w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>', extra="c"),
    ps("TOC1", "toc 1", '<w:spacing w:before="120" w:after="0" w:line="264" w:lineRule="auto"/><w:jc w:val="left"/>'),
    ps("TOC2", "toc 2", '<w:spacing w:before="0" w:after="0" w:line="264" w:lineRule="auto"/><w:ind w:left="240"/><w:jc w:val="left"/>'),
    ps("TOC3", "toc 3", '<w:spacing w:before="0" w:after="0" w:line="264" w:lineRule="auto"/><w:ind w:left="600"/><w:jc w:val="left"/>'),
    ps("TableofFigures", "table of figures", '<w:spacing w:before="0" w:after="60" w:line="264" w:lineRule="auto"/><w:ind w:left="540" w:hanging="540"/><w:jc w:val="left"/>'),
    ps("DefaultParagraphFont", "Default Paragraph Font", tipo="character", base=None),
    ps("VerbatimChar", "Verbatim Char", "", M + '<w:sz w:val="23"/>', base="DefaultParagraphFont", tipo="character"),
    ps("Hyperlink", "Hyperlink", "", '<w:color w:val="0000FF"/>', base="DefaultParagraphFont", tipo="character"),
    ps("ColorSigno", "ColorSigno", "", '<w:color w:val="1E5AC8"/>', base="DefaultParagraphFont", tipo="character", extra="c"),
    ps("BodyTextChar", "Body Text Char", "", "", base="DefaultParagraphFont", tipo="character"),
    ps("FootnoteText", "footnote text", "", '<w:sz w:val="20"/>'),
    ps("FootnoteReference", "footnote reference", "", '<w:vertAlign w:val="superscript"/>', base="DefaultParagraphFont", tipo="character"),
    ('<w:style w:type="table" w:default="1" w:styleId="Table"><w:name w:val="Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/>'
     '<w:tblBorders><w:top w:val="single" w:sz="8" w:color="000000"/><w:left w:val="single" w:sz="8" w:color="000000"/><w:bottom w:val="single" w:sz="8" w:color="000000"/>'
     '<w:right w:val="single" w:sz="8" w:color="000000"/><w:insideH w:val="single" w:sz="8" w:color="000000"/><w:insideV w:val="single" w:sz="8" w:color="000000"/></w:tblBorders>'
     '<w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>'),
])
dd = ('<w:docDefaults><w:rPrDefault><w:rPr>' + F + '<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="es-BO" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault>'
      '<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="312" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>')
xml = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
       'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' + dd + estilos + '</w:styles>')
src = zipfile.ZipFile("ref_base.docx")
with zipfile.ZipFile("reference.docx", "w", zipfile.ZIP_DEFLATED) as z:
    for it in src.infolist():
        data = src.read(it.filename)
        if it.filename == "word/styles.xml": data = xml.encode()
        z.writestr(it, data)
print("ok")
