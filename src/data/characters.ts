import type { DrinkId } from './drinks';
import type { EssenceId } from './essences';

export type CharacterId =
  | 'ellen'
  | 'leon'
  | 'paulo'
  | 'nathan'
  | 'marcelle'
  | 'spin'
  | 'julio'
  | 'gustavo'
  | 'mian'
  | 'raul'
  | 'luiz'
  | 'ottho'
  | 'alvin'
  | 'guilherme';

export interface Character {
  id: CharacterId;
  name: string;
  role: 'boss' | 'customer';
  avatar: string;
  favoriteEssence?: EssenceId;
  favoriteDrink?: DrinkId | 'any';
  personality: string;
  greetings: string[];
  happyLines: string[];
  angryLines: string[];
}

export const CHARACTERS: Record<CharacterId, Character> = {
  ellen: {
    id: 'ellen',
    name: 'Ellen',
    role: 'boss',
    avatar: '/assets/characters/ellen.png',
    personality: 'Dona e Chefona do Tabacão Inchado. Exigente, carismática e paulistana raiz.',
    greetings: [
      'Bora abrir as portas! Hoje o Tabacão Inchado vai lotar, não deixa o carvão queimar!',
      'Atenção na pia, hein! Cliente nenhum merece fumar em vaso sujo aqui no meu tabacão.',
      'Mantém o ritmo no balcão e na adega! Se a nota for alta, a gorjeta canta.',
    ],
    happyLines: [
      'Aí sim!! Isso que é padrão Tabacão Inchado! Mandou bem demais!',
      'Perfeito! O cliente saiu sorrindo de orelha a orelha. Continua assim!',
      'Brabo demais! Carvão no ponto e drink trincando — orgulho da chefia!',
    ],
    angryLines: [
      'Ô meu anjo, que vacilo foi esse?! Olha a comanda direito antes de entregar!',
      'Ei! Assim a gente perde a freguesia! Capricha na limpeza e no ponto do carvão!',
      'Pô, dá uma segurada nos erros! Se continuar assim vou descontar do teu vale-copão!',
    ],
  },
  leon: {
    id: 'leon',
    name: 'Leon',
    role: 'customer',
    avatar: '/assets/characters/leon.png',
    favoriteEssence: 'menta',
    favoriteDrink: 'gin-melancia',
    personality: 'Chega sempre no estilo pra curtir a noite.',
    greetings: ['Salve! Cheguei pra relaxar no Tabacão.'],
    happyLines: ['Pesado demais! Menta geladinha e gin no ponto!'],
    angryLines: ['Pô mano, não era bem isso que eu pedi...'],
  },
  paulo: {
    id: 'paulo',
    name: 'Paulo',
    role: 'customer',
    avatar: '/assets/characters/paulo.png',
    favoriteEssence: 'menta',
    favoriteDrink: 'agua-gas',
    personality: 'De óculos escuro até de noite, curte frescor.',
    greetings: ['E aí, chefe! Quero algo bem refrescante hoje.'],
    happyLines: ['Zero defeitos! Refrescância máxima.'],
    angryLines: ['Cadê o capricho, parceiro? Ficou devendo.'],
  },
  nathan: {
    id: 'nathan',
    name: 'Nathan',
    role: 'customer',
    avatar: '/assets/characters/nathan.png',
    favoriteEssence: 'bala-7belo',
    favoriteDrink: 'copao-whisky',
    personality: 'Fã de essência doce e copão caprichado.',
    greetings: ['Fala tu! Hoje pede um rolê doce e forte.'],
    happyLines: ['Nossa, essa 7Belo tá absurda! Valeu!'],
    angryLines: ['Ih, deu ruim nesse pedido aí hein...'],
  },
  marcelle: {
    id: 'marcelle',
    name: 'Marcelle',
    role: 'customer',
    avatar: '/assets/characters/marcelle.png',
    favoriteEssence: 'cereja',
    favoriteDrink: 'redbull-melao',
    personality: 'Estilosa e exigente com o sabor.',
    greetings: ['Oi! Quero curtir o som com o meu favorito de sempre.'],
    happyLines: ['Amei!! Tá perfeito do jeitinho que eu gosto!'],
    angryLines: ['Nossa, esperava bem mais do Tabacão Inchado...'],
  },
  spin: {
    id: 'spin',
    name: 'Spin',
    role: 'customer',
    avatar: '/assets/characters/spin.png',
    favoriteEssence: 'chocolate',
    favoriteDrink: 'caipirinha',
    personality: 'Tranquilão, chega de fone e pede clássico.',
    greetings: ['Suave? Manda aquele esquema brabo pra mim.'],
    happyLines: ['Aí sim, top de linha! Vou até deixar gorjeta.'],
    angryLines: ['Complicou hein mano, dá uma atenção melhor.'],
  },
  julio: {
    id: 'julio',
    name: 'Julio',
    role: 'customer',
    avatar: '/assets/characters/julio.png',
    favoriteEssence: 'uva',
    favoriteDrink: 'copao-whisky',
    personality: 'Sempre sorridente, anima a mesa toda.',
    greetings: ['Cheguei!! Hoje é dia de comemorar no Tabacão!'],
    happyLines: ['Sensacional!! Melhor tabacaria de SP!'],
    angryLines: ['Poxa vida, quebrou o clima agora...'],
  },
  gustavo: {
    id: 'gustavo',
    name: 'Gustavo',
    role: 'customer',
    avatar: '/assets/characters/gustavo.png',
    favoriteEssence: 'maracuja',
    favoriteDrink: 'any',
    personality: 'Topa qualquer bebida da adega, mas ama maracujá.',
    greetings: ['E aí, meu consagrado! Bota pra torar hoje!'],
    happyLines: ['Mandou muito bem! Tá aprovado!'],
    angryLines: ['Opa, passou longe do que eu queria, hein!'],
  },
  mian: {
    id: 'mian',
    name: 'Mian',
    role: 'customer',
    avatar: '/assets/characters/mian.png',
    favoriteEssence: 'morango',
    favoriteDrink: 'leite-toddy',
    personality: 'Gente boa demais, famoso pelo Leite com Toddy na adega.',
    greetings: ['Opa! Cheguei pro meu momento nostalgia!'],
    happyLines: ['Que delícia!! Leite com Toddy nunca decepciona!'],
    angryLines: ['Pô, mexeu direito isso aí? Ficou meio estranho...'],
  },
  raul: {
    id: 'raul',
    name: 'Raul',
    role: 'customer',
    avatar: '/assets/characters/raul.png',
    favoriteEssence: 'melancia',
    favoriteDrink: 'copao-whisky',
    personality: 'Veio direto do evento de terno branco, exige classe.',
    greetings: ['Boa noite. Traga-me o melhor da casa, por gentileza.'],
    happyLines: ['Impecável. Serviço digno de cinco estrelas.'],
    angryLines: ['Lamentável. Esperava mais sofisticação.'],
  },
  luiz: {
    id: 'luiz',
    name: 'Luiz',
    role: 'customer',
    avatar: '/assets/characters/luiz.png',
    favoriteEssence: 'limao',
    favoriteDrink: 'caipirinha',
    personality: 'Viciado em limão — no rosh e no copo.',
    greetings: ['Fala aí! Pode caprichar no limão hoje!'],
    happyLines: ['Azedinho na medida certa! Nota dez!'],
    angryLines: ['Faltou capricho nesse limão aí, viu...'],
  },
  ottho: {
    id: 'ottho',
    name: 'Ottho',
    role: 'customer',
    avatar: '/assets/characters/ottho.png',
    favoriteEssence: 'tutti-frutti',
    favoriteDrink: 'copao-whisky',
    personality: 'Sorridente e fiel ao Tutti-Frutti.',
    greetings: ['Fala galera! Tudo certo por aqui?'],
    happyLines: ['Show de bola!! Melhor sessão da semana!'],
    angryLines: ['Vish, acho que trocou as bolas no meu pedido.'],
  },
  alvin: {
    id: 'alvin',
    name: 'Alvin',
    role: 'customer',
    avatar: '/assets/characters/alvin.png',
    favoriteEssence: 'menta',
    favoriteDrink: 'copao-whisky',
    personality: 'Direto ao ponto: menta trincando e copão.',
    greetings: ['Salve! Manda o de sempre, rapidão!'],
    happyLines: ['Brabo! Feito na moral mesmo.'],
    angryLines: ['Demorou ou veio errado, aí não dá...'],
  },
  guilherme: {
    id: 'guilherme',
    name: 'Guilherme',
    role: 'customer',
    avatar: '/assets/characters/guilherme.png',
    favoriteEssence: 'maracuja',
    favoriteDrink: 'any',
    personality: 'Corinthiano roxo, chega dando joinha e curte qualquer drink.',
    greetings: ['Salve, fiel! Bora de sessão pesada hoje!'],
    happyLines: ['Aí sim, campeão!! Tamo junto!'],
    angryLines: ['Pô, deu mole nessa jogada aí!'],
  },
};

export const CUSTOMER_IDS: CharacterId[] = (Object.keys(CHARACTERS) as CharacterId[]).filter(
  (id) => CHARACTERS[id].role === 'customer'
);
