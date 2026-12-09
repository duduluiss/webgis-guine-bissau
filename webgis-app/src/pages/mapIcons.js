import L from 'leaflet';

// Ícone de aeroporto sólido
export const planeSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22 16v-2l-8.5-5V3.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5V9L2 14v2l8.5-2.5V19L8 20.5V22l4-1 4 1v-1.5L13.5 19v-5.5L22 16z"/></svg>`;

export const aeroportoIcon = L.divIcon({
  className: 'custom-aeroporto-icon',
  html: `<div style="background-color: #ffffff; border: 1px solid #333; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 3px rgba(0,0,0,0.3);">${planeSvg}</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

// Ícones de Capitais e Sedes Administrativas
export const starSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;

export const capitalNacionalIcon = L.divIcon({
  className: 'custom-capital-nacional-marker',
  html: `<div class="capital-nacional-badge" title="Capital Nacional (Bissau)">${starSvg}</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -16]
});

export const capitalRegionalIcon = L.divIcon({
  className: 'custom-capital-regional-marker',
  html: `<div class="capital-regional-badge"><span class="cap-reg-dot"></span></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -12]
});

export const sedeSetorIcon = L.divIcon({
  className: 'custom-sede-setor-marker',
  html: `<div class="sede-setor-badge"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
  popupAnchor: [0, -9]
});

// Ícones dos Grupos Sociais e Institucionais (Governo, Saúde, Educação, Cultura, Portos)
export const anchorSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/></svg>`;

export const portoIcon = L.divIcon({
  className: 'custom-porto-marker',
  html: `<div class="porto-badge">${anchorSvg}</div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12]
});

const govSvg = (size = 13) => `
  <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <line x1="3" y1="22" x2="21" y2="22"></line>
    <line x1="6" y1="18" x2="6" y2="11"></line>
    <line x1="10" y1="18" x2="10" y2="11"></line>
    <line x1="14" y1="18" x2="14" y2="11"></line>
    <line x1="18" y1="18" x2="18" y2="11"></line>
    <polygon points="12 2 20 7 4 7"></polygon>
  </svg>
`;

export const palacioGovernoIcon = L.divIcon({
  className: 'custom-governo-marker',
  html: `<div class="governo-badge governo-badge-palacio" title="Palácio do Governo">${govSvg(15)}</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -15]
});

export const governoIcon = L.divIcon({
  className: 'custom-governo-marker',
  html: `<div class="governo-badge">${govSvg(12)}</div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12]
});

export const saudeIcon = L.divIcon({
  className: 'custom-saude-marker',
  html: `<div class="saude-badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12]
});

export const educacaoIcon = L.divIcon({
  className: 'custom-educacao-marker',
  html: `<div class="educacao-badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12]
});

export const culturaIcon = L.divIcon({
  className: 'custom-cultura-marker',
  html: `<div class="cultura-badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/></svg></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12]
});

export const esportesIcon = L.divIcon({
  className: 'custom-esportes-marker',
  html: `<div class="esportes-badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12]
});

// Ícones de Energia e Conectividade (OMVG 225 kV, Usina Solar e Cabo Submarino ACE)
export const subestacaoOmvgIcon = L.divIcon({
  className: 'custom-energia-marker',
  html: `<div style="width:24px;height:24px;border-radius:6px;background:#d97706;border:2px solid #ffffff;box-shadow:0 2px 5px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><svg width="13" height="13" viewBox="0 0 24 24" fill="#ffffff" stroke="#ffffff" stroke-width="1.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -13]
});

export const usinaSolarIcon = L.divIcon({
  className: 'custom-energia-marker',
  html: `<div style="width:24px;height:24px;border-radius:50%;background:#eab308;border:2px solid #ffffff;box-shadow:0 2px 5px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -13]
});

export const centralEletricaIcon = L.divIcon({
  className: 'custom-energia-marker',
  html: `<div style="width:20px;height:20px;border-radius:50%;background:#475569;border:2px solid #ffffff;box-shadow:0 1px 4px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fde047" stroke="#fde047" stroke-width="1.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -11]
});

export const landingAceGbIcon = L.divIcon({
  className: 'custom-telecom-marker',
  html: `<div style="width:26px;height:26px;border-radius:50%;background:#0284c7;border:2.5px solid #ffffff;box-shadow:0 0 0 2px #0284c7, 0 2px 6px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  popupAnchor: [0, -14]
});

export const landingAceRegIcon = L.divIcon({
  className: 'custom-telecom-marker',
  html: `<div style="width:14px;height:14px;border-radius:50%;background:#0ea5e9;border:2px solid #ffffff;box-shadow:0 1px 3px rgba(0,0,0,0.3);"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
  popupAnchor: [0, -8]
});

// Ícones de Recursos Minerais Estratégicos (USGS / LNEG-DGGM)
const makeMineralIcon = (bg, borderColor = '#ffffff') => L.divIcon({
  className: 'custom-mineral-marker',
  html: `<div style="width:24px;height:24px;border-radius:6px;transform:rotate(45deg);background:${bg};border:2px solid ${borderColor};box-shadow:0 2px 5px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><svg style="transform:rotate(-45deg);" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 22 2 9 6 3"/><line x1="2" y1="9" x2="22" y2="9"/></svg></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -14]
});

export const mineralFosfatoIcon = makeMineralIcon('#059669');
export const mineralBauxitaIcon = makeMineralIcon('#b91c1c');
export const mineralAreiasIcon  = makeMineralIcon('#334155');
export const mineralOuroIcon    = makeMineralIcon('#ca8a04');

// Ícones de Geografia Linguística (Glottolog — por família linguística)
const makeLangIcon = (bg) => L.divIcon({
  className: 'custom-lang-marker',
  html: `<div style="width:24px;height:24px;border-radius:50%;background:${bg};border:2px solid #ffffff;box-shadow:0 2px 5px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -13]
});

export const langOficialIcon   = makeLangIcon('#7c3aed');
export const langAtlanticaIcon = makeLangIcon('#0f766e');
export const langMandeIcon     = makeLangIcon('#d97706');
export const langGestualIcon   = makeLangIcon('#db2777');
