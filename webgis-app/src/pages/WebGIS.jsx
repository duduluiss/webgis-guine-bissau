import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import L from 'leaflet';
import { MapContainer, TileLayer, ZoomControl, GeoJSON, LayersControl, ImageOverlay, useMap } from 'react-leaflet';
import { Map as MapIcon, Home, CheckCircle2, Circle, Navigation, Mountain, Droplet, MapPin, ChevronDown, ChevronRight, Plane, CheckSquare, Square, Users, Building2, Home as HomeIcon, Users2, Landmark, Warehouse, Percent, BarChart3, Download, HelpCircle, Globe, Layers, Trees, Gem, Waves, Sun, AlertTriangle, Star, CircleDot, Tag, HeartPulse, GraduationCap, Trophy, Library, Building, CloudRain, Play, Pause, SkipBack, SkipForward, Calendar, Flame, Droplets, X, ChevronLeft, Box, Menu, List, Anchor, Award, Compass, Bird, Feather, Zap, Wind, Cable, Thermometer, Sprout, FlaskConical, Moon, Languages, Ship, TrendingUp, Columns, Flag, Database, RotateCcw } from 'lucide-react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import { translations } from '../i18n/translations';
import { assetUrl } from '../utils/assetUrl';
import { PORTAL_THEMES, COMPLETE_EXPLORER_THEME, getThemeProfile } from '../data/portalCatalog';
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
  subestacaoOmvgIcon,
  usinaSolarIcon,
  centralEletricaIcon,
  landingAceGbIcon,
  landingAceRegIcon,
  mineralFosfatoIcon,
  mineralBauxitaIcon,
  mineralAreiasIcon,
  mineralOuroIcon,
  anchorSvg,
  planeSvg 
} from './mapIcons';
import { getCensoThemes, center } from './censoThemes';
import { getEconomiaThemes } from './economiaThemes';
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
    
    // -2. Pane dedicado às camadas históricas (suporta recorte em Modo Cortina / Split-Swipe)
    if (!map.getPane('historicalSwipePane')) {
      const p = map.createPane('historicalSwipePane');
      p.style.zIndex = '345';
    }
    // -1. Pane de Limites Marítimos (abaixo das unidades terrestres para não bloquear cliques em terra)
    if (!map.getPane('maritimePane')) {
      const p = map.createPane('maritimePane');
      p.style.zIndex = '420';
    }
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

// Sincroniza dinamicamente o Modo Noturno (escurecimento do mapa base) no container real do Leaflet
const MapNightModeSync = ({ active }) => {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    const container = map.getContainer();
    if (active) {
      container.classList.add('map-night-mode');
    } else {
      container.classList.remove('map-night-mode');
    }
    return () => container.classList.remove('map-night-mode');
  }, [map, active]);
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

// Controlador de voo suave (flyTo) para focar automaticamente planos históricos portuários/urbanos
const MapFlyToHandler = ({ target }) => {
  const map = useMap();
  useEffect(() => {
    if (!map || !target?.center) return;
    map.flyTo(target.center, target.zoom || 13, { duration: 1.1 });
  }, [map, target]);
  return null;
};

// Controlador do Modo Cortina (Split / Swipe) — recorta dinamicamente o historicalSwipePane em tempo real
const MapSwipeClipController = ({ active, position }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    const pane = map.getPane('historicalSwipePane');
    if (!pane) return;

    const updateClip = () => {
      if (!active) {
        pane.style.clip = '';
        return;
      }
      const size = map.getSize();
      const nw = map.containerPointToLayerPoint([0, 0]);
      const se = map.containerPointToLayerPoint([size.x, size.y]);
      const clipX = nw.x + (size.x * position) / 100;
      pane.style.clip = `rect(${nw.y}px, ${clipX}px, ${se.y}px, ${nw.x}px)`;
    };

    updateClip();
    if (!active) return;

    map.on('move', updateClip);
    map.on('zoom', updateClip);
    map.on('resize', updateClip);
    map.on('viewreset', updateClip);
    return () => {
      map.off('move', updateClip);
      map.off('zoom', updateClip);
      map.off('resize', updateClip);
      map.off('viewreset', updateClip);
      pane.style.clip = '';
    };
  }, [map, active, position]);

  return null;
};

// Catálogo cronológico das 11 cartas históricas nacionais e dos Bijagós (Pirâmides XYZ HiDPI)
const HISTORICAL_CHARTS_CATALOG = [
  { id: 'sec17_bijagos', label: 'Séc. XVII · Iles Bissagos (BnF)', title: 'Iles Bissagos (Séc. XVII)', source: 'BnF/Gallica · Manuscrito histórico rotacionado (TPS)', path: '/dados/tiles/bijagos_sec17/{z}/{x}/{y}.webp', bounds: [[10.90, -16.95], [12.50, -15.20]], minZoom: 6, maxNativeZoom: 10 },
  { id: '1829_bijagos', label: '1829 · Archipel des Bissagos (Roussin)', title: 'Carte Réduite de l\'Archipel des Bissagos (1829)', source: 'Baron Roussin · Dépôt de la Marine · David Rumsey (Paris → WGS84)', path: '/dados/tiles/bijagos_1829/{z}/{x}/{y}.webp', bounds: [[10.35, -17.52], [12.55, -14.18]], minZoom: 6, maxNativeZoom: 11 },
  { id: '1886', label: '1886 · Delimitação Franco-Portuguesa', title: 'Carte de la Délimitation Franco-Portugaise (1886)', source: 'E. Desbuissons · BnF/Gallica (Paris → WGS84)', path: '/dados/tiles/carta_1886/{z}/{x}/{y}.webp', bounds: [[10.02, -17.42], [13.22, -12.68]], minZoom: 6, maxNativeZoom: 11 },
  { id: '1889', label: '1889 · Guiné Portugueza (1:500k)', title: 'Carta da Guiné Portugueza (1889)', source: 'Commissão de Cartographia (1:500.000 · BnF/Gallica · WGS84 TPS)', path: '/dados/tiles/carta_1889/{z}/{x}/{y}.webp', bounds: [[10.48, -17.03], [13.02, -13.14]], minZoom: 6, maxNativeZoom: 11 },
  { id: 'costa', label: 'Séc. XIX · E. J. da Costa Oliveira', title: 'Carta da Guiné Portugueza (Séc. XIX)', source: 'E. J. da Costa Oliveira (1:400.000 · Paris → WGS84 · BnF/Gallica)', path: '/dados/tiles/carta_costa/{z}/{x}/{y}.webp', bounds: [[10.52, -17.02], [13.06, -13.22]], minZoom: 6, maxNativeZoom: 11 },
  { id: '1891', label: '1891 · Comissão de Delimitação (1:1M)', title: 'Guinée Portugaise et Possessions Françaises (1891)', source: 'Cap. Brosselard-Faidherbe (1:1.000.000 · Paris → WGS84 · BnF)', path: '/dados/tiles/carta_1891/{z}/{x}/{y}.webp', bounds: [[10.35, -17.05], [13.35, -12.95]], minZoom: 6, maxNativeZoom: 11 },
  { id: '1912', label: '1912 · Província da Guiné (Versalhes)', title: 'Carta da Província da Guiné — Esboço (1912)', source: 'Comissão de Cartografia (1:500.000 · Conf. Versalhes · UWM AGSL)', path: '/dados/tiles/carta_1912/{z}/{x}/{y}.webp', bounds: [[10.42, -16.95], [13.02, -13.38]], minZoom: 6, maxNativeZoom: 11 },
  { id: '1933', label: '1933 · Colónia da Guiné (1:500k)', title: 'Carta da Colónia da Guiné — Esboço (1933)', source: 'Ministério das Colónias (1:500.000 · UWM AGSL)', path: '/dados/tiles/carta_1933/{z}/{x}/{y}.webp', bounds: [[10.65, -17.02], [13.02, -13.48]], minZoom: 6, maxNativeZoom: 11 },
  { id: '1948', label: '1948 · Atlas Ultramarino (1:1M)', title: 'Colónia da Guiné — Esbôço (1948)', source: 'Atlas de Portugal Ultramarino (1:1.000.000 · David Rumsey)', path: '/dados/tiles/carta_1948/{z}/{x}/{y}.webp', bounds: [[10.65, -17.30], [12.96, -13.50]], minZoom: 6, maxNativeZoom: 11 },
  { id: '1961', label: '1961 · Província da Guiné (1:500k)', title: 'Carta da Província da Guiné (1961)', source: 'Junta de Investigações do Ultramar (1:500.000 · UWM AGSL)', path: '/dados/tiles/carta_1961/{z}/{x}/{y}.webp', bounds: [[10.65, -16.95], [12.90, -13.40]], minZoom: 6, maxNativeZoom: 11 },
  { id: '1980s', label: '~1980s · Guiné-Bissau (1:500k)', title: 'Guiné-Bissau — Mapa 1:500.000 (Pós-Independência)', source: 'Mapa Oficial 1:500.000 · UWM AGSL', path: '/dados/tiles/carta_1980s/{z}/{x}/{y}.webp', bounds: [[10.80, -17.00], [12.76, -13.48]], minZoom: 6, maxNativeZoom: 11 },
];

// Catálogo dos 6 planos hidrográficos e urbanos em alta escala (com foco automático)
const LOCAL_PLANS_CATALOG = [
  { id: 'bissau_1948', shortLabel: 'Bissau 1948', title: 'Plano Hidrográfico do Porto de Bissau (1948)', source: 'Missão Geo-Hidrográfica da Guiné (1:12.500 · UWM AGSL)', path: '/dados/tiles/porto_bissau_1948/{z}/{x}/{y}.webp', bounds: [[11.797914, -15.610408], [11.891705, -15.538259]], minZoom: 11, maxNativeZoom: 15, center: [11.848, -15.575], zoom: 13 },
  { id: 'bolama_1920', shortLabel: 'Bolama 1920', title: 'Planta da Cidade de Bolama (1920–1921)', source: 'Câmara Municipal de Bolama · Cel. J. G. Quinhones (1:2.000 · Commons)', path: '/dados/tiles/cidade_bolama_1920/{z}/{x}/{y}.webp', bounds: [[11.5708, -15.4865], [11.5838, -15.4695]], minZoom: 12, maxNativeZoom: 16, center: [11.5775, -15.4775], zoom: 15 },
  { id: 'bolama_1949', shortLabel: 'Bolama 1949', title: 'Plano Hidrográfico do Porto de Bolama (1949)', source: 'Missão Geo-Hidrográfica da Guiné (1:15.000 · UWM AGSL)', path: '/dados/tiles/porto_bolama_1949/{z}/{x}/{y}.webp', bounds: [[11.490487, -15.503169], [11.602226, -15.415864]], minZoom: 11, maxNativeZoom: 15, center: [11.546, -15.460], zoom: 13 },
  { id: 'bubaque_1955', shortLabel: 'Bubaque 1955', title: 'Plano Hidrográfico do Porto de Bubaque (1955)', source: 'Missão Geo-Hidrográfica da Guiné (1:20.000 · UWM AGSL)', path: '/dados/tiles/porto_bubaque_1955/{z}/{x}/{y}.webp', bounds: [[11.244525, -15.858301], [11.321653, -15.739540]], minZoom: 11, maxNativeZoom: 15, center: [11.288, -15.805], zoom: 13 },
  { id: 'cacheu_1954', shortLabel: 'Cacheu 1954', title: 'Plano Hidrográfico do Porto do Cacheu (1953–1954)', source: 'Missão Geo-Hidrográfica da Guiné (1:20.000 · UWM AGSL)', path: '/dados/tiles/porto_cacheu_1954/{z}/{x}/{y}.webp', bounds: [[12.26563, -16.18324], [12.29769, -16.14932]], minZoom: 12, maxNativeZoom: 15, center: [12.281, -16.166], zoom: 14 },
  { id: 'farim_1955', shortLabel: 'Farim 1955', title: 'Rio Cacheu — Binta a Farim (1955)', source: 'Missão Geo-Hidrográfica da Guiné (1:20.000 · UWM AGSL)', path: '/dados/tiles/farim_binta_1955/{z}/{x}/{y}.webp', bounds: [[12.40116, -15.32369], [12.49137, -15.21767]], minZoom: 11, maxNativeZoom: 15, center: [12.456, -15.260], zoom: 13 },
];

const BASE_LAYERS_OFF = {
  pais: false,
  regioes: false,
  setores: false,
  limitesMaritimos: false,
  capitalNacional: false,
  capitaisRegionais: false,
  sedesSetores: false,
  governo: false,
  saude: false,
  educacao: false,
  cultura: false,
  esportes: false,
  censo: false,
  unidadesConservacao: false,
  patrimonioUnescoRamsar: false,
  manguezais: false,
  manguezaisOpacity: 0.85,
  esforcoPesqueiro: false,
  esforcoPesqueiroOpacity: 0.90,
  biodiversidadeFauna: false,
  biomas: false,
  geologia: false,
  pedologiaSolos: false,
  pedologiaSolosOpacity: 0.85,
  recursosMinerais: false,
  temperaturaMedia: false,
  temperaturaMediaOpacity: 0.85,
  climaKoppen: false,
  usoSolo: false,
  usoSoloOpacity: 0.85,
  queimadasFirms: false,
  queimadasFirmsOpacity: 0.85,
  hipsometria: false,
  hipsometriaOpacity: 0.85,
  hillshade: false,
  hillshadeOpacity: 0.75,
  batimetria: false,
  batimetriaOpacity: 0.85,
  ecossistemasMarinhosLme: false,
  oceanografiaNasa: false,
  oceanografiaNasaOpacity: 0.85,
  precipitacao: false,
  precipitacaoOpacity: 0.85,
  raiosNasa: false,
  raiosNasaOpacity: 0.85,
  baciasHidrograficas: false,
  hidrografiaLinhas: false,
  hidrografiaPoligonos: false,
  aeroportos: false,
  portos: false,
  rodoviasPrincipais: false,
  rodoviasSecundarias: false,
  rodoviasTerciarias: false,
  potencialSolar: false,
  potencialSolarOpacity: 0.85,
  potencialEolico: false,
  potencialEolicoOpacity: 0.85,
  redeEletricaOmvg: false,
  caboSubmarinoAce: false,
  luzesNoturnas: false,
  luzesNoturnasOpacity: 0.95,
  densidadePopulacional: false,
  densidadePopulacionalOpacity: 0.85,
  manchaUrbana: false,
  manchaUrbanaOpacity: 0.85,
  geografiaLinguistica: false,
  geografiaLinguisticaOpacity: 0.85,
  economiaRegional: false,
  religiaoRegioes: false,
  riscoFL: false,
  riscoUF: false,
  riscoCF: false,
  riscoEH: false,
  riscoWF: false,
  riscoDG: false,
  riscoEQ: false,
  riscoTS: false,
  riscoLS: false,
  sateliteHistorico: false,
  sateliteHistoricoOpacity: 1.0,
  cartasHistoricas: false,
  cartasHistoricasOpacity: 0.90,
  planosLocais: false,
  planosLocaisOpacity: 0.92,
  imperiosPrecoloniais: false,
  guerraIndependencia: false,
};

const BASE_EXPANDED_OFF = {
  admin: false,
  populacaoEconomia: false,
  urbanizacaoGroup: false,
  equipamentosSociais: false,
  infraEnergia: false,
  malhaRodoviaria: false,
  energiaSubGroup: false,
  biodiversidadeMar: false,
  meioFisicoClima: false,
  relevoGroup: false,
  hidrografiaGroup: false,
  riscosGroup: false,
  acervoHistorico: false,
};

const buildLayersForProfile = (profile) => {
  const next = { ...BASE_LAYERS_OFF };
  (profile?.defaultActive || []).forEach((key) => {
    if (key in next) next[key] = true;
  });
  return next;
};

const buildExpandedForProfile = (profile) => ({
  ...BASE_EXPANDED_OFF,
  ...(profile?.defaultExpanded || {}),
});

const WebGIS = () => {
  const navigate = useNavigate();
  const { tema } = useParams();
  const activeProfile = useMemo(() => getThemeProfile(tema), [tema]);
  const prevThemeIdRef = useRef(activeProfile.id);

  const t = translations.pt;
  const themes = getCensoThemes();
  const economiaThemes = getEconomiaThemes();

  // Controle de visibilidade dos rótulos no mapa
  const [showLabels, setShowLabels] = useState(true);

  const [layers, setLayers] = useState(() => buildLayersForProfile(getThemeProfile(tema)));

  const [censoTheme, setCensoTheme] = useState('pessoas');
  const [economiaTheme, setEconomiaTheme] = useState('conta_bancaria_pct');
  const [religiaoSubtheme, setReligiaoSubtheme] = useState('predominante');
  const [guerraFase, setGuerraFase] = useState('evolucao');
  const [faunaSubtheme, setFaunaSubtheme] = useState('riqueza');
  const [solosSubtheme, setSolosSubtheme] = useState('wrb');
  const [oceanSubtheme, setOceanSubtheme] = useState('clorofila');
  const [sateliteHistoricoYear, setSateliteHistoricoYear] = useState('1972');
  const [cartaHistoricaId, setCartaHistoricaId] = useState('1961');
  const [planoLocalId, setPlanoLocalId] = useState('bissau_1948');
  const [flyToTarget, setFlyToTarget] = useState(null);
  const [swipeMode, setSwipeMode] = useState(false);
  const [swipePercent, setSwipePercent] = useState(50);
  const mapContainerElRef = useRef(null);
  const swipeDraggingRef = useRef(false);
  const [nightDimMap, setNightDimMap] = useState(true);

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

  const [expandedGroups, setExpandedGroups] = useState(() => buildExpandedForProfile(getThemeProfile(tema)));

  const startTutorial = () => {
    setExpandedGroups(prev => ({ ...prev, admin: true, populacaoEconomia: true }));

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
      ].filter((step) => Boolean(document.querySelector(step.element)))
    });
    driverObj.drive();
  };

  useEffect(() => {
    const seen = localStorage.getItem('webgis_tutorial_seen');
    if (!seen && activeProfile.id === 'completo') {
      const timer = setTimeout(() => {
        startTutorial();
        localStorage.setItem('webgis_tutorial_seen', 'true');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [activeProfile.id]);

  const toggleGroup = (group) => {
    setExpandedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const GEOJSON_URLS = useMemo(() => ({
    pais: '/dados/pais.geojson',
    regioes: '/dados/regioes.geojson',
    setores: '/dados/setores.geojson',
    limitesMaritimos: '/dados/limites_maritimos.geojson',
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
    patrimonioUnescoRamsar: '/dados/patrimonio_unesco_ramsar.geojson',
    ecossistemasMarinhosLme: '/dados/ecossistemas_marinhos_lme.geojson',
    biodiversidadeFauna: '/dados/biodiversidade_fauna_setores.geojson',
    biomas: '/dados/biomas.geojson',
    geologia: '/dados/geologia.geojson',
    recursosMinerais: '/dados/recursos_minerais.geojson',
    climaKoppen: '/dados/clima_koppen_geiger.geojson',
    baciasHidrograficas: '/dados/bacias_hidrograficas.geojson',
    hidrografiaLinhas: '/dados/hidrografia_linhas.geojson',
    hidrografiaPoligonos: '/dados/hidrografia_poligonos.geojson',
    aeroportos: '/dados/aeroportos.geojson',
    portos: '/dados/portos_cais.geojson',
    rodoviasPrincipais: '/dados/rodovias_principais.geojson',
    rodoviasSecundarias: '/dados/rodovias_secundarias.geojson',
    rodoviasTerciarias: '/dados/rodovias_terciarias.geojson',
    // Energia e Conectividade
    redeEletricaOmvg: '/dados/rede_eletrica_omvg.geojson',
    caboSubmarinoAce: '/dados/cabo_submarino_ace.geojson',
    // Dinâmica Humana e Cultura
    geografiaLinguistica: '/dados/geografia_linguistica.geojson',
    // Bloco E: Economia e Inclusão Regional & Religião
    economiaRegional: '/dados/economia_regional.geojson',
    religiaoRegioes: '/dados/religiao_regioes.geojson',
    // Acervo Histórico: Impérios Pré-Coloniais (Mali & Kaabu) & Guerra de Independência (1963–1974)
    imperiosPrecoloniais: '/dados/imperios_precoloniais.geojson',
    guerraIndependencia: '/dados/guerra_independencia.geojson',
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
    limitesMaritimos: null,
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
    patrimonioUnescoRamsar: null,
    ecossistemasMarinhosLme: null,
    biodiversidadeFauna: null,
    biomas: null,
    geologia: null,
    recursosMinerais: null,
    climaKoppen: null,
    baciasHidrograficas: null,
    hidrografiaLinhas: null,
    hidrografiaPoligonos: null,
    aeroportos: null,
    portos: null,
    rodoviasPrincipais: null,
    rodoviasSecundarias: null,
    rodoviasTerciarias: null,
    redeEletricaOmvg: null,
    caboSubmarinoAce: null,
    geografiaLinguistica: null,
    economiaRegional: null,
    religiaoRegioes: null,
    imperiosPrecoloniais: null,
    guerraIndependencia: null,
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

  // Sincroniza camadas iniciais e dados GeoJSON sempre que o eixo temático da rota muda
  useEffect(() => {
    const isRouteChange = prevThemeIdRef.current !== activeProfile.id;
    prevThemeIdRef.current = activeProfile.id;

    if (isRouteChange) {
      setLayers(buildLayersForProfile(activeProfile));
      setExpandedGroups(buildExpandedForProfile(activeProfile));
      setSwipeMode(false);
      setIsPlaying(false);
      if (activeProfile.defaultView) {
        setFlyToTarget({ ...activeProfile.defaultView, ts: Date.now() });
      }
    }

    (activeProfile.defaultActive || []).forEach((key) => {
      const geoKey = key === 'censo' ? 'censo2026' : key;
      if (GEOJSON_URLS[geoKey]) {
        loadGeoData(geoKey);
      }
    });
  }, [activeProfile, GEOJSON_URLS, loadGeoData]);

  const isLayerVisible = useCallback(
    (key) => !activeProfile.allowedLayers || activeProfile.allowedLayers.includes(key),
    [activeProfile]
  );

  const hasVisibleLayers = useCallback(
    (keys) => keys.some((k) => isLayerVisible(k)),
    [isLayerVisible]
  );

  const handleClearAllLayers = useCallback(() => {
    setLayers({ ...BASE_LAYERS_OFF });
    setSwipeMode(false);
    setIsPlaying(false);
  }, []);

  const toggleLayer = useCallback((key) => {
    setLayers(prev => {
      const willBeActive = !prev[key];
      if (willBeActive) {
        const geoKey = key === 'censo' ? 'censo2026' : key;
        loadGeoData(geoKey);
      }
      const next = { ...prev, [key]: willBeActive };
      // Ao ativar Luzes Noturnas, desativa automaticamente preenchimentos opacos regionais
      if (key === 'luzesNoturnas' && willBeActive) {
        next.censo = false;
        next.economiaRegional = false;
        next.religiaoRegioes = false;
      }
      // Evita sobreposição opaca entre Censo 2026, Economia Regional e Religião por Região
      if (key === 'economiaRegional' && willBeActive) {
        next.censo = false;
        next.religiaoRegioes = false;
      }
      if (key === 'censo' && willBeActive) {
        next.economiaRegional = false;
        next.religiaoRegioes = false;
      }
      if (key === 'religiaoRegioes' && willBeActive) {
        next.censo = false;
        next.economiaRegional = false;
      }
      return next;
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
    setLayers(prev => ({ ...prev, censo: true, economiaRegional: false, religiaoRegioes: false }));
    if (!geoData.censo2026) {
      loadGeoData('censo2026');
    }
  };

  const selectEconomiaTheme = (themeKey) => {
    setEconomiaTheme(themeKey);
    setLayers(prev => ({ ...prev, economiaRegional: true, censo: false, religiaoRegioes: false }));
    if (!geoData.economiaRegional) {
      loadGeoData('economiaRegional');
    }
  };

  const selectReligiaoSubtheme = (subKey) => {
    setReligiaoSubtheme(subKey);
    setLayers(prev => ({ ...prev, religiaoRegioes: true, censo: false, economiaRegional: false }));
    if (!geoData.religiaoRegioes) {
      loadGeoData('religiaoRegioes');
    }
  };

  // Estilo e popup para Religião por Região (INE-GB III RGPH 2009 — Quadro nº 7)
  const estiloReligiao = (feature) => {
    const p = feature?.properties || {};
    let fillColor = '#94a3b8';
    if (religiaoSubtheme === 'predominante') {
      if (p.predominante === 'Muçulmana') {
        fillColor = (p.muculmana_pct || 0) >= 70 ? '#065f46' : '#10b981';
      } else if (p.predominante === 'Cristã') {
        fillColor = '#2563eb';
      } else {
        fillColor = '#d97706';
      }
    } else if (religiaoSubtheme === 'muculmana') {
      const v = Number(p.muculmana_pct || 0);
      fillColor = v >= 75 ? '#065f46' : v >= 45 ? '#059669' : v >= 30 ? '#34d399' : v >= 14 ? '#a7f3d0' : '#ecfdf5';
    } else if (religiaoSubtheme === 'crista') {
      const v = Number(p.crista_pct || 0);
      fillColor = v >= 35 ? '#1e3a8a' : v >= 28 ? '#2563eb' : v >= 18 ? '#60a5fa' : v >= 10 ? '#bfdbfe' : '#eff6ff';
    } else if (religiaoSubtheme === 'animista') {
      const v = Number(p.animista_pct || 0);
      fillColor = v >= 35 ? '#92400e' : v >= 25 ? '#d97706' : v >= 15 ? '#f59e0b' : v >= 5 ? '#fde68a' : '#fffbeb';
    }
    return {
      fillColor,
      weight: 1.5,
      opacity: 1,
      color: '#1e293b',
      fillOpacity: 0.78,
    };
  };

  const onEachReligiao = (feature, layer) => {
    const p = feature?.properties || {};
    const fmt = (n) => Number(n || 0).toLocaleString('pt-BR');
    const barRow = (label, pct, count, color) => `
      <div style="margin-bottom:5px;">
        <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:2px;">
          <span style="font-weight:600;color:#1e293b;">${label}</span>
          <span><b>${String(pct).replace('.', ',')}%</b> <span style="color:#64748b;">(${fmt(count)})</span></span>
        </div>
        <div style="width:100%;height:7px;background:#e2e8f0;border-radius:4px;overflow:hidden;">
          <div style="width:${Math.min(100, Number(pct || 0))}%;height:100%;background:${color};"></div>
        </div>
      </div>
    `;
    const html = `
      <div style="font-family:Inter,sans-serif;min-width:240px;">
        <div style="font-weight:700;font-size:13.5px;color:#0f172a;margin-bottom:2px;">${p.regiao_nome || 'Região'}</div>
        <div style="font-size:11px;color:#475569;margin-bottom:8px;">
          Predominante: <b>${p.predominante || '-'}</b> · Pop. guineense (2009): ${fmt(p.total_pop)}
        </div>
        ${barRow('Muçulmana', p.muculmana_pct, p.muculmana_n, '#059669')}
        ${barRow('Cristã', p.crista_pct, p.crista_n, '#2563eb')}
        ${barRow('Animista / Tradicional', p.animista_pct, p.animista_n, '#d97706')}
        ${barRow('Sem religião / Outra', Number(((p.sem_religiao_pct || 0) + (p.outra_pct || 0)).toFixed(1)), (p.sem_religiao_n || 0) + (p.outra_n || 0), '#64748b')}
        ${barRow('Não declarado (ND)', p.nd_pct, p.nd_n, '#94a3b8')}
        <div style="margin-top:6px;padding-top:5px;border-top:1px solid #e2e8f0;font-size:10px;color:#64748b;">
          Fonte: ${p.fonte || 'INE-GB · III RGPH 2009'}
        </div>
      </div>
    `;
    layer.bindPopup(html);
  };

  // Estilo e popup para Reinos Pré-Coloniais (Império do Mali & Confederação de Kaabu)
  const estiloImperioPrecolonial = (feature) => {
    const tipo = feature?.properties?.tipo;
    if (tipo === 'imperio_mali') {
      return {
        color: '#a16207',
        weight: 2.2,
        dashArray: '8 5',
        fillColor: '#eab308',
        fillOpacity: 0.14,
      };
    }
    return {
      color: '#991b1b',
      weight: 2.6,
      dashArray: '6 4',
      fillColor: '#dc2626',
      fillOpacity: 0.22,
    };
  };

  const onEachImperioPrecolonial = (feature, layer) => {
    const p = feature?.properties || {};
    const isCapital = p.tipo === 'capital_kaabu';
    const isPoint = feature?.geometry?.type === 'Point';
    const html = `
      <div style="font-family:Inter,sans-serif;max-width:270px;">
        <div style="font-weight:700;font-size:13px;color:${isCapital ? '#991b1b' : '#0f172a'};margin-bottom:3px;">${p.nome || ''}</div>
        <div style="font-size:11px;font-weight:600;color:#b45309;margin-bottom:6px;">${p.periodo || ''}${p.capital ? ` · Capital: ${p.capital}` : ''}</div>
        <div style="font-size:11.5px;color:#334155;line-height:1.45;">${p.resumo || ''}</div>
        <div style="margin-top:6px;padding-top:5px;border-top:1px solid #e2e8f0;font-size:10px;color:#64748b;">
          Fonte: ${p.fonte || 'Reconstrução historiográfica'}
        </div>
      </div>
    `;
    layer.bindPopup(html);
    if (isPoint && showLabels) {
      layer.bindTooltip(isCapital ? 'Kansala (Capital Kaabu)' : (p.nome || '').split(' (')[0], {
        permanent: isCapital,
        direction: 'top',
        offset: [0, -8],
        className: 'custom-label-tooltip',
      });
    }
  };

  // Estilo, filtro cronológico e popup: Guerra de Independência da Guiné-Bissau (1963–1974)
  const selectGuerraFase = (faseKey) => {
    setGuerraFase(faseKey);
    setLayers(prev => ({ ...prev, guerraIndependencia: true }));
    if (!geoData.guerraIndependencia) {
      loadGeoData('guerraIndependencia');
    }
  };

  const estiloGuerraIndependencia = (feature) => {
    const fase = feature?.properties?.fase || '';
    let fillColor = '#2563eb';
    let color = '#1e3a8a';
    let fillOpacity = 0.46;

    if (guerraFase === 'evolucao') {
      if (fase === 'paigc_1969') { fillColor = '#dc2626'; color = '#7f1d1d'; fillOpacity = 0.56; }
      else if (fase === 'paigc_1973') { fillColor = '#f97316'; color = '#9a3412'; fillOpacity = 0.56; }
      else if (fase === 'paigc_1974') { fillColor = '#eab308'; color = '#854d0e'; fillOpacity = 0.58; }
      else { fillColor = '#2563eb'; color = '#1e3a8a'; fillOpacity = 0.46; }
    } else if (guerraFase === '1969') {
      if (fase === 'paigc_1969') { fillColor = '#dc2626'; color = '#7f1d1d'; fillOpacity = 0.58; }
      else { fillColor = '#2563eb'; color = '#1e3a8a'; fillOpacity = 0.44; }
    } else if (guerraFase === '1973') {
      if (fase === 'paigc_1969') { fillColor = '#dc2626'; color = '#7f1d1d'; fillOpacity = 0.58; }
      else if (fase === 'paigc_1973') { fillColor = '#f97316'; color = '#9a3412'; fillOpacity = 0.58; }
      else { fillColor = '#2563eb'; color = '#1e3a8a'; fillOpacity = 0.44; }
    } else if (guerraFase === '1974') {
      if (fase === 'paigc_1969' || fase === 'paigc_1973' || fase === 'paigc_1974') {
        fillColor = '#dc2626'; color = '#7f1d1d'; fillOpacity = 0.56;
      } else {
        fillColor = '#2563eb'; color = '#1e3a8a'; fillOpacity = 0.46;
      }
    }

    return {
      color,
      weight: 1.2,
      opacity: 0.85,
      fillColor,
      fillOpacity,
    };
  };

  const onEachGuerraIndependencia = (feature, layer) => {
    const p = feature?.properties || {};
    const isPoint = feature?.geometry?.type === 'Point';
    if (isPoint) {
      const isDestaque = Boolean(p.destaque);
      const html = `
        <div style="font-family:Inter,sans-serif;max-width:280px;">
          <div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${isDestaque ? '#991b1b' : '#b45309'};color:#fff;font-size:10px;font-weight:700;margin-bottom:5px;letter-spacing:0.02em;">
            ${p.categoria || 'Marco Histórico'} · ${p.data || ''}
          </div>
          <div style="font-weight:700;font-size:13.5px;color:#0f172a;margin-bottom:5px;">${p.nome || ''}</div>
          <div style="font-size:11.5px;color:#334155;line-height:1.45;">${p.descricao || ''}</div>
          <div style="margin-top:6px;padding-top:5px;border-top:1px solid #e2e8f0;font-size:10px;color:#64748b;">
            Fonte: ${p.fonte || 'Historiografia da Guerra de Independência'}
          </div>
        </div>
      `;
      layer.bindPopup(html);
      if (showLabels) {
        layer.bindTooltip(p.titulo_curto || p.nome || '', {
          permanent: isDestaque,
          direction: 'top',
          offset: [0, -9],
          className: 'custom-label-tooltip',
        });
      }
      return;
    }

    const areaFmt = p.area_km2 ? `${Number(p.area_km2).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km²` : '—';
    const pctFmt = p.pct_pais !== undefined ? `${String(p.pct_pais).replace('.', ',')}%` : '—';
    const badgeBg = p.controle === 'PAIGC' ? (p.cor_evolucao || '#dc2626') : '#2563eb';
    const html = `
      <div style="font-family:Inter,sans-serif;max-width:290px;">
        <div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${badgeBg};color:#fff;font-size:10px;font-weight:700;margin-bottom:5px;">
          Guerra de Independência (1963–1974)
        </div>
        <div style="font-weight:700;font-size:13.5px;color:#0f172a;margin-bottom:4px;">${p.nome || ''}</div>
        <div style="display:flex;gap:8px;margin-bottom:6px;font-size:11.5px;">
          <span style="background:#f1f5f9;padding:2px 7px;border-radius:5px;color:#0f172a;"><b>${areaFmt}</b></span>
          <span style="background:#f1f5f9;padding:2px 7px;border-radius:5px;color:#0f172a;"><b>${pctFmt}</b> do território terrestre</span>
        </div>
        <div style="font-size:11.5px;color:#334155;line-height:1.45;">${p.resumo || ''}</div>
        <div style="margin-top:6px;padding-top:5px;border-top:1px solid #e2e8f0;font-size:10px;color:#64748b;line-height:1.35;">
          <em>Nota: reconstrução histórica de zonas de controlo e influência em guerra de guerrilha.</em><br/>
          Fonte: ${p.fonte || 'Historiografia militar / mapas históricos'}
        </div>
      </div>
    `;
    layer.bindPopup(html);
    layer.on({
      mouseover: (e) => {
        const st = estiloGuerraIndependencia(feature);
        e.target.setStyle({ ...st, fillOpacity: Math.min(0.82, st.fillOpacity + 0.16), weight: 2.2 });
      },
      mouseout: (e) => {
        e.target.setStyle(estiloGuerraIndependencia(feature));
      },
    });
  };

  const selectFaunaSubtheme = (subKey) => {
    setFaunaSubtheme(subKey);
    setLayers(prev => ({ ...prev, biodiversidadeFauna: true }));
    if (!geoData.biodiversidadeFauna) {
      loadGeoData('biodiversidadeFauna');
    }
  };

  const selectSolosSubtheme = (subKey) => {
    setSolosSubtheme(subKey);
    setLayers(prev => ({ ...prev, pedologiaSolos: true }));
  };

  const selectOceanSubtheme = (subKey) => {
    setOceanSubtheme(subKey);
    setLayers(prev => ({ ...prev, oceanografiaNasa: true }));
  };

  const selectSateliteHistoricoYear = (yr) => {
    setSateliteHistoricoYear(yr);
    setLayers(prev => ({ ...prev, sateliteHistorico: true }));
  };

  const selectCartaHistorica = (id) => {
    setCartaHistoricaId(id);
    setLayers(prev => ({ ...prev, cartasHistoricas: true }));
  };

  const stepCartaHistorica = (delta) => {
    const idx = HISTORICAL_CHARTS_CATALOG.findIndex(c => c.id === cartaHistoricaId);
    const nextIdx = (idx + delta + HISTORICAL_CHARTS_CATALOG.length) % HISTORICAL_CHARTS_CATALOG.length;
    selectCartaHistorica(HISTORICAL_CHARTS_CATALOG[nextIdx].id);
  };

  const selectPlanoLocal = (id) => {
    setPlanoLocalId(id);
    setLayers(prev => ({ ...prev, planosLocais: true }));
    const item = LOCAL_PLANS_CATALOG.find(p => p.id === id);
    if (item) {
      setFlyToTarget({ center: item.center, zoom: item.zoom, ts: Date.now() });
    }
  };

  const togglePlanosLocais = () => {
    const willBeActive = !layers.planosLocais;
    setLayers(prev => ({ ...prev, planosLocais: willBeActive }));
    if (willBeActive) {
      const item = LOCAL_PLANS_CATALOG.find(p => p.id === planoLocalId);
      if (item) {
        setFlyToTarget({ center: item.center, zoom: item.zoom, ts: Date.now() });
      }
    }
  };

  const activeCartaHistorica = HISTORICAL_CHARTS_CATALOG.find(c => c.id === cartaHistoricaId) || HISTORICAL_CHARTS_CATALOG[0];
  const activePlanoLocal = LOCAL_PLANS_CATALOG.find(p => p.id === planoLocalId) || LOCAL_PLANS_CATALOG[0];
  const hasAnyHistoricalActive = Boolean(layers.sateliteHistorico || layers.cartasHistoricas || layers.planosLocais);

  const activeHistoricalSwipeLabel = useMemo(() => {
    if (layers.planosLocais && activePlanoLocal) return activePlanoLocal.shortLabel;
    if (layers.cartasHistoricas && activeCartaHistorica) return activeCartaHistorica.label;
    if (layers.sateliteHistorico) {
      if (sateliteHistoricoYear === '1972') return '1972 · Landsat 1';
      if (sateliteHistoricoYear === '1986') return '1986 · Landsat 5';
      return '2014 · Esri Wayback';
    }
    return 'Acervo Histórico';
  }, [layers.planosLocais, layers.cartasHistoricas, layers.sateliteHistorico, activePlanoLocal, activeCartaHistorica, sateliteHistoricoYear]);

  const toggleSwipeMode = () => {
    setSwipeMode(prev => {
      const next = !prev;
      if (next && !layers.sateliteHistorico && !layers.cartasHistoricas && !layers.planosLocais) {
        setLayers(l => ({ ...l, sateliteHistorico: true }));
      }
      return next;
    });
  };

  // Desativa o modo cortina se o usuário desligar todas as camadas históricas
  useEffect(() => {
    if (swipeMode && !hasAnyHistoricalActive) {
      setSwipeMode(false);
    }
  }, [swipeMode, hasAnyHistoricalActive]);

  const updateSwipeFromClientX = useCallback((clientX) => {
    const el = mapContainerElRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSwipePercent(Math.max(4, Math.min(96, pct)));
  }, []);

  const handleSwipePointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    swipeDraggingRef.current = true;
    if (e.currentTarget.setPointerCapture) {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    }
    updateSwipeFromClientX(e.clientX);
  };

  const handleSwipePointerMove = (e) => {
    if (!swipeDraggingRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    updateSwipeFromClientX(e.clientX);
  };

  const handleSwipePointerUp = (e) => {
    if (!swipeDraggingRef.current) return;
    e.stopPropagation();
    swipeDraggingRef.current = false;
  };

  const isAllGroupSelected = (groupKeys) => groupKeys.every(key => layers[key]);
  const isSomeGroupSelected = (groupKeys) => groupKeys.some(key => layers[key]);

  const renderGroupHeader = (title, expandKey, layerKeys, isSubGroup = false) => {
    const visibleKeys = layerKeys.filter(isLayerVisible);
    if (visibleKeys.length === 0) return null;
    return (
      <div className={`group-header ${isSubGroup ? 'sub-group-header' : ''}`}>
        <div 
          className="group-header-select" 
          onClick={(e) => { e.stopPropagation(); toggleSelectAllGroup(visibleKeys); }}
          title="Selecionar/Desmarcar Todos"
        >
          {isAllGroupSelected(visibleKeys) ? <CheckSquare size={16} color="var(--primary)" /> : 
           isSomeGroupSelected(visibleKeys) ? <CheckSquare size={16} color="var(--text-muted)" opacity={0.5} /> : 
           <Square size={16} color="var(--text-muted)" />}
        </div>
        <h3 onClick={() => toggleGroup(expandKey)} style={{ flex: 1, cursor: 'pointer', margin: 0, fontSize: isSubGroup ? '0.75rem' : '0.8rem', color: isSubGroup ? 'var(--text-main)' : 'inherit' }}>{title}</h3>
        <div onClick={() => toggleGroup(expandKey)} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          {expandedGroups[expandKey] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </div>
      </div>
    );
  };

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

  // Estilização e popup para Bloco E: Economia & Inclusão Regional (INE-GB MICS6 + RGPH)
  const getEconomiaColor = (themeId, val) => {
    const cur = economiaThemes[themeId];
    if (!cur) return '#10b981';
    const found = cur.intervals.find(item => val >= item.min && val < item.max);
    return found ? found.color : cur.intervals[0].color;
  };

  const estiloEconomia = (feature) => {
    const props = feature?.properties;
    if (!props) return estiloRegioes;
    const val = props[economiaTheme] ?? 0;
    return {
      fillColor: getEconomiaColor(economiaTheme, val),
      weight: 2,
      opacity: 1,
      color: '#0f172a',
      fillOpacity: 0.74
    };
  };

  const onEachEconomia = (feature, layer) => {
    const props = feature?.properties;
    if (!props) return;
    const nome = props.nome_completo || props.regiao;
    const cur = economiaThemes[economiaTheme] || economiaThemes.conta_bancaria_pct;
    const val = props[economiaTheme] ?? 0;
    const valFmt = `${val}${cur.unit}`;

    layer.bindTooltip(`
      <div class="censo-tooltip">
        <strong>${nome}</strong>
        <span>${cur.shortLabel}: <b>${valFmt}</b></span>
      </div>
    `, { permanent: false, direction: 'top', className: 'custom-tooltip-censo' });

    const popupHtml = `
      <div class="censo-popup-card">
        <div class="censo-popup-header">
          <div class="censo-badge-row">
            <span class="censo-badge">Código ${props.codigo || ''}</span>
            <span class="censo-nacional-tag">INE-GB · MICS6 & RGPH</span>
          </div>
          <h4>${nome}</h4>
        </div>
        <div class="censo-kpi-grid">
          <div class="censo-kpi-item primary">
            <span class="kpi-label">Conta Bancária</span>
            <span class="kpi-value">${props.conta_bancaria_pct}%</span>
          </div>
          <div class="censo-kpi-item">
            <span class="kpi-label">Eletricidade Total</span>
            <span class="kpi-value">${props.eletricidade_total_pct}%</span>
          </div>
          <div class="censo-kpi-item">
            <span class="kpi-label">Rede Pública / Solar</span>
            <span class="kpi-value">${props.eletricidade_rede_pct}% / ${props.eletricidade_fora_rede_pct}%</span>
          </div>
          <div class="censo-kpi-item">
            <span class="kpi-label">Telemóvel / PC</span>
            <span class="kpi-value">${props.telemovel_pct}% / ${props.computador_pct}%</span>
          </div>
          <div class="censo-kpi-item">
            <span class="kpi-label">Terra Agríc. / Gado</span>
            <span class="kpi-value">${props.terra_agricola_pct}% / ${props.gado_aves_pct}%</span>
          </div>
          <div class="censo-kpi-item">
            <span class="kpi-label">Motorizada / Carro</span>
            <span class="kpi-value">${props.motorizada_pct}% / ${props.carro_camiao_pct}%</span>
          </div>
        </div>
        <div class="censo-footer-grid" style="margin-top:8px;">
          <div class="footer-stat">
            <span class="footer-stat-label">Pop. Empregada (RGPH)</span>
            <span class="footer-stat-val">${(props.pop_empregada || 0).toLocaleString('pt-BR')}</span>
          </div>
          <div class="footer-stat">
            <span class="footer-stat-label">Ocupação / Desemp. (15+)</span>
            <span class="footer-stat-val">${props.taxa_ocupacao_pct}% / ${props.taxa_desemprego_pct}%</span>
          </div>
        </div>
        <div style="margin-top:6px; font-size:0.74rem; color:#475569;">
          Quintis + Ricos (40%): <b>${props.bem_estar_top40_pct}%</b> · Dep. Económica: <b>${props.indice_dependencia_econ}</b>
        </div>
      </div>
    `;
    layer.bindPopup(popupHtml, { className: 'custom-popup-censo' });
    layer.on({
      mouseover: (e) => e.target.setStyle({ weight: 3, color: '#0f172a', fillOpacity: 0.88 }),
      mouseout: (e) => e.target.setStyle(estiloEconomia(feature))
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

  // Estilos e Popups: Limites Marítimos (Águas Interiores, 12 MN, 24 MN, ZEE 200 MN, AGC e Plataforma Estendida)
  const estiloLimitesMaritimos = (feature) => {
    const cod = feature.properties?.codigo || '';
    if (cod === 'AGUAS_INTERIORES') {
      return { color: '#0891b2', weight: 1.8, fillColor: '#06b6d4', fillOpacity: 0.16 };
    }
    if (cod === 'MAR_12NM') {
      return { color: '#1d4ed8', weight: 2, fillColor: '#3b82f6', fillOpacity: 0.14 };
    }
    if (cod === 'ZONA_24NM') {
      return { color: '#4f46e5', weight: 2, dashArray: '5, 4', fillColor: '#6366f1', fillOpacity: 0.12 };
    }
    if (cod === 'AGC_CONJUNTA') {
      return { color: '#0f766e', weight: 2.2, dashArray: '7, 5', fillColor: '#14b8a6', fillOpacity: 0.13 };
    }
    if (cod === 'ECS_CLCS') {
      return { color: '#7c3aed', weight: 2, dashArray: '3, 5', fillColor: '#8b5cf6', fillOpacity: 0.09 };
    }
    return { color: '#0369a1', weight: 2.4, dashArray: '10, 6', fillColor: '#0284c7', fillOpacity: 0.08 };
  };

  const onEachLimiteMaritimo = (feature, layer) => {
    const p = feature.properties || {};
    const areaFmt = p.area_km2 ? Number(p.area_km2).toLocaleString('pt-BR') + ' km²' : '—';
    const badgeColor =
      p.codigo === 'AGUAS_INTERIORES' ? '#0891b2' :
      p.codigo === 'MAR_12NM' ? '#1d4ed8' :
      p.codigo === 'ZONA_24NM' ? '#4f46e5' :
      p.codigo === 'AGC_CONJUNTA' ? '#0f766e' :
      p.codigo === 'ECS_CLCS' ? '#7c3aed' : '#0369a1';
    const popupContent = `
      <div class="uc-popup">
        <div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${badgeColor};color:#fff;font-size:0.68rem;font-weight:700;margin-bottom:6px;letter-spacing:0.02em;">
          ${p.tipo || 'Limite Marítimo'}
        </div>
        <strong>${p.nome || 'Zona Marítima'}</strong>
        <p style="margin:6px 0;">${p.descricao || ''}</p>
        <div style="font-size:0.76rem;color:#334155;border-top:1px solid #e2e8f0;padding-top:6px;display:grid;gap:3px;">
          <div><strong>Soberania / Gestão:</strong> ${p.soberania || 'Guiné-Bissau'}</div>
          <div><strong>Área estimada:</strong> ${areaFmt}</div>
          <div><strong>ID Marine Regions:</strong> MRGID ${p.mrgid || '—'}</div>
          <div style="color:#64748b;font-size:0.71rem;margin-top:2px;"><strong>Fonte:</strong> ${p.fonte || 'VLIZ — Marine Regions'}</div>
        </div>
      </div>
    `;
    layer.bindPopup(popupContent, { className: 'custom-popup-uc' });
    layer.on({
      mouseover: (e) => {
        e.target.setStyle({ fillOpacity: 0.28, weight: 3.2 });
      },
      mouseout: (e) => {
        e.target.setStyle(estiloLimitesMaritimos(feature));
      }
    });
  };

  // Estilos e Popups: Grandes Ecossistemas Marinhos (LME - Marine Regions / NOAA)
  const estiloLME = (feature) => {
    const isCanary = feature.properties?.codigo === 'LME_CANARY';
    return {
      color: isCanary ? '#0284c7' : '#059669',
      weight: 2,
      dashArray: '6, 4',
      fillColor: isCanary ? '#38bdf8' : '#10b981',
      fillOpacity: 0.16
    };
  };

  const onEachLME = (feature, layer) => {
    const p = feature.properties || {};
    const isCanary = p.codigo === 'LME_CANARY';
    const badgeColor = isCanary ? '#0284c7' : '#059669';
    layer.bindPopup(`
      <div class="uc-popup">
        <div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${badgeColor};color:#fff;font-size:0.68rem;font-weight:700;margin-bottom:6px;">
          Large Marine Ecosystem (LME)
        </div>
        <strong>${p.nome_pt || p.lme_name}</strong>
        <p style="margin:6px 0;">${p.descricao || ''}</p>
        <div style="font-size:0.75rem;color:#334155;border-top:1px solid #e2e8f0;padding-top:6px;">
          <div><strong>Nome Internacional:</strong> ${p.lme_name}</div>
          <div style="color:#64748b;font-size:0.71rem;margin-top:2px;"><strong>Fonte:</strong> ${p.fonte}</div>
        </div>
      </div>
    `, { className: 'custom-popup-uc' });
    layer.on({
      mouseover: (e) => e.target.setStyle({ fillOpacity: 0.30, weight: 3 }),
      mouseout: (e) => e.target.setStyle(estiloLME(feature))
    });
  };

  // Estilos e Popups: Patrimônio Mundial UNESCO (2025), Reserva da Biosfera & Sítios Ramsar
  const estiloPatrimonioUnescoRamsar = (feature) => {
    const tipo = feature.properties?.tipo_curto || '';
    if (tipo === 'unesco_wh') {
      return {
        color: '#b45309',
        weight: 2.8,
        fillColor: '#f59e0b',
        fillOpacity: 0.30
      };
    }
    if (tipo === 'biosfera_ramsar') {
      return {
        color: '#6d28d9',
        weight: 2.2,
        dashArray: '8, 5',
        fillColor: '#8b5cf6',
        fillOpacity: 0.10
      };
    }
    return {
      color: '#0e7490',
      weight: 2.2,
      fillColor: '#06b6d4',
      fillOpacity: 0.28
    };
  };

  const onEachPatrimonioUnescoRamsar = (feature, layer) => {
    const p = feature.properties || {};
    const areaKm2 = p.area_km2 ? Number(p.area_km2).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' km²' : '—';
    const areaHa = p.area_km2 ? Math.round(Number(p.area_km2) * 100).toLocaleString('pt-BR') + ' ha' : '';
    const badgeColor = p.tipo_curto === 'unesco_wh' ? '#b45309' : p.tipo_curto === 'biosfera_ramsar' ? '#6d28d9' : '#0e7490';
    const popupContent = `
      <div class="uc-popup">
        <div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${badgeColor};color:#fff;font-size:0.68rem;font-weight:700;margin-bottom:6px;letter-spacing:0.02em;">
          ${p.categoria || 'Patrimônio Internacional'}
        </div>
        <strong>${p.nome || 'Sítio Internacional'}</strong>
        <p style="margin:6px 0;">${p.descricao || ''}</p>
        <div style="font-size:0.76rem;color:#334155;border-top:1px solid #e2e8f0;padding-top:6px;display:grid;gap:3px;">
          <div><strong>Região:</strong> ${p.regiao || '—'}</div>
          <div><strong>Área oficial:</strong> ${areaKm2}${areaHa ? ` (${areaHa})` : ''}</div>
          <div><strong>Designação:</strong> ${p.criterios || p.ano || '—'}</div>
          <div style="color:#64748b;font-size:0.71rem;margin-top:2px;"><strong>Fonte:</strong> ${p.fonte || 'UNEP-WCMC WDPA / UNESCO / Ramsar'}</div>
        </div>
      </div>
    `;
    layer.bindPopup(popupContent, { className: 'custom-popup-uc' });
    layer.on({
      mouseover: (e) => {
        e.target.setStyle({ fillOpacity: p.tipo_curto === 'biosfera_ramsar' ? 0.22 : 0.48, weight: 3.4 });
      },
      mouseout: (e) => {
        e.target.setStyle(estiloPatrimonioUnescoRamsar(feature));
      }
    });
  };

  // Estilos e Popups: Biodiversidade & Fauna Emblemática agregada por Setor (GBIF)
  const getCorBiodiversidadeFauna = (props, subtheme) => {
    if (subtheme === 'migratorias') {
      const v = Number(props?.especies_chave_total || 0);
      if (v >= 14) return '#0f766e';
      if (v >= 10) return '#0284c7';
      if (v >= 6)  return '#38bdf8';
      if (v >= 2)  return '#bae6fd';
      return '#f0f9ff';
    }
    const v = Number(props?.fauna_especies || 0);
    if (v >= 280) return '#065f46';
    if (v >= 200) return '#059669';
    if (v >= 120) return '#34d399';
    if (v >= 50)  return '#a7f3d0';
    return '#ecfdf5';
  };

  const estiloBiodiversidadeFauna = (feature) => {
    const fill = getCorBiodiversidadeFauna(feature.properties, faunaSubtheme);
    return {
      fillColor: fill,
      color: faunaSubtheme === 'migratorias' ? '#0c4a6e' : '#064e3b',
      weight: 1.4,
      opacity: 0.9,
      fillOpacity: 0.72
    };
  };

  const onEachBiodiversidadeFauna = (feature, layer) => {
    const p = feature.properties || {};
    const embList = (p.fauna_emblematica || '').split(' | ').filter(Boolean);
    const embAvesList = (p.aves_emblematicas || '').split(' | ').filter(Boolean);
    const migList = (p.aves_migratorias || '').split(' | ').filter(Boolean);

    const renderBadges = (items, bg, color, border) =>
      items.map((txt) => `<span style="display:inline-block;padding:2px 7px;margin:2px 3px 2px 0;border-radius:999px;background:${bg};color:${color};border:1px solid ${border};font-size:0.69rem;line-height:1.25;">${txt}</span>`).join('');

    const popupContent = `
      <div class="uc-popup" style="min-width:255px;max-width:320px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">
          <span style="display:inline-block;padding:2px 7px;border-radius:999px;background:#065f46;color:#fff;font-size:0.66rem;font-weight:700;letter-spacing:0.02em;">
            Biodiversidade · GBIF
          </span>
          <span style="font-size:0.71rem;color:#64748b;font-weight:600;">${p.regiao || ''}</span>
        </div>
        <strong style="font-size:0.95rem;color:#0f172a;">${p.setor || 'Setor'}</strong>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0;">
          <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:6px;padding:6px 8px;">
            <div style="font-size:0.66rem;color:#065f46;font-weight:600;">Espécies de Fauna</div>
            <div style="font-size:1.05rem;font-weight:800;color:#064e3b;">${Number(p.fauna_especies || 0).toLocaleString('pt-BR')}</div>
            <div style="font-size:0.64rem;color:#047857;">${Number(p.fauna_ocorrencias || 0).toLocaleString('pt-BR')} registros</div>
          </div>
          <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:6px;padding:6px 8px;">
            <div style="font-size:0.66rem;color:#0369a1;font-weight:600;">Espécies-Chave</div>
            <div style="font-size:1.05rem;font-weight:800;color:#0c4a6e;">${p.especies_chave_total || 0}</div>
            <div style="font-size:0.64rem;color:#0284c7;">${p.aves_migratorias_qtd || 0} migrat. · ${(p.fauna_emblematica_qtd || 0) + (p.aves_emblematicas_qtd || 0)} embl.</div>
          </div>
        </div>

        <div style="font-size:0.73rem;color:#334155;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:5px 8px;margin-bottom:7px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;">
          <span><strong>Aves:</strong> ${p.aves_especies || 0}</span>
          <span><strong>Mamíf.:</strong> ${p.mamiferos_especies || 0}</span>
          <span><strong>Répteis:</strong> ${p.repteis_especies || 0}</span>
          <span><strong>Anfíb.:</strong> ${p.anfibios_especies || 0}</span>
        </div>

        ${embList.length > 0 ? `
          <div style="margin-bottom:6px;">
            <div style="font-size:0.7rem;font-weight:700;color:#92400e;margin-bottom:2px;">Fauna Emblemática Registrada:</div>
            <div>${renderBadges(embList, '#fef3c7', '#92400e', '#fcd34d')}</div>
          </div>
        ` : ''}

        ${(migList.length > 0 || embAvesList.length > 0) ? `
          <div style="margin-bottom:6px;">
            <div style="font-size:0.7rem;font-weight:700;color:#075985;margin-bottom:2px;">Aves Migratórias &amp; Emblemáticas:</div>
            <div>
              ${renderBadges(embAvesList, '#e0f2fe', '#075985', '#7dd3fc')}
              ${renderBadges(migList, '#f0fdfa', '#115e59', '#5eead4')}
            </div>
          </div>
        ` : ''}

        <div style="font-size:0.67rem;color:#64748b;border-top:1px solid #e2e8f0;padding-top:5px;line-height:1.35;">
          <strong>Fonte:</strong> GBIF (registros científicos georreferenciados em GW, agregados por setor). Os totais refletem registros catalogados e variam conforme o esforço amostral local.
        </div>
      </div>
    `;
    layer.bindPopup(popupContent, { className: 'custom-popup-uc', maxWidth: 340 });
    layer.on({
      mouseover: (e) => {
        e.target.setStyle({ weight: 2.8, fillOpacity: 0.88 });
      },
      mouseout: (e) => {
        e.target.setStyle(estiloBiodiversidadeFauna(feature));
      }
    });
  };

  // Estilos e Popups: Rede Elétrica OMVG (225 kV) e Subestações / Usinas
  const estiloRedeEletrica = (feature) => {
    const cls = feature.properties?.classe || '';
    if (cls === 'linha_225kv') {
      return { color: '#ea580c', weight: 3.6, opacity: 0.95 };
    }
    return { color: '#f59e0b', weight: 2.3, opacity: 0.9, dashArray: '6, 4' };
  };

  const pointToLayerRedeEletrica = (feature, latlng) => {
    const cls = feature.properties?.classe || '';
    const icon = cls === 'usina_solar'
      ? usinaSolarIcon
      : cls === 'central_eletrica'
        ? centralEletricaIcon
        : subestacaoOmvgIcon;
    return L.marker(latlng, { icon, pane: 'infraPointsPane' });
  };

  const onEachRedeEletrica = (feature, layer) => {
    const p = feature.properties || {};
    const isLine = p.classe === 'linha_225kv' || p.classe === 'linha_mt';
    const badgeBg = p.classe === 'usina_solar' ? '#ca8a04' : p.classe === 'linha_225kv' || p.classe === 'subestacao_225kv' ? '#ea580c' : '#475569';
    const badgeTxt = p.classe === 'usina_solar' ? 'Geração Solar' : p.tensao_kv ? `Rede ${p.tensao_kv} kV` : 'Infraestrutura Elétrica';
    const popupContent = `
      <div class="uc-popup">
        <div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${badgeBg};color:#fff;font-size:0.68rem;font-weight:700;margin-bottom:5px;">
          ${badgeTxt}
        </div>
        <strong>${p.nome || 'Infraestrutura Elétrica'}</strong>
        <p style="margin:5px 0;">${p.descricao || ''}</p>
        <div style="font-size:0.75rem;color:#334155;border-top:1px solid #e2e8f0;padding-top:5px;display:grid;gap:2px;">
          <div><strong>Operador:</strong> ${p.operador || '—'}</div>
          <div><strong>Situação:</strong> ${p.status || '—'}</div>
          ${p.extensao_km ? `<div><strong>Extensão no trecho:</strong> ${Number(p.extensao_km).toLocaleString('pt-BR')} km</div>` : ''}
          <div style="color:#64748b;font-size:0.7rem;margin-top:2px;"><strong>Fonte:</strong> ${p.fonte || 'OMVG / Banco Mundial / OSM'}</div>
        </div>
      </div>
    `;
    layer.bindPopup(popupContent, { className: 'custom-popup-uc' });
    if (isLine) {
      layer.on({
        mouseover: (e) => e.target.setStyle({ weight: 5, opacity: 1 }),
        mouseout: (e) => e.target.setStyle(estiloRedeEletrica(feature))
      });
    }
  };

  // Estilos e Popups: Cabo Submarino de Fibra Ótica (ACE — TeleGeography)
  const estiloCaboSubmarino = () => ({
    color: '#0284c7',
    weight: 3.2,
    opacity: 0.92,
    dashArray: '10, 5'
  });

  const pointToLayerCaboSubmarino = (feature, latlng) => {
    const isGb = feature.properties?.classe === 'landing_gb';
    return L.marker(latlng, { icon: isGb ? landingAceGbIcon : landingAceRegIcon, pane: 'infraPointsPane' });
  };

  const onEachCaboSubmarino = (feature, layer) => {
    const p = feature.properties || {};
    const isGb = p.classe === 'landing_gb';
    const badgeBg = isGb ? '#0284c7' : '#0369a1';
    const badgeTxt = p.classe === 'cabo_submarino' ? 'Fibra Ótica Submarina' : isGb ? 'Estação de Pouso · Guiné-Bissau' : 'Conexão Regional ACE';
    const popupContent = `
      <div class="uc-popup">
        <div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${badgeBg};color:#fff;font-size:0.68rem;font-weight:700;margin-bottom:5px;">
          ${badgeTxt}
        </div>
        <strong>${p.nome || 'Cabo Submarino ACE'}</strong>
        <p style="margin:5px 0;">${p.descricao || ''}</p>
        <div style="font-size:0.75rem;color:#334155;border-top:1px solid #e2e8f0;padding-top:5px;display:grid;gap:2px;">
          <div><strong>Extensão global:</strong> ${p.comprimento_total || '17.000 km'}</div>
          <div><strong>Entrada em operação:</strong> ${p.inicio_operacao || 'Dezembro de 2012'}</div>
          <div style="color:#64748b;font-size:0.7rem;margin-top:2px;"><strong>Fonte:</strong> ${p.fonte || 'TeleGeography — Submarine Cable Map v3'}</div>
        </div>
      </div>
    `;
    layer.bindPopup(popupContent, { className: 'custom-popup-uc' });
  };

  // Estilos e Popups: Zonas Climáticas Köppen-Geiger (WorldClim v2.1 / Beck et al.)
  const estiloClimaKoppen = (feature) => {
    const cod = feature.properties?.codigo || '';
    if (cod === 'Am') {
      return { fillColor: '#0284c7', color: '#0369a1', weight: 2, fillOpacity: 0.42 };
    }
    return { fillColor: '#f59e0b', color: '#b45309', weight: 1.6, fillOpacity: 0.28 };
  };

  const onEachClimaKoppen = (feature, layer) => {
    const p = feature.properties || {};
    const isAm = p.codigo === 'Am';
    const badgeBg = isAm ? '#0284c7' : '#d97706';
    const popupContent = `
      <div class="uc-popup">
        <div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${badgeBg};color:#fff;font-size:0.68rem;font-weight:700;margin-bottom:5px;">
          Köppen-Geiger · ${p.codigo || 'A'}
        </div>
        <strong>${p.nome || 'Zona Climática'}</strong>
        <p style="margin:5px 0;">${p.descricao || ''}</p>
        <div style="font-size:0.75rem;color:#334155;border-top:1px solid #e2e8f0;padding-top:5px;display:grid;gap:2px;">
          <div><strong>Área no território:</strong> ${p.area_km2 ? Number(p.area_km2).toLocaleString('pt-BR') + ' km²' : '—'}</div>
          <div><strong>Temperatura média anual:</strong> ${p.temp_media_c || '—'} °C</div>
          <div><strong>Precipitação média anual:</strong> ${p.prec_media_mm ? Number(p.prec_media_mm).toLocaleString('pt-BR') + ' mm' : '—'}</div>
          <div style="color:#64748b;font-size:0.7rem;margin-top:2px;"><strong>Fonte:</strong> ${p.fonte || 'WorldClim v2.1 / Köppen-Geiger'}</div>
        </div>
      </div>
    `;
    layer.bindPopup(popupContent, { className: 'custom-popup-uc' });
    layer.on({
      mouseover: (e) => e.target.setStyle({ fillOpacity: 0.55, weight: 2.8 }),
      mouseout: (e) => e.target.setStyle(estiloClimaKoppen(feature))
    });
  };

  // Estilos e Popups: Recursos Minerais Estratégicos (USGS / LNEG-DGGM)
  const pointToLayerRecursoMineral = (feature, latlng) => {
    const cls = feature.properties?.classe || '';
    const icon = cls === 'fosfato'
      ? mineralFosfatoIcon
      : cls === 'bauxita'
        ? mineralBauxitaIcon
        : cls === 'ouro_metais'
          ? mineralOuroIcon
          : mineralAreiasIcon;
    return L.marker(latlng, { icon, pane: 'infraPointsPane' });
  };

  const onEachRecursoMineral = (feature, layer) => {
    const p = feature.properties || {};
    const cls = p.classe || '';
    const badgeBg = cls === 'fosfato' ? '#059669' : cls === 'bauxita' ? '#b91c1c' : cls === 'ouro_metais' ? '#ca8a04' : '#334155';
    const popupContent = `
      <div class="uc-popup">
        <div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${badgeBg};color:#fff;font-size:0.68rem;font-weight:700;margin-bottom:5px;">
          ${p.substancia || 'Recurso Mineral'}
        </div>
        <strong>${p.nome || 'Jazida / Ocorrência Mineral'}</strong>
        <p style="margin:5px 0;">${p.descricao || ''}</p>
        <div style="font-size:0.75rem;color:#334155;border-top:1px solid #e2e8f0;padding-top:5px;display:grid;gap:2px;">
          <div><strong>Localização:</strong> ${p.setor || '—'}${p.regiao ? ` (${p.regiao})` : ''}</div>
          <div><strong>Situação:</strong> ${p.status || '—'}</div>
          <div><strong>Referência:</strong> ${p.uid_usgs || '—'}</div>
          <div style="color:#64748b;font-size:0.7rem;margin-top:2px;"><strong>Fonte:</strong> ${p.fonte || 'USGS / LNEG-DGGM'}</div>
        </div>
      </div>
    `;
    layer.bindPopup(popupContent, { className: 'custom-popup-uc' });
  };

  // Estilos e Popups: Geografia Linguística em Manchas Territoriais (ETH Zurich GREG + Glottolog 5.x)
  const estiloLinguistica = () => ({
    color: 'transparent',
    weight: 0,
    fillColor: '#000000',
    fillOpacity: 0
  });

  const onEachLinguistica = (feature, layer) => {
    const p = feature.properties || {};
    const fk = p.familia_key || '';
    const badgeBg = fk === 'mande' ? '#d97706' : '#0f766e';
    const areaFmt = p.area_km2 ? `${Number(p.area_km2).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} km²` : '—';
    const popupContent = `
      <div class="uc-popup" style="min-width:255px;max-width:320px;">
        <div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${badgeBg};color:#fff;font-size:0.67rem;font-weight:700;margin-bottom:5px;">
          Mancha Territorial Linguística
        </div>
        <strong>${p.nome || 'Família Linguística'}</strong>
        <p style="margin:5px 0;">${p.descricao || ''}</p>
        <div style="font-size:0.74rem;color:#334155;border-top:1px solid #e2e8f0;padding-top:5px;display:grid;gap:3px;">
          <div><strong>Línguas / subgrupos principais:</strong> ${p.subgrupos || '—'}</div>
          <div><strong>Área territorial estimada:</strong> ${areaFmt}</div>
          <div style="background:#f5f3ff;border:1px solid #ddd6fe;border-radius:5px;padding:4px 7px;color:#5b21b6;font-size:0.70rem;margin-top:2px;">
            ${p.nota_nacional || ''}
          </div>
          <div style="color:#64748b;font-size:0.68rem;margin-top:2px;"><strong>Fontes:</strong> ${p.fonte || 'ETH Zurich GREG + Glottolog 5.x'}</div>
        </div>
      </div>
    `;
    layer.bindPopup(popupContent, { className: 'custom-popup-uc', maxWidth: 330 });
    layer.on({
      mouseover: (e) => e.target.setStyle({ color: badgeBg, weight: 1.8, fillOpacity: 0.08, fillColor: badgeBg }),
      mouseout: (e) => e.target.setStyle(estiloLinguistica())
    });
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
        
        <div className="sidebar-theme-banner" style={{ borderLeft: `4px solid ${activeProfile.accent}` }}>
          <div className="theme-banner-top">
            <span className="theme-banner-badge" style={{ color: activeProfile.accent, background: activeProfile.accentBg }}>
              {activeProfile.badge}
            </span>
            <div className="theme-banner-actions">
              <button
                type="button"
                className="theme-mini-btn"
                onClick={handleClearAllLayers}
                title="Desativar todas as camadas ativas"
              >
                <RotateCcw size={12} />
                <span>Limpar</span>
              </button>
              <button
                type="button"
                className="theme-mini-btn"
                onClick={() => navigate('/dados')}
                title="Abrir Central de Dados Abertos & URLs QGIS"
              >
                <Database size={12} />
                <span>Dados</span>
              </button>
            </div>
          </div>

          <select
            className="theme-switcher-select"
            value={activeProfile.id}
            onChange={(e) => navigate(`/mapa/${e.target.value}`)}
            aria-label="Alternar eixo temático do mapa"
          >
            {PORTAL_THEMES.map((pt) => (
              <option key={pt.id} value={pt.id}>
                {pt.shortTitle}
              </option>
            ))}
            <option value={COMPLETE_EXPLORER_THEME.id}>
              {COMPLETE_EXPLORER_THEME.shortTitle}
            </option>
          </select>
        </div>

        <div className="sidebar-content">
          {/* Limites e Sedes Administrativas */}
          {hasVisibleLayers(['pais', 'regioes', 'setores', 'limitesMaritimos', 'capitalNacional', 'capitaisRegionais', 'sedesSetores']) && (
          <div className="layer-group tour-admin-group">
            {renderGroupHeader(activeProfile.id === 'completo' ? t.limitesAdministrativos : 'Referência Territorial', 'admin', ['pais', 'regioes', 'setores', 'limitesMaritimos', 'capitalNacional', 'capitaisRegionais', 'sedesSetores'])}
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

                {isLayerVisible('pais') && (
                <LayerItem 
                  title={t.pais} 
                  icon={MapPin} 
                  active={layers.pais} 
                  onClick={() => toggleLayer('pais')} 
                  downloadUrl="/downloads/shapefiles/pais_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('regioes') && (
                <LayerItem 
                  title={t.regioes} 
                  icon={MapPin} 
                  active={layers.regioes} 
                  onClick={() => toggleLayer('regioes')} 
                  downloadUrl="/downloads/shapefiles/regioes_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('setores') && (
                <LayerItem 
                  title={t.setores} 
                  icon={MapPin} 
                  active={layers.setores} 
                  onClick={() => toggleLayer('setores')} 
                  downloadUrl="/downloads/shapefiles/setores_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('limitesMaritimos') && (
                <LayerItem 
                  title={t.limitesMaritimos} 
                  icon={Compass} 
                  active={layers.limitesMaritimos} 
                  onClick={() => toggleLayer('limitesMaritimos')} 
                  downloadUrl="/downloads/shapefiles/limites_maritimos_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('capitalNacional') && (
                <LayerItem 
                  title={t.capitalNacional} 
                  icon={Star} 
                  active={layers.capitalNacional} 
                  onClick={() => toggleLayer('capitalNacional')} 
                  downloadUrl="/downloads/shapefiles/capital_nacional_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('capitaisRegionais') && (
                <LayerItem 
                  title={t.capitaisRegionais} 
                  icon={Building2} 
                  active={layers.capitaisRegionais} 
                  onClick={() => toggleLayer('capitaisRegionais')} 
                  downloadUrl="/downloads/shapefiles/capitais_regionais_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('sedesSetores') && (
                <LayerItem 
                  title={t.sedesSetores} 
                  icon={CircleDot} 
                  active={layers.sedesSetores} 
                  onClick={() => toggleLayer('sedesSetores')} 
                  downloadUrl="/downloads/shapefiles/sedes_setores_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}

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
          )}

          {/* 2. População, Economia & Sociedade */}
          {hasVisibleLayers(['censo', 'economiaRegional', 'religiaoRegioes', 'densidadePopulacional', 'manchaUrbana', 'luzesNoturnas', 'geografiaLinguistica']) && (
          <div className="layer-group tour-censo-group">
            {renderGroupHeader('População, Economia & Sociedade', 'populacaoEconomia', ['censo', 'economiaRegional', 'religiaoRegioes', 'densidadePopulacional', 'manchaUrbana', 'luzesNoturnas', 'geografiaLinguistica'])}
            {expandedGroups.populacaoEconomia && (
              <div className="group-items animate-fade-in">
                {isLayerVisible('censo') && (
                <>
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
                </>
                )}

                {isLayerVisible('economiaRegional') && (
                <>
                <LayerItem
                  title="Estrutura Socioeconômica (INE-GB)"
                  icon={TrendingUp}
                  active={layers.economiaRegional}
                  onClick={() => toggleLayer('economiaRegional')}
                />
                {layers.economiaRegional && (
                  <div className="censo-theme-selector animate-fade-in">
                    <div className="censo-theme-label">Indicador Económico / Inclusão:</div>
                    <div className="censo-theme-buttons">
                      {Object.values(economiaThemes).map(tm => {
                        const Icon = tm.icon;
                        const isSelected = economiaTheme === tm.id;
                        return (
                          <button
                            key={tm.id}
                            className={`censo-theme-btn ${isSelected ? 'active' : ''}`}
                            onClick={() => selectEconomiaTheme(tm.id)}
                            title={`${tm.label} — ${tm.source}`}
                          >
                            <Icon size={14} />
                            <span>{tm.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                </>
                )}

                {isLayerVisible('religiaoRegioes') && (
                <>
                <LayerItem
                  title="Religião por Região (INE-GB RGPH 2009)"
                  icon={Landmark}
                  active={layers.religiaoRegioes}
                  onClick={() => toggleLayer('religiaoRegioes')}
                />
                {layers.religiaoRegioes && (
                  <div className="censo-theme-selector animate-fade-in">
                    <div className="censo-theme-label">Recorte Religioso (RGPH 2009 · Quadro 7):</div>
                    <div className="censo-theme-buttons">
                      {[
                        { id: 'predominante', label: 'Predominante', title: 'Religião predominante por região (INE-GB RGPH 2009)' },
                        { id: 'muculmana', label: 'Muçulmana (%)', title: 'Percentagem da população muçulmana por região' },
                        { id: 'crista', label: 'Cristã (%)', title: 'Percentagem da população cristã por região' },
                        { id: 'animista', label: 'Animista (%)', title: 'Percentagem de religiões tradicionais/animistas por região' },
                      ].map(rt => (
                        <button
                          key={rt.id}
                          className={`censo-theme-btn ${religiaoSubtheme === rt.id ? 'active' : ''}`}
                          onClick={() => selectReligiaoSubtheme(rt.id)}
                          title={rt.title}
                        >
                          <Landmark size={13} />
                          <span>{rt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                </>
                )}

                {/* Subgrupo: Urbanização & Pegada Humana */}
                {hasVisibleLayers(['densidadePopulacional', 'manchaUrbana', 'luzesNoturnas']) && (
                <div className="sub-layer-group" style={{ marginTop: '0.5rem' }}>
                  {renderGroupHeader('Urbanização & Pegada Humana', 'urbanizacaoGroup', ['densidadePopulacional', 'manchaUrbana', 'luzesNoturnas'], true)}
                  {expandedGroups.urbanizacaoGroup && (
                    <div className="group-items animate-fade-in" style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', marginLeft: '0.5rem' }}>
                      {isLayerVisible('densidadePopulacional') && (
                      <>
                      <LayerItem 
                        title={t.densidadePopulacional} 
                        icon={Users} 
                        active={layers.densidadePopulacional} 
                        onClick={() => toggleLayer('densidadePopulacional')} 
                      />
                      {layers.densidadePopulacional && (
                        <div className="opacity-control-box animate-fade-in">
                          <div className="opacity-label-row">
                            <span>{t.transparenciaWorldPop}</span>
                            <b>{Math.round((1 - (layers.densidadePopulacionalOpacity !== undefined ? layers.densidadePopulacionalOpacity : 0.85)) * 100)}%</b>
                          </div>
                          <input 
                            type="range" 
                            min="0.1" 
                            max="1" 
                            step="0.05" 
                            value={layers.densidadePopulacionalOpacity !== undefined ? layers.densidadePopulacionalOpacity : 0.85} 
                            onChange={(e) => setLayers(prev => ({ ...prev, densidadePopulacionalOpacity: parseFloat(e.target.value) }))}
                            className="opacity-slider"
                          />
                        </div>
                      )}
                      </>
                      )}

                      {isLayerVisible('manchaUrbana') && (
                      <>
                      <LayerItem 
                        title={t.manchaUrbana} 
                        icon={Building2} 
                        active={layers.manchaUrbana} 
                        onClick={() => toggleLayer('manchaUrbana')} 
                      />
                      {layers.manchaUrbana && (
                        <div className="opacity-control-box animate-fade-in">
                          <div className="opacity-label-row">
                            <span>{t.transparenciaGhsl}</span>
                            <b>{Math.round((1 - (layers.manchaUrbanaOpacity !== undefined ? layers.manchaUrbanaOpacity : 0.85)) * 100)}%</b>
                          </div>
                          <input 
                            type="range" 
                            min="0.1" 
                            max="1" 
                            step="0.05" 
                            value={layers.manchaUrbanaOpacity !== undefined ? layers.manchaUrbanaOpacity : 0.85} 
                            onChange={(e) => setLayers(prev => ({ ...prev, manchaUrbanaOpacity: parseFloat(e.target.value) }))}
                            className="opacity-slider"
                          />
                        </div>
                      )}
                      </>
                      )}

                      {isLayerVisible('luzesNoturnas') && (
                      <>
                      <LayerItem 
                        title={t.luzesNoturnas} 
                        icon={Moon} 
                        active={layers.luzesNoturnas} 
                        onClick={() => toggleLayer('luzesNoturnas')} 
                      />
                      {layers.luzesNoturnas && (
                        <div className="opacity-control-box animate-fade-in" style={{ gap: '6px' }}>
                          <div className="opacity-label-row">
                            <span>{t.transparenciaLuzesNoturnas}</span>
                            <b>{Math.round((layers.luzesNoturnasOpacity !== undefined ? layers.luzesNoturnasOpacity : 0.95) * 100)}%</b>
                          </div>
                          <input 
                            type="range" 
                            min="0.2" 
                            max="1" 
                            step="0.05" 
                            value={layers.luzesNoturnasOpacity !== undefined ? layers.luzesNoturnasOpacity : 0.95} 
                            onChange={(e) => setLayers(prev => ({ ...prev, luzesNoturnasOpacity: parseFloat(e.target.value) }))}
                            className="opacity-slider"
                          />
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', color: 'var(--text-main)', cursor: 'pointer', marginTop: '2px' }}>
                            <input
                              type="checkbox"
                              checked={nightDimMap}
                              onChange={(e) => setNightDimMap(e.target.checked)}
                            />
                            <span>Escurecer mapa base (Modo Noturno)</span>
                          </label>
                        </div>
                      )}
                      </>
                      )}
                    </div>
                  )}
                </div>
                )}

                {isLayerVisible('geografiaLinguistica') && (
                <>
                <LayerItem 
                  title={t.geografiaLinguistica} 
                  icon={Languages} 
                  active={layers.geografiaLinguistica} 
                  onClick={() => toggleLayer('geografiaLinguistica')} 
                  downloadUrl="/downloads/shapefiles/geografia_linguistica_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                {layers.geografiaLinguistica && (
                  <div className="opacity-control-box animate-fade-in">
                    <div className="opacity-label-row">
                      <span>{t.transparenciaLinguistica}</span>
                      <b>{Math.round((1 - (layers.geografiaLinguisticaOpacity !== undefined ? layers.geografiaLinguisticaOpacity : 0.85)) * 100)}%</b>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1" 
                      step="0.05" 
                      value={layers.geografiaLinguisticaOpacity !== undefined ? layers.geografiaLinguisticaOpacity : 0.85} 
                      onChange={(e) => setLayers(prev => ({ ...prev, geografiaLinguisticaOpacity: parseFloat(e.target.value) }))}
                      className="opacity-slider"
                    />
                  </div>
                )}
                </>
                )}
              </div>
            )}
          </div>
          )}

          {/* 3. Equipamentos Sociais e Serviços */}
          {hasVisibleLayers(['governo', 'saude', 'educacao', 'cultura', 'esportes']) && (
          <div className="layer-group">
            {renderGroupHeader(t.equipamentosSociais, 'equipamentosSociais', ['governo', 'saude', 'educacao', 'cultura', 'esportes'])}
            {expandedGroups.equipamentosSociais && (
              <div className="group-items animate-fade-in">
                {isLayerVisible('governo') && (
                <LayerItem 
                  title={t.governo} 
                  icon={Landmark} 
                  active={layers.governo} 
                  onClick={() => toggleLayer('governo')} 
                  downloadUrl="/downloads/shapefiles/governo_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('saude') && (
                <LayerItem 
                  title={t.saude} 
                  icon={HeartPulse} 
                  active={layers.saude} 
                  onClick={() => toggleLayer('saude')} 
                  downloadUrl="/downloads/shapefiles/saude_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('educacao') && (
                <LayerItem 
                  title={t.educacao} 
                  icon={GraduationCap} 
                  active={layers.educacao} 
                  onClick={() => toggleLayer('educacao')} 
                  downloadUrl="/downloads/shapefiles/educacao_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('cultura') && (
                <LayerItem 
                  title={t.cultura} 
                  icon={Library} 
                  active={layers.cultura} 
                  onClick={() => toggleLayer('cultura')} 
                  downloadUrl="/downloads/shapefiles/cultura_patrimonio_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('esportes') && (
                <LayerItem 
                  title={t.esportes} 
                  icon={Trophy} 
                  active={layers.esportes} 
                  onClick={() => toggleLayer('esportes')} 
                  downloadUrl="/downloads/shapefiles/esportes_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
              </div>
            )}
          </div>
          )}

          {/* 4. Infraestrutura, Energia & Conectividade */}
          {hasVisibleLayers(['aeroportos', 'portos', 'rodoviasPrincipais', 'rodoviasSecundarias', 'rodoviasTerciarias', 'redeEletricaOmvg', 'caboSubmarinoAce', 'potencialSolar', 'potencialEolico']) && (
          <div className="layer-group">
            {renderGroupHeader('Infraestrutura, Energia & Conectividade', 'infraEnergia', ['aeroportos', 'portos', 'rodoviasPrincipais', 'rodoviasSecundarias', 'rodoviasTerciarias', 'redeEletricaOmvg', 'caboSubmarinoAce', 'potencialSolar', 'potencialEolico'])}
            {expandedGroups.infraEnergia && (
              <div className="group-items animate-fade-in">
                {isLayerVisible('aeroportos') && (
                <LayerItem 
                  title={t.aeroportos} 
                  icon={Plane} 
                  active={layers.aeroportos} 
                  onClick={() => toggleLayer('aeroportos')} 
                  downloadUrl="/downloads/shapefiles/aeroportos_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('portos') && (
                <LayerItem 
                  title={t.portos} 
                  icon={Anchor} 
                  active={layers.portos} 
                  onClick={() => toggleLayer('portos')} 
                  downloadUrl="/downloads/shapefiles/portos_cais_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}

                {hasVisibleLayers(['rodoviasPrincipais', 'rodoviasSecundarias', 'rodoviasTerciarias']) && (
                <div className="sub-layer-group" style={{ marginTop: '0.5rem' }}>
                  {renderGroupHeader(t.malhaRodoviaria, 'malhaRodoviaria', ['rodoviasPrincipais', 'rodoviasSecundarias', 'rodoviasTerciarias'], true)}
                  {expandedGroups.malhaRodoviaria && (
                    <div className="group-items animate-fade-in" style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', marginLeft: '0.5rem' }}>
                      {isLayerVisible('rodoviasPrincipais') && (
                      <LayerItem 
                        title={t.primarias} 
                        icon={Navigation} 
                        active={layers.rodoviasPrincipais} 
                        onClick={() => toggleLayer('rodoviasPrincipais')} 
                        downloadUrl="/downloads/shapefiles/rodovias_principais_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      )}
                      {isLayerVisible('rodoviasSecundarias') && (
                      <LayerItem 
                        title={t.secundarias} 
                        icon={Navigation} 
                        active={layers.rodoviasSecundarias} 
                        onClick={() => toggleLayer('rodoviasSecundarias')} 
                        downloadUrl="/downloads/shapefiles/rodovias_secundarias_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      )}
                      {isLayerVisible('rodoviasTerciarias') && (
                      <LayerItem 
                        title={t.terciarias} 
                        icon={Navigation} 
                        active={layers.rodoviasTerciarias} 
                        onClick={() => toggleLayer('rodoviasTerciarias')} 
                        downloadUrl="/downloads/shapefiles/rodovias_terciarias_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      )}
                    </div>
                  )}
                </div>
                )}

                {hasVisibleLayers(['redeEletricaOmvg', 'caboSubmarinoAce', 'potencialSolar', 'potencialEolico']) && (
                <div className="sub-layer-group" style={{ marginTop: '0.5rem' }}>
                  {renderGroupHeader('Energia & Telecomunicações', 'energiaSubGroup', ['redeEletricaOmvg', 'caboSubmarinoAce', 'potencialSolar', 'potencialEolico'], true)}
                  {expandedGroups.energiaSubGroup && (
                    <div className="group-items animate-fade-in" style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', marginLeft: '0.5rem' }}>
                      {isLayerVisible('redeEletricaOmvg') && (
                      <LayerItem 
                        title={t.redeEletricaOmvg} 
                        icon={Zap} 
                        active={layers.redeEletricaOmvg} 
                        onClick={() => toggleLayer('redeEletricaOmvg')} 
                        downloadUrl="/downloads/shapefiles/rede_eletrica_omvg_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      )}
                      {isLayerVisible('caboSubmarinoAce') && (
                      <LayerItem 
                        title={t.caboSubmarinoAce} 
                        icon={Cable} 
                        active={layers.caboSubmarinoAce} 
                        onClick={() => toggleLayer('caboSubmarinoAce')} 
                        downloadUrl="/downloads/shapefiles/cabo_submarino_ace_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      )}
                      {isLayerVisible('potencialSolar') && (
                      <>
                      <LayerItem 
                        title={t.potencialSolar} 
                        icon={Sun} 
                        active={layers.potencialSolar} 
                        onClick={() => toggleLayer('potencialSolar')} 
                      />
                      {layers.potencialSolar && (
                        <div className="opacity-control-box animate-fade-in">
                          <div className="opacity-label-row">
                            <span>{t.transparenciaSolar}</span>
                            <b>{Math.round((1 - (layers.potencialSolarOpacity !== undefined ? layers.potencialSolarOpacity : 0.85)) * 100)}%</b>
                          </div>
                          <input 
                            type="range" 
                            min="0.1" 
                            max="1" 
                            step="0.05" 
                            value={layers.potencialSolarOpacity !== undefined ? layers.potencialSolarOpacity : 0.85} 
                            onChange={(e) => setLayers(prev => ({ ...prev, potencialSolarOpacity: parseFloat(e.target.value) }))}
                            className="opacity-slider"
                          />
                        </div>
                      )}
                      </>
                      )}
                      {isLayerVisible('potencialEolico') && (
                      <>
                      <LayerItem 
                        title={t.potencialEolico} 
                        icon={Wind} 
                        active={layers.potencialEolico} 
                        onClick={() => toggleLayer('potencialEolico')} 
                      />
                      {layers.potencialEolico && (
                        <div className="opacity-control-box animate-fade-in">
                          <div className="opacity-label-row">
                            <span>{t.transparenciaEolico}</span>
                            <b>{Math.round((1 - (layers.potencialEolicoOpacity !== undefined ? layers.potencialEolicoOpacity : 0.85)) * 100)}%</b>
                          </div>
                          <input 
                            type="range" 
                            min="0.1" 
                            max="1" 
                            step="0.05" 
                            value={layers.potencialEolicoOpacity !== undefined ? layers.potencialEolicoOpacity : 0.85} 
                            onChange={(e) => setLayers(prev => ({ ...prev, potencialEolicoOpacity: parseFloat(e.target.value) }))}
                            className="opacity-slider"
                          />
                        </div>
                      )}
                      </>
                      )}
                    </div>
                  )}
                </div>
                )}
              </div>
            )}
          </div>
          )}

          {/* 5. Biodiversidade, Mar & Patrimônio Natural */}
          {hasVisibleLayers(['unidadesConservacao', 'patrimonioUnescoRamsar', 'manguezais', 'esforcoPesqueiro', 'ecossistemasMarinhosLme', 'oceanografiaNasa', 'biodiversidadeFauna', 'biomas', 'usoSolo', 'queimadasFirms']) && (
          <div className="layer-group">
            {renderGroupHeader('Biodiversidade, Mar & Patrimônio Natural', 'biodiversidadeMar', ['unidadesConservacao', 'patrimonioUnescoRamsar', 'manguezais', 'esforcoPesqueiro', 'ecossistemasMarinhosLme', 'oceanografiaNasa', 'biodiversidadeFauna', 'biomas', 'usoSolo', 'queimadasFirms'])}
            {expandedGroups.biodiversidadeMar && (
              <div className="group-items animate-fade-in">
                {isLayerVisible('unidadesConservacao') && (
                <LayerItem 
                  title={t.unidadesConservacao} 
                  icon={Mountain} 
                  active={layers.unidadesConservacao} 
                  onClick={() => toggleLayer('unidadesConservacao')} 
                  downloadUrl="/downloads/shapefiles/unidades_conservacao_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('patrimonioUnescoRamsar') && (
                <LayerItem 
                  title={t.patrimonioUnescoRamsar} 
                  icon={Award} 
                  active={layers.patrimonioUnescoRamsar} 
                  onClick={() => toggleLayer('patrimonioUnescoRamsar')} 
                  downloadUrl="/downloads/shapefiles/patrimonio_unesco_ramsar_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('manguezais') && (
                <>
                <LayerItem 
                  title={t.manguezais} 
                  icon={Trees} 
                  active={layers.manguezais} 
                  onClick={() => toggleLayer('manguezais')} 
                />
                {layers.manguezais && (
                  <div className="opacity-control-box animate-fade-in">
                    <div className="opacity-label-row">
                      <span>{t.transparenciaManguezais}</span>
                      <b>{Math.round((1 - (layers.manguezaisOpacity !== undefined ? layers.manguezaisOpacity : 0.85)) * 100)}%</b>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1" 
                      step="0.05" 
                      value={layers.manguezaisOpacity !== undefined ? layers.manguezaisOpacity : 0.85} 
                      onChange={(e) => setLayers(prev => ({ ...prev, manguezaisOpacity: parseFloat(e.target.value) }))}
                      className="opacity-slider"
                    />
                  </div>
                )}
                </>
                )}
                {isLayerVisible('esforcoPesqueiro') && (
                <>
                <LayerItem 
                  title={t.esforcoPesqueiro} 
                  icon={Ship} 
                  active={layers.esforcoPesqueiro} 
                  onClick={() => toggleLayer('esforcoPesqueiro')} 
                />
                {layers.esforcoPesqueiro && (
                  <div className="opacity-control-box animate-fade-in">
                    <div className="opacity-label-row">
                      <span>{t.transparenciaPesca}</span>
                      <b>{Math.round((1 - (layers.esforcoPesqueiroOpacity !== undefined ? layers.esforcoPesqueiroOpacity : 0.90)) * 100)}%</b>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1" 
                      step="0.05" 
                      value={layers.esforcoPesqueiroOpacity !== undefined ? layers.esforcoPesqueiroOpacity : 0.90} 
                      onChange={(e) => setLayers(prev => ({ ...prev, esforcoPesqueiroOpacity: parseFloat(e.target.value) }))}
                      className="opacity-slider"
                    />
                  </div>
                )}
                </>
                )}
                {isLayerVisible('ecossistemasMarinhosLme') && (
                <LayerItem 
                  title="Ecossistemas Marinhos (LME · Marine Regions)" 
                  icon={Waves} 
                  active={layers.ecossistemasMarinhosLme} 
                  onClick={() => toggleLayer('ecossistemasMarinhosLme')} 
                />
                )}
                {isLayerVisible('oceanografiaNasa') && (
                <>
                <LayerItem 
                  title="Oceanografia NASA (Clorofila-a & TSM)" 
                  icon={Waves} 
                  active={layers.oceanografiaNasa} 
                  onClick={() => toggleLayer('oceanografiaNasa')} 
                />
                {layers.oceanografiaNasa && (
                  <>
                    <div className="censo-theme-selector animate-fade-in" style={{ marginTop: '4px', marginBottom: '4px' }}>
                      <div className="censo-theme-label">Variável Oceanográfica (ZEE / AGC):</div>
                      <div className="censo-theme-buttons">
                        <button
                          className={`censo-theme-btn ${oceanSubtheme === 'clorofila' ? 'active' : ''}`}
                          onClick={() => selectOceanSubtheme('clorofila')}
                          title="Concentração de Clorofila-a — NASA VIIRS NOAA-21 (1 km)"
                        >
                          <Sprout size={13} />
                          <span>Clorofila-a (VIIRS)</span>
                        </button>
                        <button
                          className={`censo-theme-btn ${oceanSubtheme === 'tsm' ? 'active' : ''}`}
                          onClick={() => selectOceanSubtheme('tsm')}
                          title="Temperatura da Superfície do Mar — NASA JPL GHRSST L4 MUR (1 km)"
                        >
                          <Thermometer size={13} />
                          <span>TSM 1 km (MUR)</span>
                        </button>
                      </div>
                    </div>
                    <div className="opacity-control-box animate-fade-in">
                      <div className="opacity-label-row">
                        <span>Transparência Oceanografia:</span>
                        <b>{Math.round((1 - (layers.oceanografiaNasaOpacity !== undefined ? layers.oceanografiaNasaOpacity : 0.85)) * 100)}%</b>
                      </div>
                      <input 
                        type="range" 
                        min="0.1" 
                        max="1" 
                        step="0.05" 
                        value={layers.oceanografiaNasaOpacity !== undefined ? layers.oceanografiaNasaOpacity : 0.85} 
                        onChange={(e) => setLayers(prev => ({ ...prev, oceanografiaNasaOpacity: parseFloat(e.target.value) }))}
                        className="opacity-slider"
                      />
                    </div>
                  </>
                )}
                </>
                )}
                {isLayerVisible('biodiversidadeFauna') && (
                <>
                <LayerItem 
                  title={t.biodiversidadeFauna} 
                  icon={Bird} 
                  active={layers.biodiversidadeFauna} 
                  onClick={() => toggleLayer('biodiversidadeFauna')} 
                  downloadUrl="/downloads/shapefiles/biodiversidade_fauna_setores_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                {layers.biodiversidadeFauna && (
                  <div className="censo-theme-selector animate-fade-in" style={{ marginTop: '4px', marginBottom: '6px' }}>
                    <div className="censo-theme-label">Subtema de Biodiversidade:</div>
                    <div className="censo-theme-buttons">
                      <button
                        className={`censo-theme-btn ${faunaSubtheme === 'riqueza' ? 'active' : ''}`}
                        onClick={() => selectFaunaSubtheme('riqueza')}
                        title="Total de espécies de fauna catalogadas por setor (GBIF)"
                      >
                        <Bird size={14} />
                        <span>Riqueza Total</span>
                      </button>
                      <button
                        className={`censo-theme-btn ${faunaSubtheme === 'migratorias' ? 'active' : ''}`}
                        onClick={() => selectFaunaSubtheme('migratorias')}
                        title="Aves migratórias e espécies emblemáticas monitoradas por setor"
                      >
                        <Feather size={14} />
                        <span>Migratórias &amp; Embl.</span>
                      </button>
                    </div>
                  </div>
                )}
                </>
                )}
                {isLayerVisible('biomas') && (
                <LayerItem 
                  title={t.biomas} 
                  icon={Globe} 
                  active={layers.biomas} 
                  onClick={() => toggleLayer('biomas')} 
                  downloadUrl="/downloads/shapefiles/biomas_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('usoSolo') && (
                <>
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
                </>
                )}

                {isLayerVisible('queimadasFirms') && (
                <>
                <LayerItem 
                  title="Focos de Calor / Queimadas (NASA FIRMS 2025)" 
                  icon={Flame} 
                  active={layers.queimadasFirms} 
                  onClick={() => toggleLayer('queimadasFirms')} 
                />
                {layers.queimadasFirms && (
                  <div className="opacity-control-box animate-fade-in">
                    <div className="opacity-label-row">
                      <span>Transparência Focos de Calor:</span>
                      <b>{Math.round((1 - (layers.queimadasFirmsOpacity !== undefined ? layers.queimadasFirmsOpacity : 0.85)) * 100)}%</b>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1" 
                      step="0.05" 
                      value={layers.queimadasFirmsOpacity !== undefined ? layers.queimadasFirmsOpacity : 0.85} 
                      onChange={(e) => setLayers(prev => ({ ...prev, queimadasFirmsOpacity: parseFloat(e.target.value) }))}
                      className="opacity-slider"
                    />
                  </div>
                )}
                </>
                )}
              </div>
            )}
          </div>
          )}

          {/* 6. Meio Físico & Clima */}
          {hasVisibleLayers(['geologia', 'pedologiaSolos', 'recursosMinerais', 'hipsometria', 'hillshade', 'batimetria', 'precipitacao', 'temperaturaMedia', 'climaKoppen', 'raiosNasa', 'baciasHidrograficas', 'hidrografiaLinhas', 'hidrografiaPoligonos']) && (
          <div className="layer-group">
            {renderGroupHeader('Meio Físico & Clima', 'meioFisicoClima', ['geologia', 'pedologiaSolos', 'recursosMinerais', 'hipsometria', 'hillshade', 'batimetria', 'precipitacao', 'temperaturaMedia', 'climaKoppen', 'raiosNasa', 'baciasHidrograficas', 'hidrografiaLinhas', 'hidrografiaPoligonos'])}
            {expandedGroups.meioFisicoClima && (
              <div className="group-items animate-fade-in">
                {isLayerVisible('geologia') && (
                <LayerItem 
                  title={t.geologia} 
                  icon={Gem} 
                  active={layers.geologia} 
                  onClick={() => toggleLayer('geologia')} 
                  downloadUrl="/downloads/shapefiles/geologia_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}
                {isLayerVisible('pedologiaSolos') && (
                <>
                <LayerItem 
                  title={t.pedologiaSolos} 
                  icon={Sprout} 
                  active={layers.pedologiaSolos} 
                  onClick={() => toggleLayer('pedologiaSolos')} 
                />
                {layers.pedologiaSolos && (
                  <>
                    <div className="censo-theme-selector animate-fade-in" style={{ marginTop: '4px', marginBottom: '4px' }}>
                      <div className="censo-theme-label">Propriedade do Solo (SoilGrids 250 m):</div>
                      <div className="censo-theme-buttons">
                        <button
                          className={`censo-theme-btn ${solosSubtheme === 'wrb' ? 'active' : ''}`}
                          onClick={() => selectSolosSubtheme('wrb')}
                          title="Classes de Solo WRB (Acrissolos, Fluvissolos, Gleissolos etc.)"
                        >
                          <Layers size={13} />
                          <span>Classes WRB</span>
                        </button>
                        <button
                          className={`censo-theme-btn ${solosSubtheme === 'soc' ? 'active' : ''}`}
                          onClick={() => selectSolosSubtheme('soc')}
                          title="Carbono Orgânico do Solo (0–5 cm, g/kg)"
                        >
                          <Sprout size={13} />
                          <span>Carbono Org.</span>
                        </button>
                        <button
                          className={`censo-theme-btn ${solosSubtheme === 'ph' ? 'active' : ''}`}
                          onClick={() => selectSolosSubtheme('ph')}
                          title="pH do Solo em H₂O (0–5 cm)"
                        >
                          <FlaskConical size={13} />
                          <span>pH (H₂O)</span>
                        </button>
                      </div>
                    </div>
                    <div className="opacity-control-box animate-fade-in">
                      <div className="opacity-label-row">
                        <span>{t.transparenciaSolos}</span>
                        <b>{Math.round((1 - (layers.pedologiaSolosOpacity !== undefined ? layers.pedologiaSolosOpacity : 0.85)) * 100)}%</b>
                      </div>
                      <input 
                        type="range" 
                        min="0.1" 
                        max="1" 
                        step="0.05" 
                        value={layers.pedologiaSolosOpacity !== undefined ? layers.pedologiaSolosOpacity : 0.85} 
                        onChange={(e) => setLayers(prev => ({ ...prev, pedologiaSolosOpacity: parseFloat(e.target.value) }))}
                        className="opacity-slider"
                      />
                    </div>
                  </>
                )}
                </>
                )}
                {isLayerVisible('recursosMinerais') && (
                <LayerItem 
                  title={t.recursosMinerais} 
                  icon={Gem} 
                  active={layers.recursosMinerais} 
                  onClick={() => toggleLayer('recursosMinerais')} 
                  downloadUrl="/downloads/shapefiles/recursos_minerais_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}

                {/* Subgrupo de Relevo */}
                {hasVisibleLayers(['hipsometria', 'hillshade', 'batimetria']) && (
                <div className="sub-layer-group" style={{ marginTop: '0.5rem' }}>
                  {renderGroupHeader(t.relevo, 'relevoGroup', ['hipsometria', 'hillshade', 'batimetria'], true)}
                  {expandedGroups.relevoGroup && (
                    <div className="group-items animate-fade-in" style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', marginLeft: '0.5rem' }}>
                      {isLayerVisible('hipsometria') && (
                      <>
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
                      </>
                      )}
                      {isLayerVisible('hillshade') && (
                      <>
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
                      </>
                      )}
                      {isLayerVisible('batimetria') && (
                      <>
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
                      </>
                      )}
                    </div>
                  )}
                </div>
                )}

                {isLayerVisible('precipitacao') && (
                <>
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
                </>
                )}

                {isLayerVisible('temperaturaMedia') && (
                <>
                <LayerItem 
                  title={t.temperaturaMedia} 
                  icon={Thermometer} 
                  active={layers.temperaturaMedia} 
                  onClick={() => toggleLayer('temperaturaMedia')} 
                />
                {layers.temperaturaMedia && (
                  <div className="opacity-control-box animate-fade-in">
                    <div className="opacity-label-row">
                      <span>{t.transparenciaTemperatura}</span>
                      <b>{Math.round((1 - (layers.temperaturaMediaOpacity !== undefined ? layers.temperaturaMediaOpacity : 0.85)) * 100)}%</b>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1" 
                      step="0.05" 
                      value={layers.temperaturaMediaOpacity !== undefined ? layers.temperaturaMediaOpacity : 0.85} 
                      onChange={(e) => setLayers(prev => ({ ...prev, temperaturaMediaOpacity: parseFloat(e.target.value) }))}
                      className="opacity-slider"
                    />
                  </div>
                )}
                </>
                )}

                {isLayerVisible('climaKoppen') && (
                <LayerItem 
                  title={t.climaKoppen} 
                  icon={Sun} 
                  active={layers.climaKoppen} 
                  onClick={() => toggleLayer('climaKoppen')} 
                  downloadUrl="/downloads/shapefiles/clima_koppen_geiger_shp.zip"
                  downloadTitle={t.baixarShapefile}
                />
                )}

                {isLayerVisible('raiosNasa') && (
                <>
                <LayerItem 
                  title="Densidade de Raios (NASA TRMM LIS)" 
                  icon={Zap} 
                  active={layers.raiosNasa} 
                  onClick={() => toggleLayer('raiosNasa')} 
                />
                {layers.raiosNasa && (
                  <div className="opacity-control-box animate-fade-in">
                    <div className="opacity-label-row">
                      <span>Transparência Densidade de Raios:</span>
                      <b>{Math.round((1 - (layers.raiosNasaOpacity !== undefined ? layers.raiosNasaOpacity : 0.85)) * 100)}%</b>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1" 
                      step="0.05" 
                      value={layers.raiosNasaOpacity !== undefined ? layers.raiosNasaOpacity : 0.85} 
                      onChange={(e) => setLayers(prev => ({ ...prev, raiosNasaOpacity: parseFloat(e.target.value) }))}
                      className="opacity-slider"
                    />
                  </div>
                )}
                </>
                )}

                {/* Subgrupo de Hidrografia Oficial */}
                {hasVisibleLayers(['baciasHidrograficas', 'hidrografiaLinhas', 'hidrografiaPoligonos']) && (
                <div className="sub-layer-group" style={{ marginTop: '0.5rem' }}>
                  {renderGroupHeader(t.hidrografia, 'hidrografiaGroup', ['baciasHidrograficas', 'hidrografiaLinhas', 'hidrografiaPoligonos'], true)}
                  {expandedGroups.hidrografiaGroup && (
                    <div className="group-items animate-fade-in" style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', marginLeft: '0.5rem' }}>
                      {isLayerVisible('baciasHidrograficas') && (
                      <LayerItem 
                        title={t.baciasHidrograficas} 
                        icon={Droplets} 
                        active={layers.baciasHidrograficas} 
                        onClick={() => toggleLayer('baciasHidrograficas')} 
                        downloadUrl="/downloads/shapefiles/bacias_hidrograficas_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      )}
                      {isLayerVisible('hidrografiaLinhas') && (
                      <LayerItem 
                        title={t.hidrografiaLinhas} 
                        icon={Waves} 
                        active={layers.hidrografiaLinhas} 
                        onClick={() => toggleLayer('hidrografiaLinhas')} 
                        downloadUrl="/downloads/shapefiles/hidrografia_linhas_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      )}
                      {isLayerVisible('hidrografiaPoligonos') && (
                      <LayerItem 
                        title={t.hidrografiaPoligonos} 
                        icon={Droplet} 
                        active={layers.hidrografiaPoligonos} 
                        onClick={() => toggleLayer('hidrografiaPoligonos')} 
                        downloadUrl="/downloads/shapefiles/hidrografia_poligonos_shp.zip"
                        downloadTitle={t.baixarShapefile}
                      />
                      )}
                    </div>
                  )}
                </div>
                )}
              </div>
            )}
          </div>
          )}

          {/* 7. Riscos Naturais */}
          {hasVisibleLayers(['riscoFL','riscoUF','riscoCF','riscoEH','riscoWF','riscoDG','riscoEQ','riscoTS','riscoLS']) && (
          <div className="layer-group">
            {renderGroupHeader('Riscos Naturais', 'riscosGroup', ['riscoFL','riscoUF','riscoCF','riscoEH','riscoWF','riscoDG','riscoEQ','riscoTS','riscoLS'])}
            {expandedGroups.riscosGroup && (
              <div className="group-items animate-fade-in">
                {isLayerVisible('riscoFL') && <LayerItem title="Enchente Fluvial"   icon={Waves}         active={layers.riscoFL} onClick={() => toggleLayer('riscoFL')} />}
                {isLayerVisible('riscoUF') && <LayerItem title="Enchente Urbana"    icon={Building}      active={layers.riscoUF} onClick={() => toggleLayer('riscoUF')} />}
                {isLayerVisible('riscoCF') && <LayerItem title="Enchente Costeira"  icon={Waves}         active={layers.riscoCF} onClick={() => toggleLayer('riscoCF')} />}
                {isLayerVisible('riscoEH') && <LayerItem title="Calor Extremo"      icon={Sun}           active={layers.riscoEH} onClick={() => toggleLayer('riscoEH')} />}
                {isLayerVisible('riscoWF') && <LayerItem title="Incêndio Florestal" icon={Flame}         active={layers.riscoWF} onClick={() => toggleLayer('riscoWF')} />}
                {isLayerVisible('riscoDG') && <LayerItem title="Escassez Hídrica"   icon={Droplets}      active={layers.riscoDG} onClick={() => toggleLayer('riscoDG')} />}
                {isLayerVisible('riscoEQ') && <LayerItem title="Terremoto"          icon={AlertTriangle} active={layers.riscoEQ} onClick={() => toggleLayer('riscoEQ')} />}
                {isLayerVisible('riscoTS') && <LayerItem title="Tsunami"            icon={Waves}         active={layers.riscoTS} onClick={() => toggleLayer('riscoTS')} />}
                {isLayerVisible('riscoLS') && <LayerItem title="Deslizamento"       icon={Mountain}      active={layers.riscoLS} onClick={() => toggleLayer('riscoLS')} />}
              </div>
            )}
          </div>
          )}

          {/* 8. Acervo Histórico & Satélites */}
          {hasVisibleLayers(['sateliteHistorico', 'cartasHistoricas', 'planosLocais', 'imperiosPrecoloniais', 'guerraIndependencia']) && (
          <div className="layer-group">
            {renderGroupHeader('Acervo Histórico & Satélites', 'acervoHistorico', ['sateliteHistorico', 'cartasHistoricas', 'planosLocais', 'imperiosPrecoloniais', 'guerraIndependencia'])}
            {expandedGroups.acervoHistorico && (
              <div className="group-items animate-fade-in">
                {hasVisibleLayers(['sateliteHistorico', 'cartasHistoricas', 'planosLocais']) && (
                <button
                  type="button"
                  className={`swipe-sidebar-toggle ${swipeMode ? 'active' : ''}`}
                  onClick={toggleSwipeMode}
                  title="Arraste uma cortina vertical no mapa para comparar camadas históricas com a imagem atual"
                >
                  <Columns size={14} />
                  <span>{swipeMode ? 'Cortina Ativa (Antes ↔ Hoje)' : 'Modo Cortina (Antes ↔ Hoje)'}</span>
                </button>
                )}
                {isLayerVisible('sateliteHistorico') && (
                <>
                <LayerItem
                  title="Satélite Histórico (1972 / 1986 / 2014)"
                  icon={Globe}
                  active={layers.sateliteHistorico}
                  onClick={() => toggleLayer('sateliteHistorico')}
                />
                {layers.sateliteHistorico && (
                  <>
                    <div className="censo-theme-selector animate-fade-in" style={{ marginTop: '4px', marginBottom: '4px' }}>
                      <div className="censo-theme-label">Época do Mosaico Ortorretificado:</div>
                      <div className="censo-theme-buttons">
                        <button
                          className={`censo-theme-btn ${sateliteHistoricoYear === '1972' ? 'active' : ''}`}
                          onClick={() => selectSateliteHistoricoYear('1972')}
                          title="NASA/USGS Landsat 1 MSS (Nov 1972, pré-independência · Falsa-Cor IR)"
                        >
                          <Calendar size={13} />
                          <span>1972 · Landsat 1</span>
                        </button>
                        <button
                          className={`censo-theme-btn ${sateliteHistoricoYear === '1986' ? 'active' : ''}`}
                          onClick={() => selectSateliteHistoricoYear('1986')}
                          title="NASA/USGS Landsat 5 TM (1985–1986 · Cor Verdadeira RGB 30 m)"
                        >
                          <Calendar size={13} />
                          <span>1986 · Landsat 5</span>
                        </button>
                        <button
                          className={`censo-theme-btn ${sateliteHistoricoYear === '2014' ? 'active' : ''}`}
                          onClick={() => selectSateliteHistoricoYear('2014')}
                          title="Esri World Imagery Wayback (20/02/2014 · Alta Resolução < 1 m)"
                        >
                          <Calendar size={13} />
                          <span>2014 · Wayback</span>
                        </button>
                      </div>
                    </div>
                    <div className="opacity-control-box animate-fade-in">
                      <div className="opacity-label-row">
                        <span>Transparência Satélite Histórico:</span>
                        <b>{Math.round((1 - (layers.sateliteHistoricoOpacity !== undefined ? layers.sateliteHistoricoOpacity : 1.0)) * 100)}%</b>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1"
                        step="0.05"
                        value={layers.sateliteHistoricoOpacity !== undefined ? layers.sateliteHistoricoOpacity : 1.0}
                        onChange={(e) => setLayers(prev => ({ ...prev, sateliteHistoricoOpacity: parseFloat(e.target.value) }))}
                        className="opacity-slider"
                      />
                    </div>
                  </>
                )}
                </>
                )}

                {isLayerVisible('cartasHistoricas') && (
                <>
                <LayerItem
                  title="Cartas Históricas (Séc. XVII – 1980s · 11 cartas)"
                  icon={MapIcon}
                  active={layers.cartasHistoricas}
                  onClick={() => toggleLayer('cartasHistoricas')}
                />
                {layers.cartasHistoricas && (
                  <>
                    <div className="censo-theme-selector animate-fade-in" style={{ marginTop: '4px', marginBottom: '4px' }}>
                      <div className="censo-theme-label">Linha do Tempo Cartográfica (HiDPI):</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                        <button
                          type="button"
                          className="censo-theme-btn"
                          style={{ padding: '5px 7px', flex: '0 0 auto' }}
                          onClick={() => stepCartaHistorica(-1)}
                          title="Carta anterior"
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <select
                          value={cartaHistoricaId}
                          onChange={(e) => selectCartaHistorica(e.target.value)}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            padding: '5px 6px',
                            fontSize: '0.75rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color)',
                            background: 'var(--bg-card)',
                            color: 'var(--text-main)',
                            cursor: 'pointer'
                          }}
                        >
                          {HISTORICAL_CHARTS_CATALOG.map((c) => (
                            <option key={c.id} value={c.id}>{c.label}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="censo-theme-btn"
                          style={{ padding: '5px 7px', flex: '0 0 auto' }}
                          onClick={() => stepCartaHistorica(1)}
                          title="Próxima carta"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="opacity-control-box animate-fade-in">
                      <div className="opacity-label-row">
                        <span>Transparência Carta Histórica:</span>
                        <b>{Math.round((1 - (layers.cartasHistoricasOpacity !== undefined ? layers.cartasHistoricasOpacity : 0.90)) * 100)}%</b>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1"
                        step="0.05"
                        value={layers.cartasHistoricasOpacity !== undefined ? layers.cartasHistoricasOpacity : 0.90}
                        onChange={(e) => setLayers(prev => ({ ...prev, cartasHistoricasOpacity: parseFloat(e.target.value) }))}
                        className="opacity-slider"
                      />
                    </div>
                  </>
                )}
                </>
                )}

                {isLayerVisible('planosLocais') && (
                <>
                <LayerItem
                  title="Planos Portuários & Urbanos (6 cartas · 1920–1955)"
                  icon={Anchor}
                  active={layers.planosLocais}
                  onClick={togglePlanosLocais}
                />
                {layers.planosLocais && (
                  <>
                    <div className="censo-theme-selector animate-fade-in" style={{ marginTop: '4px', marginBottom: '4px' }}>
                      <div className="censo-theme-label">Carta de Detalhe (zoom automático):</div>
                      <div className="censo-theme-buttons">
                        {LOCAL_PLANS_CATALOG.map((pl) => (
                          <button
                            key={pl.id}
                            className={`censo-theme-btn ${planoLocalId === pl.id ? 'active' : ''}`}
                            onClick={() => selectPlanoLocal(pl.id)}
                            title={`${pl.title} — ${pl.source}`}
                          >
                            <Compass size={13} />
                            <span>{pl.shortLabel}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="opacity-control-box animate-fade-in">
                      <div className="opacity-label-row">
                        <span>Transparência Plano Local:</span>
                        <b>{Math.round((1 - (layers.planosLocaisOpacity !== undefined ? layers.planosLocaisOpacity : 0.92)) * 100)}%</b>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1"
                        step="0.05"
                        value={layers.planosLocaisOpacity !== undefined ? layers.planosLocaisOpacity : 0.92}
                        onChange={(e) => setLayers(prev => ({ ...prev, planosLocaisOpacity: parseFloat(e.target.value) }))}
                        className="opacity-slider"
                      />
                    </div>
                  </>
                )}
                </>
                )}

                {isLayerVisible('imperiosPrecoloniais') && (
                <LayerItem
                  title="Reinos Pré-Coloniais (Mali & Kaabu)"
                  icon={Landmark}
                  active={layers.imperiosPrecoloniais}
                  onClick={() => toggleLayer('imperiosPrecoloniais')}
                />
                )}
                {isLayerVisible('guerraIndependencia') && (
                <>
                <LayerItem
                  title="Guerra de Independência (1963–1974)"
                  icon={Flag}
                  active={layers.guerraIndependencia}
                  onClick={() => toggleLayer('guerraIndependencia')}
                />
                {layers.guerraIndependencia && (
                  <div className="censo-theme-selector animate-fade-in" style={{ marginTop: '4px', marginBottom: '4px' }}>
                    <div className="censo-theme-label">Fase das Áreas Libertadas (PAIGC):</div>
                    <div className="censo-theme-buttons">
                      <button
                        className={`censo-theme-btn ${guerraFase === 'evolucao' ? 'active' : ''}`}
                        onClick={() => selectGuerraFase('evolucao')}
                        title="Exibir simultaneamente todas as fases de expansão (1969, 1970–73, 1974 e controlo português)"
                      >
                        <Calendar size={12} />
                        <span>Evolução 69–74</span>
                      </button>
                      <button
                        className={`censo-theme-btn ${guerraFase === '1969' ? 'active' : ''}`}
                        onClick={() => selectGuerraFase('1969')}
                        title="Situação territorial até 1969 (60,9% sob controlo/influência do PAIGC)"
                      >
                        <Calendar size={12} />
                        <span>Até 1969 (61%)</span>
                      </button>
                      <button
                        className={`censo-theme-btn ${guerraFase === '1973' ? 'active' : ''}`}
                        onClick={() => selectGuerraFase('1973')}
                        title="Situação na Proclamação da Independência em Madina do Boé (Set/1973 · 71,3% PAIGC)"
                      >
                        <Calendar size={12} />
                        <span>1973 · Boé (71%)</span>
                      </button>
                      <button
                        className={`censo-theme-btn ${guerraFase === '1974' ? 'active' : ''}`}
                        onClick={() => selectGuerraFase('1974')}
                        title="Situação final em 1974 (74,7% PAIGC vs 25,3% Portugal)"
                      >
                        <Calendar size={12} />
                        <span>1974 Final (75%)</span>
                      </button>
                    </div>
                  </div>
                )}
                </>
                )}
              </div>
            )}
          </div>
          )}

          {/* Download de Dados (Shapefile Master Package + Central de Dados Abertos) */}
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
            <button
              type="button"
              className="btn-sidebar-3d"
              style={{ marginTop: '0.5rem' }}
              onClick={() => navigate('/dados')}
              title="Pesquisar bases, baixar GeoJSON/SHP e copiar URLs para QGIS"
            >
              <Database size={15} color="var(--secondary)" />
              <span>Catálogo de Dados &amp; QGIS</span>
            </button>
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

      <main ref={mapContainerElRef} className={`map-container ${layers.precipitacao && showTemporalBar ? 'temporal-open' : ''}`}>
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
          center={activeProfile.defaultView?.center || center} 
          zoom={activeProfile.defaultView?.zoom || 8} 
          zoomControl={false}
          className={layers.luzesNoturnas && nightDimMap ? 'map-night-mode' : ''}
        >
          {/* Inicialização da Hierarquia de Panes do Leaflet */}
          <MapPanesSetup />
          <MapNightModeSync active={layers.luzesNoturnas && nightDimMap} />
          <MapPopup3DHandler onOpen3D={openModel3D} />
          <MapFlyToHandler target={flyToTarget} />
          <MapSwipeClipController active={swipeMode && hasAnyHistoricalActive} position={swipePercent} />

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

          {/* Overlay Raster de Manguezais / Tarrafes (Global Mangrove Watch v3.0 — 2020) */}
          {layers.manguezais && (
            <ImageOverlay
              url={assetUrl('/dados/manguezais_gmw2020.png')}
              bounds={[[10.651333, -16.897556], [12.686444, -13.634667]]}
              opacity={layers.manguezaisOpacity !== undefined ? layers.manguezaisOpacity : 0.85}
              zIndex={352}
            />
          )}

          {/* Overlay Raster de Esforço Pesqueiro Aparente na ZEE e AGC (Global Fishing Watch 2025) */}
          {layers.esforcoPesqueiro && (
            <ImageOverlay
              url={assetUrl('/dados/esforco_pesqueiro_gfw.png')}
              bounds={[[8.805000, -20.165000], [12.335000, -15.555000]]}
              opacity={layers.esforcoPesqueiroOpacity !== undefined ? layers.esforcoPesqueiroOpacity : 0.90}
              zIndex={351}
            />
          )}

          {/* Overlay Raster de Potencial Solar Fotovoltaico (Global Solar Atlas / Solargis 2025) */}
          {layers.potencialSolar && (
            <ImageOverlay
              url={assetUrl('/dados/potencial_solar_gsa.png')}
              bounds={[[10.850458, -16.727259], [12.696238, -13.624878]]}
              opacity={layers.potencialSolarOpacity !== undefined ? layers.potencialSolarOpacity : 0.85}
              zIndex={347}
            />
          )}

          {/* Overlay Raster de Potencial Eólico a 100 m (Global Wind Atlas v3) */}
          {layers.potencialEolico && (
            <ImageOverlay
              url={assetUrl('/dados/potencial_eolico_gwa.png')}
              bounds={[[10.65125, -16.89875], [12.68625, -13.63375]]}
              opacity={layers.potencialEolicoOpacity !== undefined ? layers.potencialEolicoOpacity : 0.85}
              zIndex={348}
            />
          )}

          {/* Overlay Raster de Pedologia e Solos (ISRIC SoilGrids 2.0 · 250 m — 3 subtemas) */}
          {layers.pedologiaSolos && (
            <ImageOverlay
              key={`solos-${solosSubtheme}`}
              url={assetUrl(
                solosSubtheme === 'soc'
                  ? '/dados/solos_soc_soilgrids.png'
                  : solosSubtheme === 'ph'
                    ? '/dados/solos_ph_soilgrids.png'
                    : '/dados/solos_wrb_soilgrids.png'
              )}
              bounds={
                solosSubtheme === 'wrb'
                  ? [[10.859259, -16.717967], [12.687074, -13.633325]]
                  : [[10.859517, -16.718856], [12.688483, -13.633901]]
              }
              opacity={layers.pedologiaSolosOpacity !== undefined ? layers.pedologiaSolosOpacity : 0.85}
              zIndex={349}
            />
          )}

          {/* Overlay Raster de Temperatura Média Anual (WorldClim v2.1) */}
          {layers.temperaturaMedia && (
            <ImageOverlay
              url={assetUrl('/dados/temperatura_media_worldclim.png')}
              bounds={[[10.850458, -16.727259], [12.696238, -13.624878]]}
              opacity={layers.temperaturaMediaOpacity !== undefined ? layers.temperaturaMediaOpacity : 0.85}
              zIndex={344}
            />
          )}

          {/* Overlay Raster de Densidade Populacional 100 m (WorldPop 2026) */}
          {layers.densidadePopulacional && (
            <ImageOverlay
              url={assetUrl('/dados/densidade_populacional_worldpop.png')}
              bounds={[[10.864167, -16.715001], [12.686667, -13.634167]]}
              opacity={layers.densidadePopulacionalOpacity !== undefined ? layers.densidadePopulacionalOpacity : 0.85}
              zIndex={353}
            />
          )}

          {/* Overlay Raster de Mancha Urbana e Edificações (GHSL 2025 · 100 m) */}
          {layers.manchaUrbana && (
            <ImageOverlay
              url={assetUrl('/dados/mancha_urbana_ghsl2025.png')}
              bounds={[[10.850458, -16.727259], [12.696238, -13.624878]]}
              opacity={layers.manchaUrbanaOpacity !== undefined ? layers.manchaUrbanaOpacity : 0.85}
              zIndex={354}
            />
          )}

          {/* Overlay Raster de Manchas Linguísticas Suaves (ETH Zurich GREG + Glottolog 5.x) */}
          {layers.geografiaLinguistica && (
            <ImageOverlay
              url={assetUrl('/dados/geografia_linguistica_manchas.png')}
              bounds={[[10.850458, -16.727259], [12.696238, -13.624878]]}
              opacity={layers.geografiaLinguisticaOpacity !== undefined ? layers.geografiaLinguisticaOpacity : 0.85}
              zIndex={355}
            />
          )}

          {/* Overlay Satélite Histórico Ortorretificado (Pirâmide XYZ HiDPI: 1972 Landsat 1 / 1986 Landsat 5 / 2014 Esri Wayback) */}
          {layers.sateliteHistorico && (sateliteHistoricoYear === '1972' || sateliteHistoricoYear === '1986') && (
            <TileLayer
              key={`sat-hist-tiles-${sateliteHistoricoYear}`}
              pane="historicalSwipePane"
              url={assetUrl(sateliteHistoricoYear === '1972' ? '/dados/tiles/landsat_1972/{z}/{x}/{y}.webp' : '/dados/tiles/landsat_1986/{z}/{x}/{y}.webp')}
              bounds={[[10.80, -16.80], [12.70, -13.60]]}
              minZoom={6}
              maxNativeZoom={11}
              maxZoom={16}
              opacity={layers.sateliteHistoricoOpacity !== undefined ? layers.sateliteHistoricoOpacity : 1.0}
              zIndex={336}
              errorTileUrl="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
            />
          )}
          {layers.sateliteHistorico && sateliteHistoricoYear === '2014' && (
            <TileLayer
              key="sat-hist-wayback-2014"
              pane="historicalSwipePane"
              url="https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/10/{z}/{y}/{x}"
              attribution="Esri World Imagery Wayback (20/02/2014)"
              maxZoom={19}
              opacity={layers.sateliteHistoricoOpacity !== undefined ? layers.sateliteHistoricoOpacity : 1.0}
              zIndex={335}
            />
          )}

          {/* Overlay Cartas Históricas Georreferenciadas (Pirâmides XYZ HiDPI: 11 cartas · Séc. XVII – 1980s) */}
          {layers.cartasHistoricas && activeCartaHistorica && (
            <TileLayer
              key={`carta-hist-tiles-${activeCartaHistorica.id}`}
              pane="historicalSwipePane"
              url={assetUrl(activeCartaHistorica.path)}
              bounds={activeCartaHistorica.bounds}
              minZoom={activeCartaHistorica.minZoom}
              maxNativeZoom={activeCartaHistorica.maxNativeZoom}
              maxZoom={16}
              opacity={layers.cartasHistoricasOpacity !== undefined ? layers.cartasHistoricasOpacity : 0.90}
              zIndex={338}
              errorTileUrl="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
            />
          )}

          {/* Overlay Planos Hidrográficos & Urbanos Locais (Pirâmides XYZ HiDPI: 6 cartas · 1920–1955) */}
          {layers.planosLocais && activePlanoLocal && (
            <TileLayer
              key={`plano-local-tiles-${activePlanoLocal.id}`}
              pane="historicalSwipePane"
              url={assetUrl(activePlanoLocal.path)}
              bounds={activePlanoLocal.bounds}
              minZoom={activePlanoLocal.minZoom}
              maxNativeZoom={activePlanoLocal.maxNativeZoom}
              maxZoom={18}
              opacity={layers.planosLocaisOpacity !== undefined ? layers.planosLocaisOpacity : 0.92}
              zIndex={339}
              errorTileUrl="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
            />
          )}

          {/* Overlay Raster de Luzes Noturnas (NASA Black Marble / VIIRS) */}
          {layers.luzesNoturnas && (
            <ImageOverlay
              url={assetUrl('/dados/luzes_noturnas_viirs.png')}
              bounds={[[10.780458, -16.797259], [12.766238, -13.554878]]}
              opacity={layers.luzesNoturnasOpacity !== undefined ? layers.luzesNoturnasOpacity : 0.95}
              zIndex={360}
              className="viirs-night-overlay"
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

          {/* Overlay Raster: Oceanografia NASA (Clorofila-a VIIRS & TSM MUR 1 km) */}
          {layers.oceanografiaNasa && (
            <ImageOverlay
              key={`ocean-nasa-${oceanSubtheme}`}
              url={assetUrl(oceanSubtheme === 'clorofila' ? '/dados/ocean_clorofila_nasa.png' : '/dados/ocean_tsm_mur_nasa.png')}
              bounds={[[9.5, -19.6], [13.0, -14.8]]}
              opacity={layers.oceanografiaNasaOpacity !== undefined ? layers.oceanografiaNasaOpacity : 0.85}
              zIndex={343}
            />
          )}

          {/* Overlay Raster: Focos de Calor e Queimadas (NASA FIRMS VIIRS 375 m - 2025) */}
          {layers.queimadasFirms && (
            <ImageOverlay
              url={assetUrl('/dados/queimadas_firms_viirs.png')}
              bounds={[[10.85, -16.75], [12.69, -13.62]]}
              opacity={layers.queimadasFirmsOpacity !== undefined ? layers.queimadasFirmsOpacity : 0.85}
              zIndex={346}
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

          {/* Overlay Raster: Climatologia de Descargas Atmosféricas (NASA TRMM LIS) */}
          {layers.raiosNasa && (
            <ImageOverlay
              url={assetUrl('/dados/raios_nasa_lis.png')}
              bounds={[[10.80, -16.80], [12.70, -13.60]]}
              opacity={layers.raiosNasaOpacity !== undefined ? layers.raiosNasaOpacity : 0.85}
              zIndex={347}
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

          {/* Camada Vetorial de Zonas Climáticas (Köppen-Geiger / WorldClim v2.1) */}
          {layers.climaKoppen && geoData.climaKoppen && (
            <GeoJSON 
              key="clima-koppen"
              data={geoData.climaKoppen} 
              style={estiloClimaKoppen} 
              onEachFeature={onEachClimaKoppen} 
            />
          )}

          {/* Camada Pontual de Recursos Minerais Estratégicos (USGS / LNEG-DGGM) */}
          {layers.recursosMinerais && geoData.recursosMinerais && (
            <GeoJSON 
              key="recursos-minerais"
              pane="infraPointsPane"
              data={geoData.recursosMinerais} 
              pointToLayer={pointToLayerRecursoMineral}
              onEachFeature={onEachRecursoMineral} 
            />
          )}

          {/* Polígonos interativos transparentes de Geografia Linguística para popup ao clicar nas manchas */}
          {layers.geografiaLinguistica && geoData.geografiaLinguistica && (
            <GeoJSON 
              key="linguistica-manchas"
              data={geoData.geografiaLinguistica} 
              style={estiloLinguistica}
              onEachFeature={onEachLinguistica} 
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

          {/* Bloco E: Estrutura Socioeconômica & Inclusão Regional (INE-GB) */}
          {layers.economiaRegional && geoData.economiaRegional && (
            <GeoJSON
              key={`economia-${economiaTheme}`}
              data={geoData.economiaRegional}
              style={estiloEconomia}
              onEachFeature={onEachEconomia}
            />
          )}

          {/* Religião por Região (INE-GB III RGPH 2009 — Quadro nº 7) */}
          {layers.religiaoRegioes && geoData.religiaoRegioes && (
            <GeoJSON
              key={`religiao-${religiaoSubtheme}`}
              data={geoData.religiaoRegioes}
              style={estiloReligiao}
              onEachFeature={onEachReligiao}
            />
          )}

          {/* Reinos Pré-Coloniais: Império do Mali (c. 1300) & Confederação de Kaabu (c. 1537–1867) */}
          {layers.imperiosPrecoloniais && geoData.imperiosPrecoloniais && (
            <>
              <GeoJSON
                key="imperios-precoloniais-poly"
                data={geoData.imperiosPrecoloniais}
                filter={(feature) => feature.geometry.type !== 'Point'}
                style={estiloImperioPrecolonial}
                onEachFeature={onEachImperioPrecolonial}
              />
              <GeoJSON
                key={`imperios-precoloniais-pts-${showLabels}`}
                pane="infraPointsPane"
                data={geoData.imperiosPrecoloniais}
                filter={(feature) => feature.geometry.type === 'Point'}
                pointToLayer={(feature, latlng) => {
                  const isCap = feature?.properties?.tipo === 'capital_kaabu';
                  return L.circleMarker(latlng, {
                    radius: isCap ? 9 : 6,
                    fillColor: isCap ? '#991b1b' : '#d97706',
                    color: isCap ? '#fde047' : '#ffffff',
                    weight: isCap ? 2.5 : 1.8,
                    opacity: 1,
                    fillOpacity: 0.95,
                  });
                }}
                onEachFeature={onEachImperioPrecolonial}
              />
            </>
          )}

          {/* Guerra de Independência da Guiné-Bissau (1963–1974): Áreas Libertadas & Marcos Históricos */}
          {layers.guerraIndependencia && geoData.guerraIndependencia && (
            <>
              <GeoJSON
                key={`guerra-indep-poly-${guerraFase}`}
                data={geoData.guerraIndependencia}
                filter={(feature) => feature.geometry.type !== 'Point'}
                style={estiloGuerraIndependencia}
                onEachFeature={onEachGuerraIndependencia}
              />
              <GeoJSON
                key={`guerra-indep-pts-${guerraFase}-${showLabels}`}
                pane="infraPointsPane"
                data={geoData.guerraIndependencia}
                filter={(feature) => {
                  if (feature.geometry.type !== 'Point') return false;
                  const ano = Number(feature?.properties?.ano || 0);
                  if (guerraFase === '1969') return ano <= 1969;
                  return true;
                }}
                pointToLayer={(feature, latlng) => {
                  const isDestaque = Boolean(feature?.properties?.destaque);
                  return L.circleMarker(latlng, {
                    radius: isDestaque ? 8.5 : 6,
                    fillColor: isDestaque ? '#991b1b' : '#dc2626',
                    color: isDestaque ? '#fde047' : '#ffffff',
                    weight: isDestaque ? 2.6 : 1.8,
                    opacity: 1,
                    fillOpacity: 0.96,
                  });
                }}
                onEachFeature={onEachGuerraIndependencia}
              />
            </>
          )}

          {/* Camada Coroplética: Biodiversidade & Fauna por Setor (GBIF — 2 subtemas) */}
          {layers.biodiversidadeFauna && geoData.biodiversidadeFauna && (
            <GeoJSON 
              key={`biodiv-fauna-${faunaSubtheme}`}
              data={geoData.biodiversidadeFauna} 
              style={estiloBiodiversidadeFauna} 
              onEachFeature={onEachBiodiversidadeFauna} 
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
          {/* Limites Marítimos (Águas Interiores, 12 MN, 24 MN, ZEE 200 NM, AGC e Plataforma Estendida) */}
          {layers.limitesMaritimos && geoData.limitesMaritimos && (
            <GeoJSON 
              key="limites-maritimos"
              pane="maritimePane"
              data={geoData.limitesMaritimos} 
              style={estiloLimitesMaritimos} 
              onEachFeature={onEachLimiteMaritimo} 
            />
          )}

          {/* Grandes Ecossistemas Marinhos (LME - Corrente das Canárias & Corrente da Guiné) */}
          {layers.ecossistemasMarinhosLme && geoData.ecossistemasMarinhosLme && (
            <GeoJSON
              key="ecossistemas-marinhos-lme"
              pane="maritimePane"
              data={geoData.ecossistemasMarinhosLme}
              style={estiloLME}
              onEachFeature={onEachLME}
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

          {/* Patrimônio Mundial UNESCO (2025), Reserva da Biosfera & Sítios Ramsar */}
          {layers.patrimonioUnescoRamsar && geoData.patrimonioUnescoRamsar && (
            <GeoJSON 
              key="patrimonio-unesco-ramsar"
              data={geoData.patrimonioUnescoRamsar} 
              style={estiloPatrimonioUnescoRamsar} 
              onEachFeature={onEachPatrimonioUnescoRamsar} 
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

          {/* Cabo Submarino de Fibra Ótica (ACE — TeleGeography v3) */}
          {layers.caboSubmarinoAce && geoData.caboSubmarinoAce && (
            <GeoJSON
              key="cabo-submarino-ace"
              pane="roadsPane"
              data={geoData.caboSubmarinoAce}
              style={estiloCaboSubmarino}
              pointToLayer={pointToLayerCaboSubmarino}
              onEachFeature={onEachCaboSubmarino}
            />
          )}

          {/* Rede Elétrica de Alta Tensão OMVG (225 kV), Média Tensão e Subestações */}
          {layers.redeEletricaOmvg && geoData.redeEletricaOmvg && (
            <GeoJSON
              key="rede-eletrica-omvg"
              pane="roadsPane"
              data={geoData.redeEletricaOmvg}
              style={estiloRedeEletrica}
              pointToLayer={pointToLayerRedeEletrica}
              onEachFeature={onEachRedeEletrica}
            />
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

        {/* Botão flutuante rápido para ativar o Modo Cortina quando houver camada histórica ativa */}
        {hasAnyHistoricalActive && !swipeMode && (
          <button
            type="button"
            className="swipe-quick-pill animate-fade-in"
            onClick={toggleSwipeMode}
            title="Comparar camada histórica com o mapa atual usando cortina deslizante"
          >
            <Columns size={15} />
            <span>Comparar com Cortina (Antes ↔ Hoje)</span>
          </button>
        )}

        {/* Interface Interativa do Modo Cortina (Split / Swipe) */}
        {swipeMode && hasAnyHistoricalActive && (
          <div className="swipe-overlay-layer">
            <div className="swipe-top-badges animate-fade-in">
              <span className="swipe-badge-left">{activeHistoricalSwipeLabel}</span>
              <span className="swipe-badge-sep">↔</span>
              <span className="swipe-badge-right">Hoje · Mapa Base</span>
              <button
                type="button"
                className="swipe-close-btn"
                onClick={() => setSwipeMode(false)}
                title="Desativar Modo Cortina"
                aria-label="Desativar Modo Cortina"
              >
                <X size={14} />
              </button>
            </div>
            <div
              className="swipe-divider-track"
              style={{ left: `${swipePercent}%` }}
              onPointerDown={handleSwipePointerDown}
              onPointerMove={handleSwipePointerMove}
              onPointerUp={handleSwipePointerUp}
              onPointerCancel={handleSwipePointerUp}
              role="slider"
              aria-label="Divisor do Modo Cortina"
              aria-valuemin={4}
              aria-valuemax={96}
              aria-valuenow={Math.round(swipePercent)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setSwipePercent(p => Math.max(4, p - 3));
                if (e.key === 'ArrowRight') setSwipePercent(p => Math.min(96, p + 3));
              }}
            >
              <div className="swipe-divider-line" />
              <div className="swipe-handle" title="Arraste para os lados para comparar">
                <ChevronLeft size={16} strokeWidth={2.6} />
                <ChevronRight size={16} strokeWidth={2.6} />
              </div>
            </div>
          </div>
        )}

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

            {layers.economiaRegional && (
              <div className="legend-group censo-legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '6px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <TrendingUp size={14} color="var(--primary)" />
                  <span>{economiaThemes[economiaTheme]?.label}</span>
                </div>
                {economiaThemes[economiaTheme]?.intervals.map((item, idx) => (
                  <div key={idx} className="legend-item" style={{ marginLeft: '4px', fontSize: '0.75rem', marginBottom: '3px' }}>
                    <span className="legend-symbol" style={{ backgroundColor: item.color, border: '1px solid rgba(0,0,0,0.2)' }}></span>
                    {item.label}
                  </div>
                ))}
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px', marginLeft: '4px' }}>
                  Fonte: {economiaThemes[economiaTheme]?.source}
                </div>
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

            {/* Legenda de Limites Marítimos */}
            {layers.limitesMaritimos && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Zonas Marítimas UNCLOS (VLIZ Marine Regions)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(6, 182, 212, 0.22)', border: '2px solid #0891b2' }}></span>
                  Águas Interiores (13.688 km²)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(59, 130, 246, 0.22)', border: '2px solid #1d4ed8' }}></span>
                  Mar Territorial — 12 MN (6.160 km²)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(99, 102, 241, 0.18)', border: '2px dashed #4f46e5' }}></span>
                  Zona Contígua — 24 MN (5.574 km²)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(2, 132, 199, 0.15)', border: '2px dashed #0369a1' }}></span>
                  ZEE — 200 MN (106.870 km²)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(20, 184, 166, 0.22)', border: '2px dashed #0f766e' }}></span>
                  Zona Conjunta GB / Senegal — AGC (63.460 km²)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(139, 92, 246, 0.16)', border: '2px dotted #7c3aed' }}></span>
                  Plataforma Estendida — CLCS (69.658 km²)
                </div>
              </div>
            )}

            {layers.ecossistemasMarinhosLme && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Grandes Ecossistemas Marinhos (LME)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(56, 189, 248, 0.25)', border: '2px dashed #0284c7' }}></span>
                  Corrente das Canárias (Canary Current)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(16, 185, 129, 0.25)', border: '2px dashed #059669' }}></span>
                  Corrente da Guiné (Guinea Current)
                </div>
              </div>
            )}

            {/* Legenda de Patrimônio Mundial UNESCO (2025) & Sítios Ramsar */}
            {layers.patrimonioUnescoRamsar && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Patrimônio UNESCO &amp; Sítios Ramsar
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(245, 158, 11, 0.35)', border: '2px solid #b45309' }}></span>
                  Patrimônio Mundial UNESCO 2025 (Bijagós — Omatí Minhô)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(139, 92, 246, 0.14)', border: '2px dashed #6d28d9' }}></span>
                  Reserva da Biosfera UNESCO &amp; Ramsar nº 2198 (Bijagós)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(6, 182, 212, 0.32)', border: '2px solid #0e7490' }}></span>
                  Sítios Ramsar (Cufada, Cacheu, Wendu Tcham)
                </div>
              </div>
            )}

            {/* Legenda de Manguezais (Global Mangrove Watch v3.0 — 2020) */}
            {layers.manguezais && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Manguezais / Tarrafes (GMW v3.0 · 2020)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#047654', border: '1px solid #064e3b' }}></span>
                  Extensão de Manguezais (2.673,8 km² · 267.381 ha)
                </div>
              </div>
            )}

            {/* Legenda de Esforço Pesqueiro Aparente (Global Fishing Watch 2025) */}
            {layers.esforcoPesqueiro && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Esforço Pesqueiro AIS — ZEE &amp; AGC (GFW 2025)</span>
                </div>
                <div
                  className="continuous-gradient-bar"
                  style={{ background: 'linear-gradient(to right, #0c4a6e 0%, #06b6d4 25%, #4ade80 55%, #facc15 78%, #f97316 92%, #fffae6 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>Baixo</span>
                  <span>Moderado</span>
                  <span>≥ 86 h/cél. (283 mil h)</span>
                </div>
              </div>
            )}

            {/* Legenda de Biodiversidade & Fauna por Setor (GBIF) */}
            {layers.biodiversidadeFauna && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  {faunaSubtheme === 'migratorias'
                    ? 'Aves Migratórias & Fauna Emblemática (GBIF)'
                    : 'Riqueza de Espécies de Fauna por Setor (GBIF)'}
                </div>
                {(faunaSubtheme === 'migratorias'
                  ? [
                      ['#0f766e', '≥ 14 espécies-chave (Santuário prioritário)'],
                      ['#0284c7', '10 – 13 espécies-chave (Corredor principal)'],
                      ['#38bdf8', '6 – 9 espécies-chave (Alta presença)'],
                      ['#bae6fd', '2 – 5 espécies-chave (Presença moderada)'],
                      ['#f0f9ff', '0 – 1 espécie-chave catalogada'],
                    ]
                  : [
                      ['#065f46', '≥ 280 espécies catalogadas'],
                      ['#059669', '200 – 279 espécies'],
                      ['#34d399', '120 – 199 espécies'],
                      ['#a7f3d0', '50 – 119 espécies'],
                      ['#ecfdf5', '< 50 espécies catalogadas'],
                    ]
                ).map(([bg, label], idx) => (
                  <div key={idx} className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                    <span className="legend-symbol" style={{ backgroundColor: bg, border: '1px solid #334155' }}></span>
                    {label}
                  </div>
                ))}
              </div>
            )}

            {/* Legendas Fase 3: Pedologia (SoilGrids 250 m), Temperatura (WorldClim), Köppen-Geiger e Recursos Minerais */}
            {layers.pedologiaSolos && (
              solosSubtheme === 'wrb' ? (
                <div className="legend-group" style={{ marginBottom: '8px' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                    Classes de Solo WRB (ISRIC SoilGrids 250 m)
                  </div>
                  {[
                    ['#d97706', 'Acrissolos (37,4% — planaltos/caju)'],
                    ['#0e7490', 'Fluvissolos (27,2% — estuários/mangues)'],
                    ['#78716c', 'Leptossolos (11,4% — solos rasos/Boé)'],
                    ['#0284c7', 'Gleissolos (10,8% — várzeas/bolanhas)'],
                    ['#ca8a04', 'Luvissolos (8,5% — planícies férteis)'],
                    ['#a16207', 'Cambissolos / Vertissolos / Outros (4,7%)'],
                  ].map(([bg, label], idx) => (
                    <div key={idx} className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: bg, border: '1px solid #334155' }}></span>
                      {label}
                    </div>
                  ))}
                </div>
              ) : solosSubtheme === 'soc' ? (
                <div className="legend-group continuous-legend-group">
                  <div className="continuous-legend-header">
                    <span>Carbono Orgânico do Solo 0–5 cm (SoilGrids)</span>
                  </div>
                  <div
                    className="continuous-gradient-bar"
                    style={{ background: 'linear-gradient(to right, #fef3c7 0%, #d9b382 25%, #84a98c 50%, #35724d 75%, #1c3826 100%)' }}
                  ></div>
                  <div className="continuous-gradient-labels">
                    <span>15 g/kg</span>
                    <span>40 g/kg</span>
                    <span>≥ 65 g/kg</span>
                  </div>
                </div>
              ) : (
                <div className="legend-group continuous-legend-group">
                  <div className="continuous-legend-header">
                    <span>pH do Solo em H₂O 0–5 cm (SoilGrids)</span>
                  </div>
                  <div
                    className="continuous-gradient-bar"
                    style={{ background: 'linear-gradient(to right, #dc2626 0%, #f97316 30%, #facc15 60%, #84cc16 85%, #16a34a 100%)' }}
                  ></div>
                  <div className="continuous-gradient-labels">
                    <span>≤ 4,8 (Ácido)</span>
                    <span>5,5</span>
                    <span>≥ 6,0</span>
                  </div>
                </div>
              )
            )}

            {layers.recursosMinerais && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Recursos Minerais (USGS / LNEG-DGGM)
                </div>
                {[
                  ['#059669', 'Fosfato (Farim — Saliquinhé)'],
                  ['#b91c1c', 'Bauxita & Gálio (Platôs de Boé)'],
                  ['#334155', 'Areias Pesadas — Ti/Zr (Varela / Nhiquim)'],
                  ['#ca8a04', 'Anomalias Auríferas / Metais (Gabu / Leste)'],
                ].map(([bg, label], idx) => (
                  <div key={idx} className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                    <span className="legend-symbol" style={{ backgroundColor: bg, border: '1.5px solid #ffffff', boxShadow: '0 0 0 1px ' + bg, transform: 'rotate(45deg)', width: '10px', height: '10px', marginRight: '8px' }}></span>
                    {label}
                  </div>
                ))}
              </div>
            )}

            {layers.temperaturaMedia && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Temperatura Média Anual (WorldClim v2.1)</span>
                </div>
                <div
                  className="continuous-gradient-bar"
                  style={{ background: 'linear-gradient(to right, #fef9c3 0%, #fde047 25%, #fb923c 50%, #ea580c 75%, #991b1b 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>25,8 °C</span>
                  <span>27,0 °C</span>
                  <span>28,2 °C</span>
                </div>
              </div>
            )}

            {layers.climaKoppen && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Zonas Climáticas Köppen-Geiger (WorldClim v2.1)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(245, 158, 11, 0.38)', border: '1.5px solid #b45309' }}></span>
                  Aw — Tropical de Savana (~98%)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(2, 132, 199, 0.48)', border: '1.5px solid #0369a1' }}></span>
                  Am — Tropical Monçônico (Sul / Tombali)
                </div>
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

            {/* Legenda de Gradiente Contínuo: Focos de Calor (NASA FIRMS VIIRS 2025) */}
            {layers.queimadasFirms && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Focos de Calor / Queimadas (NASA FIRMS · VIIRS 2025)</span>
                </div>
                <div 
                  className="continuous-gradient-bar" 
                  style={{ background: 'linear-gradient(to right, #fef08a 0%, #fb923c 25%, #ef4444 55%, #b91c1c 80%, #7f1d1d 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>Baixa</span>
                  <span>Moderada</span>
                  <span>Alta</span>
                  <span>Muito Alta (10.603 focos)</span>
                </div>
              </div>
            )}

            {/* Legenda de Gradiente Contínuo: Oceanografia NASA (Clorofila-a & TSM) */}
            {layers.oceanografiaNasa && oceanSubtheme === 'clorofila' && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Clorofila-a (NASA VIIRS NOAA-21 · mg/m³)</span>
                </div>
                <div
                  className="continuous-gradient-bar"
                  style={{ background: 'linear-gradient(to right, #0c4a6e 0%, #06b6d4 25%, #10b981 50%, #eab308 75%, #dc2626 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>0,15</span>
                  <span>0,45</span>
                  <span>1,3</span>
                  <span>4,0</span>
                  <span>≥ 12 mg/m³</span>
                </div>
              </div>
            )}

            {layers.oceanografiaNasa && oceanSubtheme === 'tsm' && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Temp. da Superfície do Mar (NASA JPL MUR 1 km)</span>
                </div>
                <div
                  className="continuous-gradient-bar"
                  style={{ background: 'linear-gradient(to right, #1d4ed8 0%, #06b6d4 25%, #fde047 50%, #f97316 75%, #dc2626 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>26,5 °C</span>
                  <span>27,0 °C</span>
                  <span>27,5 °C</span>
                  <span>28,0 °C</span>
                  <span>28,5 °C+</span>
                </div>
              </div>
            )}

            {/* Legenda de Gradiente Contínuo: Densidade de Raios (NASA TRMM LIS) */}
            {layers.raiosNasa && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Densidade de Raios (NASA TRMM LIS Climatologia)</span>
                </div>
                <div
                  className="continuous-gradient-bar"
                  style={{ background: 'linear-gradient(to right, #312e81 0%, #7c3aed 25%, #ec4899 50%, #f59e0b 75%, #fef08a 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>0</span>
                  <span>15</span>
                  <span>30</span>
                  <span>45 raios/km²/ano</span>
                </div>
              </div>
            )}

            {/* Legendas de Energia e Conectividade Moderna */}
            {layers.potencialSolar && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Potencial Solar PVOUT (GSA 2025)</span>
                </div>
                <div
                  className="continuous-gradient-bar"
                  style={{ background: 'linear-gradient(to right, #fef08a 0%, #fdba74 25%, #f97316 50%, #dc2626 75%, #7f1d1d 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>1.585</span>
                  <span>1.635</span>
                  <span>1.685 kWh/kWp/ano</span>
                </div>
              </div>
            )}

            {layers.potencialEolico && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Velocidade do Vento a 100 m (GWA v3)</span>
                </div>
                <div
                  className="continuous-gradient-bar"
                  style={{ background: 'linear-gradient(to right, #e0f2fe 0%, #7dd3fc 25%, #0ea5e9 50%, #2563eb 75%, #4c1d95 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>3,5 m/s</span>
                  <span>4,8 m/s</span>
                  <span>6,0 m/s</span>
                </div>
              </div>
            )}

            {layers.redeEletricaOmvg && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Rede Elétrica (OMVG / EAGB / Banco Mundial)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span style={{ display: 'inline-block', width: '22px', height: '3.5px', backgroundColor: '#ea580c', borderRadius: '2px', marginRight: '6px' }}></span>
                  Linha de Alta Tensão OMVG (225 kV)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span style={{ display: 'inline-block', width: '22px', height: '0', borderTop: '2.5px dashed #f59e0b', marginRight: '6px' }}></span>
                  Linha Regional Média Tensão (10–30 kV)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#d97706', border: '1.5px solid #ffffff', boxShadow: '0 0 0 1px #d97706' }}></span>
                  Subestação OMVG (225/30 kV)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#eab308', borderRadius: '50%', border: '1.5px solid #ffffff', boxShadow: '0 0 0 1px #ca8a04' }}></span>
                  Usina Solar (Bissorã) / Central EAGB
                </div>
              </div>
            )}

            {layers.caboSubmarinoAce && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Cabo Submarino ACE (TeleGeography)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span style={{ display: 'inline-block', width: '22px', height: '0', borderTop: '3px dashed #0284c7', marginRight: '6px' }}></span>
                  Rota Fibra Ótica ACE (17.000 km)
                </div>
                <div className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#0284c7', borderRadius: '50%', border: '2px solid #ffffff', boxShadow: '0 0 0 1px #0284c7' }}></span>
                  Estação de Pouso de Suro (Guiné-Bissau)
                </div>
              </div>
            )}

            {/* Legendas Fase 4: Dinâmica Humana, Urbanização e Cultura */}
            {layers.luzesNoturnas && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Luzes Noturnas (NASA Black Marble / VIIRS)</span>
                </div>
                <div
                  className="continuous-gradient-bar"
                  style={{ background: 'linear-gradient(to right, #0f172a 0%, #78350f 25%, #d97706 50%, #facc15 78%, #fffff5 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>Baixa radiância</span>
                  <span>Centros locais</span>
                  <span>Núcleo urbano</span>
                </div>
              </div>
            )}

            {layers.densidadePopulacional && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Densidade Populacional 100 m (WorldPop 2026)</span>
                </div>
                <div
                  className="continuous-gradient-bar"
                  style={{ background: 'linear-gradient(to right, #581c87 0%, #c026d3 28%, #ef4444 55%, #f97316 80%, #fef08a 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>1 hab/ha</span>
                  <span>25 hab/ha</span>
                  <span>≥ 120 hab/ha</span>
                </div>
              </div>
            )}

            {layers.manchaUrbana && (
              <div className="legend-group continuous-legend-group">
                <div className="continuous-legend-header">
                  <span>Mancha Urbana / Edificações (GHSL 2025 · 102,8 km²)</span>
                </div>
                <div
                  className="continuous-gradient-bar"
                  style={{ background: 'linear-gradient(to right, #fdba74 0%, #f97316 35%, #dc2626 70%, #7f1d1d 100%)' }}
                ></div>
                <div className="continuous-gradient-labels">
                  <span>Disperso</span>
                  <span>Vilas</span>
                  <span>Urbano denso</span>
                </div>
              </div>
            )}

            {layers.geografiaLinguistica && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Distribuição Linguística — Famílias (GREG / Glottolog)
                </div>
                {[
                  ['radial-gradient(circle, rgba(124,58,237,0.95) 20%, rgba(124,58,237,0.25) 85%)', 'Oficial & Língua Franca (Português / Kriyol · polos urbanos + Língua Gestual em Bissau)'],
                  ['rgba(15, 118, 110, 0.82)', 'Família Atlântico-Congo (Balanta, Fula, Papel, Bijagó, Manjaco...)'],
                  ['rgba(217, 119, 6, 0.82)', 'Família Mandê (Mandinga — centro-norte e leste)'],
                ].map(([bg, label], idx) => (
                  <div key={idx} className="legend-item" style={{ marginLeft: '8px', fontSize: '0.73rem', marginBottom: '2px' }}>
                    <span className="legend-symbol" style={{ background: bg, border: '1px solid #334155' }}></span>
                    {label}
                  </div>
                ))}
              </div>
            )}

            {/* Legenda de Satélite Histórico Ortorretificado */}
            {layers.sateliteHistorico && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  {sateliteHistoricoYear === '1972' && 'Satélite Histórico · 1972 (NASA/USGS Landsat 1 MSS)'}
                  {sateliteHistoricoYear === '1986' && 'Satélite Histórico · 1985–1986 (NASA/USGS Landsat 5 TM)'}
                  {sateliteHistoricoYear === '2014' && 'Satélite Histórico · 20/02/2014 (Esri World Imagery Wayback)'}
                </div>
                {sateliteHistoricoYear === '1972' && (
                  <>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: '#b91c1c', border: '1px solid #334155' }}></span>
                      <span>Vegetação densa / Manguezais (Infravermelho)</span>
                    </div>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: '#67e8f9', border: '1px solid #334155' }}></span>
                      <span>Solo exposto / Áreas urbanas / Savana seca</span>
                    </div>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem' }}>
                      <span className="legend-symbol" style={{ backgroundColor: '#1e3a8a', border: '1px solid #334155' }}></span>
                      <span>Estuários, rios e águas costeiras (Nov 1972 · 0% nuvens)</span>
                    </div>
                  </>
                )}
                {sateliteHistoricoYear === '1986' && (
                  <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem' }}>
                    <span className="legend-symbol" style={{ background: 'linear-gradient(135deg, #166534 0%, #a16207 55%, #0369a1 100%)', border: '1px solid #334155' }}></span>
                    <span>Cor verdadeira RGB · 30 m (Jan–Abr 1986 · 0% nuvens)</span>
                  </div>
                )}
                {sateliteHistoricoYear === '2014' && (
                  <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem' }}>
                    <span className="legend-symbol" style={{ background: 'linear-gradient(135deg, #14532d 0%, #ca8a04 55%, #0284c7 100%)', border: '1px solid #334155' }}></span>
                    <span>Alta resolução (&lt; 1 m) · Release 10 (20/02/2014)</span>
                  </div>
                )}
              </div>
            )}

            {/* Legenda de Cartas Históricas Georreferenciadas */}
            {layers.cartasHistoricas && activeCartaHistorica && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  {activeCartaHistorica.title}
                </div>
                <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#d6c5a3', border: '1px solid #785a32' }}></span>
                  <span>{activeCartaHistorica.source}</span>
                </div>
              </div>
            )}

            {/* Legenda de Planos Portuários e Urbanos Locais */}
            {layers.planosLocais && activePlanoLocal && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  {activePlanoLocal.title}
                </div>
                <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#bfdbfe', border: '1px solid #1d4ed8' }}></span>
                  <span>{activePlanoLocal.source}</span>
                </div>
              </div>
            )}

            {/* Legenda de Religião por Região (INE-GB RGPH 2009) */}
            {layers.religiaoRegioes && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  {religiaoSubtheme === 'predominante' && 'Religião Predominante (INE-GB RGPH 2009)'}
                  {religiaoSubtheme === 'muculmana' && 'População Muçulmana % (RGPH 2009)'}
                  {religiaoSubtheme === 'crista' && 'População Cristã % (RGPH 2009)'}
                  {religiaoSubtheme === 'animista' && 'Religiões Tradicionais / Animista % (RGPH 2009)'}
                </div>
                {religiaoSubtheme === 'predominante' && [
                  ['#065f46', 'Maioria Muçulmana forte (Gabú 86,5% · Bafatá 77,1%)'],
                  ['#10b981', 'Pluralidade Muçulmana (Quinara, Tombali, Oio: 42–46%)'],
                  ['#2563eb', 'Pluralidade Cristã (Bissau 40,2% · Bolama 30,7%)'],
                  ['#d97706', 'Pluralidade Animista / Tradicional (Biombo 40,1% · Cacheu 34,0%)'],
                ].map(([bg, label], idx) => (
                  <div key={idx} className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                    <span className="legend-symbol" style={{ backgroundColor: bg, border: '1px solid #1e293b' }}></span>
                    <span>{label}</span>
                  </div>
                ))}
                {religiaoSubtheme === 'muculmana' && [
                  ['#065f46', '≥ 75% (Gabú, Bafatá)'],
                  ['#059669', '45 – 74% (Quinara)'],
                  ['#34d399', '30 – 44% (Tombali, Oio, Bissau)'],
                  ['#a7f3d0', '14 – 29% (Bolama, Cacheu)'],
                  ['#ecfdf5', '< 14% (Biombo · 6,3%)'],
                ].map(([bg, label], idx) => (
                  <div key={idx} className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                    <span className="legend-symbol" style={{ backgroundColor: bg, border: '1px solid #1e293b' }}></span>
                    <span>{label}</span>
                  </div>
                ))}
                {religiaoSubtheme === 'crista' && [
                  ['#1e3a8a', '≥ 35% (Bissau · 40,2%)'],
                  ['#2563eb', '28 – 34% (Bolama, Cacheu, Biombo)'],
                  ['#60a5fa', '18 – 27% (Quinara)'],
                  ['#bfdbfe', '10 – 17% (Oio, Tombali)'],
                  ['#eff6ff', '< 10% (Bafatá, Gabú)'],
                ].map(([bg, label], idx) => (
                  <div key={idx} className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                    <span className="legend-symbol" style={{ backgroundColor: bg, border: '1px solid #1e293b' }}></span>
                    <span>{label}</span>
                  </div>
                ))}
                {religiaoSubtheme === 'animista' && [
                  ['#92400e', '≥ 35% (Biombo · 40,1%)'],
                  ['#d97706', '25 – 34% (Cacheu · 34,0%)'],
                  ['#f59e0b', '15 – 24% (Bolama, Tombali, Oio)'],
                  ['#fde68a', '5 – 14% (Bissau, Quinara)'],
                  ['#fffbeb', '< 5% (Bafatá 3,9% · Gabú 0,3%)'],
                ].map(([bg, label], idx) => (
                  <div key={idx} className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                    <span className="legend-symbol" style={{ backgroundColor: bg, border: '1px solid #1e293b' }}></span>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Legenda de Reinos Pré-Coloniais (Mali & Kaabu) */}
            {layers.imperiosPrecoloniais && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Reinos Pré-Coloniais (Reconstrução Historiográfica)
                </div>
                <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(234, 179, 8, 0.28)', border: '2px dashed #a16207' }}></span>
                  <span>Império do Mali (auge ~1300–1400 · historical-basemaps)</span>
                </div>
                <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: 'rgba(220, 38, 38, 0.28)', border: '2px dashed #991b1b' }}></span>
                  <span>Império / Confederação de Kaabu (c. 1537–1867 · fronteiras fluidas)</span>
                </div>
                <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#991b1b', borderRadius: '50%', border: '2px solid #fde047' }}></span>
                  <span>Kansala (Capital Imperial · Batalha de 1867)</span>
                </div>
                <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#d97706', borderRadius: '50%', border: '1.5px solid #ffffff', boxShadow: '0 0 0 1px #b45309' }}></span>
                  <span>Províncias históricas (kabilolu) &amp; entrepostos de Kaabu</span>
                </div>
              </div>
            )}

            {/* Legenda: Guerra de Independência da Guiné-Bissau (1963–1974) */}
            {layers.guerraIndependencia && (
              <div className="legend-group" style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: '4px', color: 'var(--text-main)' }}>
                  Guerra de Independência (1963–1974)
                </div>
                {guerraFase === 'evolucao' && (
                  <>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(220, 38, 38, 0.72)', border: '1px solid #7f1d1d' }}></span>
                      <span>PAIGC — Áreas libertadas até 1969 (60,9%)</span>
                    </div>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(249, 115, 22, 0.72)', border: '1px solid #9a3412' }}></span>
                      <span>PAIGC — Avanço 1970–1973 (+10,4% · acum. 71,3%)</span>
                    </div>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(234, 179, 8, 0.75)', border: '1px solid #854d0e' }}></span>
                      <span>PAIGC — Avanço final 1974 (+3,4% · total 74,7%)</span>
                    </div>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '3px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(37, 99, 235, 0.65)', border: '1px solid #1e3a8a' }}></span>
                      <span>Controlo Português em 1974 (25,3% · cidades, eixos e Bijagós)</span>
                    </div>
                  </>
                )}
                {guerraFase === '1969' && (
                  <>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(220, 38, 38, 0.72)', border: '1px solid #7f1d1d' }}></span>
                      <span>PAIGC — Zonas libertadas até 1969 (60,9%)</span>
                    </div>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '3px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(37, 99, 235, 0.65)', border: '1px solid #1e3a8a' }}></span>
                      <span>Áreas ainda sob controlo português em 1969 (39,1%)</span>
                    </div>
                  </>
                )}
                {guerraFase === '1973' && (
                  <>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(220, 38, 38, 0.72)', border: '1px solid #7f1d1d' }}></span>
                      <span>PAIGC — Consolidado desde 1969 (60,9%)</span>
                    </div>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(249, 115, 22, 0.72)', border: '1px solid #9a3412' }}></span>
                      <span>PAIGC — Expansão 1970–1973 (total 71,3% em Set/1973)</span>
                    </div>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '3px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(37, 99, 235, 0.65)', border: '1px solid #1e3a8a' }}></span>
                      <span>Controlo Português em 1973 (28,7%)</span>
                    </div>
                  </>
                )}
                {guerraFase === '1974' && (
                  <>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(220, 38, 38, 0.72)', border: '1px solid #7f1d1d' }}></span>
                      <span>Território Libertado pelo PAIGC em 1974 (74,7%)</span>
                    </div>
                    <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '3px' }}>
                      <span className="legend-symbol" style={{ backgroundColor: 'rgba(37, 99, 235, 0.65)', border: '1px solid #1e3a8a' }}></span>
                      <span>Controlo Português em 1974 (25,3% · cidades, eixos e Bijagós)</span>
                    </div>
                  </>
                )}
                <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '2px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#991b1b', borderRadius: '50%', border: '2px solid #fde047' }}></span>
                  <span>Marcos decisivos (Tite 1963 · Madina do Boé 24/09/1973)</span>
                </div>
                <div className="legend-item" style={{ marginLeft: '6px', fontSize: '0.73rem', marginBottom: '3px' }}>
                  <span className="legend-symbol" style={{ backgroundColor: '#dc2626', borderRadius: '50%', border: '1.5px solid #ffffff', boxShadow: '0 0 0 1px #991b1b' }}></span>
                  <span>Outros marcos (Pindjiguiti, Como, Morés, Chéché, Guileje)</span>
                </div>
                <div style={{ marginLeft: '6px', fontSize: '0.67rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
                  <em>Reconstrução histórica das zonas de controlo e influência em guerra de guerrilha; não representa fronteiras militares rígidas.</em>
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
            {(!layers.pais && (!layers.regioes || layers.censo || layers.economiaRegional || layers.religiaoRegioes) && !layers.setores && !layers.limitesMaritimos && !layers.censo && !layers.economiaRegional && !layers.religiaoRegioes && !layers.governo && !layers.saude && !layers.educacao && !layers.cultura && !layers.esportes && !layers.unidadesConservacao && !layers.patrimonioUnescoRamsar && !layers.manguezais && !layers.esforcoPesqueiro && !layers.biodiversidadeFauna && !layers.biomas && !layers.geologia && !layers.pedologiaSolos && !layers.recursosMinerais && !layers.temperaturaMedia && !layers.climaKoppen && !layers.raiosNasa && !layers.usoSolo && !layers.queimadasFirms && !layers.hipsometria && !layers.hillshade && !layers.batimetria && !layers.ecossistemasMarinhosLme && !layers.oceanografiaNasa && !layers.precipitacao && !layers.baciasHidrograficas && !layers.hidrografiaLinhas && !layers.hidrografiaPoligonos && !layers.aeroportos && !layers.portos && !layers.rodoviasPrincipais && !layers.rodoviasSecundarias && !layers.rodoviasTerciarias && !layers.potencialSolar && !layers.potencialEolico && !layers.redeEletricaOmvg && !layers.caboSubmarinoAce && !layers.luzesNoturnas && !layers.densidadePopulacional && !layers.manchaUrbana && !layers.geografiaLinguistica && !layers.sateliteHistorico && !layers.cartasHistoricas && !layers.planosLocais && !layers.imperiosPrecoloniais && !layers.guerraIndependencia && !layers.riscoFL && !layers.riscoUF && !layers.riscoCF && !layers.riscoEH && !layers.riscoWF && !layers.riscoDG && !layers.riscoEQ && !layers.riscoTS && !layers.riscoLS) && (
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
