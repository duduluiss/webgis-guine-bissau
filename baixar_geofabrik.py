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

def main():
    # URLs oficiais do Geofabrik para a Guiné-Bissau
    urls = [
        "https://download.geofabrik.de/africa/guinea-bissau-latest-free.shp.zip",
        "https://download.geofabrik.de/africa/guinea-bissau-latest.osm.pbf",
        "https://download.geofabrik.de/africa/guinea-bissau-latest.osm.bz2"
    ]

    output_dir = "dados_geofabrik_guine_bissau"

    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        print(f"Diretório criado: {output_dir}")

    for url in urls:
        filename = url.split("/")[-1]
        output_path = os.path.join(output_dir, filename)
        
        print(f"\nIniciando o download de {filename}...")
        try:
            urllib.request.urlretrieve(url, output_path, reporthook=report_progress)
            print(f"\n[OK] Salvo em: {output_path}")
            
            # Se for o arquivo de shapefiles, já extraímos para organizar por camadas/tags
            if filename.endswith(".shp.zip"):
                print(f"Extraindo dados do {filename} (separados por camadas/tags)...")
                extract_dir = os.path.join(output_dir, "shapefiles_separados_por_tag")
                if not os.path.exists(extract_dir):
                    os.makedirs(extract_dir)
                with zipfile.ZipFile(output_path, 'r') as zip_ref:
                    zip_ref.extractall(extract_dir)
                print(f"[OK] Dados separados por tag extraídos em: {extract_dir}")
                
        except Exception as e:
            print(f"\n[ERRO] Falha ao processar {filename}: {e}")

    print("\nTodos os processos foram concluídos com sucesso!")

if __name__ == "__main__":
    main()
