"""Genera el logo circular de DeepAsm 64 (logos/logo_deepasm64.svg)."""
import pathlib as _pl; RAIZ_F = str(_pl.Path(__file__).resolve().parent.parent)
NAVY="#12305e"; TEAL="#1b7f8c"; TEAL2="#145a66"; TEAL_L="#d3ebee"; ORANGE="#f39a1e"; RED="#d6362f"; WHITE="#ffffff"
s=[]; A=s.append
A('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="2000" height="2000">')
A(f'''<defs><clipPath id="c"><circle cx="500" cy="500" r="452"/></clipPath>
<linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{ORANGE}" stop-opacity="0.45"/><stop offset="1" stop-color="{ORANGE}" stop-opacity="0.04"/></linearGradient>
<linearGradient id="chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22909e"/><stop offset="1" stop-color="{TEAL}"/></linearGradient></defs>''')
A(f'<circle cx="500" cy="500" r="470" fill="{WHITE}" stroke="{NAVY}" stroke-width="34"/>')
A('<g clip-path="url(#c)"><g transform="translate(0,22)">')
cx,cy,L=500,385,260
x0,y0=cx-L/2,cy-L/2
pistas=[ (x0-34,y0+65, [(-60,0),(0,-50),(-70,0)]), (x0-34,y0+130,[(-150,0)]), (x0-34,y0+195,[(-55,0),(0,55),(-80,0)]),
         (x0+65,y0-34,[(0,-40),(-60,-40)]), (x0+195,y0+L+34,[(0,40),(70,0)]), (x0+65,y0+L+34,[(0,36),(-50,0)]),
         (x0+L+34,y0+195,[(70,0),(0,45),(60,0)]) ]
for (px,py,segs) in pistas:
    d=f"M{px},{py}"; x,y=px,py
    for dx,dy in segs: x+=dx; y+=dy; d+=f" L{x},{y}"
    A(f'<path d="{d}" fill="none" stroke="{TEAL_L}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>')
    A(f'<circle cx="{x}" cy="{y}" r="11" fill="{WHITE}" stroke="{TEAL_L}" stroke-width="7"/>')
curva="M215,235 C290,240 332,300 380,385 C430,470 520,520 640,538 C710,548 755,552 792,553"
A(f'<path d="{curva} L792,560 L215,560 Z" fill="url(#area)"/>')
A(f'<path d="{curva}" fill="none" stroke="{ORANGE}" stroke-width="13" stroke-linecap="round"/>')
pins=7; paso=L/(pins+1)
for i in range(1,pins+1):
    p=x0+i*paso; q=y0+i*paso
    for (rx,ry,rw,rh) in [(p-8,y0-32,16,38),(p-8,y0+L-6,16,38),(x0-32,q-8,38,16),(x0+L-6,q-8,38,16)]:
        A(f'<rect x="{rx}" y="{ry}" width="{rw}" height="{rh}" rx="4" fill="{NAVY}"/>')
A(f'<rect x="{x0}" y="{y0}" width="{L}" height="{L}" rx="28" fill="url(#chip)" stroke="{NAVY}" stroke-width="11"/>')
A(f'<rect x="{x0+28}" y="{y0+28}" width="{L-56}" height="{L-56}" rx="14" fill="{TEAL2}"/>')
A(f'<circle cx="{x0+46}" cy="{y0+46}" r="7" fill="{TEAL_L}" opacity="0.8"/>')
ins=[(x0+72,y0+80),(x0+72,y0+130),(x0+72,y0+180)]; out=(x0+L-78,y0+130)
for (ix,iy) in ins: A(f'<line x1="{ix}" y1="{iy}" x2="{out[0]}" y2="{out[1]}" stroke="{WHITE}" stroke-width="7" stroke-linecap="round"/>')
for (ix,iy) in ins: A(f'<circle cx="{ix}" cy="{iy}" r="18" fill="{WHITE}" stroke="{NAVY}" stroke-width="5"/>')
A(f'<circle cx="{out[0]}" cy="{out[1]}" r="33" fill="{ORANGE}" stroke="{NAVY}" stroke-width="6"/>')
A(f'<text x="{out[0]}" y="{out[1]+15}" text-anchor="middle" font-family="Slab" font-weight="900" font-size="42" fill="{NAVY}">Σ</text>')
A(f'<text x="{cx}" y="{y0+L-44}" text-anchor="middle" font-family="Mono" font-weight="700" font-size="28" fill="{WHITE}" letter-spacing="2">x86-64</text>')
A(f'<path d="M650,258 L700,218 L727,240 L787,186" fill="none" stroke="{NAVY}" stroke-width="19" stroke-linejoin="round" stroke-linecap="round"/>')
A(f'<path d="M760,166 L825,154 L807,218 Z" fill="{NAVY}"/>')
A(f'<path d="M663,308 L717,270 L743,290 L793,248" fill="none" stroke="{ORANGE}" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>')
A(f'<path d="M771,232 L825,220 L810,274 Z" fill="{ORANGE}"/>')
# registro IEEE 754 del peso W = 2.5  ->  0 | 10000000 | 01000000000000000000000
bits="0"+"10000000"+"01000000000000000000000"
w=16; g=3; sep=8
total=32*w+31*g+2*sep; bx=500-total/2; by=588
A(f'<rect x="{bx-13}" y="{by-11}" width="{total+26}" height="54" rx="11" fill="{WHITE}" stroke="{NAVY}" stroke-width="6"/>')
for i,b in enumerate(bits):
    col = RED if i==0 else (ORANGE if i<9 else TEAL)
    tinte = "#f6cdca" if i==0 else ("#fde3bd" if i<9 else "#cfe7ea")
    x=bx+i*(w+g)+(sep if i>=1 else 0)+(sep if i>=9 else 0)
    A(f'<rect x="{x}" y="{by}" width="{w}" height="32" rx="3" fill="{col if b=="1" else tinte}"/>')
A('</g></g>')
A(f'<text x="500" y="762" text-anchor="middle" font-family="Slab" font-weight="900" font-size="114" fill="{NAVY}">DeepAsm 64</text>')
A(f'<text x="500" y="820" text-anchor="middle" font-family="HerosCn" font-weight="700" font-size="40" fill="{TEAL}" letter-spacing="4">PERCEPTRÓN EN ENSAMBLADOR</text>')
A('</svg>')
open(RAIZ_F + '/logos/logo_deepasm64.svg','w').write("\n".join(s))
