import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Landmark,
  Mountain,
  Waves,
  Trees,
  Users,
  Zap,
  Layers,
  Database,
  Box,
  Map as MapIcon,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { assetUrl } from '../utils/assetUrl';
import { PORTAL_THEMES, COMPLETE_EXPLORER_THEME } from '../data/portalCatalog';
import './Landing.css';

const THEME_ICONS = {
  Landmark,
  Mountain,
  Waves,
  Trees,
  Users,
  Zap,
  Layers,
};

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const Landing = () => {
  const navigate = useNavigate();
  const t = translations.pt;

  const scrollToCatalog = () => {
    const el = document.getElementById('eixos-tematicos');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="landing-wrapper"
      style={{ '--landing-bg-img': `url("${assetUrl('/guine_bg.webp')}")` }}
    >
      {/* Topo Institucional + Navegação do Portal */}
      <header className="landing-header animate-fade-in">
        <div className="container landing-header-inner">
          <div className="logos-container">
            <img src={assetUrl('/logo_udesc.webp')} alt="UDESC" className="logo-image" />
            <img src={assetUrl('/logo_geolab.webp')} alt="GeoLab" className="logo-image" />
          </div>

          <nav className="portal-top-nav">
            <button type="button" className="portal-nav-link" onClick={scrollToCatalog}>
              Mapas Temáticos
            </button>
            <button type="button" className="portal-nav-link" onClick={() => navigate('/dados')}>
              Dados &amp; QGIS
            </button>
            <button type="button" className="portal-nav-link" onClick={() => navigate('/ar/linguistica')}>
              Modelos 3D / RA
            </button>
            <button type="button" className="portal-nav-cta" onClick={() => navigate('/mapa/completo')}>
              <Layers size={15} />
              <span>SIG Completo</span>
            </button>
          </nav>

          <div className="flags-display" title="Parceria Internacional: Brasil - Guiné-Bissau">
            <img src="https://flagcdn.com/w80/br.png" alt="Brasil" className="flag-icon" />
            <span className="flags-separator">•</span>
            <img src="https://flagcdn.com/w80/gw.png" alt="Guiné-Bissau" className="flag-icon gw-flag" />
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="landing-hero-band">
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge animate-fade-in delay-100">
              <Compass size={15} />
              <span>{t.landing.parceriaBadge}</span>
            </div>

            <h1 className="hero-title animate-fade-in delay-200">
              {t.landing.tituloPrincipal} <br />
              <span>{t.landing.tituloDestaque}</span>
            </h1>

            <p className="hero-subtitle animate-fade-in delay-300">
              {t.landing.subtitulo}
            </p>

            <div className="action-buttons animate-fade-in delay-300">
              <button
                type="button"
                className="btn btn-primary"
                onClick={scrollToCatalog}
                style={{ padding: '0.9rem 1.6rem', fontSize: '1rem' }}
              >
                <span>Explorar Mapas Temáticos</span>
                <ArrowRight size={18} />
              </button>

              <button
                type="button"
                className="btn btn-outline hero-secondary-btn"
                onClick={() => navigate('/mapa/completo')}
              >
                <Layers size={17} />
                <span>{t.landing.botaoAcessar} (Todas as Camadas)</span>
              </button>

              <button
                type="button"
                className="btn btn-outline hero-secondary-btn"
                onClick={() => navigate('/dados')}
              >
                <Database size={17} />
                <span>Dados Abertos &amp; QGIS</span>
              </button>
            </div>
          </div>

          {/* 4 Cards de Síntese Rápida (estilo GeoPortal) */}
          <div className="portal-stats-row animate-fade-in delay-300">
            <button type="button" className="portal-stat-card" onClick={scrollToCatalog}>
              <div className="stat-icon-box" style={{ background: '#fef2f2', color: '#991b1b' }}>
                <MapIcon size={20} />
              </div>
              <div className="stat-text">
                <strong>6 Mapas Temáticos</strong>
                <span>Estruturados pelo Atlas da Guiné-Bissau</span>
              </div>
            </button>

            <button type="button" className="portal-stat-card" onClick={() => navigate('/mapa/completo')}>
              <div className="stat-icon-box" style={{ background: '#ecfdf5', color: '#1b5e20' }}>
                <Layers size={20} />
              </div>
              <div className="stat-text">
                <strong>65+ Camadas Geográficas</strong>
                <span>Físico, Marinho, Socioeconômico &amp; Histórico</span>
              </div>
            </button>

            <button type="button" className="portal-stat-card" onClick={() => navigate('/dados')}>
              <div className="stat-icon-box" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
                <Database size={20} />
              </div>
              <div className="stat-text">
                <strong>Dados Abertos &amp; QGIS</strong>
                <span>Downloads Shapefile/GeoJSON &amp; URLs XYZ</span>
              </div>
            </button>

            <button type="button" className="portal-stat-card" onClick={() => navigate('/ar/linguistica')}>
              <div className="stat-icon-box" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                <Box size={20} />
              </div>
              <div className="stat-text">
                <strong>Maquetes 3D &amp; RA</strong>
                <span>Realidade Aumentada territorial e linguística</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Catálogo de Mapas por Eixo Temático */}
      <section id="eixos-tematicos" className="portal-catalog-section">
        <div className="container">
          <div className="catalog-section-header">
            <div>
              <span className="catalog-eyebrow">Navegação Focalizada por Eixo Editorial</span>
              <h2>Explorar por Eixo Temático</h2>
              <p>
                Cada mapa abre um visor dedicado com apenas as camadas compatíveis entre si, evitando
                sobreposição excessiva e facilitando a leitura cartográfica.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline catalog-all-btn"
              onClick={() => navigate('/mapa/completo')}
            >
              <Layers size={16} />
              <span>Abrir Explorador Completo</span>
            </button>
          </div>

          <div className="thematic-grid">
            {PORTAL_THEMES.map((theme) => {
              const Icon = THEME_ICONS[theme.iconName] || MapIcon;
              return (
                <article
                  key={theme.id}
                  className="theme-card"
                  style={{ '--theme-accent': theme.accent, '--theme-bg': theme.accentBg }}
                  onClick={() => navigate(`/mapa/${theme.id}`)}
                >
                  <div className="theme-card-top">
                    <div className="theme-icon-wrap">
                      <Icon size={22} />
                    </div>
                    <div className="theme-badges">
                      <span className="theme-chapter-badge">{theme.badge}</span>
                      <span className="theme-count-badge">{theme.layerCountLabel}</span>
                    </div>
                  </div>

                  <h3>{theme.title}</h3>
                  <p className="theme-desc">{theme.description}</p>

                  <div className="theme-highlights">
                    {theme.highlights.map((h) => (
                      <span key={h} className="theme-chip">
                        {h}
                      </span>
                    ))}
                  </div>

                  <div className="theme-card-footer">
                    <span className="theme-tools-note">{theme.toolsNote}</span>
                    <span className="theme-open-cta">
                      Abrir Mapa <ArrowRight size={15} />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Cartões Secundários: Explorador Completo + Central de Dados */}
          <div className="portal-utility-grid">
            <div className="utility-card utility-sig" onClick={() => navigate('/mapa/completo')}>
              <div className="utility-card-body">
                <div className="utility-badge">{COMPLETE_EXPLORER_THEME.badge}</div>
                <h3>{COMPLETE_EXPLORER_THEME.title}</h3>
                <p>{COMPLETE_EXPLORER_THEME.description}</p>
              </div>
              <div className="utility-card-action">
                <span className="btn btn-primary">
                  Abrir Explorador Completo <ArrowRight size={16} />
                </span>
              </div>
            </div>

            <div className="utility-card utility-data" onClick={() => navigate('/dados')}>
              <div className="utility-card-body">
                <div className="utility-badge utility-badge-blue">IDE · Interoperabilidade</div>
                <h3>Central de Dados Abertos, Downloads &amp; Conexão QGIS</h3>
                <p>
                  Pesquise e baixe todas as bases em Shapefile (.zip) ou GeoJSON, copie URLs diretas HTTP para abrir no QGIS e explore o acervo de tiles XYZ históricos.
                </p>
              </div>
              <div className="utility-card-action">
                <span className="btn btn-outline utility-btn-blue">
                  Acessar Dados Abertos <ArrowRight size={16} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rodapé Institucional */}
      <footer className="portal-footer">
        <div className="container portal-footer-inner">
          <div className="portal-footer-credits">
            <strong>GeoLab / FAED / UDESC</strong>
            <span>Projeto Atlas &amp; WebGIS Geográfico da República da Guiné-Bissau · WGS 84</span>
          </div>

          <div className="saiba-mais-links">
            <a href="https://www.udesc.br/" target="_blank" rel="noopener noreferrer">
              {t.landing.universidadeLink} <ExternalLink size={14} />
            </a>
            <a href="https://geolab.faed.udesc.br/" target="_blank" rel="noopener noreferrer">
              {t.landing.siteGeolabLink} <ExternalLink size={14} />
            </a>
            <a href="https://www.instagram.com/geolab.udesc/" target="_blank" rel="noopener noreferrer" className="instagram-text-link">
              <InstagramIcon />
              geolab.udesc
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
