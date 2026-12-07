$urls = @(
    "https://download.geofabrik.de/africa/guinea-bissau-latest.osm.pbf",
    "https://download.geofabrik.de/africa/guinea-bissau-latest-free.shp.zip",
    "https://download.geofabrik.de/africa/guinea-bissau-latest.osm.bz2"
)

$outputDir = "dados_geofabrik_guine_bissau"

if (!(Test-Path -Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir | Out-Null
    Write-Host "Diretório criado: $outputDir"
}

foreach ($url in $urls) {
    $filename = $url.Split("/")[-1]
    $outputPath = Join-Path -Path $outputDir -ChildPath $filename
    
    Write-Host "`nBaixando $filename..." -ForegroundColor Cyan
    try {
        Invoke-WebRequest -Uri $url -OutFile $outputPath
        Write-Host "[OK] Download concluído: $outputPath" -ForegroundColor Green
    } catch {
        Write-Host "[ERRO] Falha ao baixar $filename: $_" -ForegroundColor Red
    }
}

Write-Host "`nTodos os downloads foram concluídos!" -ForegroundColor Green
