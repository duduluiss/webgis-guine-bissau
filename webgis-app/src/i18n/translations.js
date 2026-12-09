// Dicionário de Textos: Português (PT)

export const translations = {
  pt: {
    // Landing Page
    landing: {
      parceriaBadge: 'Projeto de Parceria Internacional',
      tituloPrincipal: 'Geoportal Temático',
      tituloDestaque: 'Guiné-Bissau',
      subtitulo: 'Uma plataforma acadêmica e colaborativa de Sistemas de Informação Geográfica (SIG) voltada para a análise, planejamento e pesquisa do território da Guiné-Bissau.',
      botaoAcessar: 'Acessar WebGIS',
      saibaMaisTitulo: 'Saiba mais:',
      universidadeLink: 'Universidade (UDESC)',
      siteGeolabLink: 'Site GeoLab'
    },

    // Cabeçalho e Navegação WebGIS
    geoportal: 'Geoportal',
    voltarInicio: 'Voltar para Início',
    satelite: 'Satélite',
    mapaViario: 'Mapa Viário (OSM)',

    // Tutorial Interativo (driver.js)
    tutorial: {
      botaoTutorial: 'Tutorial Interativo',
      nextBtnText: 'Próximo',
      prevBtnText: 'Anterior',
      doneBtnText: 'Concluir',
      step1Title: 'Bem-vindo ao Geoportal!',
      step1Desc: 'Esta é a barra de controle do WebGIS. Aqui você pode navegar pelas camadas, baixar dados geográficos e voltar à página inicial.',
      step2Title: 'Limites Administrativos',
      step2Desc: 'Ligue e desligue as fronteiras oficiais do país, das 9 regiões e dos 39 setores administrativos.',
      step3Title: 'Censo Demográfico 2026',
      step3Desc: 'Explore 7 mapas temáticos coropléticos (População, Famílias, Edifícios, Alojamentos, Sexo e mais). Clique em qualquer região no mapa para abrir o cartão analítico detalhado!',
      step4Title: 'Download em Shapefile (.shp)',
      step4Desc: 'Baixe arquivos Shapefile (.zip) individuais por camada clicando no botão ".shp" ou baixe o pacote completo com todas as bases.',
      step5Title: 'Mapas Base (Satélite / OSM)',
      step5Desc: 'Alterne entre imagens de satélite em alta resolução e o mapa viário do OpenStreetMap no canto superior direito.',
      step6Title: 'Legenda Dinâmica',
      step6Desc: 'A legenda no canto inferior direito atualiza automaticamente com as cores e faixas de valores de todas as camadas ativas.'
    },

    // Grupos de Camadas
    limitesAdministrativos: 'Limites e Sedes Administrativas',
    pais: 'País',
    regioes: 'Regiões',
    setores: 'Setores',
    limitesMaritimos: 'Limites Marítimos (ZEE e AGC)',
    capitalNacional: 'Capital Nacional',
    capitaisRegionais: 'Capitais Regionais',
    sedesSetores: 'Sedes dos Setores',
    exibirRotulos: 'Rótulos no Mapa (Nomes)',
    rotulosTooltip: 'Ativar / Desativar Rótulos no Mapa',

    censoDemografico: 'Censo Demográfico (2026)',
    camadaCenso: 'Camada do Censo 2026',
    selecioneTema: 'Selecione o Tema:',

    temasAmbientais: 'Temas Ambientais e Físicos',
    unidadesConservacao: 'Unidades de Conservação (IBAP)',
    patrimonioUnescoRamsar: 'Patrimônio UNESCO (2025) & Sítios Ramsar',
    manguezais: 'Manguezais / Tarrafes (GMW 2020)',
    esforcoPesqueiro: 'Esforço Pesqueiro ZEE/AGC (GFW 2025)',
    biodiversidadeFauna: 'Biodiversidade & Fauna por Setor (GBIF)',
    biomas: 'Biomas e Ecorregiões',
    usoCoberturaSolo: 'Uso e Cobertura do Solo',
    relevo: 'Relevo e Topografia',
    hipsometria: 'Hipsometria (Altitude / Relevo)',
    hillshade: 'Relevo Sombreado (Hillshade 3D)',
    batimetria: 'Batimetria (Profundidade GEBCO)',
    precipitacao: 'Precipitação Mensal (CHIRPS 1981 - 2025)',
    riscoInundacao: 'Risco de Inundações e Alagamentos',
    geologia: 'Geologia e Hidrogeologia',
    pedologiaSolos: 'Pedologia e Solos (SoilGrids 250 m)',
    recursosMinerais: 'Recursos Minerais Estratégicos (USGS / LNEG)',
    temperaturaMedia: 'Temperatura Média Anual (WorldClim v2.1)',
    climaKoppen: 'Zonas Climáticas (Köppen-Geiger)',
    hidrografia: 'Rede Hidrográfica e Bacias',
    baciasHidrograficas: 'Bacias Hidrográficas (HydroBASINS)',
    hidrografiaLinhas: 'Cursos de Água e Rios',
    hidrografiaPoligonos: 'Superfícies de Água e Áreas Úmidas',
    vegetacao: 'Cobertura Vegetal',

    // Controles de Transparência
    transparenciaUsoSolo: 'Transparência Uso do Solo:',
    transparenciaManguezais: 'Transparência Manguezais:',
    transparenciaPesca: 'Transparência Esforço Pesqueiro:',
    transparenciaSolar: 'Transparência Potencial Solar:',
    transparenciaEolico: 'Transparência Potencial Eólico:',
    transparenciaSolos: 'Transparência Pedologia/Solos:',
    transparenciaTemperatura: 'Transparência Temperatura:',
    transparenciaLuzesNoturnas: 'Intensidade Luzes Noturnas:',
    transparenciaWorldPop: 'Transparência Densidade Pop.:',
    transparenciaGhsl: 'Transparência Mancha Urbana:',
    transparenciaLinguistica: 'Transparência Manchas Linguísticas:',
    dinamicaHumanaCultura: 'Dinâmica Humana, Urbanização e Cultura',
    luzesNoturnas: 'Luzes Noturnas (NASA Black Marble / VIIRS)',
    densidadePopulacional: 'Densidade Populacional 100 m (WorldPop 2026)',
    manchaUrbana: 'Mancha Urbana e Edificações (GHSL 2025)',
    geografiaLinguistica: 'Distribuição Linguística (GREG / Glottolog)',
    energiaConectividade: 'Energia e Conectividade Moderna',
    potencialSolar: 'Potencial Solar Fotovoltaico (GSA 2025)',
    potencialEolico: 'Potencial Eólico a 100 m (GWA v3)',
    redeEletricaOmvg: 'Rede Elétrica OMVG (225 kV) e Subestações',
    caboSubmarinoAce: 'Cabo Submarino de Fibra Ótica (ACE)',
    transparenciaHipsometria: 'Transparência Hipsometria:',
    transparenciaHillshade: 'Transparência Relevo Sombreado:',
    transparenciaBatimetria: 'Transparência Batimetria:',
    transparenciaRiscoInundacao: 'Transparência Risco de Inundações:',
    transparenciaPrecipitacao: 'Transparência Precipitação:',

    // Popup de Geologia
    geologiaPopup: {
      titulo: 'Unidade Litoestratigráfica',
      unidade: 'Unidade Geológica',
      era: 'Era / Idade Geológica',
      litologia: 'Litologia Dominante',
      hidrogeologia: 'Aquífero / Hidrogeologia',
      permeabilidade: 'Permeabilidade Estimada',
      descricao: 'Descrição Geológica'
    },

    // Popup de Hidrografia
    hidrografiaPopup: {
      nome: 'Nome do Rio / Corpo de Água',
      tipo: 'Classificação Hidrográfica',
      regiao: 'Região',
      setor: 'Setor'
    },

    // Popup e Legenda de Bacias Hidrográficas
    baciasPopup: {
      titulo: 'Bacia Hidrográfica',
      sistema: 'Sistema Hidrográfico',
      subBacia: 'Sub-bacia / Drenagem',
      rios: 'Rios Principais',
      regioes: 'Regiões Abrangidas',
      areaPais: 'Área na Guiné-Bissau',
      areaMontante: 'Drenagem a Montante (Total)',
      pfaf: 'Código Pfafstetter / HYBAS',
      abrangencia: 'Abrangência',
      fonte: 'Fonte'
    },
    baciasLegenda: {
      titulo: 'Bacias Hidrográficas (HydroBASINS)',
      geba: 'Bacia do Rio Geba',
      corubal: 'Bacia do Rio Corubal',
      cacheu: 'Bacia do Rio Cacheu',
      mansoa: 'Bacia do Rio Mansôa',
      sulBijagos: 'Costeiras Sul e Bijagós',
      costeirasNorteBissau: 'Bissau / Biombo e Caió / São Domingos',
      transfrontNorte: 'Casamance (Norte) / Kogon (Sul)'
    },

    // Popup e Legenda de Capitais e Sedes Administrativas
    sedesPopup: {
      capitalNacional: 'Capital Nacional',
      capitalRegional: 'Capital Regional',
      sedeSetor: 'Sede de Setor',
      funcao: 'Função',
      regiao: 'Região',
      setor: 'Setor',
      coordenadas: 'Coordenadas'
    },
    sedesLegenda: {
      titulo: 'Capitais e Sedes Administrativas',
      capitalNacional: 'Capital Nacional (Bissau)',
      capitaisRegionais: 'Capitais Regionais',
      sedesSetores: 'Sedes dos Setores'
    },

    // Legenda de Geologia
    geologiaLegenda: {
      titulo: 'Geologia e Litoestratigrafia',
      sedQuaternario: 'Sedimentos Quaternários (Aluviões / Areias)',
      sedCretaceoTerciario: 'Bacia Costeira (Cretáceo ao Terciário)',
      sedDevonicoMedioSup: 'Devónico Médio e Superior (Arenitos/Folhelhos)',
      sedDevonicoInf: 'Devónico Inferior (Arenitos Quartzíticos)',
      sedSilurico: 'Silúrico (Folhelhos Grafitosos)',
      sedOrdovicico: 'Ordovícico (Arenitos Duros)',
      sedCambrico: 'Câmbrico (Arenitos Basais)',
      igneasMesozoico: 'Rochas Ígneas Mesozoicas (Doleritos/Basaltos)',
      metamorficoNeoproterozoico: 'Complexo Metamórfico (Embasamento de Boé)'
    },

    // Legenda de Hidrografia
    hidrografiaLegenda: {
      titulo: 'Rede Hidrográfica',
      riosPrincipais: 'Rios Principais (Geba, Corubal, Cacheu, Mansôa)',
      riachos: 'Riachos, Córregos e Igarapés',
      canais: 'Canais e Valas de Drenagem',
      superficieAgua: 'Lagos, Lagoas e Estuários',
      areasUmidas: 'Áreas Úmidas e Planícies Alagáveis (Tarrafes)'
    },

    // Legenda de Hipsometria
    hipsometriaLegenda: {
      titulo: 'Hipsometria / Altitude (DEM)',
      faixa1: '0 – 10 m (Litoral / Baixadas)',
      faixa2: '10 – 25 m (Planícies Costeiras)',
      faixa3: '25 – 50 m (Planícies Interiores)',
      faixa4: '50 – 75 m (Colinas Suaves)',
      faixa5: '75 – 120 m (Planaltos Interiores)',
      faixa6: '120 – 180 m (Serras e Platôs)',
      faixa7: '> 180 m (Montes e Serras de Boé)'
    },

    // Legenda de Relevo Sombreado (Hillshade)
    hillshadeLegenda: {
      titulo: 'Relevo Sombreado (Hillshade 3D)',
      subtitulo: 'Sombreamento topográfico multidirecional',
      faixa1: 'Vertentes Iluminadas (Luz / Cristas)',
      faixa2: 'Terreno Plano / Suave',
      faixa3: 'Vertentes Sombreadas (Sombras / Vales)'
    },

    // Legenda de Batimetria (GEBCO)
    batimetriaLegenda: {
      titulo: 'Batimetria (GEBCO)',
      subtitulo: 'Profundidade subaquática (metros)',
      faixa1: '0 a -5 m (Zona Intermareal / Bancos Rasos)',
      faixa2: '-5 a -10 m (Raso Costeiro)',
      faixa3: '-10 a -20 m (Plataforma Interna)',
      faixa4: '-20 a -35 m (Plataforma Média)',
      faixa5: '-35 a -50 m (Plataforma Externa)',
      faixa6: '< -50 m (Canais e Bordo da Plataforma)'
    },

    // Legenda de Precipitação Mensal (CHIRPS)
    precipitacaoLegenda: {
      titulo: 'Precipitação Mensal (CHIRPS 1981 - 2025)',
      unidade: 'mm / mês',
      faixa1: '< 10 mm (Estiagem / Seco)',
      faixa2: '10 – 35 mm (Baixa Pluviosidade)',
      faixa3: '35 – 75 mm (Início das Chuvas)',
      faixa4: '75 – 150 mm (Transição)',
      faixa5: '150 – 250 mm (Chuvoso)',
      faixa6: '250 – 380 mm (Chuva Intensa)',
      faixa7: '380 – 520 mm (Pico Monçónico)',
      faixa8: '> 520 mm (Máximos Costeiros e Sul)'
    },

    // Legenda de Risco de Inundações e Alagamentos
    riscoInundacaoLegenda: {
      titulo: 'Risco de Inundações e Alagamentos',
      subtitulo: 'Modelo Multicritério AHP (Relevo + Hidro + Chuva)',
      faixa1: 'Muito Baixo (Platôs e Serras de Boé)',
      faixa2: 'Baixo (Colinas e Divisores)',
      faixa3: 'Médio / Moderado (Planícies Interiores)',
      faixa4: 'Alto (Planícies Fluviais e Bolanhas)',
      faixa5: 'Muito Alto / Crítico (Estuários, Marés e Baixadas)'
    },
    meses: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
    mesesCurto: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
    estacaoSeca: 'Estação Seca (Estiagem)',
    estacaoChuvosa: 'Estação Chuvosa (Monção)',
    linhaTempoPrecipitacao: 'Linha do Tempo da Precipitação',
    animarMeses: 'Reproduzir Animação Mensal',
    pausarAnimacao: 'Pausar',
    mediaNacional: 'Média Nacional',
    maximoNacional: 'Máximo',
    minimoNacional: 'Mínimo',
    ano: 'Ano',
    mes: 'Mês',

    // Popup e Legenda de Biomas
    biomasPopup: {
      titulo: 'Bioma Terrestre',
      ecorregiao: 'Ecorregião',
      bioma: 'Bioma',
      dominio: 'Domínio Biogeográfico',
      statusConservacao: 'Status de Conservação',
      codigoEco: 'Código Ecorregião',
      areaAprox: 'Área Relativa'
    },
    biomasLegenda: {
      titulo: 'Biomas e Ecorregiões',
      manguezais: 'Manguezais da Guiné (Guinean Mangroves)',
      savana: 'Mosaico Floresta-Savana (Guinean Forest-Savanna)'
    },

    // Legenda de Uso do Solo
    usoSoloLegenda: {
      titulo: 'Uso e Cobertura do Solo (ESA WorldCover)',
      arvores: 'Árvores / Florestas',
      arbustos: 'Arbustos / Savana Arborizada',
      gramineas: 'Gramíneas / Pastagens',
      agricultura: 'Agricultura / Lavouras / Bolanhas',
      urbana: 'Área Urbana / Edificada',
      soloExposto: 'Solo Exposto / Rochas',
      agua: 'Corpos d\'Água',
      areasUmidas: 'Áreas Úmidas Herbáceas',
      manguezais: 'Manguezais'
    },

    // Grupos Sociais e Institucionais
    equipamentosSociais: 'Equipamentos e Serviços Públicos',
    governoGroup: 'Serviços e Infraestrutura Pontual',
    governo: 'Governo e Órgãos Públicos',
    saude: 'Saúde',
    educacao: 'Educação',
    cultura: 'Cultura e Patrimônio',
    esportes: 'Esporte e Lazer',

    governoPopup: {
      titulo: 'Governo e Órgãos Públicos',
      orgao: 'Órgão / Tipo',
      setor: 'Setor',
      regiao: 'Região',
      coordenadas: 'Coordenadas'
    },
    saudePopup: {
      titulo: 'Unidade de Saúde',
      tipo: 'Tipo de Estabelecimento',
      setor: 'Setor',
      regiao: 'Região'
    },
    educacaoPopup: {
      titulo: 'Instituição de Ensino',
      tipo: 'Nível / Tipo de Ensino',
      setor: 'Setor',
      regiao: 'Região'
    },
    culturaPopup: {
      titulo: 'Cultura e Patrimônio',
      tipo: 'Tipo de Patrimônio / Espaço',
      setor: 'Setor',
      regiao: 'Região'
    },
    esportesPopup: {
      titulo: 'Esporte e Lazer',
      tipo: 'Tipo de Instalação',
      setor: 'Setor',
      regiao: 'Região'
    },
    portosPopup: {
      titulo: 'Transporte Hidroviário',
      tipo: 'Tipo de Terminal',
      setor: 'Setor',
      regiao: 'Região'
    },

    infraestrutura: 'Infraestrutura e Transportes',
    aeroportos: 'Aeroportos e Aeródromos',
    portos: 'Portos e Cais Fluviais',
    malhaRodoviaria: 'Malha Rodoviária',
    primarias: 'Rodovias Primárias',
    secundarias: 'Rodovias Secundárias',
    terciarias: 'Rodovias Terciárias',

    // Downloads
    baixarShapefile: 'Baixar Shapefile (.zip)',
    downloadsTitulo: 'Download de Dados (Shapefile)',
    baixarTodasCamadas: 'Baixar Todas as Camadas (.zip)',
    baixarCamadaShp: 'Baixar SHP',
    baixarTif: 'Baixar GeoTIFF (.zip)',

    // Temas do Censo
    temas: {
      pessoas: {
        label: 'População Total',
        shortLabel: 'População',
        unit: 'habitantes',
        intervals: ['Até 50 mil', '50 mil – 150 mil', '150 mil – 280 mil', '280 mil – 400 mil', 'Mais de 400 mil']
      },
      edificios: {
        label: 'Edifícios',
        shortLabel: 'Edifícios',
        unit: 'edifícios',
        intervals: ['Até 15 mil', '15 mil – 30 mil', '30 mil – 45 mil', '45 mil – 55 mil', 'Mais de 55 mil']
      },
      alojamentos: {
        label: 'Alojamentos',
        shortLabel: 'Alojamentos',
        unit: 'alojamentos',
        intervals: ['Até 35 mil', '35 mil – 70 mil', '70 mil – 90 mil', '90 mil – 120 mil', 'Mais de 120 mil']
      },
      agregados: {
        label: 'Famílias',
        shortLabel: 'Famílias',
        unit: 'famílias',
        intervals: ['Até 15 mil', '15 mil – 30 mil', '30 mil – 40 mil', '40 mil – 70 mil', 'Mais de 70 mil']
      },
      infraestruturas: {
        label: 'Infraestruturas e Equipamentos',
        shortLabel: 'Infraestruturas',
        unit: 'locais',
        intervals: ['Até 2.500', '2.500 – 4.500', '4.500 – 6.000', '6.000 – 8.000', 'Mais de 8.000']
      },
      estruturas: {
        label: 'Estruturas Construídas',
        shortLabel: 'Estruturas',
        unit: 'estruturas',
        intervals: ['Até 1.500', '1.500 – 3.000', '3.000 – 5.500', '5.500 – 8.000', 'Mais de 8.000']
      },
      genero: {
        label: 'Distribuição por Sexo (% Mulheres)',
        shortLabel: 'Sexo / Gênero',
        unit: '% mulheres',
        intervals: ['< 48.5% (Maioria Homens)', '48.5% – 50.0%', '50.0% – 51.0% (Equilíbrio)', '51.0% – 51.5%', '> 51.5% (Maioria Mulheres)']
      }
    },

    // Popup e Tooltip do Censo
    censoPopup: {
      codigo: 'Código',
      daPopNacional: 'da pop. nacional',
      populacaoTotal: 'População Total',
      agregados: 'Famílias',
      edificios: 'Edifícios',
      alojamentos: 'Alojamentos',
      distribuicaoSexo: 'Distribuição por Sexo',
      homens: 'Homens',
      mulheres: 'Mulheres',
      infraestruturas: 'Infraestruturas:',
      estruturas: 'Estruturas:'
    },

    // Unidades de Conservação (IBAP)
    ucCategorias: {
      national_park: 'Parque Nacional',
      natural_park: 'Parque Natural',
      biosphere_reserve: 'Reserva da Biosfera',
      community_managed_protected_area: 'Área Marinha Protegida Comunitária',
      outros: 'Área Protegida'
    },
    saibaMais: 'Saiba mais',
    ucDescricoes: {
      'Parque Nacional de Cantanhez': 'Santuário de biodiversidade com as últimas florestas sub-húmidas da região, habitat de chimpanzés e primatas raros.',
      'Parque Natural das Lagoas de Cufada': 'A maior reserva de água doce da Guiné-Bissau e Sítio Ramsar (área úmida de extrema importância internacional).',
      'Reserva de Biosfera do Arquipélago Bolama Bijagós': 'Arquipélago composto por 88 ilhas e ilhéus, classificado como Reserva da Biosfera pela UNESCO devido à sua imensa riqueza natural e cultural.',
      'Parque Nacional Marinho João Vieira e Poilão': 'Sítio de extrema importância global para a desova e reprodução de tartarugas marinhas na África Ocidental.',
      'Parque Natural dos Tarrafes do Rio Cacheu': 'O maior bloco contínuo de mangal (manguezal) de toda a África Ocidental.',
      'Parque Nacional das Ilhas de Orango': 'Famoso pelos raros hipopótamos marinhos. Possui uma gestão compartilhada pioneira com as comunidades locais.',
      'Parque Nacional de Boé': 'Área de extensas savanas arborizadas, abrigando uma rica fauna terrestre incluindo chimpanzés e antílopes.',
      'Parque Nacional de Dulombi': 'Importante corredor ecológico florestal que conecta diversas áreas protegidas na região leste do país.',
      'Área Marinha Protegida Comunitária das Ilhas de Urok': 'Área pioneira de gestão comunitária, visando proteger a rica cultura Bijagó e a biodiversidade costeira e marinha.'
    },

    // Legenda
    legenda: 'Legenda',
    nenhumaCamada: 'Nenhuma camada selecionada',
    rodPrincipais: 'Rodovias Primárias',
    rodSecundarias: 'Rodovias Secundárias',
    rodTerciarias: 'Rodovias Terciárias'
  }
};
