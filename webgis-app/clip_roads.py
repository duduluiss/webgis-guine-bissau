import geopandas as gpd
import os

print("Lendo pais.geojson...")
pais_path = "public/dados/pais.geojson"
pais_gdf = gpd.read_file(pais_path)

rodovias = [
    "public/dados/rodovias_principais.geojson",
    "public/dados/rodovias_secundarias.geojson",
    "public/dados/rodovias_terciarias.geojson"
]

for rodovia_path in rodovias:
    print(f"Processando {rodovia_path}...")
    rodovia_gdf = gpd.read_file(rodovia_path)
    
    # Clip!
    clipped_gdf = gpd.clip(rodovia_gdf, pais_gdf)
    
    # Salvar
    print(f"Salvando {rodovia_path}...")
    clipped_gdf.to_file(rodovia_path, driver="GeoJSON")

print("Recorte concluído com sucesso!")
