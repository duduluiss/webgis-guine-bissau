import urllib.request
import urllib.parse
import json
import os
import subprocess
import time

desktop_path = os.path.join(os.environ['USERPROFILE'], 'Desktop', 'Guine_Bissau_Limites_OSM')
os.makedirs(desktop_path, exist_ok=True)

queries = {
    'rodovias_principais': '[out:json];area["ISO3166-1"="GW"]->.a;way["highway"~"^(trunk|primary|trunk_link|primary_link)$"](area.a);out body;>;out skel qt;',
    'rodovias_secundarias': '[out:json];area["ISO3166-1"="GW"]->.a;way["highway"~"^(secondary|secondary_link)$"](area.a);out body;>;out skel qt;',
    'rodovias_terciarias': '[out:json];area["ISO3166-1"="GW"]->.a;way["highway"~"^(tertiary|tertiary_link)$"](area.a);out body;>;out skel qt;',
    'rodovias_locais': '[out:json];area["ISO3166-1"="GW"]->.a;way["highway"~"^(unclassified|residential|living_street)$"](area.a);out body;>;out skel qt;'
}

endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
    'https://z.overpass-api.de/api/interpreter'
]

for i, (name, query) in enumerate(queries.items()):
    print(f"Baixando dados para: {name}...")
    data = urllib.parse.urlencode({'data': query}).encode('utf-8')
    url = endpoints[i % len(endpoints)]
    req = urllib.request.Request(url, data=data)
    req.add_header('User-Agent', 'GeoDataDownloader/1.0')
    
    if i > 0:
        time.sleep(10) # avoid rate limiting
    
    try:
        with urllib.request.urlopen(req) as res:
            osm_data = res.read().decode('utf-8')
            json_file = os.path.join(desktop_path, f"{name}.osm.json")
            with open(json_file, 'w', encoding='utf-8') as f:
                f.write(osm_data)
        
        print(f"Convertendo {name} para GeoJSON...")
        geojson_file = os.path.join(desktop_path, f"{name}.geojson")
        
        # Use npx osmtogeojson to convert
        cmd = f'npx osmtogeojson "{json_file}" > "{geojson_file}"'
        subprocess.run(cmd, shell=True, check=True)
        
        # Remove the intermediate json file
        os.remove(json_file)
        print(f"Salvo: {geojson_file}")
    except subprocess.CalledProcessError as e:
        print(f"Erro na conversão de {name}: {e}")
    except urllib.error.HTTPError as e:
        print(f"HTTP Error {e.code}: {e.reason} para {name}")
    except Exception as e:
        print(f"Erro ao processar {name}: {e}")
