import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '@google/model-viewer';
import {
  ArrowLeft,
  Box,
  Globe,
  Languages,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Tag,
} from 'lucide-react';
import { assetUrl, absoluteAssetUrl } from '../utils/assetUrl';
import './ArLinguistica.css';

const DEFAULT_ORBIT = '12deg 50deg 84%';

const ArLinguistica = () => {
  const navigate = useNavigate();
  const mvRef = useRef(null);
  const [modelMeta, setModelMeta] = useState(null);
  const [mode, setMode] = useState('linguistica'); // 'linguistica' | 'satelite'
  const [autoRotate, setAutoRotate] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(assetUrl('/dados/modelo3d/models_index.json'))
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const pais = (data?.models || []).find((m) => m.id === 'pais_guine_bissau');
        setModelMeta(pais || null);
      })
      .catch((err) => console.warn('Erro ao carregar metadados 3D:', err));
    return () => {
      active = false;
    };
  }, []);

  const glbPath =
    mode === 'linguistica'
      ? '/dados/modelo3d/pais/guine_bissau_linguistica.glb'
      : '/dados/modelo3d/pais/guine_bissau.glb';

  useEffect(() => {
    setIsLoading(true);
    setLoadError(false);
    const mv = mvRef.current;
    if (!mv) return;
    const onLoad = () => setIsLoading(false);
    const onError = () => {
      setIsLoading(false);
      setLoadError(true);
    };
    mv.addEventListener('load', onLoad);
    mv.addEventListener('error', onError);
    return () => {
      mv.removeEventListener('load', onLoad);
      mv.removeEventListener('error', onError);
    };
  }, [glbPath]);

  const handleReset = () => {
    const mv = mvRef.current;
    if (!mv) return;
    mv.cameraOrbit = DEFAULT_ORBIT;
    mv.cameraTarget = 'auto auto auto';
    mv.fieldOfView = 'auto';
  };

  const markers = (modelMeta?.markers || []).filter(
    (mk) => mk.role === 'capital_nacional' || mk.role === 'capital_regional'
  );

  return (
    <div className="ar-page">
      <header className="ar-header">
        <div className="ar-header-left">
          <button
            type="button"
            className="ar-back-btn"
            onClick={() => navigate('/mapa')}
            title="Abrir WebGIS completo"
          >
            <ArrowLeft size={16} />
            <span>WebGIS</span>
          </button>
          <div className="ar-title-group">
            <span className="ar-eyebrow">Atlas Geográfico da Guiné-Bissau · UDESC / GeoLab</span>
            <h1 className="ar-title">Geografia Linguística 3D &amp; Realidade Aumentada</h1>
          </div>
        </div>

        <div className="ar-mode-switch" role="group" aria-label="Camada 3D">
          <button
            type="button"
            className={`ar-mode-btn ${mode === 'linguistica' ? 'active' : ''}`}
            onClick={() => setMode('linguistica')}
          >
            <Languages size={14} />
            <span>Linguística</span>
          </button>
          <button
            type="button"
            className={`ar-mode-btn ${mode === 'satelite' ? 'active' : ''}`}
            onClick={() => setMode('satelite')}
          >
            <Globe size={14} />
            <span>Satélite</span>
          </button>
        </div>
      </header>

      <main className="ar-stage">
        {isLoading && (
          <div className="ar-loading">
            <div className="ar-spinner" />
            <span>Carregando modelo 3D territorial...</span>
          </div>
        )}
        {loadError && !isLoading && (
          <div className="ar-loading">
            <span>Não foi possível carregar o modelo 3D. Verifique sua conexão e recarregue a página.</span>
          </div>
        )}

        <model-viewer
          ref={mvRef}
          key={glbPath}
          src={absoluteAssetUrl(glbPath)}
          alt="Modelo 3D da Geografia Linguística da Guiné-Bissau"
          camera-controls
          auto-rotate={autoRotate ? '' : undefined}
          auto-rotate-delay="900"
          rotation-per-second="14deg"
          camera-orbit={DEFAULT_ORBIT}
          min-camera-orbit="auto 6deg 14%"
          max-camera-orbit="auto 86deg 145%"
          field-of-view="28deg"
          shadow-intensity="0.7"
          shadow-softness="0.8"
          exposure="1.06"
          environment-image="neutral"
          interaction-prompt="none"
          ar
          ar-modes="webxr scene-viewer quick-look"
          ar-scale="auto"
          ar-placement="floor"
          ar-usdz-max-texture-size="2048"
          className="ar-model-viewer"
        >
          {showPins &&
            markers.map((mk, idx) => (
              <button
                key={`ar-mk-${idx}`}
                type="button"
                slot={`hotspot-${idx}`}
                data-position={`${mk.pos[0]}m ${mk.pos[1]}m ${mk.pos[2]}m`}
                data-normal="0m 1m 0m"
                className={`ar-pin role-${mk.role}`}
                onClick={(e) => {
                  e.stopPropagation();
                  const mv = mvRef.current;
                  if (mv) mv.cameraTarget = `${mk.pos[0]}m ${mk.pos[1]}m ${mk.pos[2]}m`;
                }}
              >
                <span className="ar-pin-dot" />
                <span className="ar-pin-label">{mk.name}</span>
              </button>
            ))}

          <button slot="ar-button" className="ar-launch-btn">
            <Smartphone size={18} />
            <span>Ver em Realidade Aumentada (RA)</span>
          </button>
        </model-viewer>

        <div className="ar-tools-floating">
          <button
            type="button"
            className={`ar-tool-chip ${showPins ? 'active' : ''}`}
            onClick={() => setShowPins((v) => !v)}
          >
            <Tag size={14} />
            <span>Capitais</span>
          </button>
          <button
            type="button"
            className={`ar-tool-chip ${autoRotate ? 'active' : ''}`}
            onClick={() => setAutoRotate((v) => !v)}
          >
            {autoRotate ? <Pause size={14} /> : <Play size={14} />}
            <span>{autoRotate ? 'Pausar' : 'Girar'}</span>
          </button>
          <button type="button" className="ar-tool-chip" onClick={handleReset}>
            <RotateCcw size={14} />
            <span>Resetar</span>
          </button>
        </div>

        <aside className="ar-legend-card">
          <div className="ar-legend-title">
            <Box size={14} color="#0f766e" />
            <span>Famílias Linguísticas (GREG / Glottolog 5.x)</span>
          </div>
          <div className="ar-legend-items">
            <div className="ar-legend-row">
              <span className="ar-swatch" style={{ background: '#0f766e' }} />
              <span>
                <strong>Atlântico-Congo (65,6%)</strong> — Balanta, Fula, Papel, Bijagó, Manjaco...
              </span>
            </div>
            <div className="ar-legend-row">
              <span className="ar-swatch" style={{ background: '#d97706' }} />
              <span>
                <strong>Mandê (34,4%)</strong> — Mandinga e variedades orientais (Bafatá, Gabú, Oio)
              </span>
            </div>
            <div className="ar-legend-row">
              <span className="ar-swatch circle" style={{ background: '#7c3aed' }} />
              <span>
                <strong>Kriyol &amp; Português</strong> — Polos urbanos de língua franca + Língua Gestual (Bissau)
              </span>
            </div>
          </div>
          <p className="ar-hint">
            No celular, toque em <strong>Ver em Realidade Aumentada (RA)</strong> para projetar o relevo sobre uma mesa ou piso.
          </p>
        </aside>
      </main>
    </div>
  );
};

export default ArLinguistica;
