import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Search,
  Copy,
  Check,
  Map as MapIcon,
  Database,
  Layers,
  Globe,
  ExternalLink,
  Box,
  Compass,
} from 'lucide-react';
import { OPEN_DATA_DATASETS, XYZ_TILES_SERVICES } from '../data/portalCatalog';
import { assetUrl, absoluteAssetUrl } from '../utils/assetUrl';
import './DadosAbertos.css';

const CATEGORIES = [
  'Todas',
  'Território & História',
  'Meio Físico & Clima',
  'Mar, Costas & Bijagós',
  'Biodiversidade & Riscos',
  'População & Cultura',
  'Economia & Infraestrutura',
];

const DadosAbertos = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todas');
  const [copiedId, setCopiedId] = useState(null);

  const filteredDatasets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return OPEN_DATA_DATASETS.filter((ds) => {
      const catOk = activeCategory === 'Todas' || ds.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        ds.title.toLowerCase().includes(q) ||
        ds.category.toLowerCase().includes(q) ||
        ds.source.toLowerCase().includes(q) ||
        ds.format.toLowerCase().includes(q)
      );
    });
  }, [search, activeCategory]);

  const handleCopy = async (id, relPath) => {
    const fullUrl = absoluteAssetUrl(relPath);
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      window.prompt('Copie o endereço para usar no QGIS / SIG:', fullUrl);
    }
  };

  return (
    <div className="dados-page">
      <header className="dados-topbar">
        <div className="container dados-topbar-inner">
          <div className="dados-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <img src={assetUrl('/logo_udesc.webp')} alt="UDESC" className="dados-logo" />
            <img src={assetUrl('/logo_geolab.webp')} alt="GeoLab" className="dados-logo" />
            <div className="dados-brand-text">
              <strong>GeoPortal Guiné-Bissau</strong>
              <span>Dados Abertos &amp; Interoperabilidade SIG</span>
            </div>
          </div>

          <nav className="dados-nav-actions">
            <button type="button" className="btn btn-outline dados-nav-btn" onClick={() => navigate('/')}>
              <ArrowLeft size={16} />
              <span>Portal Inicial</span>
            </button>
            <button type="button" className="btn btn-outline dados-nav-btn" onClick={() => navigate('/ar/linguistica')}>
              <Box size={16} />
              <span>3D / RA</span>
            </button>
            <button type="button" className="btn btn-primary dados-nav-btn" onClick={() => navigate('/mapa/completo')}>
              <MapIcon size={16} />
              <span>Explorador SIG</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="container dados-main">
        <section className="dados-hero">
          <div className="dados-hero-copy">
            <div className="dados-badge">
              <Database size={14} />
              <span>Infraestrutura de Dados Espaciais · WGS 84 / RFC 7946</span>
            </div>
            <h1>Dados Abertos, Downloads &amp; Conexão QGIS</h1>
            <p>
              Baixe camadas vetoriais em <strong>Shapefile (.zip)</strong> e <strong>GeoJSON</strong> ou conecte
              os endereços HTTP e pirâmides de tiles <strong>XYZ</strong> diretamente no QGIS, ArcGIS, R ou Python.
            </p>
          </div>

          <div className="dados-master-box">
            <div className="dados-master-label">Pacote Completo SIG</div>
            <div className="dados-master-title">Todas as Camadas Vetoriais (Shapefiles)</div>
            <p className="dados-master-desc">Arquivo único compactado para uso imediato em desktop SIG.</p>
            <a
              href={assetUrl('/downloads/shapefiles/guine_bissau_todas_camadas_shp.zip')}
              download
              className="btn btn-primary dados-master-btn"
            >
              <Download size={17} />
              <span>Baixar Pacote Master (.zip)</span>
            </a>
          </div>
        </section>

        {/* Guia rápido de conexão QGIS */}
        <section className="dados-qgis-guide">
          <div className="dados-qgis-title">
            <Compass size={18} color="var(--primary)" />
            <h2>Como conectar os dados diretamente no QGIS (sem precisar baixar)</h2>
          </div>
          <div className="dados-qgis-steps">
            <div className="qgis-step">
              <span className="qgis-step-num">1</span>
              <div>
                <strong>Copie o link da camada</strong>
                <p>Escolha uma base abaixo e clique em <em>“Copiar URL GeoJSON”</em> ou copie um serviço de <em>Tiles XYZ</em>.</p>
              </div>
            </div>
            <div className="qgis-step">
              <span className="qgis-step-num">2</span>
              <div>
                <strong>No QGIS: Camada → Adicionar Camada</strong>
                <p>Para vetores: <em>Camada Vetorial → Protocolo: HTTP(S) → colar URL</em>. Para cartas históricas: <em>Conexões XYZ</em>.</p>
              </div>
            </div>
            <div className="qgis-step">
              <span className="qgis-step-num">3</span>
              <div>
                <strong>Sistema de Referência e Créditos</strong>
                <p>Todas as camadas estão em <code>EPSG:4326 (WGS 84)</code> (tiles em <code>EPSG:3857</code>). Cite a fonte indicada em cada ficha.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Filtro e Busca */}
        <section className="dados-filter-bar">
          <div className="dados-search-wrap">
            <Search size={18} className="dados-search-icon" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar camada, tema, fonte (INE-GB, NASA, IBAP, OMVG) ou formato..."
              className="dados-search-input"
            />
          </div>
          <div className="dados-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`dados-pill ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Lista de Datasets */}
        <section>
          <div className="dados-section-head">
            <h2>Catálogo de Camadas ({filteredDatasets.length})</h2>
            <span>Links diretos para download e leitura via HTTP</span>
          </div>

          <div className="dados-grid">
            {filteredDatasets.map((ds) => (
              <article key={ds.id} className="dataset-card">
                <div className="dataset-card-top">
                  <span className="dataset-cat">{ds.category}</span>
                  <span className="dataset-fmt">{ds.format}</span>
                </div>
                <h3>{ds.title}</h3>
                <p className="dataset-source">
                  <strong>Fonte:</strong> {ds.source}
                </p>

                <div className="dataset-actions">
                  {ds.shp && (
                    <a href={assetUrl(ds.shp)} download className="ds-btn ds-btn-primary">
                      <Download size={14} />
                      <span>Shapefile (.zip)</span>
                    </a>
                  )}
                  <a href={assetUrl(ds.geojson)} download className="ds-btn ds-btn-outline">
                    <Download size={14} />
                    <span>{ds.geojson.endsWith('.json') ? 'Metadado JSON' : 'GeoJSON'}</span>
                  </a>
                  <button
                    type="button"
                    className="ds-btn ds-btn-outline"
                    onClick={() => handleCopy(ds.id, ds.geojson)}
                    title="Copiar URL pública para abrir via HTTP no QGIS / Python"
                  >
                    {copiedId === ds.id ? <Check size={14} color="#15803d" /> : <Copy size={14} />}
                    <span>{copiedId === ds.id ? 'Copiado!' : 'URL QGIS'}</span>
                  </button>
                  <button
                    type="button"
                    className="ds-btn ds-btn-ghost"
                    onClick={() => navigate(`/mapa/${ds.themeId}`)}
                    title="Abrir tema correspondente no WebGIS"
                  >
                    <ExternalLink size={14} />
                    <span>Ver no Mapa</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Serviços de Tiles Históricos XYZ */}
        <section className="dados-tiles-section">
          <div className="dados-section-head">
            <h2>Serviços de Tiles XYZ — Cartas Históricas &amp; Satélites Ortorretificados</h2>
            <span>Compatível com QGIS (XYZ Tiles), Leaflet e MapLibre</span>
          </div>

          <div className="dados-tiles-grid">
            {XYZ_TILES_SERVICES.map((tile) => (
              <div key={tile.id} className="tile-card">
                <div className="tile-card-head">
                  <Globe size={16} color="var(--primary)" />
                  <span className="dataset-fmt">{tile.format}</span>
                </div>
                <h4>{tile.title}</h4>
                <p className="dataset-source">{tile.source}</p>
                <div className="tile-url-row">
                  <code>{tile.urlTemplate}</code>
                  <button
                    type="button"
                    className="ds-btn ds-btn-outline"
                    onClick={() => handleCopy(tile.id, tile.urlTemplate)}
                  >
                    {copiedId === tile.id ? <Check size={14} color="#15803d" /> : <Copy size={14} />}
                    <span>{copiedId === tile.id ? 'Copiado' : 'Copiar URL XYZ'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default DadosAbertos;
