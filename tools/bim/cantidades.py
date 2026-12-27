"""Cantidades exactas de los IFC de origen dentro de los modelos ya empaquetados.
La primera versión de pack.py redondeaba cada volumen, área y longitud, y también cada suma por tipo: en las piezas pequeñas se perdía la medida.
Aquí se leen los IFC como texto (solo lectura, sin ifcopenshell), se comprueba que cada valor redondeado coincida con el que ya traía el
.bim y se escriben los nuevos: al menos los decimales de antes y nunca menos de cuatro cifras significativas. Las sumas, con los mismos decimales que las piezas, se hacen con los
valores completos y se redondean al final. La geometría no se toca.
Uso: python tools/bim/cantidades.py [--escribir] [carpeta_de_los_.bim]   (sin --escribir solo compara, y falla si algún valor no es el del IFC)"""
import sys,os,re,json,zlib,struct,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cfg import M,fina
ESC='--escribir' in sys.argv; A=[a for a in sys.argv[1:] if not a.startswith('--')]; DIR=A[0] if A else 'public/models'
VOL,AREA,LEN=9,10,11; DEC={VOL:4,AREA:3,LEN:3}
def texto(s):
    s=re.sub(r"\\X2\\([0-9A-F]+)\\X0\\",lambda m:bytes.fromhex(m[1]).decode('utf-16-be'),s)
    return re.sub(r"\\X\\([0-9A-F]{2})",lambda m:chr(int(m[1],16)),s).replace("''","'")
LINEA=re.compile(r"^#(\d+)\s*=\s*(IFC\w+)\((.*)\);\s*$"); REF=re.compile(r'#(\d+)')
CLAVES=('Volumen','Área','Longitud','Longitud del sistema','Longitud de corte')
def leer(ruta):
    val={};cotas={};rel=[];tag={};porT=[];tps={}
    with open(ruta,encoding='utf-8',errors='replace') as f:
        for l in f:
            m=LINEA.match(l)
            if not m: continue
            i,t,a=int(m[1]),m[2],m[3]
            if t=='IFCPROPERTYSINGLEVALUE':
                q=re.match(r"'((?:[^']|'')*)',(?:\$|'(?:[^']|'')*'),IFC\w+\((-?[\d.]+(?:E[-+]?\d+)?)\)",a)
                if q:
                    k=texto(q[1])
                    if k in CLAVES: val[i]=(k,float(q[2]))
            elif t=='IFCPROPERTYSET':
                q=re.match(r"'[^']*',[^,]*,'((?:[^']|'')*)',",a)
                if q and texto(q[1])=='Cotas': cotas[i]=[int(x) for x in REF.findall(a[a.rindex('('):])]
            elif t=='IFCRELDEFINESBYPROPERTIES':
                q=re.search(r"\(([^()]*)\),#(\d+)$",a)
                if q: rel.append(([int(x) for x in REF.findall(q[1])],int(q[2])))
            elif t=='IFCRELDEFINESBYTYPE':
                q=re.search(r"\(([^()]*)\),#(\d+)$",a)
                if q: porT.append(([int(x) for x in REF.findall(q[1])],int(q[2])))
            elif t.endswith(('TYPE','STYLE')):
                q=re.search(r",\((#[^()]*)\),",a)
                if q: tps[i]=[int(x) for x in REF.findall(q[1])]
            else:
                q=re.findall(r"'((?:[^']|'')*)'",a)
                if len(q)>=2: tag[i]=(t,[texto(x) for x in q[1:]])
    P=collections.defaultdict(dict)
    def suma(e,ps):
        for v in cotas.get(ps,()):
            if v in val: P[e][val[v][0]]=val[v][1]
    for es,t in porT:
        for e in es:
            for ps in tps.get(t,()): suma(e,ps)
    for es,ps in rel:
        for e in es: suma(e,ps)
    R=collections.defaultdict(list)
    for e,(t,q) in tag.items():
        if t in('IFCOPENINGELEMENT',): continue
        p=P.get(e,{}); r=(p.get('Volumen'),p.get('Área'),p.get('Longitud') or p.get('Longitud del sistema') or p.get('Longitud de corte'))
        for x in set(q): R[x].append((t,r))
    return R
def igual(a,b,d): return (a is None)==(b is None) and (a is None or b in (round(a,d),fina(a,d)))
mal=0
for m in M:
    f=f"{DIR}/m-{m['slug']}.bim"; z0=open(f,'rb').read(); z=zlib.decompress(z0); jl=struct.unpack('<I',z[4:8])[0]; H=json.loads(z[16:16+jl]); st=H['strs']
    R=leer(m['ifc']); s=lambda i:st[i] if isinstance(i,int) and i>=0 else i
    sin=[];amb=nada=0;V=[]
    for n,e in enumerate(H['el']):
        if e[0]==-1 and e[VOL:LEN+1]==[None]*3: nada+=1; V.append((None,)*3); continue     # pieza sin ID de Revit ni medidas: no hay nada que afinar
        c=[r for t,r in R.get(str(s(e[0])),()) if t.lower()==str(s(e[1])).lower() and all(igual(r[k],e[c],DEC[c]) for k,c in enumerate((VOL,AREA,LEN)))]
        if not c: sin.append((n,s(e[0]),s(e[1]),e[VOL:LEN+1],R.get(str(s(e[0])),())[:3])); V.append(tuple(e[VOL:LEN+1])); continue
        if len(set(c))>1: amb+=1
        V.append(c[0])
    S=collections.defaultdict(lambda:[0,0.0,0.0,0.0])
    for e,v in zip(H['el'],V):
        a=S[(e[8],e[2])]; a[0]+=1
        for k in range(3): a[k+1]+=v[k] or 0
    dif=[];ceros=[0,0,0]
    for r in H['sched']:
        a=S.get((r[0],r[1]))
        if not a or a[0]!=r[2] or any(abs(a[k+1]-r[k+3])>0.0051 for k in range(3)): dif.append((s(r[1]),r[2:6],a))
    lejos=sum(e[c]!=fina(v[k],DEC[c]) for e,v in zip(H['el'],V) for k,c in enumerate((VOL,AREA,LEN)))+sum(r[k+3]!=fina(S[(r[0],r[1])][k+1],d) for r in H['sched'] for k,d in enumerate((4,3,3)) if (r[0],r[1]) in S)
    for v in V:
        for k in range(3): ceros[k]+=v[k]==0
    print(f"{m['slug']}: {len(H['el'])} elementos · {len(sin)} sin pareja en el IFC · {nada} sin ID ni medidas · {amb} con más de una pareja posible · {len(dif)} tipos con otra suma · medidas que valen cero en el IFC {sum(ceros)} · {lejos} valores sin la precisión acordada",flush=True)
    for x in sin[:3]+dif[:3]: print('   ',x)
    if sin or dif: mal+=1; continue
    if not ESC: mal+=lejos>0; continue
    for e,v in zip(H['el'],V):
        for k,c in enumerate((VOL,AREA,LEN)): e[c]=fina(v[k],DEC[c])
    for r in H['sched']:
        a=S[(r[0],r[1])]
        for k,d in enumerate((4,3,3)): r[k+3]=fina(a[k+1],d)
    jb=json.dumps(H,ensure_ascii=False,separators=(',',':')).encode('utf8')
    nz=zlib.compress(z[:4]+struct.pack('<I',len(jb))+z[8:16]+jb+z[16+jl:],9); open(f,'wb').write(nz)
    print(f"    escrito: {len(z0)} → {len(nz)} bytes · geometría idéntica: {zlib.decompress(nz)[16+len(jb):]==z[16+jl:]}",flush=True)
sys.exit(1 if mal else 0)
