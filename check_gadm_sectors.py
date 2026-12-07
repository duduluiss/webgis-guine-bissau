import geopandas as gpd
import os

project_dir = os.path.dirname(os.path.abspath(__file__))
gadm2_path = os.path.join(project_dir, "dados_atlas_complementares", "1_Limites_Administrativos", "gadm41_GNB_2.shp")

if os.path.exists(gadm2_path):
    gdf = gpd.read_file(gadm2_path)
    print("Total de setores no GADM:", len(gdf))
    print("\nRegiões e Setores no GADM:")
    for reg, group in gdf.groupby('NAME_1'):
        print(f"\n--- {reg} ({len(group)} setores) ---")
        for idx, row in group.iterrows():
            print(f"  - {row['NAME_2']}")
