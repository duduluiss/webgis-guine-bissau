import urllib.request
import urllib.parse
import json
import os
import subprocess
import time

desktop_path = os.path.join(os.environ['USERPROFILE'], 'Desktop', 'Guine_Bissau_Limites_OSM')
os.makedirs(desktop_path, exist_ok=True)

queries = {
    'rios_linhas': '''[out:json];
area["ISO3166-1"="GW"]->.a;
(
  way["waterway"~"^(river|stream|canal)$"](area.a);
);
out body;
>;
out skel qt;''',
    'massas_dagua': '''[out:json];
area["ISO3166-1"="GW"]->.a;
(
  relation["natural"="water"](area.a);
  way["natural"="water"](area.a);
  relation["waterway"="riverbank"](area.a);
  way["waterway"="riverbank"](area.a);
);
out body;
>;
out skel qt;''',
    'areas_alagadas': '''[out:json];
area["ISO3166-1"="GW"]->.a;
(
  relation["natural"="wetland"](area.a);
  way["natural"="wetland"](area.a);
);
out body;
>;
out skel qt;'''
}

url = 'https://overpass-api.de/api/interpreter'

for name, query in queries.items():
    print(f"Baixando dados para: {name}...")
    data = urllib.parse.urlencode({'data': query}).encode('utf-8')
    req = urllib.request.Request(url, data=data)
    req.add_header('User-Agent', 'GeoDataDownloader/1.0')
    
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
    
    time.sleep(10) # avoid rate limiting between requests
