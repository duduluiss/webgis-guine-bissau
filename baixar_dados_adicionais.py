import os
import urllib.request
import sys
import zipfile

def report_progress(block_num, block_size, total_size):
    downloaded = block_num * block_size
    if total_size > 0:
        percent = downloaded * 100 / total_size
        if percent > 100:
            percent = 100
        sys.stdout.write(f"\rProgresso: {percent:.2f}% ({downloaded / (1024 * 1024):.2f} MB / {total_size / (1024 * 1024):.2f} MB)")
        sys.stdout.flush()
    else:
        sys.stdout.write(f"\rProgresso: {downloaded / (1024 * 1024):.2f} MB baixados")
        sys.stdout.flush()

datasets = [
    # 1. Limites Administrativos Oficiais (GADM)
    {
        "category": "1_Limites_Administrativos",
        "url": "https://geodata.ucdavis.edu/gadm/gadm4.1/shp/gadm41_GNB_shp.zip",
        "name": "gadm41_GNB_shp.zip"
    },
    # 2. Relevo e Elevação (DIVA-GIS SRTM) - Arquivo .tif dentro do zip
    {
        "category": "2_Relevo_Topografia",
        "url": "https://biogeo.ucdavis.edu/data/diva/alt/GNB_alt.zip",
        "name": "GNB_alt.zip"
    },
    # 3. Densidade Populacional (WorldPop 1km) - GeoTIFF direto
    {
        "category": "3_Populacao",
        "url": "https://data.worldpop.org/GIS/Population/Global_2000_2020_1km_UNadj/2020/GNB/gnb_ppp_2020_1km_Aggregated_UNadj.tif",
        "name": "gnb_ppp_2020_1km_Aggregated_UNadj.tif"
    },
    # 4. Uso do Solo e Cobertura Vegetal (DIVA-GIS)
    {
        "category": "4_Uso_do_Solo_Vegetacao",
        "url": "https://biogeo.ucdavis.edu/data/diva/cov/GNB_cov.zip",
        "name": "GNB_cov.zip"
    },
    # 5. Corpos D'Água Adicionais (DIVA-GIS)
    {
        "category": "5_Hidrografia_Oficial",
        "url": "https://biogeo.ucdavis.edu/data/diva/wat/GNB_wat.zip",
        "name": "GNB_wat.zip"
    }
]

def main():
    base_dir = "dados_atlas_complementares"
    
    if not os.path.exists(base_dir):
        os.makedirs(base_dir)
        print(f"Diretório principal criado: {base_dir}")

    for ds in datasets:
        cat_dir = os.path.join(base_dir, ds["category"])
        if not os.path.exists(cat_dir):
            os.makedirs(cat_dir)
            
        output_path = os.path.join(cat_dir, ds["name"])
        
        print(f"\n--- Iniciando o download para: {ds['category']} ---")
        try:
            # Usando header customizado porque alguns servidores bloqueiam requests padrão
            req = urllib.request.Request(
                ds["url"], 
                headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
            )
            with urllib.request.urlopen(req, timeout=30) as response, open(output_path, 'wb') as out_file:
                total_size = int(response.info().get('Content-Length', -1))
                block_size = 1024 * 8
                block_num = 0
                while True:
                    buffer = response.read(block_size)
                    if not buffer:
                        break
                    block_num += 1
                    out_file.write(buffer)
                    report_progress(block_num, block_size, total_size)
            print(f"\n[OK] Download concluído: {output_path}")
            
            # Se for um arquivo ZIP, já extraímos
            if output_path.endswith(".zip"):
                print("Extraindo arquivo ZIP...")
                with zipfile.ZipFile(output_path, 'r') as zip_ref:
                    zip_ref.extractall(cat_dir)
                print(f"[OK] Extraído com sucesso em {cat_dir}")
                
        except Exception as e:
            print(f"\n[ERRO] Falha ao baixar {ds['name']}: {e}")

    print("\nTodos os downloads complementares foram processados!")

if __name__ == "__main__":
    main()
