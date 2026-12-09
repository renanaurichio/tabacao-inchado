export interface HookahPartOption {
  id: string;
  name: string;
  color: string;
  accent: string;
}

export const VASES: HookahPartOption[] = [
  { id: 'vase-crystal', name: 'Vaso Cristal', color: '#38bdf8', accent: '#bae6fd' },
  { id: 'vase-neon', name: 'Vaso Neon Roxo', color: '#c026d3', accent: '#f0abfc' },
  { id: 'vase-amber', name: 'Vaso Âmbar', color: '#d97706', accent: '#fde68a' },
];

export const STEMS: HookahPartOption[] = [
  { id: 'stem-gold', name: 'Corpo Dourado', color: '#eab308', accent: '#fef08a' },
  { id: 'stem-black', name: 'Corpo Black Matte', color: '#334155', accent: '#94a3b8' },
  { id: 'stem-cyan', name: 'Corpo Ciano', color: '#06b6d4', accent: '#a5f3fc' },
];

export const TRAYS: HookahPartOption[] = [
  { id: 'tray-steel', name: 'Prato Inox', color: '#cbd5e1', accent: '#f8fafc' },
  { id: 'tray-gold', name: 'Prato Imperial', color: '#f59e0b', accent: '#fef3c7' },
  { id: 'tray-dark', name: 'Prato Ônix', color: '#1e293b', accent: '#64748b' },
];

export const ROSHS: HookahPartOption[] = [
  { id: 'rosh-clay', name: 'Rosh Barro', color: '#b45309', accent: '#fdba74' },
  { id: 'rosh-black', name: 'Rosh Phunnel Black', color: '#27272a', accent: '#71717a' },
  { id: 'rosh-ruby', name: 'Rosh Rubi', color: '#be123c', accent: '#fda4af' },
];

export const HOSES: HookahPartOption[] = [
  { id: 'hose-black', name: 'Mangueira Preta', color: '#18181b', accent: '#52525b' },
  { id: 'hose-purple', name: 'Mangueira Roxa', color: '#9333ea', accent: '#d8b4fe' },
  { id: 'hose-cyan', name: 'Mangueira Ciano', color: '#0891b2', accent: '#67e8f9' },
];
