export type EssenceId =
  | 'menta'
  | 'bala-7belo'
  | 'cereja'
  | 'chocolate'
  | 'uva'
  | 'maracuja'
  | 'morango'
  | 'melancia'
  | 'limao'
  | 'tutti-frutti';

export interface Essence {
  id: EssenceId;
  name: string;
  shortName: string;
  color: string;
  accent: string;
  price: number;
  tag: string;
}

export const ESSENCES: Essence[] = [
  {
    id: 'menta',
    name: 'Menta',
    shortName: 'Menta',
    color: '#2dd4bf',
    accent: '#0f766e',
    price: 35,
    tag: 'Gelada',
  },
  {
    id: 'bala-7belo',
    name: 'Bala 7Belo',
    shortName: '7Belo',
    color: '#f472b6',
    accent: '#be185d',
    price: 38,
    tag: 'Doce',
  },
  {
    id: 'cereja',
    name: 'Cereja',
    shortName: 'Cereja',
    color: '#e11d48',
    accent: '#881337',
    price: 36,
    tag: 'Frutada',
  },
  {
    id: 'chocolate',
    name: 'Chocolate',
    shortName: 'Choco',
    color: '#92400e',
    accent: '#451a03',
    price: 38,
    tag: 'Cremosa',
  },
  {
    id: 'uva',
    name: 'Uva',
    shortName: 'Uva',
    color: '#a855f7',
    accent: '#581c87',
    price: 35,
    tag: 'Clássica',
  },
  {
    id: 'maracuja',
    name: 'Maracujá',
    shortName: 'Maracujá',
    color: '#facc15',
    accent: '#a16207',
    price: 36,
    tag: 'Tropical',
  },
  {
    id: 'morango',
    name: 'Morango',
    shortName: 'Morango',
    color: '#fb7185',
    accent: '#9f1239',
    price: 35,
    tag: 'Doce',
  },
  {
    id: 'melancia',
    name: 'Melancia',
    shortName: 'Melancia',
    color: '#f43f5e',
    accent: '#15803d',
    price: 35,
    tag: 'Refrescante',
  },
  {
    id: 'limao',
    name: 'Limão',
    shortName: 'Limão',
    color: '#a3e635',
    accent: '#3f6212',
    price: 34,
    tag: 'Cítrica',
  },
  {
    id: 'tutti-frutti',
    name: 'Tutti-Frutti',
    shortName: 'Tutti',
    color: '#e879f9',
    accent: '#06b6d4',
    price: 38,
    tag: 'Chiclete',
  },
];

export function getEssenceById(id: EssenceId): Essence {
  return ESSENCES.find((e) => e.id === id) ?? ESSENCES[0];
}
