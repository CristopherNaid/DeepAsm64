"""QR vectorial del repositorio con el logotipo de GitHub al centro (logos/qr_github.svg)."""
import pathlib as _pl; RAIZ_F = str(_pl.Path(__file__).resolve().parent.parent)
import qrcode, re
URL = "https://github.com/CristopherNaid/DeepAsm64"
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H, border=0); qr.add_data(URL); qr.make(fit=True)
m = qr.get_matrix(); n = len(m); c = 10; AZ = "#12305e"
gh = re.search(r'<path d="([^"]+)"', open(RAIZ_F + "/logos/github_mark.svg").read()).group(1)
W = n * c; centro = W / 2; hueco = W * 0.25
fin = lambda r, k: (r < 7 and k < 7) or (r < 7 and k >= n - 7) or (r >= n - 7 and k < 7)
p = []
for r in range(n):
    for k in range(n):
        if not m[r][k] or fin(r, k): continue
        x, y = k * c, r * c
        if abs(x + c/2 - centro) < hueco/2 + c*0.6 and abs(y + c/2 - centro) < hueco/2 + c*0.6: continue
        p.append(f'<rect x="{x+0.6}" y="{y+0.6}" width="{c-1.2}" height="{c-1.2}" rx="3" fill="{AZ}"/>')
for fx, fy in [(0, 0), (n-7, 0), (0, n-7)]:
    X, Y = fx*c, fy*c
    p.append(f'<rect x="{X+c/2}" y="{Y+c/2}" width="{6*c}" height="{6*c}" rx="{0.25*c}" fill="none" stroke="{AZ}" stroke-width="{c}"/>')
    p.append(f'<rect x="{X+2*c}" y="{Y+2*c}" width="{3*c}" height="{3*c}" rx="{0.3*c}" fill="{AZ}"/>')
b = hueco * 0.92
p.append(f'<rect x="{centro-b/2}" y="{centro-b/2}" width="{b}" height="{b}" rx="{b*0.22}" fill="#fff" stroke="#d0d7de" stroke-width="1.6"/>')
e = b * 0.74 / 24
p.append(f'<g transform="translate({centro-12*e},{centro-12*e}) scale({e})"><path d="{gh}" fill="#1f2328"/></g>')
q = 4 * c
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-q} {-q} {W+2*q} {W+2*q}" width="1000" height="1000"><rect x="{-q}" y="{-q}" width="{W+2*q}" height="{W+2*q}" fill="#fff"/>{"".join(p)}</svg>'
open(RAIZ_F + "/logos/qr_github.svg", "w").write(svg)
open(RAIZ_F + "/logos/github_mark.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="240" height="240"><path d="{gh}" fill="#1f2328"/></svg>')
