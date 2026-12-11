import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { CHARACTERS, CUSTOMER_IDS, type CharacterId } from '../data/characters';
import { getDrinkById, type DrinkId, type DrinkStep } from '../data/drinks';
import { getEssenceById, type EssenceId } from '../data/essences';
import { HOSES, ROSHS, STEMS, TRAYS, VASES } from '../data/hookahParts';
import {
  ADEGA_STARTER_DRINKS,
  ADEGA_UNLOCK_PRICE,
  DRINK_SHOP_PRICES,
  ESSENCE_SHOP_PRICES,
  INITIAL_UNLOCKED_ESSENCES,
  getUpgradeById,
  type UpgradeId,
} from '../data/shop';
import { funkSynth } from '../utils/funkSynth';
import { sound } from '../utils/sound';

export type GamePhase = 'title' | 'day_intro' | 'playing' | 'day_summary';
export type StationTab = 'counter' | 'hookah' | 'bar';
export type OrderType = 'hookah' | 'drink' | 'combo';
export type CoalStatus = 'off' | 'heating' | 'ideal' | 'ash';
export type TutorialId = 'day1' | 'adega' | 'combos';

export interface CustomerOrder {
  id: string;
  customerId: CharacterId;
  orderType: OrderType;
  essenceId?: EssenceId;
  drinkId?: DrinkId;
  speech: string;
  accepted: boolean;
  acceptedAt: number | null;
}

export interface PreparedHookah {
  vaseId: string;
  stemId: string;
  trayId: string;
  roshId: string;
  hoseId: string;
  essenceId: EssenceId;
  hygieneScore: number; // 0-100
  waterScore: number; // 0-100
  foilScore: number; // 0-100
  coalScore: number; // 0-100
  coalStatus: CoalStatus;
  usedKaloud: boolean;
}

export interface PreparedDrink {
  drinkId: DrinkId;
  qualityScore: number; // 0-100
}

export interface OrderEvaluation {
  totalScore: number; // 0-100
  itemScore: number; // 0-100
  hygieneScore: number; // 0-100
  minigameScore: number; // 0-100
  patienceRemaining: number; // 0-100
  tipTierLabel: string;
  payment: number;
  tip: number;
  walkedOut?: boolean;
  customerLine: string;
  ellenLine: string;
  ellenMood: 'happy' | 'neutral' | 'angry';
  details: string[];
}

export interface HookahWorkState {
  vaseDirt: number; // 0 = clean, 100 = dirty
  roshDirt: number; // 0 = clean, 100 = dirty
  vaseId: string;
  stemId: string;
  trayId: string;
  roshId: string;
  hoseId: string;
  essenceId: EssenceId;
  waterLevel: number; // 0-100
  stemAttached: boolean;
  trayAttached: boolean;
  hoseAttached: boolean;
  roshAttached: boolean;
  essencePacked: boolean;
  foilPlaced: boolean;
  foilHoles: boolean[]; // 12 target dots
  coalsPlaced: boolean;
  coalHeatAtPlacement: number | null;
}

export interface BarWorkState {
  selectedDrinkId: DrinkId | null;
  stepIndex: number;
  stepProgress: number;
  isComplete: boolean;
}

export interface BurnerState {
  hasCoals: boolean;
  heat: number; // 0-100
}

export interface DayConfig {
  customerCount: number;
  dayGoal: number;
  allowDrinks: boolean;
  allowCombos: boolean;
}

interface PersistedSave {
  day: number;
  totalMoney: number;
  adegaUnlocked: boolean;
  unlockedEssences: EssenceId[];
  unlockedDrinks: DrinkId[];
  upgrades: UpgradeId[];
  seenTutorials: TutorialId[];
  musicVolume: number;
  sfxMuted: boolean;
}

const SAVE_STORAGE_KEY = 'tabacao_inchado_v2_save';

export const FOIL_HOLE_COUNT = 12;

export function getDayConfig(day: number, adegaUnlocked: boolean): DayConfig {
  if (!adegaUnlocked) {
    if (day <= 1) {
      return { customerCount: 3, dayGoal: 70, allowDrinks: false, allowCombos: false };
    }
    if (day === 2) {
      return { customerCount: 4, dayGoal: 110, allowDrinks: false, allowCombos: false };
    }
    return {
      customerCount: 5,
      dayGoal: 110 + (day - 2) * 25,
      allowDrinks: false,
      allowCombos: false,
    };
  }

  // Adega unlocked, before Day 5: Hookah OR Drink (5 customers/day, growing goal)
  if (day < 5) {
    return {
      customerCount: 5,
      dayGoal: 130 + Math.max(0, day - 2) * 25,
      allowDrinks: true,
      allowCombos: false,
    };
  }

  // Day 5+ with Adega unlocked: Combos + Hookah + Drink (6+ customers/day)
  return {
    customerCount: Math.min(8, 6 + Math.floor((day - 5) / 2)),
    dayGoal: 210 + (day - 5) * 40,
    allowDrinks: true,
    allowCombos: true,
  };
}

/**
 * Curva gradual de tempo/paciência por dia:
 * - Dia 1 começa confortável com 180s (3 min) para o jogador aprender o drag & drop com calma.
 * - Reduz 15s por dia (180s -> 165s -> 150s -> 135s -> 120s -> 105s) até o piso mínimo justo de 90s.
 */
export function getOrderPatienceDurationSec(day: number, orderType: OrderType): number {
  const safeDay = Math.max(1, day);
  const dayBaseSec = Math.max(90, 180 - (safeDay - 1) * 15);

  if (orderType === 'combo') {
    return dayBaseSec + 30;
  }
  if (orderType === 'drink') {
    return Math.max(65, Math.round(dayBaseSec * 0.75));
  }
  return dayBaseSec;
}

export function getCoalStatus(heat: number, hasKaloud = false): CoalStatus {
  if (heat < 50) return 'off';
  if (heat < 70) return 'heating';
  const ashThreshold = hasKaloud ? 96 : 90;
  if (heat <= ashThreshold) return 'ideal';
  return 'ash';
}

export function getEffectiveDrinkStepTarget(step: DrinkStep, upgrades: UpgradeId[]): number {
  if (upgrades.includes('lime-cutter') && (step.id === 'cut-lime' || step.id === 'squeeze-lime')) {
    return 1;
  }
  if (
    upgrades.includes('auto-pourer') &&
    ['cachaca', 'whisky', 'gin', 'redbull', 'energy-watermelon'].includes(step.id)
  ) {
    return 1;
  }
  if (
    upgrades.includes('electric-mixer') &&
    ['macerate', 'shake', 'stir'].includes(step.id)
  ) {
    return 1;
  }
  return step.targetCount;
}

function loadSavedState(): PersistedSave | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedSave>;
    if (typeof parsed.day !== 'number' || typeof parsed.totalMoney !== 'number') return null;
    return {
      day: Math.max(1, parsed.day),
      totalMoney: Math.max(0, parsed.totalMoney),
      adegaUnlocked: Boolean(parsed.adegaUnlocked),
      unlockedEssences:
        Array.isArray(parsed.unlockedEssences) && parsed.unlockedEssences.length > 0
          ? (parsed.unlockedEssences as EssenceId[])
          : [...INITIAL_UNLOCKED_ESSENCES],
      unlockedDrinks: Array.isArray(parsed.unlockedDrinks)
        ? (parsed.unlockedDrinks as DrinkId[])
        : [],
      upgrades: Array.isArray(parsed.upgrades) ? (parsed.upgrades as UpgradeId[]) : [],
      seenTutorials: Array.isArray(parsed.seenTutorials)
        ? (parsed.seenTutorials as TutorialId[])
        : [],
      musicVolume: typeof parsed.musicVolume === 'number' ? parsed.musicVolume : 0.35,
      sfxMuted: Boolean(parsed.sfxMuted),
    };
  } catch {
    return null;
  }
}

function createFreshHookahState(
  dirty = true,
  defaultEssence: EssenceId = 'menta'
): HookahWorkState {
  return {
    vaseDirt: dirty ? 65 + Math.floor(Math.random() * 25) : 0,
    roshDirt: dirty ? 55 + Math.floor(Math.random() * 30) : 0,
    vaseId: VASES[0].id,
    stemId: STEMS[0].id,
    trayId: TRAYS[0].id,
    roshId: ROSHS[0].id,
    hoseId: HOSES[0].id,
    essenceId: defaultEssence,
    waterLevel: 0,
    stemAttached: false,
    trayAttached: false,
    hoseAttached: false,
    roshAttached: false,
    essencePacked: false,
    foilPlaced: false,
    foilHoles: Array(FOIL_HOLE_COUNT).fill(false),
    coalsPlaced: false,
    coalHeatAtPlacement: null,
  };
}

function createFreshBarState(): BarWorkState {
  return {
    selectedDrinkId: null,
    stepIndex: 0,
    stepProgress: 0,
    isComplete: false,
  };
}

function createFreshBurners(): BurnerState[] {
  return [
    { hasCoals: false, heat: 0 },
    { hasCoals: false, heat: 0 },
  ];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateDayQueue(
  day: number,
  adegaUnlocked: boolean,
  unlockedEssences: EssenceId[],
  unlockedDrinks: DrinkId[]
): CustomerOrder[] {
  const cfg = getDayConfig(day, adegaUnlocked);
  const safeEssences: EssenceId[] =
    unlockedEssences.length > 0 ? unlockedEssences : [...INITIAL_UNLOCKED_ESSENCES];
  const safeDrinks: DrinkId[] =
    unlockedDrinks.length > 0 ? unlockedDrinks : [...ADEGA_STARTER_DRINKS];

  const picked = shuffle(CUSTOMER_IDS).slice(0, cfg.customerCount);

  return picked.map((customerId, idx) => {
    const char = CHARACTERS[customerId];
    let orderType: OrderType = 'hookah';

    if (!cfg.allowDrinks) {
      orderType = 'hookah';
    } else if (!cfg.allowCombos) {
      // Mix of hookah OR drink — guarantee both appear nicely
      if (idx === 0) orderType = 'drink';
      else if (idx === 1) orderType = 'hookah';
      else orderType = idx % 2 === 0 ? 'drink' : 'hookah';
    } else {
      // Combos unlocked (Day 5+ with Adega)
      if (idx === 0 || idx === 2) {
        orderType = 'combo';
      } else {
        const r = Math.random();
        if (r < 0.6) orderType = 'combo';
        else if (r < 0.8) orderType = 'hookah';
        else orderType = 'drink';
      }
    }

    let essenceId: EssenceId | undefined;
    if (orderType === 'hookah' || orderType === 'combo') {
      if (char.favoriteEssence && safeEssences.includes(char.favoriteEssence)) {
        essenceId = char.favoriteEssence;
      } else {
        essenceId = safeEssences[Math.floor(Math.random() * safeEssences.length)];
      }
    }

    let drinkId: DrinkId | undefined;
    if (orderType === 'drink' || orderType === 'combo') {
      if (
        char.favoriteDrink &&
        char.favoriteDrink !== 'any' &&
        safeDrinks.includes(char.favoriteDrink)
      ) {
        drinkId = char.favoriteDrink;
      } else {
        drinkId = safeDrinks[Math.floor(Math.random() * safeDrinks.length)];
      }
    }

    const greeting = char.greetings[Math.floor(Math.random() * char.greetings.length)];
    let speech = greeting + ' ';
    if (orderType === 'combo' && essenceId && drinkId) {
      speech += `Manda um narguile de ${getEssenceById(essenceId).name} e um(a) ${getDrinkById(drinkId).name}!`;
    } else if (orderType === 'hookah' && essenceId) {
      speech += `Hoje quero só um rosh caprichado de ${getEssenceById(essenceId).name}!`;
    } else if (orderType === 'drink' && drinkId) {
      speech += `Tô com sede! Desce só um(a) ${getDrinkById(drinkId).name} pra mim!`;
    }

    return {
      id: `day${day}-cust${idx + 1}-${customerId}`,
      customerId,
      orderType,
      essenceId,
      drinkId,
      speech,
      accepted: false,
      acceptedAt: null,
    };
  });
}

interface GameContextValue {
  phase: GamePhase;
  activeTab: StationTab;
  setActiveTab: (tab: StationTab) => void;

  // Audio controls
  muted: boolean;
  toggleMute: () => void;
  musicPlaying: boolean;
  toggleMusic: () => void;
  musicVolume: number;
  setMusicVolume: (vol: number) => void;

  // Save & Progression
  hasSavedGame: boolean;
  day: number;
  dayConfig: DayConfig;
  dayGoal: number;
  totalMoney: number;
  dayRevenue: number;
  dayTips: number;
  dayScores: number[];
  dayDelivered: number;
  dayLost: number;
  dayOrderTimes: number[];

  // Unlocks & Upgrades
  adegaUnlocked: boolean;
  unlockedEssences: EssenceId[];
  unlockedDrinks: DrinkId[];
  upgrades: UpgradeId[];
  hasUpgrade: (id: UpgradeId) => boolean;

  // Shop
  shopOpen: boolean;
  setShopOpen: (open: boolean) => void;
  buyAdega: () => boolean;
  buyEssence: (id: EssenceId) => boolean;
  buyDrink: (id: DrinkId) => boolean;
  buyUpgrade: (id: UpgradeId) => boolean;

  // Tutorials
  activeTutorial: TutorialId | null;
  dismissTutorial: () => void;

  // Active shift & patience
  queue: CustomerOrder[];
  currentIndex: number;
  currentOrder: CustomerOrder | null;
  lastEvaluation: OrderEvaluation | null;
  elapsedSeconds: number;
  patience: number; // 0-100

  trayHookah: PreparedHookah | null;
  trayDrink: PreparedDrink | null;
  clearTrayHookah: () => void;
  clearTrayDrink: () => void;

  // Hookah station
  hookah: HookahWorkState;
  setHookahPart: (
    part: 'vaseId' | 'stemId' | 'trayId' | 'roshId' | 'hoseId' | 'essenceId',
    value: string
  ) => void;
  scrubVase: () => void;
  scrubRosh: () => void;
  washAllInstant: () => void;
  addWater: (amount: number) => void;
  resetWater: () => void;
  attachStem: (stemId?: string) => void;
  attachTray: (trayId?: string) => void;
  attachHose: (hoseId?: string) => void;
  attachRosh: (roshId?: string) => void;
  packEssence: () => void;
  placeFoil: () => void;
  pokeFoilHole: (index: number) => void;
  pokeAllFoilHoles: () => void;
  placeCoalsOnRosh: (slotIndex?: number) => void;
  sendHookahToTray: () => void;
  resetHookahStation: () => void;

  // Dual Burners
  burners: BurnerState[];
  burner: BurnerState; // convenience primary/most-urgent burner
  putCoalsOnBurner: (slotIndex?: number) => void;
  discardBurnerCoals: (slotIndex?: number) => void;

  // Bar station
  bar: BarWorkState;
  selectDrink: (id: DrinkId) => void;
  performDrinkStep: () => { completedStep: boolean; completedDrink: boolean };
  sendDrinkToTray: () => void;
  resetBarStation: () => void;

  // Flow
  startNewGame: () => void;
  continueSavedGame: () => void;
  startShift: () => void;
  acceptCurrentOrder: () => void;
  deliverOrder: () => void;
  nextCustomer: () => void;
  nextDay: () => void;
  repeatDay: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialSave] = useState<PersistedSave | null>(() => loadSavedState());

  const [phase, setPhase] = useState<GamePhase>('title');
  const [activeTab, setActiveTabState] = useState<StationTab>('counter');
  const [muted, setMuted] = useState<boolean>(() => {
    const m = initialSave?.sfxMuted ?? false;
    sound.muted = m;
    return m;
  });
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);
  const [musicVolume, setMusicVolumeState] = useState<number>(() => {
    const v = initialSave?.musicVolume ?? 0.35;
    funkSynth.setVolume(v);
    return v;
  });

  // Persistent progression
  const [hasSavedGame, setHasSavedGame] = useState<boolean>(() => initialSave !== null);
  const [day, setDay] = useState<number>(() => initialSave?.day ?? 1);
  const [totalMoney, setTotalMoney] = useState<number>(() => initialSave?.totalMoney ?? 0);
  const [adegaUnlocked, setAdegaUnlocked] = useState<boolean>(
    () => initialSave?.adegaUnlocked ?? false
  );
  const [unlockedEssences, setUnlockedEssences] = useState<EssenceId[]>(
    () => initialSave?.unlockedEssences ?? [...INITIAL_UNLOCKED_ESSENCES]
  );
  const [unlockedDrinks, setUnlockedDrinks] = useState<DrinkId[]>(
    () => initialSave?.unlockedDrinks ?? []
  );
  const [upgrades, setUpgrades] = useState<UpgradeId[]>(
    () => initialSave?.upgrades ?? []
  );
  const [seenTutorials, setSeenTutorials] = useState<TutorialId[]>(
    () => initialSave?.seenTutorials ?? []
  );

  // Shop & Tutorial modals
  const [shopOpen, setShopOpen] = useState<boolean>(false);
  const [activeTutorial, setActiveTutorial] = useState<TutorialId | null>(null);

  // Shift stats
  const [dayRevenue, setDayRevenue] = useState(0);
  const [dayTips, setDayTips] = useState(0);
  const [dayScores, setDayScores] = useState<number[]>([]);
  const [dayDelivered, setDayDelivered] = useState(0);
  const [dayLost, setDayLost] = useState(0);
  const [dayOrderTimes, setDayOrderTimes] = useState<number[]>([]);

  const [queue, setQueue] = useState<CustomerOrder[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastEvaluation, setLastEvaluation] = useState<OrderEvaluation | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [patience, setPatience] = useState(100);

  const [trayHookah, setTrayHookah] = useState<PreparedHookah | null>(null);
  const [trayDrink, setTrayDrink] = useState<PreparedDrink | null>(null);

  const [hookah, setHookah] = useState<HookahWorkState>(() =>
    createFreshHookahState(true, 'menta')
  );
  const [bar, setBar] = useState<BarWorkState>(() => createFreshBarState());
  const [burners, setBurners] = useState<BurnerState[]>(() => createFreshBurners());

  const dayConfig = getDayConfig(day, adegaUnlocked);
  const dayGoal = dayConfig.dayGoal;
  const currentOrder = queue[currentIndex] ?? null;

  const hasUpgrade = useCallback((id: UpgradeId) => upgrades.includes(id), [upgrades]);
  const hasKaloud = upgrades.includes('kaloud');
  const hasJbl = upgrades.includes('jbl-8bit');
  const hasTv = upgrades.includes('counter-tv');

  // Sync JBL upgrade layer with funk synthesizer
  useEffect(() => {
    funkSynth.setJblUpgraded(hasJbl);
  }, [hasJbl]);

  // Persist save to localStorage whenever progression changes (after game has started at least once)
  useEffect(() => {
    if (phase === 'title' && !hasSavedGame) return;
    try {
      const payload: PersistedSave = {
        day,
        totalMoney,
        adegaUnlocked,
        unlockedEssences,
        unlockedDrinks,
        upgrades,
        seenTutorials,
        musicVolume,
        sfxMuted: muted,
      };
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    phase,
    hasSavedGame,
    day,
    totalMoney,
    adegaUnlocked,
    unlockedEssences,
    unlockedDrinks,
    upgrades,
    seenTutorials,
    musicVolume,
    muted,
  ]);

  // Convenience primary/most-urgent burner for TopNav / OrderTicket
  const burner: BurnerState = (() => {
    const active = burners.filter((b) => b.hasCoals);
    if (active.length === 0) return burners[0];
    // Prefer ideal, then highest heat
    const ideal = active.find((b) => getCoalStatus(b.heat, hasKaloud) === 'ideal');
    if (ideal) return ideal;
    return active.reduce((best, b) => (b.heat > best.heat ? b : best), active[0]);
  })();

  const setActiveTab = useCallback(
    (tab: StationTab) => {
      if (tab === 'bar' && !adegaUnlocked) {
        sound.error();
        return;
      }
      sound.click();
      setActiveTabState(tab);
    },
    [adegaUnlocked]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sound.muted = next;
      return next;
    });
  }, []);

  const toggleMusic = useCallback(() => {
    setMusicPlaying((prev) => {
      const next = !prev;
      if (next) {
        funkSynth.setVolume(musicVolume);
        funkSynth.start();
      } else {
        funkSynth.stop();
      }
      return next;
    });
  }, [musicVolume]);

  const setMusicVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setMusicVolumeState(clamped);
    funkSynth.setVolume(clamped);
  }, []);

  const ensureMusicStarted = useCallback(() => {
    if (!funkSynth.isPlaying) {
      funkSynth.setVolume(musicVolume);
      funkSynth.start();
      setMusicPlaying(true);
    }
  }, [musicVolume]);

  const dismissTutorial = useCallback(() => {
    sound.click();
    if (activeTutorial) {
      setSeenTutorials((prev) =>
        prev.includes(activeTutorial) ? prev : [...prev, activeTutorial]
      );
    }
    setActiveTutorial(null);
  }, [activeTutorial]);

  // Global real-time coal burners ticker (runs across ALL tabs, pauses during tutorial!)
  const anyBurnerActive = burners.some((b) => b.hasCoals);
  useEffect(() => {
    if (phase !== 'playing' || !anyBurnerActive || activeTutorial) return;
    const interval = window.setInterval(() => {
      setBurners((prev) =>
        prev.map((slot) => {
          if (!slot.hasCoals) return slot;
          // Kaloud slows heat rise above 70% so coals last much longer before ash
          const step = hasKaloud && slot.heat >= 70 ? 0.65 : 1.3;
          return { ...slot, heat: Math.min(100, slot.heat + step) };
        })
      );
    }, 200);
    return () => window.clearInterval(interval);
  }, [phase, anyBurnerActive, activeTutorial, hasKaloud]);

  // Walkout handler when patience hits 0
  const triggerWalkout = useCallback(() => {
    if (!currentOrder || lastEvaluation) return;
    sound.error();
    const customer = CHARACTERS[currentOrder.customerId];
    const ellen = CHARACTERS.ellen;
    const elapsed = currentOrder.acceptedAt
      ? Math.floor((Date.now() - currentOrder.acceptedAt) / 1000)
      : 60;

    setLastEvaluation({
      totalScore: 0,
      itemScore: 0,
      hygieneScore: 0,
      minigameScore: 0,
      patienceRemaining: 0,
      tipTierLabel: 'Desistiu (0%)',
      payment: 0,
      tip: 0,
      walkedOut: true,
      customerLine: 'Cansei de esperar! Vou pra outra tabacaria!',
      ellenLine: `Pô, ${customer.name} foi embora irritado!! ${ellen.angryLines[0]}`,
      ellenMood: 'angry',
      details: ['A paciência do cliente zerou antes da entrega (R$ 0).'],
    });
    setDayLost((l) => l + 1);
    setDayScores((s) => [...s, 0]);
    setDayOrderTimes((t) => [...t, elapsed]);
    setTrayHookah(null);
    setTrayDrink(null);
    setActiveTabState('counter');
  }, [currentOrder, lastEvaluation]);

  // Real-time patience & order timer ticker (pauses during tutorial!)
  useEffect(() => {
    if (phase !== 'playing' || !currentOrder?.accepted || lastEvaluation || activeTutorial) {
      return;
    }

    const baseDurationSec = getOrderPatienceDurationSec(day, currentOrder.orderType);

    // Paciência mais generosa nos primeiros dias para aprender o drag & drop sem pressão
    let drainMultiplier = day <= 1 ? 0.85 : day === 2 ? 0.92 : 1;
    if (hasJbl) drainMultiplier *= 0.8; // -20%
    if (hasTv) drainMultiplier *= 0.8; // stacks: -20% more

    const drainPerTick = (100 / baseDurationSec) * 0.2 * drainMultiplier;

    const interval = window.setInterval(() => {
      if (currentOrder.acceptedAt) {
        setElapsedSeconds(Math.floor((Date.now() - currentOrder.acceptedAt) / 1000));
      }
      setPatience((prev) => {
        const next = Math.max(0, prev - drainPerTick);
        if (next <= 0) {
          window.setTimeout(() => triggerWalkout(), 0);
        }
        return next;
      });
    }, 200);

    return () => window.clearInterval(interval);
  }, [phase, day, currentOrder, lastEvaluation, activeTutorial, hasJbl, hasTv, triggerWalkout]);

  const prepareShiftForDay = useCallback(
    (
      targetDay: number,
      isAdegaUnlocked: boolean,
      essences: EssenceId[],
      drinks: DrinkId[]
    ) => {
      setDayRevenue(0);
      setDayTips(0);
      setDayScores([]);
      setDayDelivered(0);
      setDayLost(0);
      setDayOrderTimes([]);
      setQueue(generateDayQueue(targetDay, isAdegaUnlocked, essences, drinks));
      setCurrentIndex(0);
      setLastEvaluation(null);
      setElapsedSeconds(0);
      setPatience(100);
      setTrayHookah(null);
      setTrayDrink(null);
      setHookah(createFreshHookahState(true, essences[0] ?? 'menta'));
      setBar(createFreshBarState());
      setBurners(createFreshBurners());
      setActiveTabState('counter');
      setShopOpen(false);
      setHasSavedGame(true);
      setPhase('day_intro');
    },
    []
  );

  const startNewGame = useCallback(() => {
    sound.bell();
    ensureMusicStarted();
    const freshEssences: EssenceId[] = [...INITIAL_UNLOCKED_ESSENCES];
    setDay(1);
    setTotalMoney(0);
    setAdegaUnlocked(false);
    setUnlockedEssences(freshEssences);
    setUnlockedDrinks([]);
    setUpgrades([]);
    setSeenTutorials([]);
    setActiveTutorial(null);
    prepareShiftForDay(1, false, freshEssences, []);
  }, [ensureMusicStarted, prepareShiftForDay]);

  const continueSavedGame = useCallback(() => {
    sound.bell();
    ensureMusicStarted();
    prepareShiftForDay(day, adegaUnlocked, unlockedEssences, unlockedDrinks);
  }, [ensureMusicStarted, prepareShiftForDay, day, adegaUnlocked, unlockedEssences, unlockedDrinks]);

  const startShift = useCallback(() => {
    sound.bell();
    ensureMusicStarted();
    // Re-generate queue right before shift starts in case player bought unlocks in the Shop during day_intro!
    setQueue(generateDayQueue(day, adegaUnlocked, unlockedEssences, unlockedDrinks));
    setCurrentIndex(0);
    setLastEvaluation(null);
    setElapsedSeconds(0);
    setPatience(100);
    setHookah(createFreshHookahState(true, unlockedEssences[0] ?? 'menta'));
    setPhase('playing');
    setActiveTabState('counter');

    // Contextual Ellen tutorials
    if (day === 1 && !seenTutorials.includes('day1')) {
      setActiveTutorial('day1');
    } else if (day >= 5 && adegaUnlocked && !seenTutorials.includes('combos')) {
      setActiveTutorial('combos');
    }
  }, [ensureMusicStarted, day, adegaUnlocked, unlockedEssences, unlockedDrinks, seenTutorials]);

  const acceptCurrentOrder = useCallback(() => {
    if (!currentOrder || currentOrder.accepted) return;
    sound.bell();
    const now = Date.now();
    setQueue((prev) =>
      prev.map((o, i) => (i === currentIndex ? { ...o, accepted: true, acceptedAt: now } : o))
    );
    setElapsedSeconds(0);
    setPatience(100);
  }, [currentOrder, currentIndex]);

  // Shop Purchases
  const buyAdega = useCallback((): boolean => {
    if (adegaUnlocked || totalMoney < ADEGA_UNLOCK_PRICE) {
      sound.error();
      return false;
    }
    sound.cash();
    setTotalMoney((m) => m - ADEGA_UNLOCK_PRICE);
    setAdegaUnlocked(true);
    setUnlockedDrinks((prev) => {
      const merged = new Set<DrinkId>([...prev, ...ADEGA_STARTER_DRINKS]);
      return Array.from(merged);
    });
    if (!seenTutorials.includes('adega')) {
      setActiveTutorial('adega');
    }
    return true;
  }, [adegaUnlocked, totalMoney, seenTutorials]);

  const buyEssence = useCallback(
    (id: EssenceId): boolean => {
      const price = ESSENCE_SHOP_PRICES[id];
      if (unlockedEssences.includes(id) || totalMoney < price) {
        sound.error();
        return false;
      }
      sound.cash();
      setTotalMoney((m) => m - price);
      setUnlockedEssences((prev) => [...prev, id]);
      return true;
    },
    [unlockedEssences, totalMoney]
  );

  const buyDrink = useCallback(
    (id: DrinkId): boolean => {
      const price = DRINK_SHOP_PRICES[id];
      if (!adegaUnlocked || unlockedDrinks.includes(id) || totalMoney < price) {
        sound.error();
        return false;
      }
      sound.cash();
      setTotalMoney((m) => m - price);
      setUnlockedDrinks((prev) => [...prev, id]);
      return true;
    },
    [adegaUnlocked, unlockedDrinks, totalMoney]
  );

  const buyUpgrade = useCallback(
    (id: UpgradeId): boolean => {
      const item = getUpgradeById(id);
      if (item.requiresAdega && !adegaUnlocked) {
        sound.error();
        return false;
      }
      if (upgrades.includes(id) || totalMoney < item.price) {
        sound.error();
        return false;
      }
      sound.cash();
      setTotalMoney((m) => m - item.price);
      setUpgrades((prev) => [...prev, id]);
      return true;
    },
    [adegaUnlocked, upgrades, totalMoney]
  );

  // Hookah Station Actions
  const setHookahPart = useCallback(
    (part: 'vaseId' | 'stemId' | 'trayId' | 'roshId' | 'hoseId' | 'essenceId', value: string) => {
      if (part === 'essenceId' && !unlockedEssences.includes(value as EssenceId)) {
        sound.error();
        return;
      }
      sound.click();
      setHookah((prev) => ({ ...prev, [part]: value }));
    },
    [unlockedEssences]
  );

  const scrubVase = useCallback(() => {
    sound.scrub();
    setHookah((prev) => ({
      ...prev,
      vaseDirt: upgrades.includes('electric-brush') ? 0 : Math.max(0, prev.vaseDirt - 16),
    }));
  }, [upgrades]);

  const scrubRosh = useCallback(() => {
    sound.scrub();
    setHookah((prev) => ({
      ...prev,
      roshDirt: upgrades.includes('electric-brush') ? 0 : Math.max(0, prev.roshDirt - 16),
    }));
  }, [upgrades]);

  const washAllInstant = useCallback(() => {
    if (!upgrades.includes('electric-brush')) return;
    sound.scrub();
    setHookah((prev) => ({ ...prev, vaseDirt: 0, roshDirt: 0 }));
  }, [upgrades]);

  const addWater = useCallback((amount: number) => {
    setHookah((prev) => {
      const next = Math.min(100, prev.waterLevel + amount);
      sound.water(next);
      return { ...prev, waterLevel: next };
    });
  }, []);

  const resetWater = useCallback(() => {
    sound.pour();
    setHookah((prev) => ({ ...prev, waterLevel: 0 }));
  }, []);

  const attachStem = useCallback((stemId?: string) => {
    sound.snap();
    setHookah((prev) => ({
      ...prev,
      stemId: stemId ?? prev.stemId,
      stemAttached: true,
    }));
  }, []);

  const attachTray = useCallback((trayId?: string) => {
    sound.snap();
    setHookah((prev) =>
      prev.stemAttached
        ? { ...prev, trayId: trayId ?? prev.trayId, trayAttached: true }
        : prev
    );
  }, []);

  const attachHose = useCallback((hoseId?: string) => {
    sound.snap();
    setHookah((prev) =>
      prev.stemAttached
        ? { ...prev, hoseId: hoseId ?? prev.hoseId, hoseAttached: true }
        : prev
    );
  }, []);

  const attachRosh = useCallback((roshId?: string) => {
    sound.snap();
    setHookah((prev) =>
      prev.trayAttached
        ? { ...prev, roshId: roshId ?? prev.roshId, roshAttached: true }
        : prev
    );
  }, []);

  const packEssence = useCallback(() => {
    sound.click();
    setHookah((prev) => {
      if (hasKaloud) {
        // Kaloud skips foil & poking automatically!
        return {
          ...prev,
          essencePacked: true,
          foilPlaced: true,
          foilHoles: Array(FOIL_HOLE_COUNT).fill(true),
        };
      }
      return { ...prev, essencePacked: true };
    });
  }, [hasKaloud]);

  const placeFoil = useCallback(() => {
    sound.can();
    setHookah((prev) => (prev.essencePacked ? { ...prev, foilPlaced: true } : prev));
  }, []);

  const pokeFoilHole = useCallback(
    (index: number) => {
      sound.poke();
      setHookah((prev) => {
        if (!prev.foilPlaced) return prev;
        if (upgrades.includes('foil-fork')) {
          return { ...prev, foilHoles: Array(FOIL_HOLE_COUNT).fill(true) };
        }
        if (prev.foilHoles[index]) return prev;
        const nextHoles = [...prev.foilHoles];
        nextHoles[index] = true;
        return { ...prev, foilHoles: nextHoles };
      });
    },
    [upgrades]
  );

  const pokeAllFoilHoles = useCallback(() => {
    if (!upgrades.includes('foil-fork')) return;
    sound.poke();
    setHookah((prev) =>
      prev.foilPlaced ? { ...prev, foilHoles: Array(FOIL_HOLE_COUNT).fill(true) } : prev
    );
  }, [upgrades]);

  const putCoalsOnBurner = useCallback((slotIndex = 0) => {
    sound.sizzle();
    setBurners((prev) =>
      prev.map((b, i) => (i === slotIndex ? { hasCoals: true, heat: 5 } : b))
    );
  }, []);

  const discardBurnerCoals = useCallback((slotIndex = 0) => {
    sound.click();
    setBurners((prev) =>
      prev.map((b, i) => (i === slotIndex ? { hasCoals: false, heat: 0 } : b))
    );
  }, []);

  const placeCoalsOnRosh = useCallback(
    (slotIndex?: number) => {
      // Find requested slot or best available slot with coals
      let targetIdx = slotIndex;
      if (targetIdx === undefined) {
        const idealIdx = burners.findIndex(
          (b) => b.hasCoals && getCoalStatus(b.heat, hasKaloud) === 'ideal'
        );
        if (idealIdx !== -1) {
          targetIdx = idealIdx;
        } else {
          targetIdx = burners.findIndex((b) => b.hasCoals);
        }
      }
      if (targetIdx === undefined || targetIdx < 0 || !burners[targetIdx]?.hasCoals) return;

      sound.sizzle();
      const heatNow = burners[targetIdx].heat;
      setHookah((prev) => ({
        ...prev,
        coalsPlaced: true,
        coalHeatAtPlacement: heatNow,
      }));
      setBurners((prev) =>
        prev.map((b, i) => (i === targetIdx ? { hasCoals: false, heat: 0 } : b))
      );
    },
    [burners, hasKaloud]
  );

  const sendHookahToTray = useCallback(() => {
    sound.bell();
    const hygieneScore = Math.round(100 - (hookah.vaseDirt + hookah.roshDirt) / 2);

    // Water ideal zone: 65-82
    let waterScore = 100;
    if (hookah.waterLevel < 65) {
      waterScore = Math.max(20, Math.round(100 - (65 - hookah.waterLevel) * 1.5));
    } else if (hookah.waterLevel > 82) {
      waterScore = Math.max(25, Math.round(100 - (hookah.waterLevel - 82) * 3));
    }

    const pokedCount = hookah.foilHoles.filter(Boolean).length;
    const foilScore = hasKaloud ? 100 : Math.round((pokedCount / FOIL_HOLE_COUNT) * 100);

    const heat = hookah.coalHeatAtPlacement ?? 0;
    const coalStatus = getCoalStatus(heat, hasKaloud);
    const coalScore =
      coalStatus === 'ideal' ? 100 : coalStatus === 'heating' ? 68 : coalStatus === 'ash' ? 42 : 20;

    setTrayHookah({
      vaseId: hookah.vaseId,
      stemId: hookah.stemId,
      trayId: hookah.trayId,
      roshId: hookah.roshId,
      hoseId: hookah.hoseId,
      essenceId: hookah.essenceId,
      hygieneScore,
      waterScore,
      foilScore,
      coalScore,
      coalStatus,
      usedKaloud: hasKaloud,
    });
    setHookah(createFreshHookahState(true, unlockedEssences[0] ?? 'menta'));
  }, [hookah, hasKaloud, unlockedEssences]);

  const resetHookahStation = useCallback(() => {
    sound.click();
    setHookah(createFreshHookahState(true, unlockedEssences[0] ?? 'menta'));
  }, [unlockedEssences]);

  // Bar Station Actions
  const selectDrink = useCallback(
    (id: DrinkId) => {
      if (!unlockedDrinks.includes(id)) {
        sound.error();
        return;
      }
      sound.click();
      setBar({
        selectedDrinkId: id,
        stepIndex: 0,
        stepProgress: 0,
        isComplete: false,
      });
    },
    [unlockedDrinks]
  );

  const performDrinkStep = useCallback((): { completedStep: boolean; completedDrink: boolean } => {
    let completedStep = false;
    let completedDrink = false;

    setBar((prev) => {
      if (!prev.selectedDrinkId || prev.isComplete) return prev;
      const recipe = getDrinkById(prev.selectedDrinkId);
      const step = recipe.steps[prev.stepIndex];
      if (!step) return prev;

      sound.playByName(step.sound);
      const effectiveTarget = getEffectiveDrinkStepTarget(step, upgrades);
      const nextProgress = prev.stepProgress + 1;

      if (nextProgress >= effectiveTarget) {
        completedStep = true;
        const nextStepIndex = prev.stepIndex + 1;
        if (nextStepIndex >= recipe.steps.length) {
          completedDrink = true;
          return {
            ...prev,
            stepIndex: nextStepIndex,
            stepProgress: 0,
            isComplete: true,
          };
        }
        return {
          ...prev,
          stepIndex: nextStepIndex,
          stepProgress: 0,
        };
      }
      return {
        ...prev,
        stepProgress: nextProgress,
      };
    });

    return { completedStep, completedDrink };
  }, [upgrades]);

  const sendDrinkToTray = useCallback(() => {
    if (!bar.selectedDrinkId || !bar.isComplete) return;
    sound.bell();
    setTrayDrink({
      drinkId: bar.selectedDrinkId,
      qualityScore: 100,
    });
    setBar(createFreshBarState());
  }, [bar]);

  const resetBarStation = useCallback(() => {
    sound.click();
    setBar(createFreshBarState());
  }, []);

  const clearTrayHookah = useCallback(() => {
    sound.click();
    setTrayHookah(null);
  }, []);

  const clearTrayDrink = useCallback(() => {
    sound.click();
    setTrayDrink(null);
  }, []);

  // Deliver & Evaluate Order (V2 Formula: Base Value × Assembly Precision + Patience Tip Bonus)
  const deliverOrder = useCallback(() => {
    if (!currentOrder || !currentOrder.accepted || lastEvaluation) return;

    const details: string[] = [];
    const needsHookah = currentOrder.orderType === 'hookah' || currentOrder.orderType === 'combo';
    const needsDrink = currentOrder.orderType === 'drink' || currentOrder.orderType === 'combo';

    const hasGoldHookah = upgrades.includes('gold-hookah');
    const hasFreezer = upgrades.includes('freezer-trincando');
    const hasNeon = upgrades.includes('neon-sign');

    // 1. Item Accuracy (0-100) & Base Prices
    let itemPoints = 0;
    let itemMax = 0;
    let hookahBasePrice = 0;
    let drinkBasePrice = 0;

    if (needsHookah && currentOrder.essenceId) {
      itemMax += 50;
      const rawPrice = getEssenceById(currentOrder.essenceId).price;
      hookahBasePrice = hasGoldHookah ? Math.round(rawPrice * 1.2) : rawPrice;
      if (!trayHookah) {
        details.push('Faltou o narguile!');
      } else if (trayHookah.essenceId === currentOrder.essenceId) {
        itemPoints += 50;
        details.push(
          `Essência ${getEssenceById(trayHookah.essenceId).name} certinha!${hasGoldHookah ? ' (👑 +20% Ouro)' : ''}`
        );
      } else {
        itemPoints += 15;
        details.push(
          `Essência errada (veio ${getEssenceById(trayHookah.essenceId).name}, pediu ${getEssenceById(currentOrder.essenceId).name})`
        );
      }
    }

    if (needsDrink && currentOrder.drinkId) {
      itemMax += 50;
      drinkBasePrice = getDrinkById(currentOrder.drinkId).price;
      if (!trayDrink) {
        details.push('Faltou a bebida da adega!');
      } else if (trayDrink.drinkId === currentOrder.drinkId) {
        itemPoints += 50;
        details.push(`${getDrinkById(trayDrink.drinkId).shortName} no capricho!`);
      } else {
        itemPoints += 10;
        details.push(
          `Bebida errada (veio ${getDrinkById(trayDrink.drinkId).shortName}, pediu ${getDrinkById(currentOrder.drinkId).shortName})`
        );
      }
    }

    const basePrice = hookahBasePrice + drinkBasePrice;
    const itemScore = itemMax > 0 ? Math.round((itemPoints / itemMax) * 100) : 100;

    // 2. Hygiene Score (0-100)
    let hygieneScore = 100;
    if (needsHookah) {
      hygieneScore = trayHookah ? trayHookah.hygieneScore : 0;
      if (hygieneScore >= 90) details.push('Vaso e rosh brilhando de limpos!');
      else if (hygieneScore < 70) details.push('Narguile entregue sujo! Lave na pia antes.');
    }

    // 3. Minigame Quality Score (0-100)
    const qualityParts: number[] = [];
    if (needsHookah) {
      if (trayHookah) {
        qualityParts.push(trayHookah.waterScore, trayHookah.foilScore, trayHookah.coalScore);
        if (trayHookah.usedKaloud) details.push('Kaloud deixou o calor sob controle!');
        if (trayHookah.coalStatus === 'ideal') details.push('Carvão em brasa no ponto ideal!');
        else if (trayHookah.coalStatus === 'off') details.push('Carvão foi apagado pro rosh!');
        else if (trayHookah.coalStatus === 'ash')
          details.push('Carvão passou do ponto e virou cinza!');
        else details.push('Carvão quase no ponto.');
      } else {
        qualityParts.push(0);
      }
    }
    if (needsDrink) {
      qualityParts.push(trayDrink ? trayDrink.qualityScore : 0);
    }
    const minigameScore =
      qualityParts.length > 0
        ? Math.round(qualityParts.reduce((a, b) => a + b, 0) / qualityParts.length)
        : 100;

    // Assembly Precision Score (0-100)
    const totalScore = needsHookah
      ? Math.round(itemScore * 0.45 + hygieneScore * 0.25 + minigameScore * 0.3)
      : Math.round(itemScore * 0.6 + minigameScore * 0.4);

    // Base payment = Base Value × Assembly Precision
    const payment = Math.max(5, Math.round(basePrice * (totalScore / 100)));

    // Tip Bonus proportional to remaining patience
    const roundedPatience = Math.round(patience);
    const maxTipRate = hasNeon ? 0.55 : 0.4;
    let tipRate = 0;
    let tipTierLabel = 'Sem gorjeta (<30%)';

    if (roundedPatience > 65) {
      tipRate = maxTipRate;
      tipTierLabel = hasNeon ? 'Gorjeta VIP Neon (+55%)' : 'Gorjeta Máxima (+40%)';
    } else if (roundedPatience >= 30) {
      tipRate = 0.15;
      tipTierLabel = 'Gorjeta Média (+15%)';
    }

    let tip = Math.round(payment * tipRate);

    if (needsDrink && trayDrink && hasFreezer && roundedPatience > 0) {
      const freezerBonus = Math.round(drinkBasePrice * 0.15);
      tip += freezerBonus;
      details.push(`❄️ Freezer Trincando: +R$ ${freezerBonus} de gorjeta extra!`);
    }

    const elapsed = currentOrder.acceptedAt
      ? Math.floor((Date.now() - currentOrder.acceptedAt) / 1000)
      : elapsedSeconds;

    const customer = CHARACTERS[currentOrder.customerId];
    const ellen = CHARACTERS.ellen;

    let ellenMood: 'happy' | 'neutral' | 'angry' = 'neutral';
    let ellenLine = 'Tá ok, mas dá pra caprichar mais no próximo pedido!';
    let customerLine = customer.happyLines[0];

    if (totalScore >= 80) {
      ellenMood = 'happy';
      ellenLine = ellen.happyLines[Math.floor(Math.random() * ellen.happyLines.length)];
      customerLine = customer.happyLines[Math.floor(Math.random() * customer.happyLines.length)];
      sound.cash();
    } else if (totalScore < 60) {
      ellenMood = 'angry';
      ellenLine = ellen.angryLines[Math.floor(Math.random() * ellen.angryLines.length)];
      customerLine = customer.angryLines[Math.floor(Math.random() * customer.angryLines.length)];
      sound.error();
    } else {
      sound.cash();
    }

    setLastEvaluation({
      totalScore,
      itemScore,
      hygieneScore,
      minigameScore,
      patienceRemaining: roundedPatience,
      tipTierLabel,
      payment,
      tip,
      customerLine,
      ellenLine,
      ellenMood,
      details,
    });

    setDayDelivered((d) => d + 1);
    setDayRevenue((r) => r + payment);
    setDayTips((t) => t + tip);
    setTotalMoney((m) => m + payment + tip);
    setDayScores((s) => [...s, totalScore]);
    setDayOrderTimes((t) => [...t, elapsed]);
    setTrayHookah(null);
    setTrayDrink(null);
  }, [currentOrder, lastEvaluation, trayHookah, trayDrink, upgrades, patience, elapsedSeconds]);

  const nextCustomer = useCallback(() => {
    sound.click();
    setLastEvaluation(null);
    setElapsedSeconds(0);
    setPatience(100);
    if (currentIndex + 1 >= queue.length) {
      setPhase('day_summary');
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, queue.length]);

  const nextDay = useCallback(() => {
    sound.bell();
    const next = day + 1;
    setDay(next);
    prepareShiftForDay(next, adegaUnlocked, unlockedEssences, unlockedDrinks);
  }, [day, adegaUnlocked, unlockedEssences, unlockedDrinks, prepareShiftForDay]);

  const repeatDay = useCallback(() => {
    sound.bell();
    prepareShiftForDay(day, adegaUnlocked, unlockedEssences, unlockedDrinks);
  }, [day, adegaUnlocked, unlockedEssences, unlockedDrinks, prepareShiftForDay]);

  return (
    <GameContext.Provider
      value={{
        phase,
        activeTab,
        setActiveTab,
        muted,
        toggleMute,
        musicPlaying,
        toggleMusic,
        musicVolume,
        setMusicVolume,
        hasSavedGame,
        day,
        dayConfig,
        dayGoal,
        totalMoney,
        dayRevenue,
        dayTips,
        dayScores,
        dayDelivered,
        dayLost,
        dayOrderTimes,
        adegaUnlocked,
        unlockedEssences,
        unlockedDrinks,
        upgrades,
        hasUpgrade,
        shopOpen,
        setShopOpen,
        buyAdega,
        buyEssence,
        buyDrink,
        buyUpgrade,
        activeTutorial,
        dismissTutorial,
        queue,
        currentIndex,
        currentOrder,
        lastEvaluation,
        elapsedSeconds,
        patience,
        trayHookah,
        trayDrink,
        clearTrayHookah,
        clearTrayDrink,
        hookah,
        setHookahPart,
        scrubVase,
        scrubRosh,
        washAllInstant,
        addWater,
        resetWater,
        attachStem,
        attachTray,
        attachHose,
        attachRosh,
        packEssence,
        placeFoil,
        pokeFoilHole,
        pokeAllFoilHoles,
        placeCoalsOnRosh,
        sendHookahToTray,
        resetHookahStation,
        burners,
        burner,
        putCoalsOnBurner,
        discardBurnerCoals,
        bar,
        selectDrink,
        performDrinkStep,
        sendDrinkToTray,
        resetBarStation,
        startNewGame,
        continueSavedGame,
        startShift,
        acceptCurrentOrder,
        deliverOrder,
        nextCustomer,
        nextDay,
        repeatDay,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
