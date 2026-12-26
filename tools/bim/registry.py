"""Registro de los 10 modelos BIM . Textos de Alex/CV + cifras medidas en cada IFC.
Uso: python3 tools/bim/registry.py [carpeta_con_los_.bim] → escribe src/bimreg.js; sin carpeta, lee public/models. Las tarjetas y fichas las arma
la plantilla del sitio (src/plantillas/). Nombres, fechas, lugares y créditos no van aquí: se citan con {{titulo}}, {{subtitulo}},
{{lugar}}, {{periodo}} o {{credito:Rótulo}}, y salen del proyecto que contiene el modelo (contenido/proyectos/)"""
import sys,json,zlib,struct,os,re,html
OUT=sys.argv[1] if len(sys.argv)>1 else 'public/models'
REG=[
 dict(slug='gocta-1b',g='inf',title='Módulo 1B',tags=['Bienestudio 2025'],
  lede='Módulo 1B del {{titulo}}: pilares y vigas en acero, concreto y madera, con 351 uniones metálicas modeladas como elementos propios, más muros y cubierta. Cada elemento lleva su familia, tipo, nivel y cantidades.'),
 dict(slug='gocta-1a',g='inf',title='Módulo 1A',tags=['Bienestudio 2025'],
  lede='Módulo 1A del {{titulo}}. El modelo separa por fase lo existente (309 elementos) de lo nuevo; el modo Fase del visor lo muestra.'),
 dict(slug='hotel-tucan',g='inf',title='{{titulo}}',proj='{{subtitulo}}',tags=['Bienestudio 2025'],
  lede='Levantamiento 3D en BIM del {{titulo}}, ordenado por niveles, con sus puertas, ventanas, escaleras y muros cortina. Para la web, el modelo se giró 21.75° para alinear el edificio con los ejes del visor, y el terreno se reconstruyó como una superficie continua: donde el IFC no lo cubría se completó con la cota más cercana.'),
 dict(slug='pumarrinri-mod3a',g='inf',title='Módulo 3A',tags=['Bienestudio 2025'],
  lede='Módulo 3A del {{titulo}}, con estructura de pilares y vigas de madera. Para la web, el terreno se reconstruyó como una superficie continua a partir del sólido topográfico del IFC.'),
 dict(slug='pumarrinri-banos',g='inf',title='Baños de recepción',tags=['Bienestudio 2025'],
  lede='Baños nuevos de la recepción del {{titulo}}, con estructura de madera.'),
 dict(slug='plantilla-jjcc',g='mue',title='{{titulo}}',proj='{{subtitulo}}',tags=['Modelo de muestra'],
  lede='{{titulo}} en acero y concreto. Es un modelo de muestra para un estudio de ingeniería que quería implementar BIM; la desarrollé en Revit para {{credito:Para}}.'),
 dict(slug='casa-violeta',g='dis',title='{{titulo}}',proj='{{subtitulo}} en {{lugar}}',tags=['2022'],
  lede='{{subtitulo}} en {{lugar}}, sobre un lote de 10×20 m. Proyecto y modelo de {{credito:Proyecto y modelo}}, {{periodo}}. El entorno se recortó a 5 m alrededor de la vivienda.'),
 dict(slug='casa-h',g='dis',title='{{titulo}}',proj='{{subtitulo}}',tags=['2024'],lede='{{titulo}}, encargo independiente de {{periodo}} para una persona natural. Modelo de diseño en Revit: volumetría y distribución por niveles.'),
 dict(slug='casa-nilo',g='dis',title='{{titulo}}',proj='Proyecto para {{credito:Para}}',tags=['2022'],lede='{{titulo}}, proyecto de {{periodo}} desarrollado para {{credito:Para}}, para un tercero. Modelo de diseño en Revit: volumetría y distribución por niveles.'),
 dict(slug='mastil-2',g='dis',title='{{titulo}}',proj='{{subtitulo}}',tags=['2024'],lede='{{titulo}}, proyecto de {{periodo}} desarrollado para {{credito:Para}}, para un cliente particular. Modelo de diseño en Revit: volumetría y distribución por niveles.'),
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
# las etiquetas con años son datos del registro interno; el sitio no las muestra
# --- src/bimreg.js
open('src/bimreg.js','w',encoding='utf-8').write('/* generado por tools/bim/registry.py: no editar a mano */\nexport default '+json.dumps({'models':REG,'groups':GROUPS},ensure_ascii=False,indent=1)+';\n')
print('ok',[(r['slug'],r['n'],r['types'],r['levels'],r['kb']) for r in REG])
