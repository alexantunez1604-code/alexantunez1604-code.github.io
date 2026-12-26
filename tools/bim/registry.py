"""Registro de los 10 modelos BIM . Textos de Alex/CV + cifras medidas en cada IFC.
Uso: python3 tools/bim/registry.py [carpeta_con_los_.bim] → escribe src/bimreg.js; sin carpeta, lee public/models. Las tarjetas y fichas las arma
la plantilla del sitio (src/plantillas/). Nombres, fechas, lugares y créditos no van aquí: se citan con {{titulo}}, {{subtitulo}},
{{lugar}}, {{periodo}}, {{credito:Rótulo}}, {{cantidad:clave}} o {{frase:clave}}, y salen del proyecto que contiene el modelo (contenido/proyectos/)"""
import sys,json,zlib,struct,os,re,html
OUT=sys.argv[1] if len(sys.argv)>1 else 'public/models'
REG=[
 dict(slug='gocta-1b',g='inf',title='Módulo 1B',
  lede='Módulo 1B del {{titulo}}: {{frase:estructura}}, con {{frase:uniones}}, más muros y cubierta. Cada elemento lleva su familia, tipo, nivel y cantidades.'),
 dict(slug='gocta-1a',g='inf',title='Módulo 1A',
  lede='Módulo 1A del {{titulo}}. El modelo {{frase:fase}} (309 elementos) de lo nuevo; el modo Fase del visor lo muestra.'),
 dict(slug='hotel-tucan',g='inf',title='{{titulo}}',proj='{{subtitulo}}',
  lede='{{subtitulo}} del {{titulo}}, {{frase:orden}}. Para la web, el modelo se giró 21.75° para alinear el edificio con los ejes del visor, y el terreno se reconstruyó como una superficie continua: donde el IFC no lo cubría se completó con la cota más cercana.'),
 dict(slug='pumarrinri-mod3a',g='inf',title='Módulo 3A',
  lede='Módulo 3A del {{titulo}}, {{frase:estructura}}. Para la web, el terreno se reconstruyó como una superficie continua a partir del sólido topográfico del IFC.'),
 dict(slug='pumarrinri-banos',g='inf',title='Baños de recepción',
  lede='{{frase:banos|may}} del {{titulo}}, con estructura de madera.'),
 dict(slug='plantilla-jjcc',g='mue',title='{{titulo}}',proj='{{subtitulo}}',
  lede='{{titulo}} en {{subtitulo|min}}. Es un modelo de muestra para {{frase:muestra}}; la desarrollé en Revit para {{credito:Para}}.'),
 dict(slug='casa-violeta',g='dis',title='{{titulo}}',proj='{{subtitulo}} en {{lugar}}',
  lede='{{subtitulo}} en {{lugar}}, {{frase:lote}}. Proyecto y modelo de {{credito:Proyecto y modelo}}, {{periodo}}. El entorno se recortó a 5 m alrededor de la vivienda.'),
 dict(slug='casa-h',g='dis',title='{{titulo}}',proj='{{subtitulo}}',lede='{{titulo}}, encargo independiente de {{periodo}} {{frase:cliente}}. {{frase:modelo}}'),
 dict(slug='casa-nilo',g='dis',title='{{titulo}}',proj='Proyecto para {{credito:Para}}',lede='{{titulo}}, proyecto de {{periodo}} desarrollado para {{credito:Para}}, {{frase:cliente}}. {{frase:modelo}}'),
 dict(slug='mastil-2',g='dis',title='{{titulo}}',proj='{{subtitulo}}',lede='{{titulo}}, proyecto de {{periodo}} desarrollado para {{credito:Para}}, {{frase:cliente}}. {{frase:modelo}}'),
]
GROUPS={
 'inf':('Modelos de información BIM','Cinco modelos con lo que necesita quien construye: cada elemento lleva su familia, tipo, nivel, fase de obra y cantidades, y se recorren por sistema, nivel y material.'),
 'mue':('Plantilla de muestra','Una plantilla estructural para ingeniería: el modelo base sobre el que un estudio empieza a trabajar en BIM.'),
 'dis':('Modelos de diseño','Modelos para decidir forma y distribución. El detalle constructivo llega después, en los modelos de información.')}
def head(slug):
    f=f'{OUT}/m-{slug}.bim' if os.path.exists(f'{OUT}/m-{slug}.bim') else f'{OUT}/{slug}.bim'
    z=zlib.decompress(open(f,'rb').read());jl=struct.unpack('<I',z[4:8])[0]
    return json.loads(z[16:16+jl]),os.path.getsize(f)
def fmt(n): return f'{n:,}'
meta={}
for r in REG:
    h,sz=head(r['slug']);st=h['st']
    lv=[l for l in h['lv'] if l['z'] is not None and l['c']>0]
    r.update(n=st['n'],shown=st['shown'],types=st['types'],levels=len(lv),kb=round(sz/1024),tris=st['tris'],app=re.sub(r'\s*\(.*?\)','',h['app']).replace('Autodesk ','').strip(),schema=h['schema'])
    if r['slug']=='casa-violeta': r['schema']='IFC2X3'
# --- src/bimreg.js
open('src/bimreg.js','w',encoding='utf-8').write('/* generado por tools/bim/registry.py: no editar a mano */\nexport default '+json.dumps({'models':REG,'groups':GROUPS},ensure_ascii=False,indent=1)+';\n')
print('ok',[(r['slug'],r['n'],r['types'],r['levels'],r['kb']) for r in REG])
