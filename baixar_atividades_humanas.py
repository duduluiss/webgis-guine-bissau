import urllib.request
import urllib.parse
import json
import os
import subprocess
import time

project_dir = os.path.dirname(os.path.abspath(__file__))
output_dir = os.path.join(project_dir, "dados_atividades_humanas")
os.makedirs(output_dir, exist_ok=True)

queries = {
    'governamental': '''[out:json][timeout:90];
area["ISO3166-1"="GW"]->.a;
(
  nwr["office"="government"](area.a);
  nwr["government"](area.a);
  nwr["amenity"~"^(townhall|courthouse|police|post_office|prison|customs|embassy)$"](area.a);
  nwr["diplomatic"](area.a);
  nwr["military"~"^(office|barracks|checkpoint|base)$"](area.a);
);
out center;''',

    'educacional': '''[out:json][timeout:90];
area["ISO3166-1"="GW"]->.a;
(
  nwr["amenity"~"^(school|university|college|kindergarten|library|research_institute)$"](area.a);
);
out center;''',

    'saude': '''[out:json][timeout:90];
area["ISO3166-1"="GW"]->.a;
(
  nwr["amenity"~"^(hospital|clinic|doctors|pharmacy|dentist)$"](area.a);
  nwr["healthcare"](area.a);
);
out center;''',

    'cultura_e_esporte': '''[out:json][timeout:90];
area["ISO3166-1"="GW"]->.a;
(
  nwr["amenity"~"^(theatre|cinema|arts_centre|community_centre|place_of_worship)$"](area.a);
  nwr["tourism"~"^(museum|gallery|monument|attraction)$"](area.a);
  nwr["historic"~"^(monument|memorial|ruins|archaeological_site|heritage|building|castle|fort)$"](area.a);
  nwr["leisure"~"^(sports_centre|stadium|pitch|track|fitness_centre|swimming_pool)$"](area.a);
  nwr["sport"](area.a);
);
out center;'''
}

endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
    'https://z.overpass-api.de/api/interpreter'
]

results_summary = {}

for idx, (name, query) in enumerate(queries.items()):
    print(f"\n==========================================")
    print(f"[{idx+1}/{len(queries)}] Baixando camada: {name}...")
    print(f"==========================================")
    
    url = endpoints[idx % len(endpoints)]
    data = urllib.parse.urlencode({'data': query}).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={'User-Agent': 'GeoDataDownloader/1.0'})
    
    if idx > 0:
        time.sleep(3) # Pausa amigável para evitar rate-limit
    
    try:
        with urllib.request.urlopen(req) as res:
            osm_json = json.loads(res.read().decode('utf-8'))
            elements_count = len(osm_json.get('elements', []))
            print(f"-> Elementos OSM retornados pela API: {elements_count}")
            
            temp_osm_file = os.path.join(output_dir, f"temp_{name}.osm.json")
            with open(temp_osm_file, 'w', encoding='utf-8') as f:
                json.dump(osm_json, f)
            
            geojson_file = os.path.join(output_dir, f"{name}.geojson")
            print(f"-> Convertendo para GeoJSON via osmtogeojson...")
            cmd = f'npx osmtogeojson "{temp_osm_file}" > "{geojson_file}"'
            subprocess.run(cmd, shell=True, check=True)
            
            if os.path.exists(temp_osm_file):
                os.remove(temp_osm_file)
            
            # Verificar e resumir features geradas
            with open(geojson_file, 'r', encoding='utf-8') as f:
                gj_data = json.load(f)
                feat_count = len(gj_data.get('features', []))
                results_summary[name] = {
                    'arquivo': f"{name}.geojson",
                    'caminho': geojson_file,
                    'total_pontos': feat_count
                }
                print(f"-> Sucesso! Salvo: {geojson_file} ({feat_count} feições)")
                
    except Exception as e:
        print(f"ERRO ao processar {name}: {e}")
        results_summary[name] = {'erro': str(e)}

print("\n\n################ RESUMO FINAL ################")
print(json.dumps(results_summary, indent=2, ensure_ascii=False))
