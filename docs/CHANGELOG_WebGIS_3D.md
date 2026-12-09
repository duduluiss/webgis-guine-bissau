# Changelog — WebGIS Guiné-Bissau (a partir da Visualização 3D)

**Repositório:** `https://github.com/duduluiss/webgis-guine-bissau`  
**Site publicado:** `https://duduluiss.github.io/webgis-guine-bissau/`

---

## [Atual] Separação de Cultura e Patrimônio vs. Esporte e Lazer (`788c7ed`)
- Dividida a antiga camada `cultura_esportes.geojson` em duas camadas independentes:
  - **Cultura e Patrimônio** (`cultura_patrimonio.geojson`, **38 pontos**): museus, memoriais, fortalezas, monumentos e centros culturais, com cor bronze (`#b45309`) e ícone sóbrio de acervo (`Library`), removendo o ícone de taça esportiva de marcos históricos como o *Memorial da Escravatura e do Tráfico Negreiro de Cacheu*.
  - **Esporte e Lazer** (`esportes.geojson`, **15 pontos**): estádios e campos desportivos, com cor verde (`#16a34a`) e ícone `Trophy`.
- Atualizados os pacotes de download Shapefile individuais (`cultura_patrimonio_shp.zip`, `esportes_shp.zip`), o pacote completo (`guine_bissau_todas_camadas_shp.zip`), a legenda e a clusterização por tema.

## Clusterização Dinâmica por Camada Temática (`09b2c83`)
- Instalado `leaflet.markercluster` (`2.0.0`) e criado o componente `ClusteredGeoJSON.jsx`.
- Aplicado agrupamento dinâmico por cor de tema em **Governo** (`#1e3a8a`), **Saúde** (`#dc2626`), **Educação** (`#4f46e5`), **Cultura e Patrimônio** (`#b45309`), **Esporte e Lazer** (`#16a34a`), **Aeroportos** (`#1e293b`), **Portos e Cais** (`#0369a1`) e **Sedes dos Setores** (`#059669`), mantendo **Capital Nacional** e **Capitais Regionais** fixas.
- Adicionada expansão progressiva com zoom e abertura em leque (*spiderfy*) para marcadores no mesmo quarteirão.

## Exclusão de Pontos Fora dos Limites e Remoção de Farmácias (`37e9a0d`)
- Aplicada filtragem espacial estrita pelo limite oficial nacional (`pais.geojson`), removendo **18 pontos** situados além da fronteira no Senegal ou na Guiné-Conacri (`Kadignet`, `Katchek`, `Bagadaia`, `Mpack`, `Pirada`, etc.).
- Removidas todas as **16 farmácias** comerciais de `saude.geojson` para manter a camada focada em unidades médico-hospitalares (**31 unidades assistenciais**).
- Regerados todos os Shapefiles individuais e o pacote consolidado (`4,76 MB`).

## Auditoria Oficial e Padronização em Português das Camadas OSM (`84bdd48`)
- Auditoria cruzada com portais oficiais da Guiné-Bissau (`bissaugov.com`, `minsap.gw`, `apgbports.com`, `ENSTT`, `Bandim Health Project`).
- Removidos ruídos do OpenStreetMap: pedágios em alemão (`Brückenmaut`, `Straßenmaut`), pluviômetros comunitários, partido político, erros de digitação, estabelecimentos comerciais fora de categoria e duplicatas entre camadas.
- Corrigidas classificações e nomes oficiais (ex.: *Escola Normal Superior Tchico Té*, *UniPiaget*, *Hospital de Cumura (Hanseníase e Tuberculose)*, *Centro de Saúde de Canogo*, *Projeto de Saúde de Bandim*, *Fortaleza de São José da Amura*).
- Padronizados pontos genéricos sem nome próprio no padrão `Tipo — Setor de <Setor> (necessita confirmação)`.

## Preparação e Publicação no GitHub Pages (`7b0058a`)
- Removidos os links e arquivos `.tif.zip` pesados (`1,83 GB`) da publicação online (preservados localmente em `_raster_downloads_tif/`), mantendo todas as camadas visuais PNG e todos os downloads em Shapefile.
- Alterado `BrowserRouter` para `HashRouter`, adicionado helper `assetUrl`/`absoluteAssetUrl` com suporte a `BASE_URL` e criado workflow automático em `.github/workflows/deploy-pages.yml` para publicação em `https://duduluiss.github.io/webgis-guine-bissau/`.

## Remoção Integral de Emojis da Interface
- Removidos todos os emojis de textos, botões, tooltips, popups, legenda e indicador sazonal da barra temporal CHIRPS em `WebGIS.jsx`, substituindo-os por ícones vetoriais SVG (`lucide-react`).

## Integração da Camada de Bacias Hidrográficas (HydroBASINS)
- Processados e recortados os polígonos do **HydroBASINS v1c (Nível 7)** para a Guiné-Bissau (**21 sub-bacias**, `34.557,4 km²`), enriquecidos com sistema hidrográfico, rios principais, área nacional, drenagem a montante e códigos Pfafstetter/HYBAS.
- Criado o pane `basinsPane` (`z-index: 440`) abaixo de rios e limites administrativos, legenda cromática dedicada e exportação em `bacias_hidrograficas_shp.zip`.

## Limpeza Territorial e Novas Camadas Sociais / Infraestrutura
- Limpeza de `pais.geojson` (`1` polígono nacional) e `setores.geojson` (`39` setores poligonais).
- Inclusão e integração completa de **Saúde**, **Educação**, **Governo e Órgãos Públicos**, **Cultura e Esportes**, **Aeroportos e Aeródromos** e **Portos e Cais Fluviais**, com `renderPointPopupHtml`, ícones próprios, tooltips e downloads `.shp.zip`.

## Correção de Iluminação PBR nos Modos VR e AR (USDZ / Quick Look)
- Corrigido o aspecto acinzentado dos modelos 3D nos modos VR e Realidade Aumentada (iOS Quick Look) mediante geração explícita de vetores normais (`NORMAL`) e conversão sRGB -> Linear PBR nos **49 modelos `.glb`**.

## Responsividade Mobile
- Reestruturação responsiva de `Landing.jsx`, `WebGIS.jsx` e `Model3DModal.jsx` para smartphones e tablets: gaveta lateral deslizante, controles táteis, legenda recolhível, barra temporal adaptada e seletor móvel de unidades 3D.

## Lançamento da Visualização 3D e Realidade Aumentada (Marco Inicial)
- Implementação do `Model3DModal.jsx` com `@google/model-viewer` para **49 unidades territoriais** (1 País, 9 Regiões e 39 Setores) em malha `.glb` com extrusão altimétrica exata por recorte administrativo.
- Adição de troca dinâmica de texturas (`EOxCloudless Sentinel-2 10m 2025`, `Hipsometria`, `Uso do Solo`, `Inundação`), pinos 3D interativos com foco de câmera, estatísticas de relevo/população, suporte a AR (`WebXR` / `Scene Viewer` / `Quick Look`), download `.glb` e integração com os popups do mapa.
