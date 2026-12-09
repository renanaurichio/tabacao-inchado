import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { CHARACTERS, CUSTOMER_IDS, type CharacterId } from '../data/characters';
import { DRINKS, getDrinkById, type DrinkId } from '../data/drinks';
import { getEssenceById, type EssenceId } from '../data/essences';
import { HOSES, ROSHS, STEMS, TRAYS, VASES } from '../data/hookahParts';
import { sound } from '../utils/sound';

export type GamePhase = 'title' | 'day_intro' | 'playing' | 'day_summary';
export type StationTab = 'counter' | 'hookah' | 'bar';
export type OrderType = 'hookah' | 'drink' | 'combo';
export type CoalStatus = 'off' | 'heating' | 'ideal' | 'ash';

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
  hygieneScore: number;   // 0-100
  waterScore: number;     // 0-100
  foilScore: number;      // 0-100
  coalScore: number;      // 0-100
  coalStatus: CoalStatus;
}

export interface PreparedDrink {
  drinkId: DrinkId;
  qualityScore: number; // 0-100
}

export interface OrderEvaluation {
  totalScore: number;     // 0-100
  itemScore: number;      // 0-100
  hygieneScore: number;   // 0-100
  minigameScore: number;  // 0-100
  speedScore: number;     // 0-100
  payment: number;
  tip: number;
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

export const CUSTOMERS_PER_DAY = 5;
export const FOIL_HOLE_COUNT = 12;

export function getCoalStatus(heat: number): CoalStatus {
  if (heat < 50) return 'off';
  if (heat < 70) return 'heating';
  if (heat <= 90) return 'ideal';
  return 'ash';
}

function createFreshHookahState(dirty = true): HookahWorkState {
  return {
    vaseDirt: dirty ? 65 + Math.floor(Math.random() * 25) : 0,
    roshDirt: dirty ? 55 + Math.floor(Math.random() * 30) : 0,
    vaseId: VASES[0].id,
    stemId: STEMS[0].id,
    trayId: TRAYS[0].id,
    roshId: ROSHS[0].id,
    hoseId: HOSES[0].id,
    essenceId: 'menta',
    waterLevel: 0,
    stemAttached: false,
    trayAttached: false,
    hoseAttached: false,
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

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateDayQueue(day: number): CustomerOrder[] {
  const picked = shuffle(CUSTOMER_IDS).slice(0, CUSTOMERS_PER_DAY);
  return picked.map((customerId, idx) => {
    const char = CHARACTERS[customerId];
    // Guarantee a fun mix: first customer on day 1 always orders combo
    let orderType: OrderType;
    if (day === 1 && idx === 0) {
      orderType = 'combo';
    } else {
      const r = Math.random();
      if (r < 0.25) orderType = 'hookah';
      else if (r < 0.5) orderType = 'drink';
      else orderType = 'combo';
    }

    const essenceId: EssenceId | undefined =
      orderType === 'hookah' || orderType === 'combo'
        ? char.favoriteEssence ?? 'menta'
        : undefined;

    let drinkId: DrinkId | undefined;
    if (orderType === 'drink' || orderType === 'combo') {
      if (char.favoriteDrink === 'any' || !char.favoriteDrink) {
        drinkId = DRINKS[Math.floor(Math.random() * DRINKS.length)].id;
      } else {
        drinkId = char.favoriteDrink;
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
  muted: boolean;
  toggleMute: () => void;

  day: number;
  dayGoal: number;
  totalMoney: number;
  dayRevenue: number;
  dayTips: number;
  dayScores: number[];

  queue: CustomerOrder[];
  currentIndex: number;
  currentOrder: CustomerOrder | null;
  lastEvaluation: OrderEvaluation | null;
  elapsedSeconds: number;

  trayHookah: PreparedHookah | null;
  trayDrink: PreparedDrink | null;
  clearTrayHookah: () => void;
  clearTrayDrink: () => void;

  hookah: HookahWorkState;
  setHookahPart: (
    part: 'vaseId' | 'stemId' | 'trayId' | 'roshId' | 'hoseId' | 'essenceId',
    value: string
  ) => void;
  scrubVase: () => void;
  scrubRosh: () => void;
  addWater: (amount: number) => void;
  resetWater: () => void;
  attachStem: () => void;
  attachTray: () => void;
  attachHose: () => void;
  packEssence: () => void;
  placeFoil: () => void;
  pokeFoilHole: (index: number) => void;
  placeCoalsOnRosh: () => void;
  sendHookahToTray: () => void;
  resetHookahStation: () => void;

  burner: BurnerState;
  putCoalsOnBurner: () => void;
  discardBurnerCoals: () => void;

  bar: BarWorkState;
  selectDrink: (id: DrinkId) => void;
  performDrinkStep: () => { completedStep: boolean; completedDrink: boolean };
  sendDrinkToTray: () => void;
  resetBarStation: () => void;

  startGame: () => void;
  startShift: () => void;
  acceptCurrentOrder: () => void;
  deliverOrder: () => void;
  nextCustomer: () => void;
  nextDay: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [phase, setPhase] = useState<GamePhase>('title');
  const [activeTab, setActiveTabState] = useState<StationTab>('counter');
  const [muted, setMuted] = useState(false);

  const [day, setDay] = useState(1);
  const [totalMoney, setTotalMoney] = useState(0);
  const [dayRevenue, setDayRevenue] = useState(0);
  const [dayTips, setDayTips] = useState(0);
  const [dayScores, setDayScores] = useState<number[]>([]);

  const [queue, setQueue] = useState<CustomerOrder[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastEvaluation, setLastEvaluation] = useState<OrderEvaluation | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [trayHookah, setTrayHookah] = useState<PreparedHookah | null>(null);
  const [trayDrink, setTrayDrink] = useState<PreparedDrink | null>(null);

  const [hookah, setHookah] = useState<HookahWorkState>(() => createFreshHookahState(true));
  const [bar, setBar] = useState<BarWorkState>(() => createFreshBarState());
  const [burner, setBurner] = useState<BurnerState>({ hasCoals: false, heat: 0 });

  const dayGoal = 150 + (day - 1) * 45;
  const currentOrder = queue[currentIndex] ?? null;

  const setActiveTab = useCallback((tab: StationTab) => {
    sound.click();
    setActiveTabState(tab);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sound.muted = next;
      return next;
    });
  }, []);

  // Global real-time coal burner ticker (runs across ALL tabs!)
  useEffect(() => {
    if (phase !== 'playing' || !burner.hasCoals) return;
    const interval = window.setInterval(() => {
      setBurner((prev) => {
        if (!prev.hasCoals) return prev;
        const nextHeat = Math.min(100, prev.heat + 1.3); // ~11s to reach 70% ideal
        return { ...prev, heat: nextHeat };
      });
    }, 200);
    return () => window.clearInterval(interval);
  }, [phase, burner.hasCoals]);

  // Order timer ticker
  useEffect(() => {
    if (phase !== 'playing' || !currentOrder?.accepted || lastEvaluation) return;
    const interval = window.setInterval(() => {
      if (currentOrder.acceptedAt) {
        setElapsedSeconds(Math.floor((Date.now() - currentOrder.acceptedAt) / 1000));
      }
    }, 500);
    return () => window.clearInterval(interval);
  }, [phase, currentOrder, lastEvaluation]);

  const startGame = useCallback(() => {
    sound.bell();
    setDay(1);
    setTotalMoney(0);
    setDayRevenue(0);
    setDayTips(0);
    setDayScores([]);
    setQueue(generateDayQueue(1));
    setCurrentIndex(0);
    setLastEvaluation(null);
    setTrayHookah(null);
    setTrayDrink(null);
    setHookah(createFreshHookahState(true));
    setBar(createFreshBarState());
    setBurner({ hasCoals: false, heat: 0 });
    setActiveTabState('counter');
    setPhase('day_intro');
  }, []);

  const startShift = useCallback(() => {
    sound.bell();
    setPhase('playing');
    setActiveTabState('counter');
  }, []);

  const acceptCurrentOrder = useCallback(() => {
    if (!currentOrder || currentOrder.accepted) return;
    sound.bell();
    const now = Date.now();
    setQueue((prev) =>
      prev.map((o, i) => (i === currentIndex ? { ...o, accepted: true, acceptedAt: now } : o))
    );
    setElapsedSeconds(0);
  }, [currentOrder, currentIndex]);

  // Hookah Station Actions
  const setHookahPart = useCallback(
    (part: 'vaseId' | 'stemId' | 'trayId' | 'roshId' | 'hoseId' | 'essenceId', value: string) => {
      sound.click();
      setHookah((prev) => ({ ...prev, [part]: value }));
    },
    []
  );

  const scrubVase = useCallback(() => {
    sound.scrub();
    setHookah((prev) => ({ ...prev, vaseDirt: Math.max(0, prev.vaseDirt - 16) }));
  }, []);

  const scrubRosh = useCallback(() => {
    sound.scrub();
    setHookah((prev) => ({ ...prev, roshDirt: Math.max(0, prev.roshDirt - 16) }));
  }, []);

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

  const attachStem = useCallback(() => {
    sound.click();
    setHookah((prev) => ({ ...prev, stemAttached: true }));
  }, []);

  const attachTray = useCallback(() => {
    sound.click();
    setHookah((prev) => (prev.stemAttached ? { ...prev, trayAttached: true } : prev));
  }, []);

  const attachHose = useCallback(() => {
    sound.click();
    setHookah((prev) => (prev.trayAttached ? { ...prev, hoseAttached: true } : prev));
  }, []);

  const packEssence = useCallback(() => {
    sound.click();
    setHookah((prev) => ({ ...prev, essencePacked: true }));
  }, []);

  const placeFoil = useCallback(() => {
    sound.can();
    setHookah((prev) => (prev.essencePacked ? { ...prev, foilPlaced: true } : prev));
  }, []);

  const pokeFoilHole = useCallback((index: number) => {
    sound.poke();
    setHookah((prev) => {
      if (!prev.foilPlaced || prev.foilHoles[index]) return prev;
      const nextHoles = [...prev.foilHoles];
      nextHoles[index] = true;
      return { ...prev, foilHoles: nextHoles };
    });
  }, []);

  const putCoalsOnBurner = useCallback(() => {
    sound.sizzle();
    setBurner({ hasCoals: true, heat: 5 });
  }, []);

  const discardBurnerCoals = useCallback(() => {
    sound.click();
    setBurner({ hasCoals: false, heat: 0 });
  }, []);

  const placeCoalsOnRosh = useCallback(() => {
    if (!burner.hasCoals) return;
    sound.sizzle();
    const heatNow = burner.heat;
    setHookah((prev) => ({
      ...prev,
      coalsPlaced: true,
      coalHeatAtPlacement: heatNow,
    }));
    setBurner({ hasCoals: false, heat: 0 });
  }, [burner]);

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
    const foilScore = Math.round((pokedCount / FOIL_HOLE_COUNT) * 100);

    const heat = hookah.coalHeatAtPlacement ?? 0;
    const coalStatus = getCoalStatus(heat);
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
    });
    setHookah(createFreshHookahState(true));
  }, [hookah]);

  const resetHookahStation = useCallback(() => {
    sound.click();
    setHookah(createFreshHookahState(true));
  }, []);

  // Bar Station Actions
  const selectDrink = useCallback((id: DrinkId) => {
    sound.click();
    setBar({
      selectedDrinkId: id,
      stepIndex: 0,
      stepProgress: 0,
      isComplete: false,
    });
  }, []);

  const performDrinkStep = useCallback((): { completedStep: boolean; completedDrink: boolean } => {
    let completedStep = false;
    let completedDrink = false;

    setBar((prev) => {
      if (!prev.selectedDrinkId || prev.isComplete) return prev;
      const recipe = getDrinkById(prev.selectedDrinkId);
      const step = recipe.steps[prev.stepIndex];
      if (!step) return prev;

      sound.playByName(step.sound);
      const nextProgress = prev.stepProgress + 1;
      if (nextProgress >= step.targetCount) {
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
  }, []);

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

  // Deliver & Evaluate Order
  const deliverOrder = useCallback(() => {
    if (!currentOrder || !currentOrder.accepted || lastEvaluation) return;

    const details: string[] = [];
    const needsHookah = currentOrder.orderType === 'hookah' || currentOrder.orderType === 'combo';
    const needsDrink = currentOrder.orderType === 'drink' || currentOrder.orderType === 'combo';

    // 1. Item Accuracy (0-100)
    let itemPoints = 0;
    let itemMax = 0;
    let basePrice = 0;

    if (needsHookah && currentOrder.essenceId) {
      itemMax += 50;
      basePrice += getEssenceById(currentOrder.essenceId).price;
      if (!trayHookah) {
        details.push('Faltou o narguile!');
      } else if (trayHookah.essenceId === currentOrder.essenceId) {
        itemPoints += 50;
        details.push(`Essência ${getEssenceById(trayHookah.essenceId).name} certinha!`);
      } else {
        itemPoints += 15;
        details.push(
          `Essência errada (veio ${getEssenceById(trayHookah.essenceId).name}, pediu ${getEssenceById(currentOrder.essenceId).name})`
        );
      }
    }

    if (needsDrink && currentOrder.drinkId) {
      itemMax += 50;
      basePrice += getDrinkById(currentOrder.drinkId).price;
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
        if (trayHookah.coalStatus === 'ideal') details.push('Carvão em brasa no ponto ideal!');
        else if (trayHookah.coalStatus === 'off') details.push('Carvão foi apagado pro rosh!');
        else if (trayHookah.coalStatus === 'ash') details.push('Carvão passou do ponto e virou cinza!');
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

    // 4. Speed Score (0-100)
    const seconds = currentOrder.acceptedAt
      ? Math.floor((Date.now() - currentOrder.acceptedAt) / 1000)
      : 30;
    const speedScore =
      seconds <= 55 ? 100 : Math.max(40, Math.round(100 - (seconds - 55) * 1.2));

    // Weighted Total Score (0-100)
    const totalScore = Math.round(
      itemScore * 0.4 + hygieneScore * 0.2 + minigameScore * 0.25 + speedScore * 0.15
    );

    const payment = Math.max(5, Math.round(basePrice * (0.45 + (totalScore / 100) * 0.55)));
    const tip =
      totalScore >= 90
        ? Math.round(basePrice * 0.3)
        : totalScore >= 75
          ? Math.round(basePrice * 0.15)
          : 0;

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
      speedScore,
      payment,
      tip,
      customerLine,
      ellenLine,
      ellenMood,
      details,
    });

    setDayRevenue((r) => r + payment);
    setDayTips((t) => t + tip);
    setTotalMoney((m) => m + payment + tip);
    setDayScores((s) => [...s, totalScore]);
    setTrayHookah(null);
    setTrayDrink(null);
  }, [currentOrder, lastEvaluation, trayHookah, trayDrink]);

  const nextCustomer = useCallback(() => {
    sound.click();
    setLastEvaluation(null);
    setElapsedSeconds(0);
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
    setDayRevenue(0);
    setDayTips(0);
    setDayScores([]);
    setQueue(generateDayQueue(next));
    setCurrentIndex(0);
    setLastEvaluation(null);
    setTrayHookah(null);
    setTrayDrink(null);
    setHookah(createFreshHookahState(true));
    setBar(createFreshBarState());
    setBurner({ hasCoals: false, heat: 0 });
    setActiveTabState('counter');
    setPhase('day_intro');
  }, [day]);

  return (
    <GameContext.Provider
      value={{
        phase,
        activeTab,
        setActiveTab,
        muted,
        toggleMute,
        day,
        dayGoal,
        totalMoney,
        dayRevenue,
        dayTips,
        dayScores,
        queue,
        currentIndex,
        currentOrder,
        lastEvaluation,
        elapsedSeconds,
        trayHookah,
        trayDrink,
        clearTrayHookah,
        clearTrayDrink,
        hookah,
        setHookahPart,
        scrubVase,
        scrubRosh,
        addWater,
        resetWater,
        attachStem,
        attachTray,
        attachHose,
        packEssence,
        placeFoil,
        pokeFoilHole,
        placeCoalsOnRosh,
        sendHookahToTray,
        resetHookahStation,
        burner,
        putCoalsOnBurner,
        discardBurnerCoals,
        bar,
        selectDrink,
        performDrinkStep,
        sendDrinkToTray,
        resetBarStation,
        startGame,
        startShift,
        acceptCurrentOrder,
        deliverOrder,
        nextCustomer,
        nextDay,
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
