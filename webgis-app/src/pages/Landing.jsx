import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, ExternalLink } from 'lucide-react';
import { translations } from '../i18n/translations';
import { assetUrl } from '../utils/assetUrl';
import './Landing.css';

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const Landing = () => {
  const navigate = useNavigate();
  const t = translations.pt;

  return (
    <div
      className="landing-wrapper"
      style={{ '--landing-bg-img': `url("${assetUrl('/guine_bg.webp')}")` }}
    >
      <header className="landing-header animate-fade-in">
        <div className="logos-container">
          <img src={assetUrl('/logo_udesc.webp')} alt="UDESC" className="logo-image" />
          <img src={assetUrl('/logo_geolab.webp')} alt="GeoLab" className="logo-image" />
        </div>

        {/* Bandeiras Institucionais da Parceria */}
        <div className="flags-display" title="Parceria Internacional: Brasil - Guiné-Bissau">
          <img src="https://flagcdn.com/w80/br.png" alt="Brasil" className="flag-icon" />
          <span className="flags-separator">•</span>
          <img src="https://flagcdn.com/w80/gw.png" alt="Guiné-Bissau" className="flag-icon gw-flag" />
        </div>
      </header>

      <main className="landing-main container">
        <div className="hero-content">
          <div className="hero-badge animate-fade-in delay-100" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255, 255, 255, 0.88)', border: '1px solid rgba(46, 125, 50, 0.28)', backdropFilter: 'blur(6px)', padding: '0.45rem 0.95rem', borderRadius: '2rem', color: 'var(--primary-dark)', fontWeight: 600, marginBottom: '1.25rem', fontSize: '0.875rem' }}>
            <Compass size={16} />
            {t.landing.parceriaBadge}
          </div>
          <h1 className="hero-title animate-fade-in delay-200">
            {t.landing.tituloPrincipal} <br />
            <span>{t.landing.tituloDestaque}</span>
          </h1>
          <p className="hero-subtitle animate-fade-in delay-300">
            {t.landing.subtitulo}
          </p>
          <div className="animate-fade-in delay-300">
            <div className="action-buttons">
              <button 
                className="btn btn-primary" 
                onClick={() => navigate('/mapa')}
                style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}
              >
                {t.landing.botaoAcessar}
                <ArrowRight size={20} />
              </button>
            </div>

            <div className="saiba-mais">
              <span className="saiba-mais-title">{t.landing.saibaMaisTitulo}</span>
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
          </div>
        </div>
      </main>
    </div>
  );
};

export default Landing;
