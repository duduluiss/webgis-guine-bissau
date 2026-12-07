import json
import os

project_dir = os.path.dirname(os.path.abspath(__file__))
output_dir = os.path.join(project_dir, "dados_atividades_humanas")
os.makedirs(output_dir, exist_ok=True)

# 39 Sedes de Setores distribuídas nas 9 Regiões da Guiné-Bissau
sedes_39 = [
    # 1. Sector Autónomo de Bissau (1)
    {"nome": "Bissau", "setor": "Bissau", "regiao": "Sector Autónomo de Bissau", "tipo": "Capital Nacional", "is_cap_reg": True, "is_cap_nac": True, "lat": 11.8613, "lon": -15.5831},
    
    # 2. Região de Bafatá (6)
    {"nome": "Bafatá", "setor": "Bafatá", "regiao": "Bafatá", "tipo": "Capital Regional", "is_cap_reg": True, "is_cap_nac": False, "lat": 12.1723, "lon": -14.6555},
    {"nome": "Bambadinca", "setor": "Bambadinca", "regiao": "Bafatá", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.0235, "lon": -14.8606},
    {"nome": "Contuboel", "setor": "Contuboel", "regiao": "Bafatá", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.3755, "lon": -14.5604},
    {"nome": "Galomaro", "setor": "Galomaro", "regiao": "Bafatá", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.9529, "lon": -14.6371},
    {"nome": "Gã-Mamudo", "setor": "Gã-Mamudo", "regiao": "Bafatá", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.2713, "lon": -14.7265},
    {"nome": "Xitole", "setor": "Xitole (Cossé)", "regiao": "Bafatá", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.7349, "lon": -14.8145},
    
    # 3. Região de Biombo (3)
    {"nome": "Quinhámel", "setor": "Quinhámel", "regiao": "Biombo", "tipo": "Capital Regional", "is_cap_reg": True, "is_cap_nac": False, "lat": 11.8942, "lon": -15.8513},
    {"nome": "Safim", "setor": "Safim", "regiao": "Biombo", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.9319, "lon": -15.6154},
    {"nome": "Prabis", "setor": "Prabis", "regiao": "Biombo", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.8005, "lon": -15.7402},
    
    # 4. Região de Bolama / Bijagós (4)
    {"nome": "Bolama", "setor": "Bolama", "regiao": "Bolama", "tipo": "Capital Regional", "is_cap_reg": True, "is_cap_nac": False, "lat": 11.5776, "lon": -15.4753},
    {"nome": "Bubaque", "setor": "Bubaque", "regiao": "Bolama", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.3001, "lon": -15.8312},
    {"nome": "Caravela", "setor": "Caravela", "regiao": "Bolama", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.4933, "lon": -16.3028},
    {"nome": "Uno", "setor": "Uno", "regiao": "Bolama", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.2460, "lon": -16.1634},
    
    # 5. Região de Cacheu (8)
    {"nome": "Cacheu", "setor": "Cacheu", "regiao": "Cacheu", "tipo": "Capital Regional", "is_cap_reg": True, "is_cap_nac": False, "lat": 12.2742, "lon": -16.1649},
    {"nome": "Canchungo", "setor": "Canchungo", "regiao": "Cacheu", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.0664, "lon": -16.0319},
    {"nome": "Caió", "setor": "Caió", "regiao": "Cacheu", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.9307, "lon": -16.2001},
    {"nome": "Bula", "setor": "Bula", "regiao": "Cacheu", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.1086, "lon": -15.7110},
    {"nome": "Binar", "setor": "Binar", "regiao": "Cacheu", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.0947, "lon": -15.6232},
    {"nome": "Bigene", "setor": "Bigene", "regiao": "Cacheu", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.4393, "lon": -15.5354},
    {"nome": "São Domingos", "setor": "São Domingos", "regiao": "Cacheu", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.4027, "lon": -16.1966},
    {"nome": "Ingoré", "setor": "Ingoré", "regiao": "Cacheu", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.4077, "lon": -15.7987},
    
    # 6. Região de Gabú (5)
    {"nome": "Gabú", "setor": "Gabú", "regiao": "Gabú", "tipo": "Capital Regional", "is_cap_reg": True, "is_cap_nac": False, "lat": 12.2820, "lon": -14.2261},
    {"nome": "Pirada", "setor": "Pirada", "regiao": "Gabú", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.6635, "lon": -14.1547},
    {"nome": "Pitche", "setor": "Pitche", "regiao": "Gabú", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.3261, "lon": -13.9550},
    {"nome": "Boé", "setor": "Boé (Madina do Boé)", "regiao": "Gabú", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.7474, "lon": -14.2109},
    {"nome": "Sonaco", "setor": "Sonaco", "regiao": "Gabú", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.3952, "lon": -14.4838},
    
    # 7. Região de Oio (5)
    {"nome": "Farim", "setor": "Farim", "regiao": "Oio", "tipo": "Capital Regional", "is_cap_reg": True, "is_cap_nac": False, "lat": 12.4824, "lon": -15.2196},
    {"nome": "Mansôa", "setor": "Mansôa", "regiao": "Oio", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.0666, "lon": -15.3163},
    {"nome": "Mansabá", "setor": "Mansabá", "regiao": "Oio", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.2950, "lon": -15.1713},
    {"nome": "Bissorã", "setor": "Bissorã", "regiao": "Oio", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 12.2235, "lon": -15.4507},
    {"nome": "Nhacra", "setor": "Nhacra", "regiao": "Oio", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.9589, "lon": -15.5379},
    
    # 8. Região de Quinara (4)
    {"nome": "Buba", "setor": "Buba", "regiao": "Quinara", "tipo": "Capital Regional", "is_cap_reg": True, "is_cap_nac": False, "lat": 11.5920, "lon": -14.9948},
    {"nome": "Empada", "setor": "Empada", "regiao": "Quinara", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.5412, "lon": -15.2275},
    {"nome": "Fulacunda", "setor": "Fulacunda", "regiao": "Quinara", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.7749, "lon": -15.1721},
    {"nome": "Tite", "setor": "Tite", "regiao": "Quinara", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.7803, "lon": -15.3995},
    
    # 9. Região de Tombali (5)
    {"nome": "Catió", "setor": "Catió", "regiao": "Tombali", "tipo": "Capital Regional", "is_cap_reg": True, "is_cap_nac": False, "lat": 11.2836, "lon": -15.2547},
    {"nome": "Bedanda", "setor": "Bedanda", "regiao": "Tombali", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.3500, "lon": -15.1094},
    {"nome": "Cacine", "setor": "Cacine", "regiao": "Tombali", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.1291, "lon": -15.0201},
    {"nome": "Quebo", "setor": "Quebo", "regiao": "Tombali", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.5389, "lon": -14.7678},
    {"nome": "Como", "setor": "Como (Komo)", "regiao": "Tombali", "tipo": "Sede de Setor", "is_cap_reg": False, "is_cap_nac": False, "lat": 11.1964, "lon": -15.3335}
]

# 1. Gerar GeoJSON completo das 39 Sedes de Setores
features_all = []
features_capitais = []

for idx, item in enumerate(sedes_39, 1):
    props = {
        "id": idx,
        "nome": item["nome"],
        "setor": item["setor"],
        "regiao": item["regiao"],
        "tipo": item["tipo"],
        "is_capital_regional": item["is_cap_reg"],
        "is_capital_nacional": item["is_cap_nac"],
        "latitude": round(item["lat"], 4),
        "longitude": round(item["lon"], 4)
    }
    
    feat = {
        "type": "Feature",
        "properties": props,
        "geometry": {
            "type": "Point",
            "coordinates": [item["lon"], item["lat"]]
        }
    }
    features_all.append(feat)
    
    if item["is_cap_reg"]:
        features_capitais.append(feat)

# Salvar localidades_e_povoados.geojson (com as 39 Sedes)
out_sedes = os.path.join(output_dir, "localidades_e_povoados.geojson")
with open(out_sedes, "w", encoding="utf-8") as f:
    json.dump({
        "type": "FeatureCollection",
        "name": "Sedes_dos_39_Setores_Guine_Bissau",
        "features": features_all
    }, f, ensure_ascii=False, indent=2)

# Salvar capitais_regionais.geojson (com as 9 Capitais)
out_capitais = os.path.join(output_dir, "capitais_regionais.geojson")
with open(out_capitais, "w", encoding="utf-8") as f:
    json.dump({
        "type": "FeatureCollection",
        "name": "Capitais_Regionais_Guine_Bissau",
        "features": features_capitais
    }, f, ensure_ascii=False, indent=2)

print(f"-> [OK] Gerado com sucesso: {out_sedes} ({len(features_all)} Sedes de Setores)")
print(f"-> [OK] Gerado com sucesso: {out_capitais} ({len(features_capitais)} Capitais Regionais/Nacional)")
