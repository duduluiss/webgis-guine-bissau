import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import { MapContainer, TileLayer, ZoomControl, GeoJSON, LayersControl, ImageOverlay, useMap } from 'react-leaflet';
import { Map as MapIcon, Home, CheckCircle2, Circle, Navigation, Mountain, Droplet, MapPin, ChevronDown, ChevronRight, Plane, CheckSquare, Square, Users, Building2, Home as HomeIcon, Users2, Landmark, Warehouse, Percent, BarChart3, Download, HelpCircle, Globe, Layers, Trees, Gem, Waves, Sun, AlertTriangle, Star, CircleDot, Tag, HeartPulse, GraduationCap, Trophy, Library, Building, CloudRain, Play, Pause, SkipBack, SkipForward, Calendar, Flame, Droplets, X, ChevronLeft, Box, Menu, List, Anchor } from 'lucide-react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import { translations } from '../i18n/translations';
import { assetUrl } from '../utils/assetUrl';
import Model3DModal from '../components/Model3DModal';
import ClusteredGeoJSON from '../components/ClusteredGeoJSON';
import { 
  aeroportoIcon, 
  capitalNacionalIcon, 
  capitalRegionalIcon, 
  sedeSetorIcon, 
  governoIcon, 
  palacioGovernoIcon,
  saudeIcon, 
  educacaoIcon, 
  culturaIcon,
  esportesIcon,
  portoIcon,
  anchorSvg,
  planeSvg 
} from './mapIcons';
import { getCensoThemes, center } from './censoThemes';
import './WebGIS.css';

const LayerItem = ({ title, icon: Icon, active, onClick, downloadUrl, downloadTitle, badge = '.shp' }) => (
  <div className={`layer-item ${active ? 'active' : ''}`} onClick={onClick}>
    <div className="layer-info">
      <Icon size={18} color={active ? 'var(--primary)' : 'var(--text-muted)'} />
      <span>{title}</span>
    </div>
    <div className="layer-actions">
      {downloadUrl && (
        <a 
          href={assetUrl(downloadUrl)} 
          download 
          className="layer-download-btn"
          onClick={(e) => e.stopPropagation()}
          title={downloadTitle || `Baixar (${badge})`}
        >
          <Download size={12} />
          <span className="layer-shp-text">{badge}</span>
        </a>
      )}
      <div className="layer-toggle-check" onClick={onClick}>
        {active ? (
          <CheckCircle2 size={18} color="var(--primary)" />
        ) : (
          <Circle size={18} color="var(--border-color)" />
        )}
      </div>
    </div>
  </div>
);

// Componente para configurar a hierarquia visual de Panes (z-index) no Leaflet
const MapPanesSetup = () => {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    
    // 0. Pane de Bacias Hidrográficas (acima de temas base e abaixo de água, limites e rios)
    if (!map.getPane('basinsPane')) {
      const p = map.createPane('basinsPane');
      p.style.zIndex = '440';
    }
    // 1. Pane de Polígonos de Água e Superfícies Úmidas (acima dos temas de solo e relevo)
    if (!map.getPane('hydroPolyPane')) {
      const p = map.createPane('hydroPolyPane');
      p.style.zIndex = '460';
    }
    // 2. Pane de Limites Administrativos (País, Regiões, Setores - sobrepostos claramente aos temas)
    if (!map.getPane('adminLinesPane')) {
      const p = map.createPane('adminLinesPane');
      p.style.zIndex = '480';
    }
    // 3. Pane de Cursos d'Água e Rios (acima de superfícies e temas)
    if (!map.getPane('hydroLinesPane')) {
      const p = map.createPane('hydroLinesPane');
      p.style.zIndex = '520';
    }
    // 4. Pane da Malha Viária / Rodovias (acima de rios e temas poligonais)
    if (!map.getPane('roadsPane')) {
      const p = map.createPane('roadsPane');
      p.style.zIndex = '540';
    }
    // 5. Pane de Pontos de Infraestrutura, Aeroportos e Equipamentos Públicos
    if (!map.getPane('infraPointsPane')) {
      const p = map.createPane('infraPointsPane');
      p.style.zIndex = '620';
    }
  }, [map]);
  return null;
};

// Listener global para botões "Visualizar em 3D / RA" dentro de popups HTML do Leaflet
const MapPopup3DHandler = ({ onOpen3D }) => {
  const map = useMap();
  const cbRef = useRef(onOpen3D);
  cbRef.current = onOpen3D;

  useEffect(() => {
    if (!map) return;
    const handlePopupOpen = (e) => {
      const el = e.popup?.getElement();
      if (!el) return;
      const btns = el.querySelectorAll('[data-open-3d]');
      btns.forEach((btn) => {
        btn.onclick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const query = btn.getAttribute('data-open-3d');
          const preferType = btn.getAttribute('data-open-3d-type') || undefined;
          if (cbRef.current) cbRef.current(query, preferType);
        };
      });
    };
    map.on('popupopen', handlePopupOpen);
    return () => map.off('popupopen', handlePopupOpen);
  }, [map]);
  return null;
};

const WebGIS = () => {
  const navigate = useNavigate();

  const t = translations.pt;
  const themes = getCensoThemes();

  // Controle de visibilidade dos rótulos no mapa
  const [showLabels, setShowLabels] = useState(true);

  const [layers, setLayers] = useState({
    pais: true,
    regioes: true,
    setores: false,
    capitalNacional: true,
    capitaisRegionais: true,
    sedesSetores: false,
    governo: true,
    saude: false,
    educacao: false,
    cultura: false,
    esportes: false,
    censo: true,
    unidadesConservacao: false,
    biomas: false,
    geologia: false,
    usoSolo: false,
    usoSoloOpacity: 0.85,
    hipsometria: false,
    hipsometriaOpacity: 0.85,
    hillshade: false,
    hillshadeOpacity: 0.75,
    batimetria: false,
    batimetriaOpacity: 0.85,
    precipitacao: false,
    precipitacaoOpacity: 0.85,
    riscoInundacao: false,
    riscoInundacaoOpacity: 0.85,
    baciasHidrograficas: false,
    hidrografiaLinhas: false,
    hidrografiaPoligonos: false,
    aeroportos: false,
    portos: false,
    rodoviasPrincipais: false,
    rodoviasSecundarias: false,
    rodoviasTerciarias: false,
    // Riscos Naturais (ThinkHazard - Setores)
    riscoFL: false,
    riscoUF: false,
    riscoCF: false,
    riscoEH: false,
    riscoWF: false,
    riscoDG: false,
    riscoEQ: false,
    riscoTS: false,
    riscoLS: false
  });

  const [censoTheme, setCensoTheme] = useState('pessoas');

  // Estado da Série Temporal de Precipitação (CHIRPS)
  const [chirpsIndex, setChirpsIndex] = useState(null);
  const [selectedYear, setSelectedYear] = useState(1981);
  const [selectedMonth, setSelectedMonth] = useState(7); // Julho por padrão (pico da estação chuvosa)
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTemporalBar, setShowTemporalBar] = useState(true);

  // Estado do Visualizador de Modelos 3D / RA (País, 9 Regiões e 39 Setores)
  const [models3DIndex, setModels3DIndex] = useState(null);
  const [isModel3DOpen, setIsModel3DOpen] = useState(false);
  const [selectedModel3DId, setSelectedModel3DId] = useState('pais_guine_bissau');

  // Estados da interface mobile (gaveta de camadas e legenda recolhível)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMobileLegendOpen, setIsMobileLegendOpen] = useState(false);

  useEffect(() => {
    if (isModel3DOpen) {
      setIsMobileSidebarOpen(false);
    }
  }, [isModel3DOpen]);

  useEffect(() => {
    fetch(assetUrl('/dados/modelo3d/models_index.json'))
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data?.models) setModels3DIndex(data);
      })
      .catch(err => console.warn('Aviso ao carregar índice 3D:', err));
  }, []);

  const normalize3DKey = (val) =>
    String(val || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/^(setor de |sector de |regiao de |region of )/i, '')
      .replace(/\s+/g, ' ')
      .trim();

  const openModel3D = useCallback((query, preferType) => {
    const models = models3DIndex?.models || [];
    if (!models.length) {
      setIsModel3DOpen(true);
      return;
    }
    const raw = String(query || '').trim();
    const norm = normalize3DKey(raw);
    const pool = preferType ? models.filter(m => m.type === preferType) : models;
    const candidates = pool.length ? pool : models;

    const found =
      candidates.find(m => m.id === raw || m.code === raw) ||
      candidates.find(m => normalize3DKey(m.name) === norm) ||
      candidates.find(m => (m.match_keys || []).some(k => normalize3DKey(k) === norm)) ||
      candidates.find(m => normalize3DKey(m.name).includes(norm) || norm.includes(normalize3DKey(m.name))) ||
      models.find(m => m.id === 'pais_guine_bissau') ||
      models[0];

    if (found) setSelectedModel3DId(found.id);
    setIsModel3DOpen(true);
  }, [models3DIndex]);

  // Carregar índice temporal do CHIRPS
  useEffect(() => {
    fetch(assetUrl('/dados/chirps/chirps_index.json'))
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Falha ao obter índice CHIRPS');
      })
      .then(data => {
        setChirpsIndex(data);
        if (data.years && data.years.length > 0) {
          setSelectedYear(data.years[0]);
        }
      })
      .catch(err => console.warn("Aviso ao carregar índice CHIRPS:", err));
  }, []);

  // Animação temporal mês a mês
  useEffect(() => {
    let interval = null;
    if (isPlaying && layers.precipitacao) {
      interval = setInterval(() => {
        setSelectedMonth(prev => (prev >= 12 ? 1 : prev + 1));
      }, 900);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying, layers.precipitacao]);

  const [expandedGroups, setExpandedGroups] = useState({
    admin: true,
    equipamentosSociais: true,
    censo: true,
    ambientais: false,
    relevoGroup: true,
    hidrografiaGroup: false,
    infraestrutura: false,
    malhaRodoviaria: true,
    riscosGroup: true
  });

  const startTutorial = () => {
    setExpandedGroups(prev => ({ ...prev, admin: true, censo: true }));

    const driverObj = driver({
      showProgress: true,
      animate: true,
      nextBtnText: t.tutorial.nextBtnText,
      prevBtnText: t.tutorial.prevBtnText,
      doneBtnText: t.tutorial.doneBtnText,
      steps: [
        {
          element: '.sidebar-header',
          popover: {
            title: t.tutorial.step1Title,
            description: t.tutorial.step1Desc,
            side: 'bottom',
            align: 'start'
          }
        },
        {
          element: '.tour-admin-group',
          popover: {
            title: t.tutorial.step2Title,
            description: t.tutorial.step2Desc,
            side: 'right',
            align: 'start'
          }
        },
        {
          element: '.tour-censo-group',
          popover: {
            title: t.tutorial.step3Title,
            description: t.tutorial.step3Desc,
            side: 'right',
            align: 'start'
          }
        },
        {
          element: '.sidebar-download-section',
          popover: {
            title: t.tutorial.step4Title,
            description: t.tutorial.step4Desc,
            side: 'top',
            align: 'start'
          }
        },
        {
          element: '.leaflet-control-layers',
          popover: {
            title: t.tutorial.step5Title,
            description: t.tutorial.step5Desc,
            side: 'left',
            align: 'start'
          }
        },
        {
          element: '.map-legend',
          popover: {
            title: t.tutorial.step6Title,
            description: t.tutorial.step6Desc,
            side: 'top',
            align: 'start'
          }
        }
      ]
    });
    driverObj.drive();
  };

  useEffect(() => {
    const seen = localStorage.getItem('webgis_tutorial_seen');
    if (!seen) {
      const timer = setTimeout(() => {
        startTutorial();
        localStorage.setItem('webgis_tutorial_seen', 'true');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const toggleGroup = (group) => {
    setExpandedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const GEOJSON_URLS = useMemo(() => ({
    pais: '/dados/pais.geojson',
    regioes: '/dados/regioes.geojson',
    setores: '/dados/setores.geojson',
    capitalNacional: '/dados/capital_nacional.geojson',
    capitaisRegionais: '/dados/capitais_regionais.geojson',
    sedesSetores: '/dados/sedes_dos_setores.geojson',
    governo: '/dados/governo.geojson',
    saude: '/dados/saude.geojson',
    educacao: '/dados/educacao.geojson',
    cultura: '/dados/cultura_patrimonio.geojson',
    esportes: '/dados/esportes.geojson',
    censo2026: '/dados/censo2026.geojson',
    unidadesConservacao: '/dados/unidades_conservacao.geojson',
    biomas: '/dados/biomas.geojson',
    geologia: '/dados/geologia.geojson',
    baciasHidrograficas: '/dados/bacias_hidrograficas.geojson',
    hidrografiaLinhas: '/dados/hidrografia_linhas.geojson',
    hidrografiaPoligonos: '/dados/hidrografia_poligonos.geojson',
    aeroportos: '/dados/aeroportos.geojson',
    portos: '/dados/portos_cais.geojson',
    rodoviasPrincipais: '/dados/rodovias_principais.geojson',
    rodoviasSecundarias: '/dados/rodovias_secundarias.geojson',
    rodoviasTerciarias: '/dados/rodovias_terciarias.geojson',
    // ThinkHazard: Riscos por Setores
    riscoFL: '/dados/riscos/risco_setores_fl.geojson',
    riscoUF: '/dados/riscos/risco_setores_uf.geojson',
    riscoCF: '/dados/riscos/risco_setores_cf.geojson',
    riscoEH: '/dados/riscos/risco_setores_eh.geojson',
    riscoWF: '/dados/riscos/risco_setores_wf.geojson',
    riscoDG: '/dados/riscos/risco_setores_dg.geojson',
    riscoEQ: '/dados/riscos/risco_setores_eq.geojson',
    riscoTS: '/dados/riscos/risco_setores_ts.geojson',
    riscoLS: '/dados/riscos/risco_setores_ls.geojson'
  }), []);

  const [geoData, setGeoData] = useState({
    pais: null,
    regioes: null,
    setores: null,
    capitalNacional: null,
    capitaisRegionais: null,
    sedesSetores: null,
    governo: null,
    saude: null,
    educacao: null,
    cultura: null,
    esportes: null,
    censo2026: null,
    unidadesConservacao: null,
    biomas: null,
    geologia: null,
    baciasHidrograficas: null,
    hidrografiaLinhas: null,
    hidrografiaPoligonos: null,
    aeroportos: null,
    portos: null,
    rodoviasPrincipais: null,
    rodoviasSecundarias: null,
    rodoviasTerciarias: null,
    riscoFL: null,
    riscoUF: null,
    riscoCF: null,
    riscoEH: null,
    riscoWF: null,
    riscoDG: null,
    riscoEQ: null,
    riscoTS: null,
    riscoLS: null
  });

  const loadingKeys = useRef(new Set());

  const loadGeoData = useCallback(async (key) => {
    const url = GEOJSON_URLS[key];
    if (!url) return;
    if (loadingKeys.current.has(key)) return;

    loadingKeys.current.add(key);
    try {
      const res = await fetch(assetUrl(url));
      if (res.ok) {
        const data = await res.json();
        setGeoData(prev => {
          if (prev[key]) return prev;
          return { ...prev, [key]: data };
        });
      }
    } catch (err) {
      console.error(`Erro ao carregar dados de ${key}:`, err);
    } finally {
      loadingKeys.current.delete(key);
    }
  }, [GEOJSON_URLS]);

  // Pré-carrega apenas as camadas visíveis na inicialização
  useEffect(() => {
    const initialKeys = ['pais', 'regioes', 'capitalNacional', 'capitaisRegionais', 'governo', 'censo2026'];
    initialKeys.forEach(key => {
      fetch(assetUrl(GEOJSON_URLS[key]))
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data) setGeoData(prev => ({ ...prev, [key]: data }));
        })
        .catch(err => console.warn(`Falha no preload de ${key}:`, err));
    });
  }, [GEOJSON_URLS]);

  const toggleLayer = useCallback((key) => {
    setLayers(prev => {
      const willBeActive = !prev[key];
      if (willBeActive) {
        const geoKey = key === 'censo' ? 'censo2026' : key;
        loadGeoData(geoKey);
      }
      return { ...prev, [key]: willBeActive };
    });
  }, [loadGeoData]);

  const toggleSelectAllGroup = useCallback((groupKeys) => {
    const allSelected = groupKeys.every(key => layers[key]);
    setLayers(prev => {
      const newState = { ...prev };
      groupKeys.forEach(key => {
        const willBeActive = !allSelected;
        newState[key] = willBeActive;
        if (willBeActive) {
          const geoKey = key === 'censo' ? 'censo2026' : key;
          loadGeoData(geoKey);
        }
      });
      return newState;
    });
  }, [layers, loadGeoData]);

  const selectCensoTheme = (themeKey) => {
    setCensoTheme(themeKey);
    setLayers(prev => ({ ...prev, censo: true }));
    if (!geoData.censo2026) {
      loadGeoData('censo2026');
    }
  };

  const isAllGroupSelected = (groupKeys) => groupKeys.every(key => layers[key]);
  const isSomeGroupSelected = (groupKeys) => groupKeys.some(key => layers[key]);

  const renderGroupHeader = (title, expandKey, layerKeys, isSubGroup = false) => (
    <div className={`group-header ${isSubGroup ? 'sub-group-header' : ''}`}>
      <div 
        className="group-header-select" 
        onClick={(e) => { e.stopPropagation(); toggleSelectAllGroup(layerKeys); }}
        title="Selecionar/Desmarcar Todos"
      >
        {isAllGroupSelected(layerKeys) ? <CheckSquare size={16} color="var(--primary)" /> : 
         isSomeGroupSelected(layerKeys) ? <CheckSquare size={16} color="var(--text-muted)" opacity={0.5} /> : 
         <Square size={16} color="var(--text-muted)" />}
      </div>
      <h3 onClick={() => toggleGroup(expandKey)} style={{ flex: 1, cursor: 'pointer', margin: 0, fontSize: isSubGroup ? '0.75rem' : '0.8rem', color: isSubGroup ? 'var(--text-main)' : 'inherit' }}>{title}</h3>
      <div onClick={() => toggleGroup(expandKey)} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
        {expandedGroups[expandKey] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </div>
    </div>
  );

  // Estilos das camadas
  const estiloPais = {
    color: '#1b5e20',
    weight: 3,
    fillOpacity: 0
  };

  const estiloRegioes = {
    color: '#0f172a',
    weight: 2,
    fillOpacity: 0,
    opacity: 0.85
  };

  const estiloSetores = {
    color: '#64748b',
    weight: 1,
    dashArray: '4',
    fillOpacity: 0
  };

  const estiloRodoviaPrincipal = { color: '#ef4444', weight: 3.5, opacity: 1 };
  const estiloRodoviaSecundaria = { color: '#f97316', weight: 2.6, opacity: 1 };
  const estiloRodoviaTerciaria = { color: '#f8fafc', weight: 1.8, opacity: 0.95 };

  // Cores oficiais do ThinkHazard / GFDRR (World Bank)
  // HIG (Alto): #bd0026, MED (Médio): #f03b20, LOW (Baixo): #fd8d3c, VLO (Muito Baixo): #fecc5c
  const THINKHAZARD_COLORS = {
    'HIG': '#bd0026',
    'MED': '#f03b20',
    'LOW': '#fd8d3c',
    'VLO': '#fecc5c',
    'None': '#cccccc',
    'NO_DATA': '#cccccc'
  };

  const HAZARD_NAMES = {
    FL: { pt: 'Enchente Fluvial',   en: 'River flood' },
    UF: { pt: 'Enchente Urbana',    en: 'Urban flood' },
    CF: { pt: 'Enchente Costeira',  en: 'Coastal flood' },
    EH: { pt: 'Calor Extremo',      en: 'Extreme heat' },
    WF: { pt: 'Incêndio Florestal', en: 'Wildfire' },
    DG: { pt: 'Escassez Hídrica',   en: 'Water scarcity' },
    EQ: { pt: 'Terremoto',          en: 'Earthquake' },
    TS: { pt: 'Tsunami',            en: 'Tsunami' },
    LS: { pt: 'Deslizamento',       en: 'Landslide' },
  };

  const estiloThinkHazard = (feature) => {
    const p = feature?.properties || {};
    const code = p.nivel_codigo || p.hazardLevelMnemonic || 'NO_DATA';
    const cor = p.cor_oficial || THINKHAZARD_COLORS[code] || '#fecc5c';
    return {
      fillColor: cor,
      fillOpacity: 0.75,
      color: '#0f172a',
      weight: 1.5,
      opacity: 0.95
    };
  };

  const onEachThinkHazard = (feature, layer) => {
    const props = feature?.properties || {};
    const nome = props.name || props.nome || '';
    const tipo = props.tipo_divisao || (props.regiao_nome ? 'Setor' : 'Região');
    const regiaoInfo = props.regiao_nome ? ` (Região ${props.regiao_nome})` : '';
    const nivelPt = props.nivel_pt || props.hazardLevelTitle || 'Classificado';
    const nivelCode = props.nivel_codigo || props.hazardLevelMnemonic || 'NO_DATA';
    const hNome = props.hazard_nome_pt || props.hazard_nome || 'Risco Natural';
    const hCode = props.hazard_code || '';
    const cor = props.cor_oficial || THINKHAZARD_COLORS[nivelCode] || '#cccccc';

    layer.bindTooltip(`
      <div style="font-size:0.8rem; line-height:1.4; padding:2px 4px;">
        <strong>${nome}</strong> <span style="font-size:0.7rem; color:#64748b;">[${tipo}${regiaoInfo}]</span><br/>
        <span>${hNome}: <b style="color:${cor};">${nivelPt} (${nivelCode})</b></span>
      </div>
    `, { permanent: false, direction: 'top', className: 'custom-tooltip' });

    const linkTH = props.url || (props.code ? `https://thinkhazard.org/en/report/${props.code}` : `https://thinkhazard.org/en/report/105-guinea-bissau/${hCode}`);
    
    layer.bindPopup(`
      <div class="uc-popup-card">
        <div class="uc-popup-badge-row">
          <span class="uc-popup-badge" style="background:${cor}22; color:${cor}; font-weight:700; border:1px solid ${cor};">
            ${nivelPt} (${nivelCode})
          </span>
          <span class="uc-popup-status" style="background:#f1f5f9; color:#475569;">${tipo}</span>
        </div>
        <h4 style="margin: 0.5rem 0 0.25rem; color: var(--text-main); font-size: 1rem;">${nome}</h4>
        <div style="font-size:0.75rem; color:#64748b; margin-bottom:0.5rem;">${props.regiao_nome ? `Região de ${props.regiao_nome} • ` : ''}Guiné-Bissau</div>
        <div class="uc-popup-info-grid">
          <div class="uc-info-row">
            <span class="uc-info-label">Ameaça:</span>
            <span class="uc-info-value" style="font-weight:600;">${hNome}</span>
          </div>
          <div class="uc-info-row">
            <span class="uc-info-label">Nível de Risco:</span>
            <span class="uc-info-value" style="font-weight:700; color:${cor};">${nivelPt}</span>
          </div>
          <div class="uc-info-row">
            <span class="uc-info-label">Fonte Oficial:</span>
            <span class="uc-info-value" style="font-size:0.72rem;">ThinkHazard / GFDRR (World Bank)</span>
          </div>
        </div>
        <div style="margin-top:0.75rem; padding-top:0.5rem; border-top:1px solid var(--border-color); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn-popup-3d" data-open-3d="${props.code || nome}" data-open-3d-type="setor">
            Modelo 3D / RA
          </button>
          <a href="${linkTH}" target="_blank" rel="noopener noreferrer" style="font-size:0.75rem; color:var(--primary); text-decoration:none; font-weight:600;">
            ThinkHazard ↗
          </a>
        </div>
      </div>
    `, { className: 'custom-popup-uc' });

    layer.on({
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({ weight: 3, color: '#ffffff', fillOpacity: 0.95 });
      },
      mouseout: (e) => {
        const l = e.target;
        l.setStyle(estiloThinkHazard(feature));
      }
    });
  };

  // Funções de estilização e coroplético para o Censo 2026
  const getColorForMetric = (themeId, val) => {
    const currentTheme = themes[themeId];
    if (!currentTheme) return '#81c784';
    const found = currentTheme.intervals.find(item => val >= item.min && val < item.max);
    return found ? found.color : currentTheme.intervals[0].color;
  };

  const estiloCenso = (feature) => {
    const props = feature?.properties;
    if (!props) return estiloRegioes;
    
    let val = 0;
    if (censoTheme === 'genero') {
      val = props.mulheres_pct ?? 50;
    } else {
      val = props[censoTheme] ?? 0;
    }
    
    const cor = getColorForMetric(censoTheme, val);
    return {
      fillColor: cor,
      weight: 2,
      opacity: 1,
      color: '#0f172a',
      fillOpacity: 0.72
    };
  };

  const onEachCenso = (feature, layer) => {
    const props = feature?.properties;
    if (!props) return;

    const nome = props.nome_completo || props.name || props.regiao;
    const codigo = props.codigo || '';
    
    const theme = themes[censoTheme] || themes.pessoas;
    let valorFormatado = '';
    if (censoTheme === 'genero') {
      valorFormatado = `${props.mulheres_pct}% ${t.censoPopup.mulheres} / ${props.homens_pct}% ${t.censoPopup.homens}`;
    } else {
      valorFormatado = `${(props[censoTheme] || 0).toLocaleString('pt-BR')} ${theme.unit}`;
    }

    layer.bindTooltip(`
      <div class="censo-tooltip">
        <strong>${nome}</strong>
        <span>${theme.label}: <b>${valorFormatado}</b></span>
      </div>
    `, { permanent: false, direction: 'top', className: 'custom-tooltip-censo' });

    const popupHtml = `
      <div class="censo-popup-card">
        <div class="censo-popup-header">
          <div class="censo-badge-row">
            <span class="censo-badge">${t.censoPopup.codigo} ${codigo}</span>
            <span class="censo-nacional-tag">${props.pct_pop_nacional}% ${t.censoPopup.daPopNacional}</span>
          </div>
          <h4>${nome}</h4>
        </div>

        <div class="censo-kpi-grid">
          <div class="censo-kpi-item primary">
            <span class="kpi-label">${t.censoPopup.populacaoTotal}</span>
            <span class="kpi-value">${(props.pessoas || 0).toLocaleString('pt-BR')}</span>
          </div>
          <div class="censo-kpi-item">
            <span class="kpi-label">${t.censoPopup.agregados}</span>
            <span class="kpi-value">${(props.agregados || 0).toLocaleString('pt-BR')}</span>
          </div>
          <div class="censo-kpi-item">
            <span class="kpi-label">${t.censoPopup.edificios}</span>
            <span class="kpi-value">${(props.edificios || 0).toLocaleString('pt-BR')}</span>
          </div>
          <div class="censo-kpi-item">
            <span class="kpi-label">${t.censoPopup.alojamentos}</span>
            <span class="kpi-value">${(props.alojamentos || 0).toLocaleString('pt-BR')}</span>
          </div>
        </div>

        <div class="censo-gender-section">
          <div class="gender-header">
            <span>${t.censoPopup.distribuicaoSexo}</span>
          </div>
          <div class="gender-bar-container">
            <div class="gender-bar homens" style="width: ${props.homens_pct}%" title="${t.censoPopup.homens}: ${props.homens_pct}%">
              <span>${props.homens_pct}%</span>
            </div>
            <div class="gender-bar mulheres" style="width: ${props.mulheres_pct}%" title="${t.censoPopup.mulheres}: ${props.mulheres_pct}%">
              <span>${props.mulheres_pct}%</span>
            </div>
          </div>
          <div class="gender-labels">
            <span class="homem-label">${(props.homens || 0).toLocaleString('pt-BR')} ${t.censoPopup.homens}</span>
            <span class="mulher-label">${(props.mulheres || 0).toLocaleString('pt-BR')} ${t.censoPopup.mulheres}</span>
          </div>
        </div>

        <div class="censo-footer-grid">
          <div class="footer-stat">
            <span class="footer-stat-label">${t.censoPopup.infraestruturas}</span>
            <span class="footer-stat-val">${(props.infraestruturas || 0).toLocaleString('pt-BR')}</span>
          </div>
          <div class="footer-stat">
            <span class="footer-stat-label">${t.censoPopup.estruturas}</span>
            <span class="footer-stat-val">${(props.estruturas || 0).toLocaleString('pt-BR')}</span>
          </div>
        </div>
        <div style="margin-top:0.65rem; padding-top:0.55rem; border-top:1px solid #e2e8f0; text-align:center;">
          <button type="button" class="btn-popup-3d full" data-open-3d="${codigo || nome}" data-open-3d-type="regiao">
            Visualizar Região em 3D / RA
          </button>
        </div>
      </div>
    `;

    layer.bindPopup(popupHtml, { className: 'custom-popup-censo' });

    layer.on({
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({ weight: 3, color: '#0f172a', fillOpacity: 0.88 });
      },
      mouseout: (e) => {
        const l = e.target;
        l.setStyle(estiloCenso(feature));
      }
    });
  };

  const getCorUC = (props) => {
    const category = props?.designation || props?.boundary;
    switch(category) {
      case 'national_park': return '#15803d'; // Parque Nacional
      case 'natural_park': 
      case 'protected_landscape': return '#84cc16'; // Parque Natural
      case 'biosphere_reserve': return '#eab308'; // Reserva da Biosfera
      case 'community_managed_protected_area': return '#0ea5e9'; // Área Marinha Protegida
      default: return '#10b981';
    }
  };

  const estiloUC = (feature) => {
    const cor = getCorUC(feature.properties);
    return {
      color: cor,
      weight: 2,
      fillOpacity: 0.3,
      fillColor: cor
    };
  };

  const ucLinks = {
    'Parque Nacional de Cantanhez': 'https://ibapgbissau.org/pnc-ap/',
    'Parque Natural das Lagoas de Cufada': 'https://ibapgbissau.org/pnlc-ap/',
    'Reserva de Biosfera do Arquipélago Bolama Bijagós': 'https://ibapgbissau.org/rbabb-ap/',
    'Parque Nacional Marinho João Vieira e Poilão': 'https://ibapgbissau.org/pnmjvp-ap/',
    'Parque Natural dos Tarrafes do Rio Cacheu': 'https://ibapgbissau.org/pntc-ap/',
    'Parque Nacional das Ilhas de Orango': 'https://ibapgbissau.org/pno-ap/',
    'Parque Nacional de Boé': 'https://ibapgbissau.org/pnb/',
    'Parque Nacional de Dulombi': 'https://ibapgbissau.org/pnd/',
    'Área Marinha Protegida Comunitária das Ilhas de Urok': 'https://ibapgbissau.org/urok/'
  };

  const onEachUC = (feature, layer) => {
    if (feature.properties && feature.properties.name) {
      const nome = feature.properties.name;
      const descricao = t.ucDescricoes[nome] || 'Área de conservação ambiental gerida pelo IBAP.';
      const link = ucLinks[nome] || 'https://ibapgbissau.org/areas-protegidas/';
      
      const popupContent = `
        <div class="uc-popup">
          <strong>${nome}</strong>
          <p>${descricao}</p>
          <a href="${link}" target="_blank" rel="noopener noreferrer" class="uc-saiba-mais">
            ${t.saibaMais} 
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          </a>
        </div>
      `;

      layer.bindPopup(popupContent, {
        className: 'custom-popup-uc'
      });
    }
    layer.on({
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({ fillOpacity: 0.6, weight: 3 });
      },
      mouseout: (e) => {
        const l = e.target;
        l.setStyle(estiloUC(feature));
      }
    });
  };

  const estiloBiomas = (feature) => {
    const ecoName = feature.properties?.ECO_NAME || '';
    const isMangrove = ecoName.toLowerCase().includes('mangrove');
    return {
      fillColor: isMangrove ? '#059669' : '#eab308',
      weight: 2,
      opacity: 0.9,
      color: isMangrove ? '#047857' : '#ca8a04',
      fillOpacity: 0.45
    };
  };

  const onEachBioma = (feature, layer) => {
    const props = feature.properties || {};
    const origEcoName = props.ECO_NAME || 'Ecorregião';
    const isMangrove = origEcoName.toLowerCase().includes('mangrove');
    
    const ecoName = isMangrove ? t.biomasLegenda.manguezais : t.biomasLegenda.savana;
    const biomeName = isMangrove ? 'Manguezais Costeiros' : 'Florestas e Savanas Tropicais';
    const nnhName = props.NNH_NAME || '';

    layer.bindTooltip(`
      <div class="bioma-tooltip">
        <strong>${ecoName}</strong>
        <div style="font-size:0.75rem; color:#64748b; margin-top:2px;">${biomeName}</div>
      </div>
    `, { permanent: false, direction: 'top', className: 'custom-tooltip' });

    layer.bindPopup(`
      <div class="uc-popup-card">
        <div class="uc-popup-badge-row">
          <span class="uc-popup-badge">${t.biomasPopup.titulo}</span>
          <span class="uc-popup-status" style="background:#e0f2fe; color:#0369a1;">${props.REALM || 'Afrotropic'}</span>
        </div>
        <h4 style="margin: 0.5rem 0 0.75rem; color: var(--text-main); font-size: 1rem;">${ecoName}</h4>
        <div class="uc-popup-info-grid">
          <div class="uc-info-row">
            <span class="uc-info-label">${t.biomasPopup.bioma}:</span>
            <span class="uc-info-value">${biomeName}</span>
          </div>
          <div class="uc-info-row">
            <span class="uc-info-label">${t.biomasPopup.statusConservacao}:</span>
            <span class="uc-info-value" style="font-weight:600; color:#b45309;">${nnhName}</span>
          </div>
          <div class="uc-info-row">
            <span class="uc-info-label">${t.biomasPopup.codigoEco}:</span>
            <span class="uc-info-value">${props.ECO_BIOME_ || 'AF07'}</span>
          </div>
        </div>
      </div>
    `, { className: 'custom-popup-uc' });

    layer.on({
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({ fillOpacity: 0.7, weight: 3 });
      },
      mouseout: (e) => {
        const l = e.target;
        l.setStyle(estiloBiomas(feature));
      }
    });
  };

  const estiloGeologia = (feature) => {
    const cor = feature.properties?.cor_hex || '#94a3b8';
    return {
      fillColor: cor,
      weight: 1.5,
      opacity: 0.9,
      color: '#475569',
      fillOpacity: 0.65
    };
  };

  const onEachGeologia = (feature, layer) => {
    const props = feature.properties || {};
    const unidade = props.unidade_pt || props.GBisGLG;
    const era = props.era_geologica || '';
    const litologia = props.litologia || '';
    const hidrogeo = props.hidrogeo_pt || props.GBisHCComb;
    const desc = props.desc_pt || '';

    layer.bindTooltip(`
      <div class="geologia-tooltip">
        <strong>${unidade}</strong>
        <div style="font-size:0.75rem; color:#64748b; margin-top:2px;">${era}</div>
      </div>
    `, { permanent: false, direction: 'top', className: 'custom-tooltip' });

    layer.bindPopup(`
      <div class="uc-popup-card">
        <div class="uc-popup-badge-row">
          <span class="uc-popup-badge" style="background:#fef3c7; color:#92400e;">${t.geologiaPopup.titulo}</span>
          <span class="uc-popup-status" style="background:#e0f2fe; color:#0369a1;">${era}</span>
        </div>
        <h4 style="margin: 0.5rem 0 0.5rem; color: var(--text-main); font-size: 0.95rem;">${unidade}</h4>
        <p style="font-size:0.8rem; color:#475569; margin-bottom: 0.75rem; line-height: 1.4;">${desc}</p>
        <div class="uc-popup-info-grid">
          <div class="uc-info-row">
            <span class="uc-info-label">${t.geologiaPopup.litologia}:</span>
            <span class="uc-info-value" style="font-size:0.75rem;">${litologia}</span>
          </div>
          <div class="uc-info-row">
            <span class="uc-info-label">${t.geologiaPopup.hidrogeologia}:</span>
            <span class="uc-info-value" style="font-weight:600; color:#0284c7; font-size:0.75rem;">${hidrogeo}</span>
          </div>
          <div class="uc-info-row">
            <span class="uc-info-label">${t.geologiaPopup.permeabilidade}:</span>
            <span class="uc-info-value" style="font-size:0.75rem;">${props.permeabilidade_pt || 'Moderada'}</span>
          </div>
        </div>
      </div>
    `, { className: 'custom-popup-uc' });

    layer.on({
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({ fillOpacity: 0.85, weight: 2.5, color: '#0f172a' });
      },
      mouseout: (e) => {
        const l = e.target;
        l.setStyle(estiloGeologia(feature));
      }
    });
  };

  const estiloHidroLinhas = (feature) => {
    const w = feature.properties?.waterway || '';
    if (w === 'river') {
      return { color: '#0284c7', weight: 2.8, opacity: 1 };
    }
    if (w === 'canal') {
      return { color: '#0d9488', weight: 2.2, dashArray: '4, 4', opacity: 1 };
    }
    return { color: '#38bdf8', weight: 1.8, opacity: 0.95 };
  };

  const onEachHidroLinha = (feature, layer) => {
    const props = feature.properties || {};
    const nome = props.nome_rio;
    const tipo = props.tipo_hidro_pt || 'Curso de Água';
    const label = nome ? `<b>${nome}</b><br/><span style="font-size:0.75rem; color:#64748b;">${tipo}</span>` : tipo;

    layer.bindTooltip(label, {
      permanent: false,
      direction: 'top',
      className: 'custom-tooltip'
    });
  };

  const estiloHidroPoligonos = (feature) => {
    const c = feature.properties?.classe || '';
    if (c === 'wetland') {
      return {
        fillColor: '#06b6d4',
        fillOpacity: 0.4,
        color: '#0891b2',
        weight: 1
      };
    }
    return {
      fillColor: '#0ea5e9',
      fillOpacity: 0.65,
      color: '#0284c7',
      weight: 1.2
    };
  };

  const onEachHidroPoligono = (feature, layer) => {
    const props = feature.properties || {};
    const nome = props.nome;
    const tipo = props.tipo_pt || 'Corpo d\'Água';
    const label = nome ? `<b>${nome}</b><br/><span style="font-size:0.75rem; color:#64748b;">${tipo}</span>` : tipo;

    layer.bindTooltip(label, {
      permanent: false,
      direction: 'top',
      className: 'custom-tooltip'
    });
  };

  const estiloBacia = (feature) => {
    const cor = feature?.properties?.cor_hex || '#0284c7';
    return {
      color: '#0f172a',
      weight: 1.4,
      opacity: 0.78,
      fillColor: cor,
      fillOpacity: 0.42
    };
  };

  const onEachBacia = (feature, layer) => {
    const p = feature.properties || {};
    const fmtArea = (v) =>
      typeof v === 'number' && !Number.isNaN(v)
        ? `${v.toLocaleString('pt-PT', { maximumFractionDigits: 1 })} km²`
        : '—';

    const cor = p.cor_hex || '#0284c7';
    const tp = t.baciasPopup || {};

    layer.bindTooltip(
      `<div style="font-weight:700;color:#0f172a;">${p.sistema || tp.titulo || 'Bacia Hidrográfica'}</div>` +
      (p.sub_bacia ? `<div style="font-size:0.75rem;color:#475569;">${p.sub_bacia}</div>` : '') +
      `<div style="font-size:0.72rem;color:#0369a1;margin-top:2px;">${fmtArea(p.area_gw_km2)} na Guiné-Bissau</div>`,
      { permanent: false, direction: 'top', className: 'custom-tooltip' }
    );

    const rows = [
      [tp.subBacia || 'Sub-bacia / Drenagem', p.sub_bacia],
      [tp.rios || 'Rios Principais', p.rios_princ],
      [tp.regioes || 'Regiões Abrangidas', p.regioes],
      [tp.areaPais || 'Área na Guiné-Bissau', fmtArea(p.area_gw_km2)],
      [tp.areaMontante || 'Drenagem a Montante (Total)', fmtArea(p.area_mont)],
      [tp.abrangencia || 'Abrangência', p.abrangencia],
      [tp.pfaf || 'Código Pfafstetter / HYBAS', `${p.pfaf_id || '—'} · ${p.hybas_id || '—'}`],
      [tp.fonte || 'Fonte', p.fonte],
    ].filter(([, val]) => val && String(val).trim() !== '—');

    const rowsHtml = rows
      .map(
        ([k, v]) =>
          `<div style="display:flex;justify-content:space-between;gap:10px;padding:4px 0;border-bottom:1px solid #f1f5f9;">` +
          `<span style="color:#64748b;font-weight:600;flex-shrink:0;">${k}</span>` +
          `<span style="color:#0f172a;text-align:right;font-weight:500;">${v}</span>` +
          `</div>`
      )
      .join('');

    const popupHtml = `
      <div style="min-width:230px;max-width:300px;font-family:inherit;line-height:1.35;">
        <div style="display:flex;align-items:center;gap:8px;padding-bottom:7px;margin-bottom:6px;border-bottom:2px solid ${cor};">
          <span style="width:12px;height:12px;border-radius:3px;background:${cor};border:1px solid #0f172a;flex-shrink:0;"></span>
          <div>
            <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.04em;color:#64748b;font-weight:700;">${tp.sistema || 'Sistema Hidrográfico'}</div>
            <div style="font-size:0.95rem;font-weight:800;color:#0f172a;">${p.sistema || 'Bacia Hidrográfica'}</div>
          </div>
        </div>
        <div style="font-size:0.78rem;">${rowsHtml}</div>
      </div>
    `;

    layer.bindPopup(popupHtml, { maxWidth: 320, className: 'custom-popup' });

    layer.on({
      mouseover: (e) => {
        e.target.setStyle({ weight: 2.6, opacity: 1, fillOpacity: 0.68 });
      },
      mouseout: (e) => {
        e.target.setStyle(estiloBacia(feature));
      },
    });
  };

  const onEachRodovia = (feature, layer) => {
    if (feature.properties && feature.properties.name) {
      layer.bindTooltip(feature.properties.name, {
        permanent: false,
        direction: 'center',
        className: 'custom-tooltip-small'
      });
    }
  };

  // Interações e Rótulos das Camadas Administrativas
  const onEachRegiao = (feature, layer) => {
    const props = feature.properties || {};
    const nome = props.name || props.Nome_Regia || props.Regiao || '';
    const codigo = props.codigo || '';
    if (nome) {
      layer.bindTooltip(nome, {
        permanent: true,
        direction: 'center',
        className: 'map-label-regiao'
      });
      layer.bindPopup(`
        <div class="uc-popup-card">
          <div class="uc-popup-badge-row">
            <span class="uc-popup-badge" style="background:#e0f2fe; color:#0369a1; font-weight:700;">Região Administrativa</span>
            ${codigo ? `<span class="uc-popup-status">Cód. ${codigo}</span>` : ''}
          </div>
          <h4 style="margin:0.45rem 0 0.55rem; color:var(--text-main); font-size:0.95rem;">${nome}</h4>
          <button type="button" class="btn-popup-3d full" data-open-3d="${codigo || nome}" data-open-3d-type="regiao">
            Visualizar Modelo 3D / RA
          </button>
        </div>
      `, { className: 'custom-popup-uc' });
    }
    layer.on({
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({ weight: 3.5, color: '#0284c7' });
      },
      mouseout: (e) => {
        const l = e.target;
        l.setStyle(estiloRegioes);
      }
    });
  };

  const renderPointPopupHtml = ({ badgeText, badgeBg, badgeColor, statusText, title, description, rows = [], coords }) => {
    const rowsHtml = rows
      .filter((r) => r && r.value)
      .map(
        (r) => `
          <div class="uc-info-row">
            <span class="uc-info-label">${r.label}:</span>
            <span class="uc-info-value" ${r.bold ? 'style="font-weight:600;"' : ''}>${r.value}</span>
          </div>`
      )
      .join('');
    const coordsHtml = coords
      ? `<div class="uc-info-row">
          <span class="uc-info-label">Coordenadas:</span>
          <span class="uc-info-value" style="font-size:0.75rem; color:#64748b;">${coords}</span>
        </div>`
      : '';
    return `
      <div class="uc-popup-card">
        <div class="uc-popup-badge-row">
          <span class="uc-popup-badge" style="background:${badgeBg}; color:${badgeColor}; font-weight:700;">${badgeText}</span>
          ${statusText ? `<span class="uc-popup-status" style="background:#f1f5f9; color:#475569;">${statusText}</span>` : ''}
        </div>
        <h4 style="margin: 0.45rem 0 0.5rem; color: var(--text-main); font-size: 0.98rem;">${title}</h4>
        ${description ? `<p style="font-size:0.8rem; color:#475569; margin-bottom: 0.65rem; line-height: 1.4;">${description}</p>` : ''}
        <div class="uc-popup-info-grid">
          ${rowsHtml}
          ${coordsHtml}
        </div>
      </div>
    `;
  };

  const onEachSetor = (feature, layer) => {
    if (feature.properties && feature.properties.name) {
      const nomeFormatado = feature.properties.name.replace(/Sector/gi, 'Setor');
      const regiao = feature.properties.regiao || '';
      layer.bindTooltip(nomeFormatado, {
        permanent: true,
        direction: 'center',
        className: 'map-label-setor'
      });
      layer.bindPopup(`
        <div class="uc-popup-card">
          <div class="uc-popup-badge-row">
            <span class="uc-popup-badge" style="background:#dcfce7; color:#166534; font-weight:700;">Setor Administrativo</span>
            ${regiao ? `<span class="uc-popup-status" style="background:#f1f5f9; color:#475569;">${regiao}</span>` : ''}
          </div>
          <h4 style="margin:0.45rem 0 0.55rem; color:var(--text-main); font-size:0.95rem;">${nomeFormatado}</h4>
          <button type="button" class="btn-popup-3d full" data-open-3d="${nomeFormatado}" data-open-3d-type="setor">
            Visualizar Setor em 3D / RA
          </button>
        </div>
      `, { className: 'custom-popup-uc' });
    }
    layer.on({
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({ color: '#334155', weight: 2, dashArray: '' });
      },
      mouseout: (e) => {
        const l = e.target;
        l.setStyle(estiloSetores);
      }
    });
  };

  const onEachAeroporto = (feature, layer) => {
    const p = feature.properties || {};
    const nome = p.nome || p.name || 'Aeródromo';
    const codes = [p.iata, p.icao].filter(Boolean).join(' · ');
    const coords = p.latitude && p.longitude ? `${Number(p.latitude).toFixed(4)}° N, ${Math.abs(Number(p.longitude)).toFixed(4)}° W` : '';
    layer.bindTooltip(codes ? `${nome} (${codes})` : nome, {
      permanent: false,
      direction: 'top',
      offset: [0, -10],
      className: 'custom-tooltip-small'
    });
    layer.bindPopup(
      renderPointPopupHtml({
        badgeText: t.aeroportos,
        badgeBg: '#e0f2fe',
        badgeColor: '#0369a1',
        statusText: codes || p.regiao,
        title: nome,
        rows: [
          { label: 'Categoria', value: p.tipo, bold: true },
          { label: 'Código ICAO / IATA', value: codes },
          { label: 'Elevação', value: p.elevacao_m ? `${p.elevacao_m} m` : '' },
          { label: 'Setor / Região', value: [p.setor, p.regiao].filter(Boolean).join(' · ') },
          { label: 'Fonte', value: p.fonte }
        ],
        coords
      }),
      { className: 'custom-popup-uc' }
    );
  };

  const onEachPorto = (feature, layer) => {
    const p = feature.properties || {};
    const nome = p.nome || 'Porto / Terminal';
    const coords = p.latitude && p.longitude ? `${Number(p.latitude).toFixed(4)}° N, ${Math.abs(Number(p.longitude)).toFixed(4)}° W` : '';
    layer.bindTooltip(nome, {
      permanent: false,
      direction: 'top',
      offset: [0, -10],
      className: 'custom-tooltip-small'
    });
    layer.bindPopup(
      renderPointPopupHtml({
        badgeText: t.portosPopup.titulo,
        badgeBg: '#e0f2fe',
        badgeColor: '#075985',
        statusText: p.regiao,
        title: nome,
        rows: [
          { label: t.portosPopup.tipo, value: p.tipo, bold: true },
          { label: t.portosPopup.setor, value: p.setor },
          { label: t.portosPopup.regiao, value: p.regiao },
          { label: 'Fonte', value: p.fonte }
        ],
        coords
      }),
      { className: 'custom-popup-uc' }
    );
  };

  const onEachCapitalNacional = (feature, layer) => {
    const props = feature.properties || {};
    const nome = props.nome || 'Bissau';
    const funcao = props.funcao || 'Capital Nacional da República da Guiné-Bissau';
    const regiao = props.regiao || 'Setor Autónomo de Bissau';
    const coords = props.latitude && props.longitude ? `${props.latitude.toFixed(4)}° N, ${Math.abs(props.longitude).toFixed(4)}° W` : '';

    // Rótulo de texto permanente no mapa
    layer.bindTooltip(nome, {
      permanent: true,
      direction: 'top',
      offset: [0, -14],
      className: 'map-label-capital-nacional'
    });

    layer.bindPopup(`
      <div class="uc-popup-card">
        <div class="uc-popup-badge-row">
          <span class="uc-popup-badge" style="background:#fef3c7; color:#92400e; font-weight:700;">${t.sedesPopup.capitalNacional}</span>
          <span class="uc-popup-status" style="background:#fee2e2; color:#b91c1c;">Guiné-Bissau</span>
        </div>
        <h4 style="margin: 0.5rem 0 0.5rem; color: var(--text-main); font-size: 1.05rem;">${nome}</h4>
        <p style="font-size:0.8rem; color:#475569; margin-bottom: 0.75rem; line-height: 1.4;">${funcao}</p>
        <div class="uc-popup-info-grid">
          <div class="uc-info-row">
            <span class="uc-info-label">${t.sedesPopup.regiao}:</span>
            <span class="uc-info-value" style="font-weight:600;">${regiao}</span>
          </div>
          ${coords ? `
          <div class="uc-info-row">
            <span class="uc-info-label">${t.sedesPopup.coordenadas}:</span>
            <span class="uc-info-value" style="font-size:0.75rem; color:#64748b;">${coords}</span>
          </div>` : ''}
        </div>
      </div>
    `, { className: 'custom-popup-uc' });
  };

  const onEachCapitalRegional = (feature, layer) => {
    const props = feature.properties || {};
    const nome = props.nome || '';
    const regiao = props.regiao || '';
    const funcao = props.funcao || `Capital da Região de ${regiao}`;
    const coords = props.latitude && props.longitude ? `${props.latitude.toFixed(4)}° N, ${Math.abs(props.longitude).toFixed(4)}° W` : '';

    // Rótulo de texto permanente no mapa
    layer.bindTooltip(nome, {
      permanent: true,
      direction: 'top',
      offset: [0, -10],
      className: 'map-label-capital-regional'
    });

    layer.bindPopup(`
      <div class="uc-popup-card">
        <div class="uc-popup-badge-row">
          <span class="uc-popup-badge" style="background:#e0f2fe; color:#0369a1; font-weight:600;">${t.sedesPopup.capitalRegional}</span>
          <span class="uc-popup-status" style="background:#f1f5f9; color:#475569;">${regiao}</span>
        </div>
        <h4 style="margin: 0.5rem 0 0.5rem; color: var(--text-main); font-size: 1rem;">${nome}</h4>
        <p style="font-size:0.8rem; color:#475569; margin-bottom: 0.75rem; line-height: 1.4;">${funcao}</p>
        <div class="uc-popup-info-grid">
          <div class="uc-info-row">
            <span class="uc-info-label">${t.sedesPopup.regiao}:</span>
            <span class="uc-info-value" style="font-weight:600;">${regiao}</span>
          </div>
          ${props.setor ? `
          <div class="uc-info-row">
            <span class="uc-info-label">${t.sedesPopup.setor}:</span>
            <span class="uc-info-value">${props.setor}</span>
          </div>` : ''}
          ${coords ? `
          <div class="uc-info-row">
            <span class="uc-info-label">${t.sedesPopup.coordenadas}:</span>
            <span class="uc-info-value" style="font-size:0.75rem; color:#64748b;">${coords}</span>
          </div>` : ''}
        </div>
      </div>
    `, { className: 'custom-popup-uc' });
  };

  const onEachSedeSetor = (feature, layer) => {
    const props = feature.properties || {};
    const nome = props.nome || '';
    const setor = props.setor || nome;
    const regiao = props.regiao || '';
    const coords = props.latitude && props.longitude ? `${props.latitude.toFixed(4)}° N, ${Math.abs(props.longitude).toFixed(4)}° W` : '';

    // Rótulo de texto permanente no mapa
    layer.bindTooltip(nome, {
      permanent: true,
      direction: 'top',
      offset: [0, -7],
      className: 'map-label-sede-setor'
    });

    layer.bindPopup(`
      <div class="uc-popup-card">
        <div class="uc-popup-badge-row">
          <span class="uc-popup-badge" style="background:#dcfce7; color:#15803d; font-weight:600;">${t.sedesPopup.sedeSetor}</span>
          <span class="uc-popup-status" style="background:#f1f5f9; color:#475569;">${regiao}</span>
        </div>
        <h4 style="margin: 0.5rem 0 0.5rem; color: var(--text-main); font-size: 1rem;">${nome}</h4>
        <div class="uc-popup-info-grid">
          <div class="uc-info-row">
            <span class="uc-info-label">${t.sedesPopup.setor}:</span>
            <span class="uc-info-value" style="font-weight:600;">${setor}</span>
          </div>
          <div class="uc-info-row">
            <span class="uc-info-label">${t.sedesPopup.regiao}:</span>
            <span class="uc-info-value">${regiao}</span>
          </div>
          ${coords ? `
          <div class="uc-info-row">
            <span class="uc-info-label">${t.sedesPopup.coordenadas}:</span>
            <span class="uc-info-value" style="font-size:0.75rem; color:#64748b;">${coords}</span>
          </div>` : ''}
        </div>
      </div>
    `, { className: 'custom-popup-uc' });
  };

  const onEachGoverno = (feature, layer) => {
    const props = feature.properties || {};
    const nome = props.nome || 'Órgão Público';
    const tipo = props.tipo || 'Órgão Público / Administração';
    const regiao = props.regiao || 'Guiné-Bissau';
    const setor = props.setor || 'Bissau';
    const isPalacio = props.id === 'gov_01';
    const descricao = props.descricao || '';
    const coords = props.latitude && props.longitude ? `${Number(props.latitude).toFixed(4)}° N, ${Math.abs(Number(props.longitude)).toFixed(4)}° W` : '';

    layer.bindTooltip(isPalacio ? `<b>${nome}</b>` : `${nome}`, {
      permanent: isPalacio,
      direction: 'top',
      offset: [0, isPalacio ? -14 : -10],
      className: isPalacio ? 'map-label-governo' : 'custom-tooltip-small'
    });

    layer.bindPopup(
      renderPointPopupHtml({
        badgeText: t.governoPopup.titulo,
        badgeBg: '#fef3c7',
        badgeColor: '#92400e',
        statusText: regiao,
        title: nome,
        description: descricao,
        rows: [
          { label: t.governoPopup.orgao, value: tipo, bold: true },
          { label: t.governoPopup.setor, value: `${setor} (${regiao})` },
          { label: 'Fonte', value: props.fonte }
        ],
        coords
      }),
      { className: 'custom-popup-uc' }
    );
  };

  const onEachSaude = (feature, layer) => {
    const p = feature.properties || {};
    const nome = p.nome || 'Unidade de Saúde';
    const coords = p.latitude && p.longitude ? `${Number(p.latitude).toFixed(4)}° N, ${Math.abs(Number(p.longitude)).toFixed(4)}° W` : '';
    layer.bindTooltip(nome, {
      permanent: false,
      direction: 'top',
      offset: [0, -10],
      className: 'custom-tooltip-small'
    });
    layer.bindPopup(
      renderPointPopupHtml({
        badgeText: t.saudePopup.titulo,
        badgeBg: '#fee2e2',
        badgeColor: '#b91c1c',
        statusText: p.regiao,
        title: nome,
        rows: [
          { label: t.saudePopup.tipo, value: p.tipo, bold: true },
          { label: 'Operador', value: p.operador },
          { label: 'Emergência', value: p.emergencia },
          { label: t.saudePopup.setor, value: p.setor },
          { label: t.saudePopup.regiao, value: p.regiao },
          { label: 'Fonte', value: p.fonte }
        ],
        coords
      }),
      { className: 'custom-popup-uc' }
    );
  };

  const onEachEducacao = (feature, layer) => {
    const p = feature.properties || {};
    const nome = p.nome || 'Instituição de Ensino';
    const coords = p.latitude && p.longitude ? `${Number(p.latitude).toFixed(4)}° N, ${Math.abs(Number(p.longitude)).toFixed(4)}° W` : '';
    layer.bindTooltip(nome, {
      permanent: false,
      direction: 'top',
      offset: [0, -10],
      className: 'custom-tooltip-small'
    });
    layer.bindPopup(
      renderPointPopupHtml({
        badgeText: t.educacaoPopup.titulo,
        badgeBg: '#e0e7ff',
        badgeColor: '#3730a3',
        statusText: p.regiao,
        title: nome,
        rows: [
          { label: t.educacaoPopup.tipo, value: p.tipo, bold: true },
          { label: 'Operador', value: p.operador },
          { label: t.educacaoPopup.setor, value: p.setor },
          { label: t.educacaoPopup.regiao, value: p.regiao },
          { label: 'Fonte', value: p.fonte }
        ],
        coords
      }),
      { className: 'custom-popup-uc' }
    );
  };

  const onEachCultura = (feature, layer) => {
    const p = feature.properties || {};
    const nome = p.nome || 'Patrimônio / Espaço Cultural';
    const coords = p.latitude && p.longitude ? `${Number(p.latitude).toFixed(4)}° N, ${Math.abs(Number(p.longitude)).toFixed(4)}° W` : '';
    layer.bindTooltip(nome, {
      permanent: false,
      direction: 'top',
      offset: [0, -10],
      className: 'custom-tooltip-small'
    });
    layer.bindPopup(
      renderPointPopupHtml({
        badgeText: t.culturaPopup.titulo,
        badgeBg: '#fef3c7',
        badgeColor: '#92400e',
        statusText: p.subcategoria || p.regiao,
        title: nome,
        rows: [
          { label: t.culturaPopup.tipo, value: p.tipo, bold: true },
          { label: t.culturaPopup.setor, value: p.setor },
          { label: t.culturaPopup.regiao, value: p.regiao },
          { label: 'Fonte', value: p.fonte }
        ],
        coords
      }),
      { className: 'custom-popup-uc' }
    );
  };

  const onEachEsporte = (feature, layer) => {
    const p = feature.properties || {};
    const nome = p.nome || 'Instalação Desportiva';
    const coords = p.latitude && p.longitude ? `${Number(p.latitude).toFixed(4)}° N, ${Math.abs(Number(p.longitude)).toFixed(4)}° W` : '';
    layer.bindTooltip(nome, {
      permanent: false,
      direction: 'top',
      offset: [0, -10],
      className: 'custom-tooltip-small'
    });
    layer.bindPopup(
      renderPointPopupHtml({
        badgeText: t.esportesPopup.titulo,
        badgeBg: '#dcfce7',
        badgeColor: '#15803d',
        statusText: p.regiao,
        title: nome,
        rows: [
          { label: t.esportesPopup.tipo, value: p.tipo, bold: true },
          { label: t.esportesPopup.setor, value: p.setor },
          { label: t.esportesPopup.regiao, value: p.regiao },
          { label: 'Fonte', value: p.fonte }
        ],
        coords
      }),
      { className: 'custom-popup-uc' }
    );
  };

  return (
    <div className={`webgis-wrapper ${showLabels ? '' : 'hide-map-labels'}`}>
      {isMobileSidebarOpen && (
        <div
          className="mobile-sidebar-backdrop"
          onClick={() => setIsMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isMobileSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <h2><MapIcon size={24} color="var(--primary)" /> {t.geoportal}</h2>
          
          <div className="sidebar-header-actions">
            <button 
              className="btn btn-outline btn-3d-header" 
              style={{ padding: '0.5rem' }} 
              onClick={() => openModel3D('pais_guine_bissau')} 
              title="Visualizador de Modelos 3D / Realidade Aumentada"
            >
              <Box size={18} color="var(--primary)" />
            </button>

            <button 
              className={`btn btn-outline ${showLabels ? 'active-label-btn' : ''}`} 
              style={{ padding: '0.5rem' }} 
              onClick={() => setShowLabels(!showLabels)} 
              title={showLabels ? "Ocultar Rótulos no Mapa" : "Exibir Rótulos no Mapa"}
            >
              <Tag size={18} color={showLabels ? "var(--primary)" : "var(--text-muted)"} />
            </button>

            <button 
              className="btn btn-outline" 
              style={{ padding: '0.5rem' }} 
              onClick={() => startTutorial()} 
              title={t.tutorial.botaoTutorial}
            >
              <HelpCircle size={18} />
            </button>

            <button className="btn btn-outline" style={{ padding: '0.5rem' }} onClick={() => navigate('/')} title={t.voltarInicio}>
              <Home size={18} />
            </button>

            <button
              type="button"
              className="btn btn-outline mobile-sidebar-close"
              onClick={() => setIsMobileSidebarOpen(false)}
              title="Fechar painel e ver mapa"
              aria-label="Fechar painel e ver mapa"
            >
              <X size={18} />
            </button>
          </div>
        </div>
        
        <div className="sidebar-content">
          {/* Limites e Sedes Administrativas */}
          <div className="layer-group tour-admin-group">
            {renderGroupHeader(t.limitesAdministrativos, 'admin', ['pais', 'regioes', 'setores', 'capitalNacional', 'capitaisRegionais', 'sedesSetores'])}
            {expandedGroups.admin && (
              <div className="group-items animate-fade-in">
                {/* Interruptor de Rótulos no Mapa */}
                <div className="labels-toggle-row">
                  <div className="labels-toggle-info">
                    <Tag size={14} color={showLabels ? "var(--primary)" : "var(--text-muted)"} />
                    <span>{t.exibirRotulos}</span>
                  </div>
                  <label className="toggle-switch" title={t.rotulosTooltip}>
                    <input 
                      type="checkbox" 
                      checked={showLabels} 
                      onChange={(e) => setShowLabels(e.target.checked)} 
                    />
                    <span className="slider round"></span>
                  </label>
                </div>

                <LayerItem 
                  title={t.pais} 
                  icon={MapPin} 
                  active={layers.pais} 
                  onClick={() => toggleLayer('pais')} 
                  downloadUrl="/downloads/shapefiles/pais_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.regioes} 
                  icon={MapPin} 
                  active={layers.regioes} 
                  onClick={() => toggleLayer('regioes')} 
                  downloadUrl="/downloads/shapefiles/regioes_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.setores} 
                  icon={MapPin} 
                  active={layers.setores} 
                  onClick={() => toggleLayer('setores')} 
                  downloadUrl="/downloads/shapefiles/setores_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.capitalNacional} 
                  icon={Star} 
                  active={layers.capitalNacional} 
                  onClick={() => toggleLayer('capitalNacional')} 
                  downloadUrl="/downloads/shapefiles/capital_nacional_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.capitaisRegionais} 
                  icon={Building2} 
                  active={layers.capitaisRegionais} 
                  onClick={() => toggleLayer('capitaisRegionais')} 
                  downloadUrl="/downloads/shapefiles/capitais_regionais_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.sedesSetores} 
                  icon={CircleDot} 
                  active={layers.sedesSetores} 
                  onClick={() => toggleLayer('sedesSetores')} 
                  downloadUrl="/downloads/shapefiles/sedes_setores_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />

                <button
                  type="button"
                  className="btn-sidebar-3d"
                  onClick={() => openModel3D('pais_guine_bissau')}
                  title="Explorar modelos 3D interativos e Realidade Aumentada do país, regiões e setores"
                >
                  <Box size={16} color="var(--primary)" />
                  <span>Modelos 3D / RA (49 unidades)</span>
                </button>
              </div>
            )}
          </div>

          {/* Equipamentos e Serviços Públicos (Governo, Saúde, Educação, Cultura, Esporte) */}
          <div className="layer-group">
            {renderGroupHeader(t.equipamentosSociais, 'equipamentosSociais', ['governo', 'saude', 'educacao', 'cultura', 'esportes'])}
            {expandedGroups.equipamentosSociais && (
              <div className="group-items animate-fade-in">
                <LayerItem 
                  title={t.governo} 
                  icon={Landmark} 
                  active={layers.governo} 
                  onClick={() => toggleLayer('governo')} 
                  downloadUrl="/downloads/shapefiles/governo_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.saude} 
                  icon={HeartPulse} 
                  active={layers.saude} 
                  onClick={() => toggleLayer('saude')} 
                  downloadUrl="/downloads/shapefiles/saude_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.educacao} 
                  icon={GraduationCap} 
                  active={layers.educacao} 
                  onClick={() => toggleLayer('educacao')} 
                  downloadUrl="/downloads/shapefiles/educacao_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.cultura} 
                  icon={Library} 
                  active={layers.cultura} 
                  onClick={() => toggleLayer('cultura')} 
                  downloadUrl="/downloads/shapefiles/cultura_patrimonio_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.esportes} 
                  icon={Trophy} 
                  active={layers.esportes} 
                  onClick={() => toggleLayer('esportes')} 
                  downloadUrl="/downloads/shapefiles/esportes_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
              </div>
            )}
          </div>

          {/* Censo Demográfico 2026 */}
          <div className="layer-group tour-censo-group">
            {renderGroupHeader(t.censoDemografico, 'censo', ['censo'])}
            {expandedGroups.censo && (
              <div className="group-items animate-fade-in">
                <LayerItem 
                  title={t.camadaCenso} 
                  icon={BarChart3} 
                  active={layers.censo} 
                  onClick={() => toggleLayer('censo')} 
                  downloadUrl="/downloads/shapefiles/censo2026_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />

                {layers.censo && (
                  <div className="censo-theme-selector animate-fade-in">
                    <div className="censo-theme-label">{t.selecioneTema}</div>
                    <div className="censo-theme-buttons">
                      {Object.values(themes).map(tm => {
                        const Icon = tm.icon;
                        const isSelected = censoTheme === tm.id;
                        return (
                          <button
                            key={tm.id}
                            className={`censo-theme-btn ${isSelected ? 'active' : ''}`}
                            onClick={() => selectCensoTheme(tm.id)}
                            title={tm.label}
                          >
                            <Icon size={14} />
                            <span>{tm.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Temas Ambientais e Físicos */}
          <div className="layer-group">
            {renderGroupHeader(t.temasAmbientais, 'ambientais', ['unidadesConservacao', 'biomas', 'geologia', 'usoSolo', 'hipsometria', 'hillshade', 'batimetria', 'precipitacao', 'riscoInundacao', 'baciasHidrograficas', 'hidrografiaLinhas', 'hidrografiaPoligonos'])}
            {expandedGroups.ambientais && (
              <div className="group-items animate-fade-in">
                <LayerItem 
                  title={t.unidadesConservacao} 
                  icon={Mountain} 
                  active={layers.unidadesConservacao} 
                  onClick={() => toggleLayer('unidadesConservacao')} 
                  downloadUrl="/downloads/shapefiles/unidades_conservacao_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.biomas} 
                  icon={Globe} 
                  active={layers.biomas} 
                  onClick={() => toggleLayer('biomas')} 
                  downloadUrl="/downloads/shapefiles/biomas_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.geologia} 
                  icon={Gem} 
                  active={layers.geologia} 
                  onClick={() => toggleLayer('geologia')} 
                  downloadUrl="/downloads/shapefiles/geologia_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.usoCoberturaSolo} 
                  icon={Layers} 
                  active={layers.usoSolo} 
                  onClick={() => toggleLayer('usoSolo')} 
                />

                {layers.usoSolo && (
                  <div className="opacity-control-box animate-fade-in">
                    <div className="opacity-label-row">
                      <span>{t.transparenciaUsoSolo}</span>
                      <b>{Math.round((1 - (layers.usoSoloOpacity !== undefined ? layers.usoSoloOpacity : 0.85)) * 100)}%</b>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1" 
                      step="0.05" 
                      value={layers.usoSoloOpacity !== undefined ? layers.usoSoloOpacity : 0.85} 
                      onChange={(e) => setLayers(prev => ({ ...prev, usoSoloOpacity: parseFloat(e.target.value) }))}
                      className="opacity-slider"
                    />
                  </div>
                )}

                {/* Subgrupo de Relevo */}
                <div className="sub-layer-group" style={{ marginTop: '0.5rem' }}>
                  {renderGroupHeader(t.relevo, 'relevoGroup', ['hipsometria', 'hillshade', 'batimetria'], true)}
                  {expandedGroups.relevoGroup && (
                    <div className="group-items animate-fade-in" style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', marginLeft: '0.5rem' }}>
                      <LayerItem 
                        title={t.hipsometria} 
                        icon={Mountain} 
                        active={layers.hipsometria} 
                        onClick={() => toggleLayer('hipsometria')} 
                      />

                      {layers.hipsometria && (
                        <div className="opacity-control-box animate-fade-in">
                          <div className="opacity-label-row">
                            <span>{t.transparenciaHipsometria}</span>
                            <b>{Math.round((1 - (layers.hipsometriaOpacity !== undefined ? layers.hipsometriaOpacity : 0.85)) * 100)}%</b>
                          </div>
                          <input 
                            type="range" 
                            min="0.1" 
                            max="1" 
                            step="0.05" 
                            value={layers.hipsometriaOpacity !== undefined ? layers.hipsometriaOpacity : 0.85} 
                            onChange={(e) => setLayers(prev => ({ ...prev, hipsometriaOpacity: parseFloat(e.target.value) }))}
                            className="opacity-slider"
                          />
                        </div>
                      )}

                      <LayerItem 
                        title={t.hillshade} 
                        icon={Sun} 
                        active={layers.hillshade} 
                        onClick={() => toggleLayer('hillshade')} 
                      />

                      {layers.hillshade && (
                        <div className="opacity-control-box animate-fade-in">
                          <div className="opacity-label-row">
                            <span>{t.transparenciaHillshade}</span>
                            <b>{Math.round((1 - (layers.hillshadeOpacity !== undefined ? layers.hillshadeOpacity : 0.75)) * 100)}%</b>
                          </div>
                          <input 
                            type="range" 
                            min="0.1" 
                            max="1" 
                            step="0.05" 
                            value={layers.hillshadeOpacity !== undefined ? layers.hillshadeOpacity : 0.75} 
                            onChange={(e) => setLayers(prev => ({ ...prev, hillshadeOpacity: parseFloat(e.target.value) }))}
                            className="opacity-slider"
                          />
                        </div>
                      )}

                      <LayerItem 
                        title={t.batimetria} 
                        icon={Waves} 
                        active={layers.batimetria} 
                        onClick={() => toggleLayer('batimetria')} 
                      />

                      {layers.batimetria && (
                        <div className="opacity-control-box animate-fade-in">
                          <div className="opacity-label-row">
                            <span>{t.transparenciaBatimetria}</span>
                            <b>{Math.round((1 - (layers.batimetriaOpacity !== undefined ? layers.batimetriaOpacity : 0.85)) * 100)}%</b>
                          </div>
                          <input 
                            type="range" 
                            min="0.1" 
                            max="1" 
                            step="0.05" 
                            value={layers.batimetriaOpacity !== undefined ? layers.batimetriaOpacity : 0.85} 
                            onChange={(e) => setLayers(prev => ({ ...prev, batimetriaOpacity: parseFloat(e.target.value) }))}
                            className="opacity-slider"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <LayerItem 
                  title={`${t.precipitacao} (${selectedYear})`} 
                  icon={CloudRain} 
                  active={layers.precipitacao} 
                  onClick={() => toggleLayer('precipitacao')} 
                />

                {layers.precipitacao && (
                  <div className="opacity-control-box animate-fade-in" style={{ gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{t.mes}:</span>
                      <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{t.meses[selectedMonth - 1]} / {selectedYear}</span>
                    </div>

                    <div className="opacity-label-row">
                      <span>{t.transparenciaPrecipitacao}</span>
                      <b>{Math.round((1 - (layers.precipitacaoOpacity !== undefined ? layers.precipitacaoOpacity : 0.85)) * 100)}%</b>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1" 
                      step="0.05" 
                      value={layers.precipitacaoOpacity !== undefined ? layers.precipitacaoOpacity : 0.85} 
                      onChange={(e) => setLayers(prev => ({ ...prev, precipitacaoOpacity: parseFloat(e.target.value) }))}
                      className="opacity-slider"
                    />
                  </div>
                )}

                <LayerItem 
                  title={t.riscoInundacao} 
                  icon={AlertTriangle} 
                  active={layers.riscoInundacao} 
                  onClick={() => toggleLayer('riscoInundacao')} 
                />

                {layers.riscoInundacao && (
                  <div className="opacity-control-box animate-fade-in">
                    <div className="opacity-label-row">
                      <span>{t.transparenciaRiscoInundacao}</span>
                      <b>{Math.round((1 - (layers.riscoInundacaoOpacity !== undefined ? layers.riscoInundacaoOpacity : 0.85)) * 100)}%</b>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1" 
                      step="0.05" 
                      value={layers.riscoInundacaoOpacity !== undefined ? layers.riscoInundacaoOpacity : 0.85} 
                      onChange={(e) => setLayers(prev => ({ ...prev, riscoInundacaoOpacity: parseFloat(e.target.value) }))}
                      className="opacity-slider"
                    />
                  </div>
                )}

                {/* Subgrupo de Hidrografia Oficial */}
                <div className="sub-layer-group" style={{ marginTop: '0.5rem' }}>
                  {renderGroupHeader(t.hidrografia, 'hidrografiaGroup', ['baciasHidrograficas', 'hidrografiaLinhas', 'hidrografiaPoligonos'], true)}
                  {expandedGroups.hidrografiaGroup && (
                    <div className="group-items animate-fade-in" style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', marginLeft: '0.5rem' }}>
                      <LayerItem 
                        title={t.baciasHidrograficas} 
                        icon={Droplets} 
                        active={layers.baciasHidrograficas} 
                        onClick={() => toggleLayer('baciasHidrograficas')} 
                        downloadUrl="/downloads/shapefiles/bacias_hidrograficas_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      <LayerItem 
                        title={t.hidrografiaLinhas} 
                        icon={Waves} 
                        active={layers.hidrografiaLinhas} 
                        onClick={() => toggleLayer('hidrografiaLinhas')} 
                        downloadUrl="/downloads/shapefiles/hidrografia_linhas_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      <LayerItem 
                        title={t.hidrografiaPoligonos} 
                        icon={Droplet} 
                        active={layers.hidrografiaPoligonos} 
                        onClick={() => toggleLayer('hidrografiaPoligonos')} 
                        downloadUrl="/downloads/shapefiles/hidrografia_poligonos_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          {/* Infraestrutura */}
          <div className="layer-group">
            {renderGroupHeader(t.infraestrutura, 'infraestrutura', ['aeroportos', 'portos', 'rodoviasPrincipais', 'rodoviasSecundarias', 'rodoviasTerciarias'])}
            {expandedGroups.infraestrutura && (
              <div className="group-items animate-fade-in">
                <LayerItem 
                  title={t.aeroportos} 
                  icon={Plane} 
                  active={layers.aeroportos} 
                  onClick={() => toggleLayer('aeroportos')} 
                  downloadUrl="/downloads/shapefiles/aeroportos_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                <LayerItem 
                  title={t.portos} 
                  icon={Anchor} 
                  active={layers.portos} 
                  onClick={() => toggleLayer('portos')} 
                  downloadUrl="/downloads/shapefiles/portos_cais_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                
                <div className="sub-layer-group" style={{ marginTop: '0.5rem' }}>
                  {renderGroupHeader(t.malhaRodoviaria, 'malhaRodoviaria', ['rodoviasPrincipais', 'rodoviasSecundarias', 'rodoviasTerciarias'], true)}
                  {expandedGroups.malhaRodoviaria && (
                    <div className="group-items animate-fade-in" style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', marginLeft: '0.5rem' }}>
                      <LayerItem 
                        title={t.primarias} 
                        icon={Navigation} 
                        active={layers.rodoviasPrincipais} 
                        onClick={() => toggleLayer('rodoviasPrincipais')} 
                        downloadUrl="/downloads/shapefiles/rodovias_principais_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      <LayerItem 
                        title={t.secundarias} 
                        icon={Navigation} 
                        active={layers.rodoviasSecundarias} 
                        onClick={() => toggleLayer('rodoviasSecundarias')} 
                        downloadUrl="/downloads/shapefiles/rodovias_secundarias_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      <LayerItem 
                        title={t.terciarias} 
                        icon={Navigation} 
                        active={layers.rodoviasTerciarias} 
                        onClick={() => toggleLayer('rodoviasTerciarias')} 
                        downloadUrl="/downloads/shapefiles/rodovias_terciarias_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          {/* Riscos Naturais */}
          <div className="layer-group">
            {renderGroupHeader('Riscos Naturais', 'riscosGroup', ['riscoFL','riscoUF','riscoCF','riscoEH','riscoWF','riscoDG','riscoEQ','riscoTS','riscoLS'])}
            {expandedGroups.riscosGroup && (
              <div className="group-items animate-fade-in">
                <LayerItem title="Enchente Fluvial"   icon={Waves}         active={layers.riscoFL} onClick={() => toggleLayer('riscoFL')} />
                <LayerItem title="Enchente Urbana"    icon={Building}      active={layers.riscoUF} onClick={() => toggleLayer('riscoUF')} />
                <LayerItem title="Enchente Costeira"  icon={Waves}         active={layers.riscoCF} onClick={() => toggleLayer('riscoCF')} />
                <LayerItem title="Calor Extremo"      icon={Sun}           active={layers.riscoEH} onClick={() => toggleLayer('riscoEH')} />
                <LayerItem title="Incêndio Florestal" icon={Flame}         active={layers.riscoWF} onClick={() => toggleLayer('riscoWF')} />
                <LayerItem title="Escassez Hídrica"   icon={Droplets}      active={layers.riscoDG} onClick={() => toggleLayer('riscoDG')} />
                <LayerItem title="Terremoto"          icon={AlertTriangle}  active={layers.riscoEQ} onClick={() => toggleLayer('riscoEQ')} />
                <LayerItem title="Tsunami"            icon={Waves}         active={layers.riscoTS} onClick={() => toggleLayer('riscoTS')} />
                <LayerItem title="Deslizamento"       icon={Mountain}      active={layers.riscoLS} onClick={() => toggleLayer('riscoLS')} />
              </div>
            )}
          </div>

          {/* Download de Dados (Shapefile Master Package) */}
          <div className="sidebar-download-section">
            <div className="sidebar-download-header">
              <Download size={15} color="var(--primary)" />
              <span>{t.downloadsTitulo}</span>
            </div>
            <a 
              href={assetUrl('/downloads/shapefiles/guine_bissau_todas_camadas_shp.zip')} 
              download 
              className="btn-download-all"
              title={t.baixarTodasCamadas}
            >
              <Download size={16} />
              <span>{t.baixarTodasCamadas}</span>
            </a>
          </div>
          
        </div>

        <div className="mobile-sidebar-footer">
          <button
            type="button"
            className="btn btn-primary mobile-apply-map-btn"
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            Ver Mapa
          </button>
        </div>
      </aside>

      <main className={`map-container ${layers.precipitacao && showTemporalBar ? 'temporal-open' : ''}`}>
        {/* Barra flutuante compacta para mobile */}
        <div className="mobile-top-bar">
          <div className="mobile-top-group">
            <button
              type="button"
              className="mobile-pill-btn primary"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Abrir camadas e dados"
            >
              <Menu size={17} />
              <span>Camadas</span>
            </button>
            <button
              type="button"
              className="mobile-pill-btn"
              onClick={() => openModel3D('pais_guine_bissau')}
              aria-label="Abrir visualizador 3D e Realidade Aumentada"
            >
              <Box size={16} color="var(--primary)" />
              <span>3D / RA</span>
            </button>
          </div>

          <div className="mobile-top-group">
            <button
              type="button"
              className={`mobile-icon-btn ${isMobileLegendOpen ? 'active' : ''}`}
              onClick={() => setIsMobileLegendOpen((v) => !v)}
              title={t.legenda}
              aria-label={t.legenda}
            >
              <List size={17} />
            </button>
            <button
              type="button"
              className={`mobile-icon-btn ${showLabels ? 'active' : ''}`}
              onClick={() => setShowLabels((v) => !v)}
              title={showLabels ? "Ocultar Rótulos" : "Exibir Rótulos"}
              aria-label="Alternar rótulos no mapa"
            >
              <Tag size={17} />
            </button>
            <button
              type="button"
              className="mobile-icon-btn"
              onClick={() => navigate('/')}
              title={t.voltarInicio}
              aria-label={t.voltarInicio}
            >
              <Home size={17} />
            </button>
          </div>
        </div>
        <MapContainer 
          center={center} 
          zoom={8} 
          zoomControl={false}
        >
          {/* Inicialização da Hierarquia de Panes do Leaflet */}
          <MapPanesSetup />
          <MapPopup3DHandler onOpen3D={openModel3D} />

          <LayersControl position="topright">
            <LayersControl.BaseLayer checked name={t.satelite}>
              <TileLayer
                attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name={t.mapaViario}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
            </LayersControl.BaseLayer>
          </LayersControl>
          <ZoomControl position="bottomright" />

          {/* Overlay Raster de Uso e Cobertura do Solo */}
          {layers.usoSolo && (
            <ImageOverlay
              url={assetUrl('/dados/uso_cobertura_solo.png')}
              bounds={[[10.6515, -16.8975], [12.686166666666667, -13.634916666666667]]}
              opacity={layers.usoSoloOpacity !== undefined ? layers.usoSoloOpacity : 0.85}
              zIndex={350}
            />
          )}

          {/* Overlay Raster de Hipsometria (Altitude / Relevo DEM) */}
          {layers.hipsometria && (
            <ImageOverlay
              url={assetUrl('/dados/hipsometria.png')}
              bounds={[[10.860138899999992, -16.711527788888887], [12.680694455555546, -13.632083344444444]]}
              opacity={layers.hipsometriaOpacity !== undefined ? layers.hipsometriaOpacity : 0.85}
              zIndex={340}
            />
          )}

          {/* Overlay Raster de Relevo Sombreado (Hillshade 3D) */}
          {layers.hillshade && (
            <ImageOverlay
              url={assetUrl('/dados/hillshade.png')}
              bounds={[[10.860138899999992, -16.711527788888887], [12.680694455555546, -13.632083344444444]]}
              opacity={layers.hillshadeOpacity !== undefined ? layers.hillshadeOpacity : 0.75}
              zIndex={341}
            />
          )}

          {/* Overlay Raster de Batimetria (Profundidade GEBCO) */}
          {layers.batimetria && (
            <ImageOverlay
              url={assetUrl('/dados/batimetria.png')}
              bounds={[[10.5714215, -16.977501], [12.7662384, -13.5548777]]}
              opacity={layers.batimetriaOpacity !== undefined ? layers.batimetriaOpacity : 0.85}
              zIndex={342}
            />
          )}

          {/* Overlay Raster da Série Temporal de Precipitação (CHIRPS) */}
          {layers.precipitacao && (
            <ImageOverlay
              key={`chirps-${selectedYear}-${selectedMonth}`}
              url={assetUrl(chirpsIndex?.series?.[String(selectedYear)]?.[String(selectedMonth).padStart(2, '0')]?.png || `/dados/chirps/${selectedYear}/chirps_${selectedYear}_${String(selectedMonth).padStart(2, '0')}.png`)}
              bounds={chirpsIndex?.bounds || [[10.649999562650919, -16.8999999538064], [12.6999995931983, -13.599999904632568]]}
              opacity={layers.precipitacaoOpacity !== undefined ? layers.precipitacaoOpacity : 0.85}
              zIndex={345}
            />
          )}

          {/* Overlay Raster de Risco de Inundações e Alagamentos */}
          {layers.riscoInundacao && (
            <ImageOverlay
              url={assetUrl('/dados/risco_inundacao.png')}
              bounds={[[10.860138899999992, -16.711527788888887], [12.680694455555546, -13.632083344444444]]}
              opacity={layers.riscoInundacaoOpacity !== undefined ? layers.riscoInundacaoOpacity : 0.85}
              zIndex={346}
            />
          )}

          {/* Camada Vetorial de Geologia e Litoestratigrafia */}
          {layers.geologia && geoData.geologia && (
            <GeoJSON 
              key="geologia"
              data={geoData.geologia} 
              style={estiloGeologia} 
              onEachFeature={onEachGeologia} 
            />
          )}

          {/* Camada Vetorial de Biomas e Ecorregiões */}
          {layers.biomas && geoData.biomas && (
            <GeoJSON 
              key="biomas"
              data={geoData.biomas} 
              style={estiloBiomas} 
              onEachFeature={onEachBioma} 
            />
          )}

          {/* Camada Temática do Censo 2026 */}
          {layers.censo && geoData.censo2026 && (
            <GeoJSON 
              key={`censo-${censoTheme}`}
              data={geoData.censo2026} 
              style={estiloCenso} 
              onEachFeature={onEachCenso} 
            />
          )}

          {/* Renderização condicional das camadas GeoJSON */}
          {layers.pais && geoData.pais && (
            <GeoJSON 
              pane="adminLinesPane"
              data={geoData.pais} 
              style={estiloPais} 
              interactive={false} 
              filter={(feature) => !feature.geometry.type.includes('Point')}
            />
          )}
          {layers.regioes && geoData.regioes && (
            <GeoJSON 
              key="regioes"
              pane="adminLinesPane"
              data={geoData.regioes} 
              style={estiloRegioes} 
              onEachFeature={onEachRegiao} 
              filter={(feature) => !feature.geometry.type.includes('Point')}
            />
          )}
          {layers.setores && geoData.setores && (
            <GeoJSON 
              key="setores"
              pane="adminLinesPane"
              data={geoData.setores} 
              style={estiloSetores} 
              onEachFeature={onEachSetor} 
              filter={(feature) => !feature.geometry.type.includes('Point')}
            />
          )}
          {layers.unidadesConservacao && geoData.unidadesConservacao && (
            <GeoJSON 
              key="uc"
              data={geoData.unidadesConservacao} 
              style={estiloUC} 
              onEachFeature={onEachUC} 
            />
          )}

          {/* Bacias Hidrográficas (HydroBASINS Nível 7) */}
          {layers.baciasHidrograficas && geoData.baciasHidrograficas && (
            <GeoJSON 
              key="bacias"
              pane="basinsPane"
              data={geoData.baciasHidrograficas} 
              style={estiloBacia} 
              onEachFeature={onEachBacia} 
            />
          )}

          {/* Camadas Hidrográficas (Polígonos e Linhas) */}
          {layers.hidrografiaPoligonos && geoData.hidrografiaPoligonos && (
            <GeoJSON 
              key="hidro-poly"
              pane="hydroPolyPane"
              data={geoData.hidrografiaPoligonos} 
              style={estiloHidroPoligonos} 
              onEachFeature={onEachHidroPoligono} 
            />
          )}
          {layers.hidrografiaLinhas && geoData.hidrografiaLinhas && (
            <GeoJSON 
              key="hidro-lines"
              pane="hydroLinesPane"
              data={geoData.hidrografiaLinhas} 
              style={estiloHidroLinhas} 
              onEachFeature={onEachHidroLinha} 
            />
          )}

          {/* Sedes dos Setores (com cluster temático verde) */}
          {layers.sedesSetores && geoData.sedesSetores && (
            <ClusteredGeoJSON
              key="sedes-setores"
              pane="infraPointsPane"
              data={geoData.sedesSetores}
              clusterColor="#059669"
              maxClusterRadius={40}
              pointToLayer={(feature, latlng) => L.marker(latlng, { icon: sedeSetorIcon, zIndexOffset: 400 })}
              onEachFeature={onEachSedeSetor}
            />
          )}

          {/* Capitais Regionais */}
          {layers.capitaisRegionais && geoData.capitaisRegionais && (
            <GeoJSON 
              key="capitais-regionais"
              pane="infraPointsPane"
              data={geoData.capitaisRegionais} 
              pointToLayer={(feature, latlng) => L.marker(latlng, { icon: capitalRegionalIcon, zIndexOffset: 500 })}
              onEachFeature={onEachCapitalRegional}
            />
          )}

          {/* Capital Nacional (Bissau) */}
          {layers.capitalNacional && geoData.capitalNacional && (
            <GeoJSON 
              key="capital-nacional"
              pane="infraPointsPane"
              data={geoData.capitalNacional} 
              pointToLayer={(feature, latlng) => L.marker(latlng, { icon: capitalNacionalIcon, zIndexOffset: 600 })}
              onEachFeature={onEachCapitalNacional}
            />
          )}

          {/* Camada de Governo (Palácio do Governo e Órgãos Públicos - cluster azul marinho) */}
          {layers.governo && geoData.governo && (
            <ClusteredGeoJSON
              key="governo"
              pane="infraPointsPane"
              data={geoData.governo}
              clusterColor="#1e3a8a"
              maxClusterRadius={44}
              pointToLayer={(feature, latlng) => {
                const isPalacio = feature.properties?.id === 'gov_01';
                return L.marker(latlng, { icon: isPalacio ? palacioGovernoIcon : governoIcon, zIndexOffset: isPalacio ? 720 : 470 });
              }}
              onEachFeature={onEachGoverno}
            />
          )}

          {/* Camada de Saúde (cluster vermelho) */}
          {layers.saude && geoData.saude && (
            <ClusteredGeoJSON
              key="saude"
              pane="infraPointsPane"
              data={geoData.saude}
              clusterColor="#dc2626"
              maxClusterRadius={44}
              pointToLayer={(feature, latlng) => L.marker(latlng, { icon: saudeIcon, zIndexOffset: 450 })}
              onEachFeature={onEachSaude}
            />
          )}

          {/* Camada de Educação (cluster índigo) */}
          {layers.educacao && geoData.educacao && (
            <ClusteredGeoJSON
              key="educacao"
              pane="infraPointsPane"
              data={geoData.educacao}
              clusterColor="#4f46e5"
              maxClusterRadius={44}
              pointToLayer={(feature, latlng) => L.marker(latlng, { icon: educacaoIcon, zIndexOffset: 450 })}
              onEachFeature={onEachEducacao}
            />
          )}

          {/* Camada de Cultura e Patrimônio Histórico (cluster bronze/âmbar) */}
          {layers.cultura && geoData.cultura && (
            <ClusteredGeoJSON
              key="cultura"
              pane="infraPointsPane"
              data={geoData.cultura}
              clusterColor="#b45309"
              maxClusterRadius={44}
              pointToLayer={(feature, latlng) => L.marker(latlng, { icon: culturaIcon, zIndexOffset: 455 })}
              onEachFeature={onEachCultura}
            />
          )}

          {/* Camada de Esporte e Lazer (cluster verde) */}
          {layers.esportes && geoData.esportes && (
            <ClusteredGeoJSON
              key="esportes"
              pane="infraPointsPane"
              data={geoData.esportes}
              clusterColor="#16a34a"
              maxClusterRadius={44}
              pointToLayer={(feature, latlng) => L.marker(latlng, { icon: esportesIcon, zIndexOffset: 445 })}
              onEachFeature={onEachEsporte}
            />
          )}

          {layers.aeroportos && geoData.aeroportos && (
            <ClusteredGeoJSON
              key="aero"
              pane="infraPointsPane"
              data={geoData.aeroportos}
              clusterColor="#1e293b"
              maxClusterRadius={38}
              pointToLayer={(feature, latlng) => L.marker(latlng, { icon: aeroportoIcon, zIndexOffset: 550 })}
              onEachFeature={onEachAeroporto}
            />
          )}

          {layers.portos && geoData.portos && (
            <ClusteredGeoJSON
              key="portos"
              pane="infraPointsPane"
              data={geoData.portos}
              clusterColor="#0369a1"
              maxClusterRadius={42}
              pointToLayer={(feature, latlng) => L.marker(latlng, { icon: portoIcon, zIndexOffset: 520 })}
              onEachFeature={onEachPorto}
            />
          )}
          {layers.rodoviasTerciarias && geoData.rodoviasTerciarias && (
            <GeoJSON pane="roadsPane" data={geoData.rodoviasTerciarias} style={estiloRodoviaTerciaria} onEachFeature={onEachRodovia} />
          )}
          {layers.rodoviasSecundarias && geoData.rodoviasSecundarias && (
            <GeoJSON pane="roadsPane" data={geoData.rodoviasSecundarias} style={estiloRodoviaSecundaria} onEachFeature={onEachRodovia} />
          )}
          {layers.rodoviasPrincipais && geoData.rodoviasPrincipais && (
            <GeoJSON pane="roadsPane" data={geoData.rodoviasPrincipais} style={estiloRodoviaPrincipal} onEachFeature={onEachRodovia} />
          )}

          {/* Riscos Naturais (ThinkHazard - Setores) */}
          {layers.riscoFL && geoData.riscoFL && (
            <GeoJSON key="th-fl" data={geoData.riscoFL} style={estiloThinkHazard} onEachFeature={onEachThinkHazard} />
          )}
          {layers.riscoUF && geoData.riscoUF && (
            <GeoJSON key="th-uf" data={geoData.riscoUF} style={estiloThinkHazard} onEachFeature={onEachThinkHazard} />
          )}
          {layers.riscoCF && geoData.riscoCF && (
            <GeoJSON key="th-cf" data={geoData.riscoCF} style={estiloThinkHazard} onEachFeature={onEachThinkHazard} />
          )}
          {layers.riscoEH && geoData.riscoEH && (
            <GeoJSON key="th-eh" data={geoData.riscoEH} style={estiloThinkHazard} onEachFeature={onEachThinkHazard} />
          )}
          {layers.riscoWF && geoData.riscoWF && (
            <GeoJSON key="th-wf" data={geoData.riscoWF} style={estiloThinkHazard} onEachFeature={onEachThinkHazard} />
          )}
          {layers.riscoDG && geoData.riscoDG && (
            <GeoJSON key="th-dg" data={geoData.riscoDG} style={estiloThinkHazard} onEachFeature={onEachThinkHazard} />
          )}
          {layers.riscoEQ && geoData.riscoEQ && (
            <GeoJSON key="th-eq" data={geoData.riscoEQ} style={estiloThinkHazard} onEachFeature={onEachThinkHazard} />
          )}
          {layers.riscoTS && geoData.riscoTS && (
            <GeoJSON key="th-ts" data={geoData.riscoTS} style={estiloThinkHazard} onEachFeature={onEachThinkHazard} />
          )}
          {layers.riscoLS && geoData.riscoLS && (
            <GeoJSON key="th-ls" data={geoData.riscoLS} style={estiloThinkHazard} onEachFeature={onEachThinkHazard} />
          )}
        </MapContainer>

        {/* Legenda Dinâmica */}
        <div className={`map-legend ${isMobileLegendOpen ? 'mobile-open' : ''}`}>
          <div className="map-legend-header">
            <h4>{t.legenda}</h4>
            <button
              type="button"
              className="mobile-legend-close"
              onClick={() => setIsMobileLegendOpen(false)}
              title="Fechar legenda"
              aria-label="Fechar legenda"
            >
              <X size={15} />
            </button>
          </div>
          <div className="legend-items">
            {/* Legenda de Serviços Públicos e Infraestrutura Pontual */}
            {(layers.governo || layers.saude || layers.educacao || layers.cultura || layers.esportes || layers.aeroportos || layers.portos) && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '6px', color: 'var(--text-main)' }}>
                  {t.governoGroup}
                </div>
                {layers.governo && (
                  <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '16px', height: '16px', borderRadius: '50%', background: '#1e3a8a', color: '#ffffff' }}>
                      <Landmark size={10} strokeWidth={2.2} />
                    </span>
                    <span>{t.governo}</span>
                  </div>
                )}
                {layers.saude && (
                  <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: '#dc2626', border: '2px solid #ffffff', boxShadow: '0 0 0 1px #dc2626' }}></span>
                    <span>{t.saude}</span>
                  </div>
                )}
                {layers.educacao && (
                  <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: '#4f46e5', border: '2px solid #ffffff', boxShadow: '0 0 0 1px #4f46e5' }}></span>
                    <span>{t.educacao}</span>
                  </div>
                )}
                {layers.cultura && (
                  <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '16px', height: '16px', borderRadius: '50%', background: '#b45309', color: '#ffffff' }}>
                      <Library size={10} strokeWidth={2.2} />
                    </span>
                    <span>{t.cultura}</span>
                  </div>
                )}
                {layers.esportes && (
                  <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '16px', height: '16px', borderRadius: '50%', background: '#16a34a', color: '#ffffff' }}>
                      <Trophy size={10} strokeWidth={2.2} />
                    </span>
                    <span>{t.esportes}</span>
                  </div>
                )}
                {layers.aeroportos && (
                  <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ backgroundColor: '#ffffff', border: '1px solid #333', borderRadius: '50%', width: '16px', height: '16px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} dangerouslySetInnerHTML={{ __html: planeSvg.replace('width="16" height="16"', 'width="10" height="10"') }}></span>
                    <span>{t.aeroportos}</span>
                  </div>
                )}
                {layers.portos && (
                  <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ backgroundColor: '#0369a1', border: '1.5px solid #ffffff', boxShadow: '0 0 0 1px #0369a1', borderRadius: '50%', width: '14px', height: '14px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} dangerouslySetInnerHTML={{ __html: anchorSvg.replace('width="13" height="13"', 'width="9" height="9"') }}></span>
                    <span>{t.portos}</span>
                  </div>
                )}
              </div>
            )}
            {/* Legenda de Capitais e Sedes */}
            {(layers.capitalNacional || layers.capitaisRegionais || layers.sedesSetores) && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '6px', color: 'var(--text-main)' }}>
                  {t.sedesLegenda.titulo}
                </div>
                {layers.capitalNacional && (
                  <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '16px', height: '16px', borderRadius: '50%', background: '#dc2626', color: '#fbbf24', border: '1px solid #991b1b', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                      <Star size={10} fill="#fbbf24" color="#fbbf24" />
                    </span>
                    <span>{t.sedesLegenda.capitalNacional}</span>
                  </div>
                )}
                {layers.capitaisRegionais && (
                  <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: '#0284c7', border: '2px solid #ffffff', boxShadow: '0 0 0 1px #0369a1' }}></span>
                    <span>{t.sedesLegenda.capitaisRegionais}</span>
                  </div>
                )}
                {layers.sedesSetores && (
                  <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ display: 'inline-block', width: '9px', height: '9px', borderRadius: '50%', background: '#059669', border: '1.5px solid #ffffff', boxShadow: '0 0 0 1px #047857' }}></span>
                    <span>{t.sedesLegenda.sedesSetores}</span>
                  </div>
                )}
              </div>
            )}
            {layers.censo && (
              <div className="legend-group censo-legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '6px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <BarChart3 size={14} color="var(--primary)" />
                  <span>{themes[censoTheme]?.label}</span>
                </div>
                {themes[censoTheme]?.intervals.map((item, idx) => (
                  <div key={idx} className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '3px' }}>
                    <span className="legend-symbol" style={{ backgroundColor: item.color, border: '1px solid rgba(0,0,0,0.2)' }}></span>
                    {item.label}
                  </div>
                ))}
              </div>
            )}

            {/* Legenda de Geologia */}
            {layers.geologia && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>{t.geologiaLegenda.titulo}</div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#fef08a', border: '1px solid #475569' }}></span>
                  {t.geologiaLegenda.sedQuaternario}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#fed7aa', border: '1px solid #475569' }}></span>
                  {t.geologiaLegenda.sedCretaceoTerciario}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#a7f3d0', border: '1px solid #475569' }}></span>
                  {t.geologiaLegenda.sedDevonicoMedioSup}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#6ee7b7', border: '1px solid #475569' }}></span>
                  {t.geologiaLegenda.sedDevonicoInf}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#93c5fd', border: '1px solid #475569' }}></span>
                  {t.geologiaLegenda.sedSilurico}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#c4b5fd', border: '1px solid #475569' }}></span>
                  {t.geologiaLegenda.sedOrdovicico}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#e9d5ff', border: '1px solid #475569' }}></span>
                  {t.geologiaLegenda.sedCambrico}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#f43f5e', border: '1px solid #475569' }}></span>
                  {t.geologiaLegenda.igneasMesozoico}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#d97706', border: '1px solid #475569' }}></span>
                  {t.geologiaLegenda.metamorficoNeoproterozoico}
                </div>
              </div>
            )}

            {/* Legenda de Bacias Hidrográficas */}
            {layers.baciasHidrograficas && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  {t.baciasLegenda?.titulo || 'Bacias Hidrográficas (HydroBASINS)'}
                </div>
                {[
                  ['#0284c7', t.baciasLegenda?.geba || 'Bacia do Rio Geba'],
                  ['#0d9488', t.baciasLegenda?.corubal || 'Bacia do Rio Corubal'],
                  ['#2563eb', t.baciasLegenda?.cacheu || 'Bacia do Rio Cacheu'],
                  ['#06b6d4', t.baciasLegenda?.mansoa || 'Bacia do Rio Mansôa'],
                  ['#059669', t.baciasLegenda?.sulBijagos || 'Costeiras Sul e Bijagós'],
                  ['linear-gradient(135deg, #0ea5e9 50%, #4f46e5 50%)', t.baciasLegenda?.costeirasNorteBissau || 'Bissau / Biombo e Caió / São Domingos'],
                  ['linear-gradient(135deg, #64748b 50%, #10b981 50%)', t.baciasLegenda?.transfrontNorte || 'Casamance (Norte) / Kogon (Sul)'],
                ].map(([bg, label], idx) => (
                  <div key={idx} className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                    <span className="legend-symbol" style={{ background: bg, border: '1px solid #0f172a', opacity: 0.8 }}></span>
                    {label}
                  </div>
                ))}
              </div>
            )}

            {/* Legenda de Hidrografia */}
            {(layers.hidrografiaLinhas || layers.hidrografiaPoligonos) && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>{t.hidrografiaLegenda.titulo}</div>
                {layers.hidrografiaLinhas && (
                  <>
                    <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', width: '24px', height: '16px' }}>
                        <span style={{ width: '100%', height: '3px', backgroundColor: '#0284c7', borderRadius: '1px' }}></span>
                      </span>
                      {t.hidrografiaLegenda.riosPrincipais}
                    </div>
                    <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', width: '24px', height: '16px' }}>
                        <span style={{ width: '100%', height: '2px', backgroundColor: '#38bdf8', borderRadius: '1px' }}></span>
                      </span>
                      {t.hidrografiaLegenda.riachos}
                    </div>
                  </>
                )}
                {layers.hidrografiaPoligonos && (
                  <>
                    <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(14, 165, 233, 0.65)', border: '1px solid #0284c7' }}></span>
                      {t.hidrografiaLegenda.superficieAgua}
                    </div>
                    <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(6, 182, 212, 0.4)', border: '1px solid #0891b2' }}></span>
                      {t.hidrografiaLegenda.areasUmidas}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Legenda de Biomas */}
            {layers.biomas && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>{t.biomas}</div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.75rem', marginBottom: '3px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(5, 150, 105, 0.6)', border: '2px solid #047857' }}></span>
                  {t.biomasLegenda.manguezais}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.75rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(234, 179, 8, 0.6)', border: '2px solid #ca8a04' }}></span>
                  {t.biomasLegenda.savana}
                </div>
              </div>
            )}

            {/* Legenda de Uso e Cobertura do Solo */}
            {layers.usoSolo && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>{t.usoSoloLegenda.titulo}</div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#006400', border: '1px solid #333' }}></span>
                  {t.usoSoloLegenda.arvores}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#ffbb22', border: '1px solid #333' }}></span>
                  {t.usoSoloLegenda.arbustos}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#ffff4c', border: '1px solid #333' }}></span>
                  {t.usoSoloLegenda.gramineas}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#f096ff', border: '1px solid #333' }}></span>
                  {t.usoSoloLegenda.agricultura}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#fa0000', border: '1px solid #333' }}></span>
                  {t.usoSoloLegenda.urbana}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#b4b4b4', border: '1px solid #333' }}></span>
                  {t.usoSoloLegenda.soloExposto}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#0064c8', border: '1px solid #333' }}></span>
                  {t.usoSoloLegenda.agua}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#0096a0', border: '1px solid #333' }}></span>
                  {t.usoSoloLegenda.areasUmidas}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#00cf75', border: '1px solid #333' }}></span>
                  {t.usoSoloLegenda.manguezais}
                </div>
              </div>
            )}

            {layers.pais && (
              <div className="legend-item">
                <span className="legend-symbol" style={{ border: '3px solid #1b5e20' }}></span>
                {t.pais}
              </div>
            )}
            {layers.regioes && !layers.censo && (
              <div className="legend-item">
                <span className="legend-symbol" style={{ backgroundColor: 'rgba(129, 199, 132, 0.2)', border: '2px solid #4c8c4a' }}></span>
                {t.regioes}
              </div>
            )}
            {layers.setores && (
              <div className="legend-item">
                <span className="legend-symbol" style={{ border: '2px dashed #64748b' }}></span>
                {t.setores}
              </div>
            )}
            {layers.rodoviasPrincipais && (
              <div className="legend-item">
                <span style={{ display: 'flex', alignItems: 'center', width: '24px', height: '16px' }}>
                  <span style={{ width: '100%', height: '3px', backgroundColor: '#ef4444', borderRadius: '1px' }}></span>
                </span>
                {t.rodPrincipais}
              </div>
            )}
            {layers.rodoviasSecundarias && (
              <div className="legend-item">
                <span style={{ display: 'flex', alignItems: 'center', width: '24px', height: '16px' }}>
                  <span style={{ width: '100%', height: '2px', backgroundColor: '#f97316', borderRadius: '1px' }}></span>
                </span>
                {t.rodSecundarias}
              </div>
            )}
            {layers.rodoviasTerciarias && (
              <div className="legend-item">
                <span style={{ display: 'flex', alignItems: 'center', width: '24px', height: '16px' }}>
                  <span style={{ width: '100%', height: '2px', backgroundColor: '#cbd5e1', borderRadius: '1px' }}></span>
                </span>
                {t.rodTerciarias}
              </div>
            )}
            {layers.unidadesConservacao && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>{t.unidadesConservacao}</div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.75rem', marginBottom: '4px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(21, 128, 61, 0.4)', border: '2px solid #15803d' }}></span>
                  {t.ucCategorias.national_park}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.75rem', marginBottom: '4px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(132, 204, 22, 0.4)', border: '2px solid #84cc16' }}></span>
                  {t.ucCategorias.natural_park}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.75rem', marginBottom: '4px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(234, 179, 8, 0.4)', border: '2px solid #eab308' }}></span>
                  {t.ucCategorias.biosphere_reserve}
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.75rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(14, 165, 233, 0.4)', border: '2px solid #0ea5e9' }}></span>
                  {t.ucCategorias.community_managed_protected_area}
                </div>
              </div>
            )}

            {/* Legenda de Gradiente Contínuo: Hipsometria (Relevo / Elevação) */}
            {layers.hipsometria && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Elevação / Hipsometria (m)</span>
                </div>
                <div 
                  className="continuous-gradient-bar" 
                  style={{ background: 'linear-gradient(to right, #1b4332 0%, #40916c 15%, #95d5b2 30%, #e9c46a 50%, #f4a261 70%, #e76f51 85%, #6b2d20 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>0 m</span>
                  <span>50 m</span>
                  <span>120 m</span>
                  <span>180 m</span>
                  <span>300 m</span>
                </div>
              </div>
            )}

            {/* Legenda de Gradiente Contínuo: Hillshade (Sombreamento do Relevo) */}
            {layers.hillshade && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Sombreamento do Relevo</span>
                </div>
                <div 
                  className="continuous-gradient-bar" 
                  style={{ background: 'linear-gradient(to right, #0f172a 0%, #475569 35%, #94a3b8 70%, #f8fafc 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>Sombra (0)</span>
                  <span>Moderado</span>
                  <span>Iluminado (255)</span>
                </div>
              </div>
            )}

            {/* Legenda de Gradiente Contínuo: Batimetria (Profundidade Oceânica) */}
            {layers.batimetria && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Profundidade / Batimetria (m)</span>
                </div>
                <div 
                  className="continuous-gradient-bar" 
                  style={{ background: 'linear-gradient(to right, #e0f3f8 0%, #c6dbef 10%, #9ecae1 20%, #6baed6 40%, #3182bd 65%, #08519c 85%, #08306b 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>0 m</span>
                  <span>-10 m</span>
                  <span>-25 m</span>
                  <span>-50 m</span>
                  <span>-60 m+</span>
                </div>
              </div>
            )}

            {/* Legenda de Gradiente Contínuo: Precipitação Mensal (CHIRPS) */}
            {layers.precipitacao && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Precipitação Mensal (mm)</span>
                </div>
                <div 
                  className="continuous-gradient-bar" 
                  style={{ background: 'linear-gradient(to right, #fffff5 0%, #e0f3f8 8%, #c7e9c0 18%, #7bccc4 32%, #43a2ca 50%, #1d91c0 68%, #08519c 82%, #54278f 92%, #25004d 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>0 mm</span>
                  <span>100</span>
                  <span>250</span>
                  <span>400</span>
                  <span>≥ 600 mm</span>
                </div>
              </div>
            )}

            {/* Legenda de Gradiente Contínuo: Risco de Inundações e Alagamentos */}
            {layers.riscoInundacao && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Risco de Inundações e Alagamentos</span>
                </div>
                <div 
                  className="continuous-gradient-bar" 
                  style={{ background: 'linear-gradient(to right, #15803d 0%, #84cc16 22%, #eab308 42%, #ea580c 65%, #991b1b 85%, #581c87 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>M. Baixo</span>
                  <span>Baixo</span>
                  <span>Médio</span>
                  <span>Alto</span>
                  <span>Crítico</span>
                </div>
              </div>
            )}

            {/* Legenda de Riscos Naturais */}
            {(layers.riscoFL || layers.riscoUF || layers.riscoCF || layers.riscoEH || layers.riscoWF || layers.riscoDG || layers.riscoEQ || layers.riscoTS || layers.riscoLS) && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '6px', color: 'var(--text-main)' }}>
                  Níveis de Risco (ThinkHazard)
                </div>
                
                <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '3px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#bd0026', border: '1px solid #000000' }}></span>
                  <span>Alto</span>
                </div>
                <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '3px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#f03b20', border: '1px solid #000000' }}></span>
                  <span>Médio</span>
                </div>
                <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '3px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#fd8d3c', border: '1px solid #000000' }}></span>
                  <span>Baixo</span>
                </div>
                <div className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '3px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#fecc5c', border: '1px solid #000000' }}></span>
                  <span>Muito Baixo</span>
                </div>
              </div>
            )}
            {(!layers.pais && (!layers.regioes || layers.censo) && !layers.setores && !layers.censo && !layers.governo && !layers.saude && !layers.educacao && !layers.cultura && !layers.esportes && !layers.unidadesConservacao && !layers.biomas && !layers.geologia && !layers.usoSolo && !layers.hipsometria && !layers.hillshade && !layers.batimetria && !layers.precipitacao && !layers.riscoInundacao && !layers.baciasHidrograficas && !layers.hidrografiaLinhas && !layers.hidrografiaPoligonos && !layers.aeroportos && !layers.portos && !layers.rodoviasPrincipais && !layers.rodoviasSecundarias && !layers.rodoviasTerciarias && !layers.riscoFL && !layers.riscoUF && !layers.riscoCF && !layers.riscoEH && !layers.riscoWF && !layers.riscoDG && !layers.riscoEQ && !layers.riscoTS && !layers.riscoLS) && (
              <span className="legend-empty">{t.nenhumaCamada}</span>
            )}
          </div>
        </div>

        {/* Barra de Controle Temporal da Precipitação (CHIRPS Time Series) */}
        {layers.precipitacao && showTemporalBar && (
          <div className="temporal-control-bar">
            {/* Linha 1: Título, Período, Ano e Controles */}
            <div className="temporal-bar-header">
              <div className="temporal-title-group">
                <div className="temporal-icon-badge">
                  <CloudRain size={18} color="#0284c7" />
                </div>
                <div className="temporal-title-texts">
                  <span className="temporal-main-title">{t.linhaTempoPrecipitacao}</span>
                  <span className="temporal-badge-period">
                    {t.meses[selectedMonth - 1]} de {selectedYear}
                  </span>
                  <span className={`season-indicator ${selectedMonth >= 6 && selectedMonth <= 10 ? 'season-rainy' : 'season-dry'}`}>
                    {selectedMonth >= 6 && selectedMonth <= 10 ? (
                      <>
                        <CloudRain size={11} />
                        <span>{t.estacaoChuvosa}</span>
                      </>
                    ) : (
                      <>
                        <Sun size={11} />
                        <span>{t.estacaoSeca}</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Seletor de Ano e Controles de Reprodução */}
              <div className="temporal-actions-group">
                <div className="temporal-year-selector">
                  <Calendar size={13} />
                  <span>{t.ano}:</span>
                  <select 
                    id="chirps-year-select"
                    value={selectedYear} 
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                    className="year-dropdown"
                  >
                    {(chirpsIndex?.years && chirpsIndex.years.length > 0 ? chirpsIndex.years : [1981, 1982]).map(yr => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                </div>

                <div className="playback-controls">
                  <button 
                    className="playback-btn" 
                    onClick={() => setSelectedMonth(prev => prev <= 1 ? 12 : prev - 1)}
                    title="Mês Anterior"
                  >
                    <SkipBack size={15} />
                  </button>

                  <button 
                    className={`playback-btn play-pause-btn ${isPlaying ? 'is-playing' : ''}`}
                    onClick={() => setIsPlaying(!isPlaying)}
                    title={isPlaying ? t.pausarAnimacao : t.animarMeses}
                  >
                    {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                  </button>

                  <button 
                    className="playback-btn" 
                    onClick={() => setSelectedMonth(prev => prev >= 12 ? 1 : prev + 1)}
                    title="Próximo Mês"
                  >
                    <SkipForward size={15} />
                  </button>
                </div>

                <button 
                  className="close-temporal-btn" 
                  onClick={() => setShowTemporalBar(false)} 
                  title="Recolher Barra Temporal"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Linha 2: Estatísticas do Mês */}
            {chirpsIndex?.series?.[String(selectedYear)]?.[String(selectedMonth).padStart(2, '0')] && (
              <div className="temporal-stats-row">
                <div className="temporal-stat-badge">
                  <span>{t.mediaNacional}:</span>
                  <b>{chirpsIndex.series[String(selectedYear)][String(selectedMonth).padStart(2, '0')].mean} mm</b>
                </div>
                <div className="temporal-stat-badge">
                  <span>{t.maximoNacional}:</span>
                  <b>{chirpsIndex.series[String(selectedYear)][String(selectedMonth).padStart(2, '0')].max} mm</b>
                </div>
                <div className="temporal-stat-badge">
                  <span>{t.minimoNacional}:</span>
                  <b>{chirpsIndex.series[String(selectedYear)][String(selectedMonth).padStart(2, '0')].min} mm</b>
                </div>
              </div>
            )}

            {/* Linha 3: Trilho dos 12 Meses e Slider */}
            <div className="temporal-months-container">
              <div className="temporal-months-track">
                {t.mesesCurto.map((mShort, idx) => {
                  const mNum = idx + 1;
                  const isCurrent = selectedMonth === mNum;
                  const isMonsoon = mNum >= 6 && mNum <= 10;
                  return (
                    <button
                      key={mNum}
                      className={`month-pill-btn ${isCurrent ? 'active' : ''} ${isMonsoon ? 'monsoon-month' : ''}`}
                      onClick={() => {
                        setSelectedMonth(mNum);
                        setIsPlaying(false);
                      }}
                      title={`${t.meses[idx]} (${isMonsoon ? t.estacaoChuvosa : t.estacaoSeca})`}
                    >
                      <span className="month-label">{mShort}</span>
                      <span className="month-dot"></span>
                    </button>
                  );
                })}
              </div>

              {/* Slider Contínuo de Meses */}
              <input 
                type="range"
                min="1"
                max="12"
                step="1"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(parseInt(e.target.value));
                  setIsPlaying(false);
                }}
                className="temporal-range-slider"
              />
            </div>
          </div>
        )}

        {/* Botão flutuante para reabrir a barra temporal se recolhida */}
        {layers.precipitacao && !showTemporalBar && (
          <button 
            className="reopen-temporal-btn"
            onClick={() => setShowTemporalBar(true)}
            title="Abrir Linha do Tempo da Precipitação"
          >
            <CloudRain size={16} color="var(--primary)" />
            <span>{t.linhaTempoPrecipitacao} ({t.mesesCurto[selectedMonth - 1]} / {selectedYear})</span>
          </button>
        )}
      </main>

      {/* Modal Interativo de Modelos 3D / Realidade Aumentada */}
      <Model3DModal
        isOpen={isModel3DOpen}
        onClose={() => setIsModel3DOpen(false)}
        modelsIndex={models3DIndex}
        selectedModelId={selectedModel3DId}
        onSelectModel={setSelectedModel3DId}
      />
    </div>
  );
};

export default WebGIS;
