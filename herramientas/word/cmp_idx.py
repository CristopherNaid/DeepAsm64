import json,re
I=json.load(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/indices.json'))
for clave,arch in [('@@TOC@@','main.toc'),('@@LOF@@','main.lof'),('@@LOT@@','main.lot'),('@@LOL@@','main.lol')]:
    lat=[l for l in open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'+arch) if l.startswith('\\contentsline')]
    dif=[]
    for e,l in zip(I[clave],lat):
        pl=re.search(r'\}\{(\w+)\}\{[^}]*\}%?\s*$',l).group(1)
        if pl!=e[3]: dif.append(f"{e[1] or '-'} L{pl}/W{e[3]}")
    print(clave,len(dif),'/',len(lat),' '.join(dif))
