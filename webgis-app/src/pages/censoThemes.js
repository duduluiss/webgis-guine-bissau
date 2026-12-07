import { Users, Building2, Home as HomeIcon, Users2, Landmark, Warehouse, Percent } from 'lucide-react';
import { translations } from '../i18n/translations';

// Coordenadas centrais aproximadas de Guiné-Bissau
export const center = [11.8037, -15.1804];

// Função geradora de configurações de temas
export const getCensoThemes = () => {
  const t = translations.pt;
  return {
    pessoas: {
      id: 'pessoas',
      label: t.temas.pessoas.label,
      shortLabel: t.temas.pessoas.shortLabel,
      unit: t.temas.pessoas.unit,
      icon: Users,
      intervals: [
        { min: 0, max: 50000, color: '#bae6fd', label: t.temas.pessoas.intervals[0] },
        { min: 50000, max: 150000, color: '#7dd3fc', label: t.temas.pessoas.intervals[1] },
        { min: 150000, max: 280000, color: '#38bdf8', label: t.temas.pessoas.intervals[2] },
        { min: 280000, max: 400000, color: '#0284c7', label: t.temas.pessoas.intervals[3] },
        { min: 400000, max: Infinity, color: '#0369a1', label: t.temas.pessoas.intervals[4] }
      ]
    },
    edificios: {
      id: 'edificios',
      label: t.temas.edificios.label,
      shortLabel: t.temas.edificios.shortLabel,
      unit: t.temas.edificios.unit,
      icon: Building2,
      intervals: [
        { min: 0, max: 15000, color: '#fef08a', label: t.temas.edificios.intervals[0] },
        { min: 15000, max: 30000, color: '#fde047', label: t.temas.edificios.intervals[1] },
        { min: 30000, max: 45000, color: '#f59e0b', label: t.temas.edificios.intervals[2] },
        { min: 45000, max: 55000, color: '#d97706', label: t.temas.edificios.intervals[3] },
        { min: 55000, max: Infinity, color: '#92400e', label: t.temas.edificios.intervals[4] }
      ]
    },
    alojamentos: {
      id: 'alojamentos',
      label: t.temas.alojamentos.label,
      shortLabel: t.temas.alojamentos.shortLabel,
      unit: t.temas.alojamentos.unit,
      icon: HomeIcon,
      intervals: [
        { min: 0, max: 35000, color: '#e9d5ff', label: t.temas.alojamentos.intervals[0] },
        { min: 35000, max: 70000, color: '#c084fc', label: t.temas.alojamentos.intervals[1] },
        { min: 70000, max: 90000, color: '#a855f7', label: t.temas.alojamentos.intervals[2] },
        { min: 90000, max: 120000, color: '#7e22ce', label: t.temas.alojamentos.intervals[3] },
        { min: 120000, max: Infinity, color: '#581c87', label: t.temas.alojamentos.intervals[4] }
      ]
    },
    agregados: {
      id: 'agregados',
      label: t.temas.agregados.label,
      shortLabel: t.temas.agregados.shortLabel,
      unit: t.temas.agregados.unit,
      icon: Users2,
      intervals: [
        { min: 0, max: 15000, color: '#fbcfe8', label: t.temas.agregados.intervals[0] },
        { min: 15000, max: 30000, color: '#f472b6', label: t.temas.agregados.intervals[1] },
        { min: 30000, max: 40000, color: '#db2777', label: t.temas.agregados.intervals[2] },
        { min: 40000, max: 70000, color: '#be185d', label: t.temas.agregados.intervals[3] },
        { min: 70000, max: Infinity, color: '#831843', label: t.temas.agregados.intervals[4] }
      ]
    },
    infraestruturas: {
      id: 'infraestruturas',
      label: t.temas.infraestruturas.label,
      shortLabel: t.temas.infraestruturas.shortLabel,
      unit: t.temas.infraestruturas.unit,
      icon: Landmark,
      intervals: [
        { min: 0, max: 2500, color: '#99f6e4', label: t.temas.infraestruturas.intervals[0] },
        { min: 2500, max: 4500, color: '#5eead4', label: t.temas.infraestruturas.intervals[1] },
        { min: 4500, max: 6000, color: '#14b8a6', label: t.temas.infraestruturas.intervals[2] },
        { min: 6000, max: 8000, color: '#0f766e', label: t.temas.infraestruturas.intervals[3] },
        { min: 8000, max: Infinity, color: '#134e4a', label: t.temas.infraestruturas.intervals[4] }
      ]
    },
    estruturas: {
      id: 'estruturas',
      label: t.temas.estruturas.label,
      shortLabel: t.temas.estruturas.shortLabel,
      unit: t.temas.estruturas.unit,
      icon: Warehouse,
      intervals: [
        { min: 0, max: 1500, color: '#fed7aa', label: t.temas.estruturas.intervals[0] },
        { min: 1500, max: 3000, color: '#fb923c', label: t.temas.estruturas.intervals[1] },
        { min: 3000, max: 5500, color: '#ea580c', label: t.temas.estruturas.intervals[2] },
        { min: 5500, max: 8000, color: '#c2410c', label: t.temas.estruturas.intervals[3] },
        { min: 8000, max: Infinity, color: '#7c2d12', label: t.temas.estruturas.intervals[4] }
      ]
    },
    genero: {
      id: 'genero',
      label: t.temas.genero.label,
      shortLabel: t.temas.genero.shortLabel,
      unit: t.temas.genero.unit,
      icon: Percent,
      intervals: [
        { min: 0, max: 48.5, color: '#93c5fd', label: t.temas.genero.intervals[0] },
        { min: 48.5, max: 50.0, color: '#c4b5fd', label: t.temas.genero.intervals[1] },
        { min: 50.0, max: 51.0, color: '#f472b6', label: t.temas.genero.intervals[2] },
        { min: 51.0, max: 51.5, color: '#ec4899', label: t.temas.genero.intervals[3] },
        { min: 51.5, max: Infinity, color: '#be185d', label: t.temas.genero.intervals[4] }
      ]
    }
  };
};
