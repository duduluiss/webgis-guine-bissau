import React, { useEffect, useMemo, useRef, useState } from 'react';
import '@google/model-viewer';
import {
  Box,
  ChevronDown,
  Download,
  Globe,
  Languages,
  Layers,
  MapPin,
  Mountain,
  Pause,
  Play,
  RotateCcw,
  Search,
  Smartphone,
  Tag,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import { assetUrl, absoluteAssetUrl } from '../utils/assetUrl';
import './Model3DModal.css';

const TEXTURE_MODES = [
  { id: 'satelite', label: 'Satélite (S2 10m)', icon: Globe, desc: 'EOxCloudless Sentinel-2 2025 (10 m)' },
  { id: 'hipsometria', label: 'Hipsometria', icon: Mountain, desc: 'Altimetria e relevo (DEM)' },
  { id: 'uso_solo', label: 'Uso do Solo', icon: Trees, desc: 'Cobertura vegetal e ocupação' },
  { id: 'risco', label: 'Inundação', icon: Waves, desc: 'Suscetibilidade a alagamentos' },
  { id: 'linguistica', label: 'Linguística', icon: Languages, desc: 'Famílias linguísticas e polos Kriyol/Português', optional: true },
];

const DEFAULT_ORBIT = '12deg 50deg 82%';

/**
 * Interactive 3D Terrain & AR Model Viewer modal using @google/model-viewer.
 * Allows switching across Country, 9 Regions, and 39 Sectors with dynamic multi-texture draping.
 */
const Model3DModal = ({
  isOpen,
  onClose,
  modelsIndex,
  selectedModelId,
  onSelectModel,
}) => {
  const mvRef = useRef(null);
  const originalTexRef = useRef(null);
  const texCacheRef = useRef({});
  const [activeTexture, setActiveTexture] = useState('satelite');
  const [autoRotate, setAutoRotate] = useState(true);
  const [show3DLabels, setShow3DLabels] = useState(true);
  const [isLoadingModel, setIsLoadingModel] = useState(true);
  const [isApplyingTex, setIsApplyingTex] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [isMobileListOpen, setIsMobileListOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) setIsMobileListOpen(false);
  }, [isOpen]);

  const models = modelsIndex?.models || [];

  const currentModel = useMemo(() => {
    if (!models.length) return null;
    return models.find((m) => m.id === selectedModelId) || models[0];
  }, [models, selectedModelId]);

  const filteredModels = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return models.filter((m) => {
      if (filterType !== 'all' && m.type !== filterType) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.regiao && m.regiao.toLowerCase().includes(q)) ||
        (m.code && m.code.toLowerCase().includes(q))
      );
    });
  }, [models, searchTerm, filterType]);

  // Reset texture cache when switching 3D unit
  useEffect(() => {
    if (!isOpen || !currentModel) return;
    setIsLoadingModel(true);
    originalTexRef.current = null;
    texCacheRef.current = {};
    if (activeTexture === 'linguistica' && !currentModel.textures?.linguistica) {
      setActiveTexture('satelite');
    }
  }, [currentModel?.id, isOpen]);

  const getTerrainMaterial = (mv) => {
    const mats = mv?.model?.materials || [];
    return (
      mats.find((m) => m.name === 'terrainTop') ||
      mats.find((m) => m.pbrMetallicRoughness?.baseColorTexture?.texture) ||
      mats[0]
    );
  };

  const applyTextureMode = async (mode, mvEl) => {
    const mv = mvEl || mvRef.current;
    if (!mv || !mv.model || !mv.model.materials?.length || !currentModel) return;
    const mat = getTerrainMaterial(mv);
    const baseTexInfo = mat?.pbrMetallicRoughness?.baseColorTexture;
    if (!baseTexInfo) return;

    if (!originalTexRef.current && baseTexInfo.texture) {
      originalTexRef.current = baseTexInfo.texture;
    }

    if (mode === 'satelite') {
      if (originalTexRef.current) {
        baseTexInfo.setTexture(originalTexRef.current);
      }
      return;
    }

    const rawUrl = currentModel.textures?.[mode];
    const url = assetUrl(rawUrl);
    if (!url) return;

    try {
      setIsApplyingTex(true);
      let tex = texCacheRef.current[mode];
      if (!tex) {
        tex = await mv.createTexture(url);
        texCacheRef.current[mode] = tex;
      }
      baseTexInfo.setTexture(tex);
    } catch (err) {
      console.warn('Erro ao aplicar textura 3D:', err);
    } finally {
      setIsApplyingTex(false);
    }
  };

  useEffect(() => {
    const mv = mvRef.current;
    if (!mv || !isOpen) return;

    const handleLoad = () => {
      setIsLoadingModel(false);
      const mat = getTerrainMaterial(mv);
      const baseTexInfo = mat?.pbrMetallicRoughness?.baseColorTexture;
      if (baseTexInfo?.texture) {
        originalTexRef.current = baseTexInfo.texture;
      }
      if (activeTexture !== 'satelite') {
        applyTextureMode(activeTexture, mv);
      }
    };

    mv.addEventListener('load', handleLoad);
    return () => mv.removeEventListener('load', handleLoad);
  }, [isOpen, currentModel?.id, activeTexture]);

  useEffect(() => {
    if (!isOpen || isLoadingModel) return;
    applyTextureMode(activeTexture);
  }, [activeTexture, isOpen, isLoadingModel]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleResetCamera = () => {
    const mv = mvRef.current;
    if (!mv) return;
    mv.cameraOrbit = DEFAULT_ORBIT;
    mv.cameraTarget = 'auto auto auto';
    mv.fieldOfView = 'auto';
  };

  if (!isOpen) return null;

  return (
    <div className="m3d-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Visualizador 3D da Guiné-Bissau">
      <div className="m3d-shell" onClick={(e) => e.stopPropagation()}>
        <header className="m3d-header">
          <div className="m3d-title-wrap">
            <div className="m3d-icon-badge">
              <Box size={20} />
            </div>
            <div>
              <div className="m3d-eyebrow">
                Modelo Digital de Terreno 3D / Realidade Aumentada
              </div>
              <h2 className="m3d-title">
                {currentModel ? currentModel.name : 'Carregando modelo 3D...'}
                {currentModel?.subtitle && (
                  <span className="m3d-subtitle-pill">{currentModel.subtitle}</span>
                )}
              </h2>
            </div>
          </div>

          <div className="m3d-header-actions">
            {currentModel && (
              <a
                href={assetUrl(currentModel.glb)}
                download={`${currentModel.id}.glb`}
                className="m3d-action-btn"
                title="Baixar malha 3D (.glb)"
              >
                <Download size={15} />
                <span>Baixar .GLB</span>
              </a>
            )}
            <button
              type="button"
              className="m3d-close-btn"
              onClick={onClose}
              title="Fechar visualizador 3D (Esc)"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="m3d-body">
          <aside className={`m3d-sidebar ${isMobileListOpen ? 'mobile-open' : ''}`}>
            <div className="m3d-sidebar-mobile-header">
              <span>Unidades Territoriais ({filteredModels.length})</span>
              <button
                type="button"
                className="m3d-sidebar-mobile-close"
                onClick={() => setIsMobileListOpen(false)}
                aria-label="Fechar seletor de unidades"
              >
                <X size={16} />
              </button>
            </div>

            <div className="m3d-search-box">
              <Search size={14} className="m3d-search-icon" />
              <input
                type="text"
                placeholder="Buscar país, região ou setor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="m3d-search-input"
              />
            </div>

            <div className="m3d-filter-tabs">
              {[
                { id: 'all', label: `Todos (${models.length})` },
                { id: 'pais', label: 'País' },
                { id: 'regiao', label: 'Regiões' },
                { id: 'setor', label: 'Setores' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`m3d-filter-tab ${filterType === tab.id ? 'active' : ''}`}
                  onClick={() => setFilterType(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="m3d-unit-list">
              {filteredModels.map((m) => {
                const isSelected = currentModel?.id === m.id;
                const badgeLabel =
                  m.type === 'pais' ? 'País' : m.type === 'regiao' ? 'Região' : 'Setor';
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={`m3d-unit-item ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      onSelectModel(m.id);
                      setIsMobileListOpen(false);
                    }}
                  >
                    <div className="m3d-unit-main">
                      <span className="m3d-unit-name">{m.name}</span>
                      <span className="m3d-unit-sub">
                        {m.type === 'setor' ? `Região de ${m.regiao}` : m.subtitle}
                      </span>
                    </div>
                    <span className={`m3d-unit-badge type-${m.type}`}>{badgeLabel}</span>
                  </button>
                );
              })}
              {filteredModels.length === 0 && (
                <div className="m3d-empty-list">Nenhuma unidade encontrada.</div>
              )}
            </div>
          </aside>

          <section className="m3d-stage">
            <div className="m3d-mobile-unit-bar">
              <button
                type="button"
                className="m3d-mobile-unit-trigger"
                onClick={() => setIsMobileListOpen((v) => !v)}
                aria-expanded={isMobileListOpen}
              >
                <span className="m3d-mobile-unit-left">
                  <MapPin size={14} color="var(--primary)" />
                  <span className="m3d-mobile-unit-prefix">Unidade:</span>
                  <strong>{currentModel ? currentModel.name : 'Carregando...'}</strong>
                </span>
                <span className="m3d-mobile-unit-right">
                  <span>{models.length} locais</span>
                  <ChevronDown size={15} className={isMobileListOpen ? 'rotated' : ''} />
                </span>
              </button>
            </div>

            <div className="m3d-toolbar-top">
              <div className="m3d-tex-group" role="group" aria-label="Textura da superfície 3D">
                <span className="m3d-tex-label">
                  <Layers size={13} /> Textura:
                </span>
                {TEXTURE_MODES.filter((mode) => !mode.optional || currentModel?.textures?.[mode.id]).map((mode) => {
                  const Icon = mode.icon;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      className={`m3d-tex-btn ${activeTexture === mode.id ? 'active' : ''}`}
                      onClick={() => setActiveTexture(mode.id)}
                      title={mode.desc}
                    >
                      <Icon size={14} />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="m3d-camera-tools">
                <button
                  type="button"
                  className={`m3d-tool-btn ${show3DLabels ? 'active' : ''}`}
                  onClick={() => setShow3DLabels((v) => !v)}
                  title={show3DLabels ? 'Ocultar rótulos sobre os pinos 3D' : 'Exibir rótulos sobre os pinos 3D'}
                >
                  <Tag size={14} />
                  <span>Rótulos 3D</span>
                </button>
                <button
                  type="button"
                  className={`m3d-tool-btn ${autoRotate ? 'active' : ''}`}
                  onClick={() => setAutoRotate((v) => !v)}
                  title={autoRotate ? 'Pausar rotação automática' : 'Ativar rotação automática'}
                >
                  {autoRotate ? <Pause size={14} /> : <Play size={14} />}
                  <span>{autoRotate ? 'Pausar' : 'Girar'}</span>
                </button>
                <button
                  type="button"
                  className="m3d-tool-btn"
                  onClick={handleResetCamera}
                  title="Recentralizar câmera"
                >
                  <RotateCcw size={14} />
                  <span>Resetar</span>
                </button>
              </div>
            </div>

            <div className="m3d-canvas-wrap">
              {(isLoadingModel || isApplyingTex) && (
                <div className="m3d-loading-overlay">
                  <div className="m3d-spinner" />
                  <span>
                    {isLoadingModel ? 'Carregando malha 3D do relevo...' : 'Aplicando textura temática...'}
                  </span>
                </div>
              )}

              {currentModel && (
                <model-viewer
                  ref={mvRef}
                  key={currentModel.id}
                  src={absoluteAssetUrl(currentModel.glb)}
                  alt={`Modelo 3D de ${currentModel.name}`}
                  camera-controls
                  auto-rotate={autoRotate ? '' : undefined}
                  auto-rotate-delay="1200"
                  rotation-per-second="14deg"
                  camera-orbit={DEFAULT_ORBIT}
                  min-camera-orbit="auto 6deg 14%"
                  max-camera-orbit="auto 86deg 145%"
                  field-of-view="28deg"
                  shadow-intensity="0.65"
                  shadow-softness="0.8"
                  exposure="1.05"
                  environment-image="neutral"
                  interaction-prompt="none"
                  ar
                  ar-modes="webxr scene-viewer quick-look"
                  ar-scale="auto"
                  ar-placement="floor"
                  ar-usdz-max-texture-size="2048"
                  className="m3d-model-viewer"
                >
                  {show3DLabels &&
                    (currentModel.markers || []).map((mk, idx) => {
                      const compactMode = currentModel.type === 'pais' && mk.role === 'sede_setor';
                      const roleText =
                        mk.role === 'capital_nacional'
                          ? 'Capital Nacional'
                          : mk.role === 'capital_regional'
                          ? 'Capital Regional'
                          : 'Sede de Setor';
                      return (
                        <button
                          key={`${currentModel.id}-mk-${idx}`}
                          type="button"
                          slot={`hotspot-${idx}`}
                          data-position={`${mk.pos[0]}m ${mk.pos[1]}m ${mk.pos[2]}m`}
                          data-normal="0m 1m 0m"
                          className={`m3d-pin-hotspot role-${mk.role} ${compactMode ? 'compact' : ''}`}
                          title={`${mk.name} · ${roleText} (${mk.elev} m)`}
                          onClick={(e) => {
                            e.stopPropagation();
                            const mv = mvRef.current;
                            if (mv) {
                              mv.cameraTarget = `${mk.pos[0]}m ${mk.pos[1]}m ${mk.pos[2]}m`;
                            }
                          }}
                        >
                          <span className="m3d-pin-dot" />
                          <span className="m3d-pin-label">{mk.name}</span>
                        </button>
                      );
                    })}

                  <button slot="ar-button" className="m3d-ar-btn">
                    <Smartphone size={15} />
                    <span>Ver em Realidade Aumentada</span>
                  </button>
                </model-viewer>
              )}
            </div>

            <footer className="m3d-footer-bar">
              {currentModel && (
                <div className="m3d-hud-row">
                  <div className="m3d-hud-stat">
                    <span>Altitude Mín.</span>
                    <b>{currentModel.elevation?.min ?? 0} m</b>
                  </div>
                  <div className="m3d-hud-stat">
                    <span>Altitude Média</span>
                    <b>{currentModel.elevation?.mean ?? 0} m</b>
                  </div>
                  <div className="m3d-hud-stat highlight">
                    <span>Altitude Máx.</span>
                    <b>{currentModel.elevation?.max ?? 0} m</b>
                  </div>
                  {currentModel.stats?.pessoas > 0 && (
                    <div className="m3d-hud-stat">
                      <span>População (2026)</span>
                      <b>{currentModel.stats.pessoas.toLocaleString('pt-BR')}</b>
                    </div>
                  )}
                </div>
              )}

              <div className="m3d-footer-right">
                <div className="m3d-legend-items">
                  <span><i className="swatch-border" /> Divisa territorial</span>
                  <span><i className="swatch-cap-nat" /> Capital Nacional</span>
                  <span><i className="swatch-cap-reg" /> Capital Regional</span>
                  <span><i className="swatch-sede" /> Sede de Setor</span>
                </div>
                <div className="m3d-controls-hint">
                  <span className="m3d-hint-desktop">Arrastar: girar · Botão direito: mover · Scroll: zoom</span>
                  <span className="m3d-hint-mobile">1 dedo: girar · 2 dedos: mover/zoom</span>
                  {activeTexture === 'satelite' && (
                    <span>· Satélite: EOxCloudless S2 10m (2025)</span>
                  )}
                </div>
              </div>
            </footer>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Model3DModal;
