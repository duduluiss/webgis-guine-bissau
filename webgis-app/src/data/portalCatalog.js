/**
 * Catálogo central do GeoPortal Geográfico da Guiné-Bissau.
 * Alinhado editorialmente aos 6 Capítulos do Atlas Geográfico da Guiné-Bissau
 * + Explorador SIG Completo + Catálogo de Dados Abertos / Interoperabilidade QGIS.
 */

export const PORTAL_THEMES = [
  {
    id: 'territorio-historia',
    chapterNumber: '01',
    badge: 'Capítulo 1 · Atlas',
    title: 'Formação Histórica, Estado & Território',
    shortTitle: '1. Território & História',
    subtitle: 'Origens pré-coloniais, cartografia histórica, Guerra de Independência e organização político-administrativa.',
    description:
      'Reúne os reinos pré-coloniais (Mali e Kaabu), 11 cartas históricas georreferenciadas (Séc. XVII–1980s), plantas portuárias/urbanas (1920–1955), a evolução da Guerra de Independência (1963–1974), divisão administrativa e órgãos de Estado.',
    accent: '#991b1b',
    accentBg: '#fef2f2',
    iconName: 'Landmark',
    layerCountLabel: '11 camadas temáticas',
    highlights: ['Reinos Mali & Kaabu', 'Guerra de Independência (1963–74)', '11 Cartas Históricas', 'Divisão Administrativa & Estado'],
    toolsNote: 'Inclui Modo Cortina (Antes ↔ Hoje) e 49 Modelos 3D / RA',
    allowedLayers: [
      'pais', 'regioes', 'setores',
      'capitalNacional', 'capitaisRegionais', 'sedesSetores',
      'governo',
      'cartasHistoricas', 'planosLocais', 'imperiosPrecoloniais', 'guerraIndependencia',
    ],
    defaultActive: ['pais', 'regioes', 'capitalNacional', 'capitaisRegionais', 'guerraIndependencia'],
    defaultExpanded: {
      admin: true,
      equipamentosSociais: false,
      acervoHistorico: true,
    },
    defaultView: { center: [11.8037, -15.1804], zoom: 8 },
  },
  {
    id: 'meio-fisico-clima',
    chapterNumber: '02',
    badge: 'Capítulo 2 · Atlas',
    title: 'Meio Físico, Solos, Hidrografia & Clima',
    shortTitle: '2. Meio Físico & Clima',
    subtitle: 'Geologia, relevo (SRTM/FABDEM), solos SoilGrids, bacias hidrográficas e série climática CHIRPS (1981–2025).',
    description:
      'Permite analisar o embasamento geológico, altimetria e relevo sombreado, propriedades do solo (WRB, Carbono Orgânico e pH), bacias HydroBASINS, rede fluvial e climatologia (precipitação mensal animada, temperatura, Köppen e raios NASA).',
    accent: '#0284c7',
    accentBg: '#f0f9ff',
    iconName: 'Mountain',
    layerCountLabel: '15 camadas temáticas',
    highlights: ['Hipsometria & Relevo 3D', 'Solos SoilGrids (WRB/SOC/pH)', 'Precipitação CHIRPS (1981–2025)', 'Bacias & Rede Hidrográfica'],
    toolsNote: 'Inclui Linha do Tempo Climática mensal (45 anos CHIRPS)',
    allowedLayers: [
      'pais', 'regioes', 'capitalNacional', 'capitaisRegionais',
      'geologia', 'pedologiaSolos', 'hipsometria', 'hillshade',
      'precipitacao', 'temperaturaMedia', 'climaKoppen', 'raiosNasa',
      'baciasHidrograficas', 'hidrografiaLinhas', 'hidrografiaPoligonos',
    ],
    defaultActive: ['pais', 'regioes', 'capitalNacional', 'hipsometria', 'hillshade', 'hidrografiaLinhas'],
    defaultExpanded: {
      admin: false,
      meioFisicoClima: true,
      relevoGroup: true,
      hidrografiaGroup: true,
    },
    defaultView: { center: [11.8037, -15.1804], zoom: 8 },
  },
  {
    id: 'mar-costa-bijagos',
    chapterNumber: '03',
    badge: 'Capítulo 3 · Atlas',
    title: 'Espaço Marítimo, Costas & Bijagós',
    shortTitle: '3. Mar, Costas & Bijagós',
    subtitle: 'ZEE/AGC (UNCLOS), batimetria GEBCO, manguezais, oceanografia NASA, pesca industrial e portos históricos.',
    description:
      'Focado na vocação estuarina e arquipelágica do país: limites marítimos oficiais (Águas Interiores, 12 MN, ZEE 200 MN, AGC e Plataforma Estendida), batimetria, ecossistemas marinhos (LME), clorofila-a e TSM NASA, manguezais GMW, esforço pesqueiro e Reserva da Biosfera Bolama–Bijagós.',
    accent: '#0f766e',
    accentBg: '#f0fdfa',
    iconName: 'Waves',
    layerCountLabel: '15 camadas temáticas',
    highlights: ['ZEE, AGC & Limites UNCLOS', 'Batimetria & Oceanografia NASA', 'Manguezais & Reserva Bijagós', 'Esforço Pesqueiro (GFW) & Portos'],
    toolsNote: 'Inclui Planos Hidrográficos (1920–1955) com Modo Cortina',
    allowedLayers: [
      'pais', 'regioes', 'limitesMaritimos', 'capitalNacional', 'capitaisRegionais',
      'batimetria', 'manguezais', 'esforcoPesqueiro', 'ecossistemasMarinhosLme', 'oceanografiaNasa',
      'patrimonioUnescoRamsar', 'portos', 'planosLocais', 'riscoCF', 'riscoTS',
    ],
    defaultActive: ['pais', 'limitesMaritimos', 'batimetria', 'manguezais', 'capitalNacional'],
    defaultExpanded: {
      admin: true,
      biodiversidadeMar: true,
      meioFisicoClima: true,
      relevoGroup: true,
      infraEnergia: false,
      acervoHistorico: false,
      riscosGroup: false,
    },
    defaultView: { center: [11.62, -15.72], zoom: 8 },
  },
  {
    id: 'biodiversidade-riscos',
    chapterNumber: '04',
    badge: 'Capítulo 4 · Atlas',
    title: 'Paisagem, Biodiversidade & Riscos Naturais',
    shortTitle: '4. Biodiversidade & Riscos',
    subtitle: 'Áreas protegidas (IBAP/UNESCO/Ramsar), fauna GBIF por setor, uso do solo, queimadas NASA FIRMS e ThinkHazard.',
    description:
      'Integra conservação ambiental e vulnerabilidades territoriais: biomas, parques nacionais e sítios Ramsar, riqueza de fauna e aves migratórias (GBIF), cobertura do solo WorldCover, satélites históricos (1972/1986/2014), focos de calor NASA FIRMS e os 9 riscos naturais ThinkHazard.',
    accent: '#15803d',
    accentBg: '#f0fdf4',
    iconName: 'Trees',
    layerCountLabel: '20 camadas temáticas',
    highlights: ['Parques IBAP & Sítios UNESCO/Ramsar', 'Fauna & Aves Migratórias (GBIF)', 'Queimadas FIRMS & Uso do Solo', '9 Riscos Naturais (ThinkHazard)'],
    toolsNote: 'Compare a paisagem de 1972/1986 com hoje via Modo Cortina',
    allowedLayers: [
      'pais', 'regioes', 'setores', 'capitalNacional',
      'unidadesConservacao', 'patrimonioUnescoRamsar', 'biodiversidadeFauna', 'biomas',
      'usoSolo', 'queimadasFirms', 'sateliteHistorico',
      'riscoFL', 'riscoUF', 'riscoCF', 'riscoEH', 'riscoWF', 'riscoDG', 'riscoEQ', 'riscoTS', 'riscoLS',
    ],
    defaultActive: ['pais', 'regioes', 'capitalNacional', 'unidadesConservacao', 'patrimonioUnescoRamsar'],
    defaultExpanded: {
      admin: false,
      biodiversidadeMar: true,
      riscosGroup: true,
      acervoHistorico: false,
    },
    defaultView: { center: [11.8037, -15.1804], zoom: 8 },
  },
  {
    id: 'populacao-cultura',
    chapterNumber: '05',
    badge: 'Capítulo 5 · Atlas',
    title: 'População, Urbanização, Cultura & Sociedade',
    shortTitle: '5. População & Cultura',
    subtitle: 'Projeção demográfica 2026, densidade WorldPop, mancha urbana, luzes noturnas, línguas, religiões e equipamentos sociais.',
    description:
      'Explora a geografia humana da Guiné-Bissau: 7 variáveis censitárias regionais, população por 100 m (WorldPop), área edificada GHSL, luzes noturnas VIIRS com modo noturno, diversidade linguística e religiosa (INE-GB RGPH 2009), além da rede de saúde, educação, cultura e esportes.',
    accent: '#7c3aed',
    accentBg: '#f5f3ff',
    iconName: 'Users',
    layerCountLabel: '16 camadas temáticas',
    highlights: ['Censo 2026 (7 indicadores)', 'Religião & Geografia Linguística', 'WorldPop, Mancha Urbana & Luzes', 'Saúde, Educação, Cultura & Esporte'],
    toolsNote: 'Inclui clustering temático automático por categoria de equipamento',
    allowedLayers: [
      'pais', 'regioes', 'setores', 'capitalNacional', 'capitaisRegionais', 'sedesSetores',
      'censo', 'religiaoRegioes', 'geografiaLinguistica',
      'densidadePopulacional', 'manchaUrbana', 'luzesNoturnas',
      'saude', 'educacao', 'cultura', 'esportes',
    ],
    defaultActive: ['pais', 'regioes', 'capitalNacional', 'capitaisRegionais', 'censo'],
    defaultExpanded: {
      admin: false,
      populacaoEconomia: true,
      urbanizacaoGroup: true,
      equipamentosSociais: true,
    },
    defaultView: { center: [11.8037, -15.1804], zoom: 8 },
  },
  {
    id: 'economia-infraestrutura',
    chapterNumber: '06',
    badge: 'Capítulo 6 · Atlas',
    title: 'Economia, Recursos, Energia & Conectividade',
    shortTitle: '6. Economia & Infraestrutura',
    subtitle: 'Inclusão socioeconômica (INE-GB MICS6), recursos minerais estratégicos, rodovias, aeroportos, rede OMVG, energia e cabo ACE.',
    description:
      'Reúne os vetores produtivos e logísticos do território: indicadores econômicos domiciliares e de inclusão digital/financeira (MICS6), jazidas de bauxita, fosfato, ouro e areias pesadas, malha rodoviária em 3 níveis, aeroportos, portos, linha OMVG 225 kV, potencial solar/eólico e cabo submarino ACE.',
    accent: '#d97706',
    accentBg: '#fffbeb',
    iconName: 'Zap',
    layerCountLabel: '15 camadas temáticas',
    highlights: ['Inclusão Econômica (INE-GB MICS6)', 'Recursos Minerais Estratégicos', 'Rede Elétrica OMVG & Solar/Eólico', 'Rodovias, Portos, Aeroportos & Cabo ACE'],
    toolsNote: 'Cruze a rede elétrica com centros regionais e corredores logísticos',
    allowedLayers: [
      'pais', 'regioes', 'capitalNacional', 'capitaisRegionais',
      'economiaRegional', 'recursosMinerais',
      'aeroportos', 'portos', 'rodoviasPrincipais', 'rodoviasSecundarias', 'rodoviasTerciarias',
      'redeEletricaOmvg', 'caboSubmarinoAce', 'potencialSolar', 'potencialEolico',
    ],
    defaultActive: ['pais', 'regioes', 'capitalNacional', 'capitaisRegionais', 'economiaRegional', 'rodoviasPrincipais', 'redeEletricaOmvg'],
    defaultExpanded: {
      admin: false,
      populacaoEconomia: true,
      infraEnergia: true,
      malhaRodoviaria: true,
      energiaSubGroup: true,
      meioFisicoClima: true,
    },
    defaultView: { center: [11.8037, -15.1804], zoom: 8 },
  },
];

export const COMPLETE_EXPLORER_THEME = {
  id: 'completo',
  chapterNumber: 'SIG',
  badge: 'Modo Avançado · Completo',
  title: 'Explorador SIG Completo (Todas as Camadas)',
  shortTitle: 'Explorador SIG Completo',
  subtitle: 'Acesso simultâneo a todas as 65 camadas em 8 grupos operacionais para cruzamentos livres e análise avançada.',
  description:
    'Ideal para pesquisadores, estudantes de geoprocessamento e gestores que desejam combinar livremente qualquer camada física, demográfica, marinha, infraestrutural ou histórica no mesmo mapa.',
  accent: '#1b5e20',
  accentBg: '#ecfdf5',
  iconName: 'Layers',
  layerCountLabel: '65 camadas · 8 grupos',
  highlights: ['Todas as camadas sem restrição', 'Cruzamentos multidisciplinares', 'Modo Cortina + Série Temporal', 'Modelos 3D / RA integrados'],
  toolsNote: 'Mantém a árvore operacional completa de 8 grupos do WebGIS',
  allowedLayers: null, // null = todas as camadas visíveis
  defaultActive: ['pais', 'regioes', 'capitalNacional', 'capitaisRegionais', 'governo', 'censo'],
  defaultExpanded: {
    admin: true,
    populacaoEconomia: true,
    urbanizacaoGroup: false,
    equipamentosSociais: false,
    infraEnergia: false,
    malhaRodoviaria: true,
    energiaSubGroup: true,
    biodiversidadeMar: false,
    meioFisicoClima: false,
    relevoGroup: true,
    hidrografiaGroup: false,
    riscosGroup: false,
    acervoHistorico: true,
  },
  defaultView: { center: [11.8037, -15.1804], zoom: 8 },
};

export const ALL_THEMES_MAP = {
  ...Object.fromEntries(PORTAL_THEMES.map((t) => [t.id, t])),
  [COMPLETE_EXPLORER_THEME.id]: COMPLETE_EXPLORER_THEME,
};

export const getThemeProfile = (temaId) => ALL_THEMES_MAP[temaId] || COMPLETE_EXPLORER_THEME;

/**
 * Catálogo estruturado para a Central de Dados Abertos, Downloads e Conexão QGIS / SIG.
 * Todos os caminhos listados apontam exclusivamente para arquivos reais em `public/dados/` e `public/downloads/`.
 */
export const OPEN_DATA_DATASETS = [
  // Território & História
  { id: 'pais', title: 'Limite Internacional do País', category: 'Território & História', themeId: 'territorio-historia', format: 'GeoJSON / Shapefile', geojson: '/dados/pais.geojson', shp: '/downloads/shapefiles/pais_shp.zip', source: 'GADM / IGCP / GeoLab-UDESC' },
  { id: 'regioes', title: 'Regiões Administrativas (9 regiões)', category: 'Território & História', themeId: 'territorio-historia', format: 'GeoJSON / Shapefile', geojson: '/dados/regioes.geojson', shp: '/downloads/shapefiles/regioes_shp.zip', source: 'INE-GB / OCHA HDX' },
  { id: 'setores', title: 'Setores Administrativos (39 setores)', category: 'Território & História', themeId: 'territorio-historia', format: 'GeoJSON / Shapefile', geojson: '/dados/setores.geojson', shp: '/downloads/shapefiles/setores_shp.zip', source: 'INE-GB / OCHA HDX' },
  { id: 'capital_nacional', title: 'Capital Nacional (Bissau)', category: 'Território & História', themeId: 'territorio-historia', format: 'GeoJSON / Shapefile', geojson: '/dados/capital_nacional.geojson', shp: '/downloads/shapefiles/capital_nacional_shp.zip', source: 'Base Cartográfica Oficial GB' },
  { id: 'capitais_regionais', title: 'Capitais Regionais', category: 'Território & História', themeId: 'territorio-historia', format: 'GeoJSON / Shapefile', geojson: '/dados/capitais_regionais.geojson', shp: '/downloads/shapefiles/capitais_regionais_shp.zip', source: 'Base Cartográfica Oficial GB' },
  { id: 'sedes_setores', title: 'Sedes dos Setores', category: 'Território & História', themeId: 'territorio-historia', format: 'GeoJSON / Shapefile', geojson: '/dados/sedes_dos_setores.geojson', shp: '/downloads/shapefiles/sedes_setores_shp.zip', source: 'Base Cartográfica Oficial GB' },
  { id: 'governo', title: 'Governo e Órgãos Públicos', category: 'Território & História', themeId: 'territorio-historia', format: 'GeoJSON / Shapefile', geojson: '/dados/governo.geojson', shp: '/downloads/shapefiles/governo_shp.zip', source: 'OpenStreetMap / Auditoria Oficial GB' },
  { id: 'imperios_precoloniais', title: 'Reinos Pré-Coloniais (Mali & Confederação de Kaabu)', category: 'Território & História', themeId: 'territorio-historia', format: 'GeoJSON', geojson: '/dados/imperios_precoloniais.geojson', shp: null, source: 'historical-basemaps / Historiografia (Niane, Lopes)' },
  { id: 'guerra_independencia', title: 'Guerra de Independência (1963–1974) & Marcos Históricos', category: 'Território & História', themeId: 'territorio-historia', format: 'GeoJSON', geojson: '/dados/guerra_independencia.geojson', shp: null, source: 'Historiografia Militar / Vetorização TPS · GeoLab-UDESC' },

  // Meio Físico & Clima
  { id: 'geologia', title: 'Geologia e Hidrogeologia (BGS)', category: 'Meio Físico & Clima', themeId: 'meio-fisico-clima', format: 'GeoJSON / Shapefile', geojson: '/dados/geologia.geojson', shp: '/downloads/shapefiles/geologia_shp.zip', source: 'British Geological Survey (BGS Africa Groundwater)' },
  { id: 'bacias_hidrograficas', title: 'Bacias Hidrográficas (HydroBASINS)', category: 'Meio Físico & Clima', themeId: 'meio-fisico-clima', format: 'GeoJSON / Shapefile', geojson: '/dados/bacias_hidrograficas.geojson', shp: '/downloads/shapefiles/bacias_hidrograficas_shp.zip', source: 'WWF / HydroSHEDS HydroBASINS L6–L8' },
  { id: 'hidrografia_linhas', title: 'Rede Hidrográfica — Rios e Canais', category: 'Meio Físico & Clima', themeId: 'meio-fisico-clima', format: 'GeoJSON / Shapefile', geojson: '/dados/hidrografia_linhas.geojson', shp: '/downloads/shapefiles/hidrografia_linhas_shp.zip', source: 'OpenStreetMap / HydroSHEDS' },
  { id: 'hidrografia_poligonos', title: 'Corpos d’Água e Zonas Húmidas', category: 'Meio Físico & Clima', themeId: 'meio-fisico-clima', format: 'GeoJSON / Shapefile', geojson: '/dados/hidrografia_poligonos.geojson', shp: '/downloads/shapefiles/hidrografia_poligonos_shp.zip', source: 'OpenStreetMap / Base Hidrográfica GB' },
  { id: 'clima_koppen', title: 'Classificação Climática de Köppen-Geiger', category: 'Meio Físico & Clima', themeId: 'meio-fisico-clima', format: 'GeoJSON / Shapefile', geojson: '/dados/clima_koppen_geiger.geojson', shp: '/downloads/shapefiles/clima_koppen_geiger_shp.zip', source: 'Beck et al. (2023) · Nature Scientific Data' },
  { id: 'hipsometria_raster', title: 'Hipsometria & Relevo Sombreado (SRTM/FABDEM)', category: 'Meio Físico & Clima', themeId: 'meio-fisico-clima', format: 'Raster Web (PNG + Meta JSON)', geojson: '/dados/hipsometria_meta.json', shp: null, source: 'NASA SRTM 30m / FABDEM · GeoLab-UDESC' },
  { id: 'solos_raster', title: 'Pedologia / Solos (Classes WRB, Carbono Orgânico e pH)', category: 'Meio Físico & Clima', themeId: 'meio-fisico-clima', format: 'Raster Web (PNG + Meta JSON)', geojson: '/dados/solos_soilgrids_meta.json', shp: null, source: 'ISRIC SoilGrids v2.0 (250 m)' },
  { id: 'precipitacao_chirps', title: 'Precipitação Mensal (Série 1981–2025)', category: 'Meio Físico & Clima', themeId: 'meio-fisico-clima', format: 'Série Temporal JSON/PNG', geojson: '/dados/chirps/chirps_index.json', shp: null, source: 'UCSB CHIRPS v2.0' },

  // Mar, Costas & Bijagós
  { id: 'limites_maritimos', title: 'Limites Marítimos (ZEE 200 MN, 12 MN, AGC e Plataforma)', category: 'Mar, Costas & Bijagós', themeId: 'mar-costa-bijagos', format: 'GeoJSON / Shapefile', geojson: '/dados/limites_maritimos.geojson', shp: '/downloads/shapefiles/limites_maritimos_shp.zip', source: 'Flanders Marine Institute (Marine Regions v12)' },
  { id: 'ecossistemas_marinhos_lme', title: 'Grandes Ecossistemas Marinhos (LME Canary & Guinea)', category: 'Mar, Costas & Bijagós', themeId: 'mar-costa-bijagos', format: 'GeoJSON', geojson: '/dados/ecossistemas_marinhos_lme.geojson', shp: null, source: 'Marine Regions LME66' },
  { id: 'manguezais_raster', title: 'Manguezais Costeiros e Estuarinos (GMW 2020)', category: 'Mar, Costas & Bijagós', themeId: 'mar-costa-bijagos', format: 'Raster Web (PNG + Meta JSON)', geojson: '/dados/manguezais_gmw2020_meta.json', shp: null, source: 'Global Mangrove Watch v3.0 (2020)' },
  { id: 'esforco_pesqueiro_raster', title: 'Esforço Pesqueiro Industrial na ZEE/AGC', category: 'Mar, Costas & Bijagós', themeId: 'mar-costa-bijagos', format: 'Raster Web (PNG + Meta JSON)', geojson: '/dados/esforco_pesqueiro_gfw_meta.json', shp: null, source: 'Global Fishing Watch (GFW API v3)' },

  // Biodiversidade & Riscos
  { id: 'unidades_conservacao', title: 'Unidades de Conservação (Parques IBAP)', category: 'Biodiversidade & Riscos', themeId: 'biodiversidade-riscos', format: 'GeoJSON / Shapefile', geojson: '/dados/unidades_conservacao.geojson', shp: '/downloads/shapefiles/unidades_conservacao_shp.zip', source: 'IBAP / UNEP-WCMC WDPA' },
  { id: 'patrimonio_unesco_ramsar', title: 'Patrimônio Mundial UNESCO, Reserva Biosfera & Ramsar', category: 'Biodiversidade & Riscos', themeId: 'biodiversidade-riscos', format: 'GeoJSON / Shapefile', geojson: '/dados/patrimonio_unesco_ramsar.geojson', shp: '/downloads/shapefiles/patrimonio_unesco_ramsar_shp.zip', source: 'UNESCO WHC (2025) / Ramsar / WDPA' },
  { id: 'biodiversidade_fauna', title: 'Biodiversidade, Fauna & Aves Migratórias por Setor', category: 'Biodiversidade & Riscos', themeId: 'biodiversidade-riscos', format: 'GeoJSON / Shapefile', geojson: '/dados/biodiversidade_fauna_setores.geojson', shp: '/downloads/shapefiles/biodiversidade_fauna_setores_shp.zip', source: 'GBIF Occurrence API (agregado por setor)' },
  { id: 'biomas', title: 'Biomas e Ecorregiões Terrestres', category: 'Biodiversidade & Riscos', themeId: 'biodiversidade-riscos', format: 'GeoJSON / Shapefile', geojson: '/dados/biomas.geojson', shp: '/downloads/shapefiles/biomas_shp.zip', source: 'RESOLVE Ecoregions / WWF' },
  { id: 'uso_solo_raster', title: 'Uso e Cobertura do Solo (10 m)', category: 'Biodiversidade & Riscos', themeId: 'biodiversidade-riscos', format: 'Raster Web (PNG + Meta JSON)', geojson: '/dados/uso_cobertura_solo_meta.json', shp: null, source: 'ESA WorldCover 2021' },

  // População, Cultura & Sociedade
  { id: 'censo2026', title: 'Projeção Censitária Demográfica por Região (2026)', category: 'População & Cultura', themeId: 'populacao-cultura', format: 'GeoJSON / Shapefile', geojson: '/dados/censo2026.geojson', shp: '/downloads/shapefiles/censo2026_shp.zip', source: 'INE-GB Projeções Demográficas' },
  { id: 'religiao_regioes', title: 'Composição Religiosa por Região (III RGPH)', category: 'População & Cultura', themeId: 'populacao-cultura', format: 'GeoJSON', geojson: '/dados/religiao_regioes.geojson', shp: null, source: 'INE-GB · III RGPH 2009 (Quadro nº 7)' },
  { id: 'geografia_linguistica', title: 'Famílias Linguísticas & Língua Gestual (KDE)', category: 'População & Cultura', themeId: 'populacao-cultura', format: 'GeoJSON / Shapefile', geojson: '/dados/geografia_linguistica.geojson', shp: '/downloads/shapefiles/geografia_linguistica_shp.zip', source: 'GREG / Glottolog / Ethnologue' },
  { id: 'saude', title: 'Estabelecimentos de Saúde', category: 'População & Cultura', themeId: 'populacao-cultura', format: 'GeoJSON / Shapefile', geojson: '/dados/saude.geojson', shp: '/downloads/shapefiles/saude_shp.zip', source: 'OpenStreetMap / Auditoria Oficial GB' },
  { id: 'educacao', title: 'Instituições de Ensino', category: 'População & Cultura', themeId: 'populacao-cultura', format: 'GeoJSON / Shapefile', geojson: '/dados/educacao.geojson', shp: '/downloads/shapefiles/educacao_shp.zip', source: 'OpenStreetMap / Auditoria Oficial GB' },
  { id: 'cultura', title: 'Patrimônio Histórico e Espaços Culturais', category: 'População & Cultura', themeId: 'populacao-cultura', format: 'GeoJSON / Shapefile', geojson: '/dados/cultura_patrimonio.geojson', shp: '/downloads/shapefiles/cultura_patrimonio_shp.zip', source: 'OpenStreetMap / Auditoria Oficial GB' },
  { id: 'esportes', title: 'Infraestruturas Desportivas e Lazer', category: 'População & Cultura', themeId: 'populacao-cultura', format: 'GeoJSON / Shapefile', geojson: '/dados/esportes.geojson', shp: '/downloads/shapefiles/esportes_shp.zip', source: 'OpenStreetMap / Auditoria Oficial GB' },

  // Economia & Infraestrutura
  { id: 'economia_regional', title: 'Estrutura Socioeconômica & Inclusão Regional', category: 'Economia & Infraestrutura', themeId: 'economia-infraestrutura', format: 'GeoJSON', geojson: '/dados/economia_regional.geojson', shp: null, source: 'INE-GB · MICS6 (2018–2019) & Características Econômicas' },
  { id: 'recursos_minerais', title: 'Recursos Minerais Estratégicos (Bauxita, Fosfato, Ouro, Zircão)', category: 'Economia & Infraestrutura', themeId: 'economia-infraestrutura', format: 'GeoJSON / Shapefile', geojson: '/dados/recursos_minerais.geojson', shp: '/downloads/shapefiles/recursos_minerais_shp.zip', source: 'USGS Mineral Resources / Mapeamento Geológico GB' },
  { id: 'aeroportos', title: 'Aeroportos e Aeródromos', category: 'Economia & Infraestrutura', themeId: 'economia-infraestrutura', format: 'GeoJSON / Shapefile', geojson: '/dados/aeroportos.geojson', shp: '/downloads/shapefiles/aeroportos_shp.zip', source: 'OpenStreetMap / OurAirports' },
  { id: 'portos', title: 'Portos Marítimos e Cais Fluviais', category: 'Economia & Infraestrutura', themeId: 'economia-infraestrutura', format: 'GeoJSON / Shapefile', geojson: '/dados/portos_cais.geojson', shp: '/downloads/shapefiles/portos_cais_shp.zip', source: 'OpenStreetMap / APGB' },
  { id: 'rodovias_principais', title: 'Malha Rodoviária — Vias Primárias', category: 'Economia & Infraestrutura', themeId: 'economia-infraestrutura', format: 'GeoJSON / Shapefile', geojson: '/dados/rodovias_principais.geojson', shp: '/downloads/shapefiles/rodovias_principais_shp.zip', source: 'OpenStreetMap' },
  { id: 'rodovias_secundarias', title: 'Malha Rodoviária — Vias Secundárias', category: 'Economia & Infraestrutura', themeId: 'economia-infraestrutura', format: 'GeoJSON / Shapefile', geojson: '/dados/rodovias_secundarias.geojson', shp: '/downloads/shapefiles/rodovias_secundarias_shp.zip', source: 'OpenStreetMap' },
  { id: 'rodovias_terciarias', title: 'Malha Rodoviária — Vias Terciárias / Pistas', category: 'Economia & Infraestrutura', themeId: 'economia-infraestrutura', format: 'GeoJSON / Shapefile', geojson: '/dados/rodovias_terciarias.geojson', shp: '/downloads/shapefiles/rodovias_terciarias_shp.zip', source: 'OpenStreetMap' },
  { id: 'rede_eletrica_omvg', title: 'Rede Elétrica (OMVG 225 kV / EAGB / Bissorã)', category: 'Economia & Infraestrutura', themeId: 'economia-infraestrutura', format: 'GeoJSON / Shapefile', geojson: '/dados/rede_eletrica_omvg.geojson', shp: '/downloads/shapefiles/rede_eletrica_omvg_shp.zip', source: 'OMVG / Banco Mundial / AfDB' },
  { id: 'cabo_submarino_ace', title: 'Cabo Submarino de Fibra Ótica ACE (Estação Suro)', category: 'Economia & Infraestrutura', themeId: 'economia-infraestrutura', format: 'GeoJSON / Shapefile', geojson: '/dados/cabo_submarino_ace.geojson', shp: '/downloads/shapefiles/cabo_submarino_ace_shp.zip', source: 'TeleGeography Submarine Cable Map' },
];

export const XYZ_TILES_SERVICES = [
  { id: 'landsat_1972', title: 'Landsat 1 MSS Ortorretificado (Nov 1972)', format: 'XYZ WebP (Zoom 6–12)', urlTemplate: '/dados/tiles/landsat_1972/{z}/{x}/{y}.webp', source: 'NASA / USGS EarthExplorer' },
  { id: 'landsat_1986', title: 'Landsat 5 TM Cor Verdadeira (1985–1986)', format: 'XYZ WebP (Zoom 6–12)', urlTemplate: '/dados/tiles/landsat_1986/{z}/{x}/{y}.webp', source: 'NASA / USGS EarthExplorer' },
  { id: 'carta_1886', title: 'Carta Delimitação Franco-Portuguesa (1886)', format: 'XYZ WebP (Zoom 6–11)', urlTemplate: '/dados/tiles/carta_1886/{z}/{x}/{y}.webp', source: 'BnF / Gallica (TPS → WGS84)' },
  { id: 'carta_1961', title: 'Carta da Província da Guiné 1:500.000 (1961)', format: 'XYZ WebP (Zoom 6–11)', urlTemplate: '/dados/tiles/carta_1961/{z}/{x}/{y}.webp', source: 'Junta de Investigações do Ultramar · UWM AGSL' },
  { id: 'porto_bissau_1948', title: 'Plano Hidrográfico do Porto de Bissau (1948)', format: 'XYZ WebP (Zoom 11–15)', urlTemplate: '/dados/tiles/porto_bissau_1948/{z}/{x}/{y}.webp', source: 'Missão Geo-Hidrográfica da Guiné (1:12.500)' },
  { id: 'cidade_bolama_1920', title: 'Planta da Cidade de Bolama (1920–1921)', format: 'XYZ WebP (Zoom 12–16)', urlTemplate: '/dados/tiles/cidade_bolama_1920/{z}/{x}/{y}.webp', source: 'Câmara Municipal de Bolama (1:2.000)' },
];
