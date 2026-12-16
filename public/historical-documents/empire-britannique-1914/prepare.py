# Map preparation, University of Minnesota historical boundaries (CC BY 3.0 US).
import sys,json
sys.path.insert(0,'/tmp/socrato-map-python')
from shapely.geometry import shape,mapping,box
from shapely.ops import unary_union
from shapely import make_valid
from pathlib import Path
root=Path(__file__).parent
src=json.load(open('/tmp/socrato-1914-alternative.geojson'))
groups={}
for f in src['features']:
 n=f['properties']['NAME'].strip()
 if n=='Antarctica':continue
 n={'Ireland':'United Kingdom','Finland':'Russian Empire','Russian Federation':'Russian Empire','Territory Of Alaska':'United States','Territory of Hawaii':'United States'}.get(n,n)
 g=make_valid(shape(f['geometry']))
 if n=='Dominion of Canada':
  # Newfoundland was a separate dominion; show the island distinctly.
  island=g.intersection(box(-60.5,46,-50,52.1))
  groups.setdefault('Newfoundland',[]).append(island)
  g=g.difference(island)
 groups.setdefault(n,[]).append(g)
dominions={'Dominion of Canada','Newfoundland','Australia','New Zealand','South Africa'}
colonies={'Territory of Papua','Cook Islands','Norfolk Island','Niue','Nauru-NOT-BRITISH-1914','Gilbert Islands','Pitcairn','Solomon Islands','Tokelau','Tonga','Ellice Island','New Hebrides Island','Falkland Islands','British Guyana','Trinidad','St. Christopher Islands','Anguilla','Bahamas','British Honduras','Bermuda','Barbados','Cayman Islands','Dominica','Grenada','Jamaica','Saint Lucia','Saint Vincent and the Grenadines','British Virgin Islands','Guernsey','Gibraltar','Isle of Man','Jersey','Malta','British Burma','Cocos Islands','Christmas Island','Cyprus','India','Chagos Islands','Ceylon','Maldives','British Malaya','Singapore','Aden','Hong Kong','Anglo-Egyptian Sudan','Bechuanaland','Gold Coast','British East Africa','Mauritius','Nyasaland','Nigeria','Ascension Island','Sierra Leone','Seychelles','Uganda','Rhodesia','Egypt','British Somaliland','Fiji'}
features=[]
for n,parts in groups.items():
 g=unary_union(parts).simplify(.045,preserve_topology=True)
 # Remove tiny artefacts outside Canada's genuine geographic envelope.
 if n=='Dominion of Canada':g=g.intersection(box(-142,41,-50,85))
 cat='uk' if n=='United Kingdom' else 'dominion' if n in dominions else 'colony' if n in colonies else 'other'
 features.append({'type':'Feature','properties':{'name':n,'category':cat},'geometry':mapping(g)})
(root/'world-1914.geojson').write_text(json.dumps({'type':'FeatureCollection','features':features},separators=(',',':')))
print(len(features),'territories',sum(f['properties']['category']=='dominion' for f in features),'dominions')
