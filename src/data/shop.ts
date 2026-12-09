import type { DrinkId } from './drinks';
import type { EssenceId } from './essences';

export type ShopTabId = 'menu' | 'hookah' | 'bar' | 'counter';

export type UpgradeId =
  // Tabacaria
  | 'foil-fork'
  | 'electric-brush'
  | 'dual-burner'
  | 'kaloud'
  | 'gold-hookah'
  // Adega
  | 'lime-cutter'
  | 'auto-pourer'
  | 'electric-mixer'
  | 'freezer-trincando'
  // Balcão & Ambiente
  | 'jbl-8bit'
  | 'counter-tv'
  | 'neon-sign';

export interface UpgradeItem {
  id: UpgradeId;
  tab: 'hookah' | 'bar' | 'counter';
  name: string;
  price: number;
  icon: string;
  description: string;
  effectBadge: string;
  requiresAdega?: boolean;
}

export const INITIAL_UNLOCKED_ESSENCES: EssenceId[] = ['menta', 'maracuja'];
export const ADEGA_STARTER_DRINKS: DrinkId[] = ['caipirinha', 'copao-whisky'];
export const ADEGA_UNLOCK_PRICE = 150;

export const ESSENCE_SHOP_PRICES: Record<EssenceId, number> = {
  menta: 0,
  maracuja: 0,
  limao: 40,
  uva: 42,
  morango: 45,
  melancia: 45,
  cereja: 48,
  chocolate: 52,
  'bala-7belo': 55,
  'tutti-frutti': 60,
};

export const DRINK_SHOP_PRICES: Record<DrinkId, number> = {
  caipirinha: 0,
  'copao-whisky': 0,
  'agua-gas': 50,
  'leite-toddy': 60,
  'gin-melancia': 70,
  'redbull-melao': 80,
};

export const UPGRADES: UpgradeItem[] = [
  // 2. Upgrades da Tabacaria
  {
    id: 'foil-fork',
    tab: 'hookah',
    name: 'Garfo Furador',
    price: 80,
    icon: '🍴',
    description: 'Fura todos os furos do papel alumínio de uma vez com 1 único clique.',
    effectBadge: 'Furação instantânea',
  },
  {
    id: 'electric-brush',
    tab: 'hookah',
    name: 'Escova Elétrica na Pia',
    price: 100,
    icon: '⚡',
    description: 'Lava o vaso e o rosh instantaneamente com apenas 1 clique na pia.',
    effectBadge: 'Limpeza em 1 clique',
  },
  {
    id: 'dual-burner',
    tab: 'hookah',
    name: 'Fogareiro 2 Bocas',
    price: 150,
    icon: '🔥',
    description: 'Adiciona uma segunda boca no fogareiro para deixar carvão extra acendendo.',
    effectBadge: '2 bocas simultâneas',
  },
  {
    id: 'kaloud',
    tab: 'hookah',
    name: 'Kaloud / Controlador de Calor',
    price: 220,
    icon: '🛡️',
    description: 'Elimina a etapa de colocar/furar alumínio e aumenta a margem de tempo antes do carvão virar cinza.',
    effectBadge: 'Sem alumínio + brasa durável',
  },
  {
    id: 'gold-hookah',
    tab: 'hookah',
    name: 'Setup Premium / Narguile de Ouro',
    price: 300,
    icon: '👑',
    description: 'Altera o visual do narguile para dourado ostentação e aumenta em +20% o valor base de todos os narguiles.',
    effectBadge: '+20% valor dos narguiles',
  },

  // 3. Upgrades da Adega
  {
    id: 'lime-cutter',
    tab: 'bar',
    name: 'Cortador Automático de Limão',
    price: 90,
    icon: '🍋',
    description: 'Corta e espreme os limões da Caipirinha e da Água com Gás em 1 único clique.',
    effectBadge: 'Limão em 1 clique',
    requiresAdega: true,
  },
  {
    id: 'auto-pourer',
    tab: 'bar',
    name: 'Bico Dosador Automático',
    price: 110,
    icon: '🎯',
    description: 'A dose de whisky, gin, cachaça e energéticos cai sempre na medida perfeita com 1 clique.',
    effectBadge: 'Dose perfeita (1 clique)',
    requiresAdega: true,
  },
  {
    id: 'electric-mixer',
    tab: 'bar',
    name: 'Mixer / Coqueteleira Elétrica',
    price: 160,
    icon: '🌪️',
    description: 'Macera, chacoalha e mistura a Caipirinha e o Leite com Toddy instantaneamente.',
    effectBadge: 'Mistura instantânea',
    requiresAdega: true,
  },
  {
    id: 'freezer-trincando',
    tab: 'bar',
    name: 'Freezer Trincando',
    price: 180,
    icon: '❄️',
    description: 'Todas as bebidas saem estupidamente geladas, dando +15% de bônus na gorjeta da Adega.',
    effectBadge: '+15% gorjeta da Adega',
    requiresAdega: true,
  },

  // 4. Upgrades do Balcão & Ambiente
  {
    id: 'jbl-8bit',
    tab: 'counter',
    name: 'Caixinha JBL 8-Bit',
    price: 120,
    icon: '🔊',
    description: 'Aparece no balcão, turbina o beat de funk paulista 8-bit e faz a paciência dos clientes cair 20% mais devagar.',
    effectBadge: '-20% queda paciência + beat VIP',
  },
  {
    id: 'counter-tv',
    tab: 'counter',
    name: 'TV no Balcão passando jogo',
    price: 200,
    icon: '📺',
    description: 'Aparece no cenário do balcão passando futebol pixelado e reduz ainda mais a queda da paciência (acumula com a JBL).',
    effectBadge: '-20% queda paciência (acumula)',
  },
  {
    id: 'neon-sign',
    tab: 'counter',
    name: 'Letreiro Neon "Tabacão Inchado"',
    price: 250,
    icon: '✨',
    description: 'Acende o letreiro neon animado no fundo do balcão e aumenta o teto máximo de gorjeta de todos os pedidos (+40% → +55%).',
    effectBadge: 'Teto de gorjeta +55%',
  },
];

export function getUpgradeById(id: UpgradeId): UpgradeItem {
  return UPGRADES.find((u) => u.id === id) ?? UPGRADES[0];
}
