export type DrinkId =
  | 'caipirinha'
  | 'copao-whisky'
  | 'gin-melancia'
  | 'agua-gas'
  | 'redbull-melao'
  | 'leite-toddy';

export type DrinkStepAction =
  | 'tap'       // single click action (pick cup, add ice, pour, open can)
  | 'multi_tap' // multiple clicks (cut limes, macerate, stir, spoons)
  | 'shake';    // shake shaker rapidly

export interface DrinkStep {
  id: string;
  label: string;
  buttonText: string;
  action: DrinkStepAction;
  targetCount: number;
  particle: string;
  sound: 'click' | 'chop' | 'macerate' | 'ice' | 'pour' | 'shake' | 'stir' | 'can';
}

export interface DrinkRecipe {
  id: DrinkId;
  name: string;
  shortName: string;
  price: number;
  glassType: 'copao' | 'lowball' | 'tall' | 'mug';
  liquidColor: string;
  secondaryColor?: string;
  accentColor: string;
  description: string;
  steps: DrinkStep[];
}

export const DRINKS: DrinkRecipe[] = [
  {
    id: 'caipirinha',
    name: 'Caipirinha',
    shortName: 'Caipirinha',
    price: 22,
    glassType: 'lowball',
    liquidColor: '#d9f99d',
    secondaryColor: '#ecfccb',
    accentColor: '#84cc16',
    description: 'Cachaça, limão cortado, açúcar macerado, gelo e coqueteleira.',
    steps: [
      {
        id: 'cachaca',
        label: 'Dosar Cachaça',
        buttonText: 'DOSAR CACHAÇA',
        action: 'tap',
        targetCount: 1,
        particle: '🥃',
        sound: 'pour',
      },
      {
        id: 'cut-lime',
        label: 'Cortar Limões',
        buttonText: 'CORTAR LIMÃO!',
        action: 'multi_tap',
        targetCount: 4,
        particle: '🍋',
        sound: 'chop',
      },
      {
        id: 'macerate',
        label: 'Macerar com Açúcar',
        buttonText: 'MACERAR RÁPIDO!',
        action: 'multi_tap',
        targetCount: 6,
        particle: '✨',
        sound: 'macerate',
      },
      {
        id: 'ice',
        label: 'Colocar Gelo',
        buttonText: 'ADICIONAR GELO',
        action: 'tap',
        targetCount: 1,
        particle: '🧊',
        sound: 'ice',
      },
      {
        id: 'shake',
        label: 'Chacoalhar Coqueteleira',
        buttonText: 'CHACOALHAR!',
        action: 'shake',
        targetCount: 6,
        particle: '💥',
        sound: 'shake',
      },
    ],
  },
  {
    id: 'copao-whisky',
    name: 'Copão de Whisky',
    shortName: 'Copão Whisky',
    price: 25,
    glassType: 'copao',
    liquidColor: '#d97706',
    secondaryColor: '#fbbf24',
    accentColor: '#f59e0b',
    description: 'Copão 700ml, gelo de coco, dose de whisky e Red Bull.',
    steps: [
      {
        id: 'cup',
        label: 'Pegar Copão',
        buttonText: 'PEGAR COPÃO 700ML',
        action: 'tap',
        targetCount: 1,
        particle: '🥤',
        sound: 'click',
      },
      {
        id: 'coconut-ice',
        label: 'Gelo de Coco',
        buttonText: 'POR GELO DE COCO',
        action: 'multi_tap',
        targetCount: 2,
        particle: '🥥',
        sound: 'ice',
      },
      {
        id: 'whisky',
        label: 'Dose de Whisky',
        buttonText: 'DOSAR WHISKY',
        action: 'tap',
        targetCount: 1,
        particle: '🥃',
        sound: 'pour',
      },
      {
        id: 'redbull',
        label: 'Completar com Red Bull',
        buttonText: 'COMPLETAR RED BULL',
        action: 'multi_tap',
        targetCount: 2,
        particle: '⚡',
        sound: 'pour',
      },
    ],
  },
  {
    id: 'gin-melancia',
    name: 'Gin de 10 (Melancia)',
    shortName: 'Gin Melancia',
    price: 15,
    glassType: 'copao',
    liquidColor: '#f43f5e',
    secondaryColor: '#fda4af',
    accentColor: '#fb7185',
    description: 'Copão clássico da quebrada: gelo, gin e energético de melancia.',
    steps: [
      {
        id: 'cup',
        label: 'Pegar Copão',
        buttonText: 'PEGAR COPÃO',
        action: 'tap',
        targetCount: 1,
        particle: '🥤',
        sound: 'click',
      },
      {
        id: 'ice',
        label: 'Colocar Gelo',
        buttonText: 'COLOCAR GELO',
        action: 'tap',
        targetCount: 1,
        particle: '🧊',
        sound: 'ice',
      },
      {
        id: 'gin',
        label: 'Dose de Gin',
        buttonText: 'DOSAR GIN',
        action: 'tap',
        targetCount: 1,
        particle: '🍸',
        sound: 'pour',
      },
      {
        id: 'energy-watermelon',
        label: 'Energético de Melancia',
        buttonText: 'COMPLETAR MELANCIA',
        action: 'multi_tap',
        targetCount: 2,
        particle: '🍉',
        sound: 'pour',
      },
    ],
  },
  {
    id: 'agua-gas',
    name: 'Água com Gás, Gelo e Limão',
    shortName: 'Água c/ Gás',
    price: 10,
    glassType: 'tall',
    liquidColor: '#bae6fd',
    secondaryColor: '#e0f2fe',
    accentColor: '#38bdf8',
    description: 'Copo alto, bastante gelo, limão espremido na hora e água com gás.',
    steps: [
      {
        id: 'cup',
        label: 'Pegar Copo',
        buttonText: 'PEGAR COPO',
        action: 'tap',
        targetCount: 1,
        particle: '🥛',
        sound: 'click',
      },
      {
        id: 'ice',
        label: 'Colocar Gelo',
        buttonText: 'COLOCAR GELO',
        action: 'tap',
        targetCount: 1,
        particle: '🧊',
        sound: 'ice',
      },
      {
        id: 'squeeze-lime',
        label: 'Espremer Limão',
        buttonText: 'ESPREMER LIMÃO!',
        action: 'multi_tap',
        targetCount: 3,
        particle: '🍋',
        sound: 'chop',
      },
      {
        id: 'sparkling-water',
        label: 'Água com Gás',
        buttonText: 'SERVIR ÁGUA C/ GÁS',
        action: 'tap',
        targetCount: 1,
        particle: '🫧',
        sound: 'pour',
      },
    ],
  },
  {
    id: 'redbull-melao',
    name: 'Red Bull de Melão e Maracujá',
    shortName: 'RB Melão/Marac.',
    price: 18,
    glassType: 'tall',
    liquidColor: '#fbbf24',
    secondaryColor: '#a3e635',
    accentColor: '#eab308',
    description: 'Copo gelado, gelo e latinha trincando de Melão & Maracujá.',
    steps: [
      {
        id: 'cup',
        label: 'Pegar Copo',
        buttonText: 'PEGAR COPO',
        action: 'tap',
        targetCount: 1,
        particle: '🥛',
        sound: 'click',
      },
      {
        id: 'ice',
        label: 'Colocar Gelo',
        buttonText: 'COLOCAR GELO',
        action: 'tap',
        targetCount: 1,
        particle: '🧊',
        sound: 'ice',
      },
      {
        id: 'open-can',
        label: 'Abrir Lata e Servir',
        buttonText: 'ABRIR LATA & SERVIR',
        action: 'multi_tap',
        targetCount: 2,
        particle: '🍈',
        sound: 'can',
      },
    ],
  },
  {
    id: 'leite-toddy',
    name: 'Leite com Toddy',
    shortName: 'Leite c/ Toddy',
    price: 12,
    glassType: 'mug',
    liquidColor: '#78350f',
    secondaryColor: '#f5f5f4',
    accentColor: '#b45309',
    description: 'Clássico reconfortante: leite gelado, colheres caprichadas de Toddy e mexida.',
    steps: [
      {
        id: 'cup',
        label: 'Pegar Copo',
        buttonText: 'PEGAR COPO',
        action: 'tap',
        targetCount: 1,
        particle: '🥛',
        sound: 'click',
      },
      {
        id: 'milk',
        label: 'Colocar Leite',
        buttonText: 'COLOCAR LEITE',
        action: 'tap',
        targetCount: 1,
        particle: '🥛',
        sound: 'pour',
      },
      {
        id: 'toddy',
        label: 'Adicionar Colheres de Toddy',
        buttonText: 'COLHER DE TODDY!',
        action: 'multi_tap',
        targetCount: 3,
        particle: '🍫',
        sound: 'click',
      },
      {
        id: 'stir',
        label: 'Mexer com Colher',
        buttonText: 'MEXER BEM!',
        action: 'multi_tap',
        targetCount: 5,
        particle: '🥄',
        sound: 'stir',
      },
    ],
  },
];

export function getDrinkById(id: DrinkId): DrinkRecipe {
  return DRINKS.find((d) => d.id === id) ?? DRINKS[0];
}
