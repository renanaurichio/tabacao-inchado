import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ESSENCES, getEssenceById } from '../../data/essences';
import { HOSES, ROSHS, STEMS, TRAYS, VASES } from '../../data/hookahParts';
import { FOIL_HOLE_COUNT, getCoalStatus, useGame } from '../../state/gameStore';
import {
  HookahPixelArt,
  HosePartPreview,
  RoshPartPreview,
  StemPartPreview,
  TrayPartPreview,
  VasePartPreview,
} from '../PixelVisuals';

// 12 target hole coordinates arranged in 2 concentric rings on the foil circle
const FOIL_DOTS: { x: number; y: number }[] = [
  // Outer ring (8)
  { x: 50, y: 14 },
  { x: 75, y: 24 },
  { x: 86, y: 50 },
  { x: 75, y: 76 },
  { x: 50, y: 86 },
  { x: 25, y: 76 },
  { x: 14, y: 50 },
  { x: 25, y: 24 },
  // Inner ring (4)
  { x: 50, y: 34 },
  { x: 66, y: 50 },
  { x: 50, y: 66 },
  { x: 34, y: 50 },
];

type AssemblyStep = 1 | 2 | 3 | 4 | 5 | 6;
type DragKind = 'stem' | 'tray' | 'hose' | 'rosh' | 'coals';

interface DragItemState {
  kind: DragKind;
  id: string;
  label: string;
  color: string;
  accent: string;
  slotIndex?: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
}

function isPointNearRect(x: number, y: number, rect: DOMRect | undefined, padding = 24): boolean {
  if (!rect) return false;
  return (
    x >= rect.left - padding &&
    x <= rect.right + padding &&
    y >= rect.top - padding &&
    y <= rect.bottom + padding
  );
}

export const HookahStation: React.FC = () => {
  const {
    hookah,
    unlockedEssences,
    hasUpgrade,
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
    burners,
    burner,
    putCoalsOnBurner,
    discardBurnerCoals,
    placeCoalsOnRosh,
    sendHookahToTray,
    resetHookahStation,
    setActiveTab,
  } = useGame();

  const [step, setStep] = useState<AssemblyStep>(1);
  const [fillingWater, setFillingWater] = useState(false);
  const [scrubSpark, setScrubSpark] = useState<string | null>(null);
  const [isDraggingWash, setIsDraggingWash] = useState(false);
  const [snappedPart, setSnappedPart] = useState<'stem' | 'tray' | 'hose' | 'rosh' | null>(null);
  const [stageToast, setStageToast] = useState<string | null>(null);
  const [dragItem, setDragItem] = useState<DragItemState | null>(null);
  const [overZone, setOverZone] = useState<DragKind | null>(null);

  const lastDragScrubRef = useRef(0);
  const stemZoneRef = useRef<HTMLDivElement>(null);
  const trayZoneRef = useRef<HTMLDivElement>(null);
  const hoseZoneRef = useRef<HTMLDivElement>(null);
  const roshZoneRef = useRef<HTMLDivElement>(null);
  const coalZoneRef = useRef<HTMLDivElement>(null);
  const stageCenterRef = useRef<HTMLDivElement>(null);

  const hasElectricBrush = hasUpgrade('electric-brush');
  const hasFoilFork = hasUpgrade('foil-fork');
  const hasDualBurner = hasUpgrade('dual-burner');
  const hasKaloud = hasUpgrade('kaloud');
  const hasGoldHookah = hasUpgrade('gold-hookah');

  // Hold-to-fill water loop
  useEffect(() => {
    if (!fillingWater) return;
    const id = window.setInterval(() => {
      addWater(3);
    }, 90);
    return () => window.clearInterval(id);
  }, [fillingWater, addWater]);

  const triggerSpark = useCallback((label: string) => {
    setScrubSpark(label);
    window.setTimeout(() => setScrubSpark(null), 450);
  }, []);

  const triggerSnapFeedback = useCallback(
    (part: 'stem' | 'tray' | 'hose' | 'rosh' | null, message: string) => {
      if (part) {
        setSnappedPart(part);
        window.setTimeout(() => setSnappedPart((curr) => (curr === part ? null : curr)), 420);
      }
      setStageToast(message);
      window.setTimeout(() => setStageToast((curr) => (curr === message ? null : curr)), 900);
    },
    []
  );

  const handleDragScrub = (target: 'vase' | 'rosh') => {
    if (!isDraggingWash) return;
    const now = Date.now();
    if (now - lastDragScrubRef.current < 110) return;
    lastDragScrubRef.current = now;
    if (target === 'vase' && hookah.vaseDirt > 0) {
      scrubVase();
      triggerSpark('🫧');
    } else if (target === 'rosh' && hookah.roshDirt > 0) {
      scrubRosh();
      triggerSpark('✨');
    }
  };

  const commitPartDrop = useCallback(
    (item: DragItemState) => {
      if (item.kind === 'stem') {
        attachStem(item.id);
        triggerSnapFeedback('stem', '✨ Corpo encaixado!');
      } else if (item.kind === 'tray') {
        attachTray(item.id);
        triggerSnapFeedback('tray', '✨ Prato encaixado!');
      } else if (item.kind === 'hose') {
        attachHose(item.id);
        triggerSnapFeedback('hose', '✨ Mangueira conectada!');
      } else if (item.kind === 'rosh') {
        attachRosh(item.id);
        triggerSnapFeedback('rosh', '✨ Rosh encaixado!');
      } else if (item.kind === 'coals') {
        placeCoalsOnRosh(item.slotIndex);
        triggerSnapFeedback(null, '🔥 Carvões em brasa!');
      }
    },
    [attachStem, attachTray, attachHose, attachRosh, placeCoalsOnRosh, triggerSnapFeedback]
  );

  const getDropRectForKind = useCallback((kind: DragKind): DOMRect | undefined => {
    const map: Record<DragKind, React.RefObject<HTMLDivElement | null>> = {
      stem: stemZoneRef,
      tray: trayZoneRef,
      hose: hoseZoneRef,
      rosh: roshZoneRef,
      coals: coalZoneRef,
    };
    return map[kind].current?.getBoundingClientRect();
  }, []);

  // Global Pointer Events for smooth Mouse + Touch drag-and-drop
  useEffect(() => {
    if (!dragItem) return;

    const handlePointerMove = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - dragItem.startX, e.clientY - dragItem.startY);
      const moved = dragItem.moved || dist > 8;
      setDragItem((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY, moved } : null));

      if (moved) {
        const targetRect = getDropRectForKind(dragItem.kind);
        const centerRect = stageCenterRef.current?.getBoundingClientRect();
        if (
          isPointNearRect(e.clientX, e.clientY, targetRect, 28) ||
          isPointNearRect(e.clientX, e.clientY, centerRect, 10)
        ) {
          setOverZone(dragItem.kind);
        } else {
          setOverZone(null);
        }
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - dragItem.startX, e.clientY - dragItem.startY);
      const wasClick = !dragItem.moved && dist <= 8;

      if (wasClick) {
        // Quick-click alternative
        commitPartDrop(dragItem);
      } else {
        const targetRect = getDropRectForKind(dragItem.kind);
        const centerRect = stageCenterRef.current?.getBoundingClientRect();
        if (
          isPointNearRect(e.clientX, e.clientY, targetRect, 32) ||
          isPointNearRect(e.clientX, e.clientY, centerRect, 14)
        ) {
          commitPartDrop(dragItem);
        }
      }

      setDragItem(null);
      setOverZone(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [dragItem, commitPartDrop, getDropRectForKind]);

  const startDrag = (
    e: React.PointerEvent,
    payload: Omit<DragItemState, 'startX' | 'startY' | 'x' | 'y' | 'moved'>
  ) => {
    e.preventDefault();
    setDragItem({
      ...payload,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    });
  };

  const handleReset = () => {
    resetHookahStation();
    setStep(1);
    setSnappedPart(null);
    setStageToast(null);
  };

  const pokedCount = hookah.foilHoles.filter(Boolean).length;
  const anyBurnerHasCoals = burners.some((b) => b.hasCoals);
  const primaryCoalStatus = getCoalStatus(burner.heat, hasKaloud);
  const waterInIdeal = hookah.waterLevel >= 65 && hookah.waterLevel <= 82;
  const selectedEssence = getEssenceById(hookah.essenceId);
  const selectedRosh = ROSHS.find((r) => r.id === hookah.roshId) ?? ROSHS[0];
  const visibleBurnerIndices = hasDualBurner ? [0, 1] : [0];
  const idealEndPercent = hasKaloud ? 96 : 90;

  // Step completion states
  const step1Done = hookah.waterLevel >= 50;
  const step2Done = hookah.stemAttached;
  const step3Done = hookah.trayAttached && hookah.hoseAttached;
  const step4Done = hookah.essencePacked && hookah.roshAttached;
  const step5Done = hasKaloud || (hookah.foilPlaced && pokedCount === FOIL_HOLE_COUNT);
  const step6Done = hookah.coalsPlaced;

  const canSendToTray =
    hookah.stemAttached &&
    hookah.trayAttached &&
    hookah.hoseAttached &&
    hookah.roshAttached &&
    hookah.waterLevel > 15 &&
    hookah.essencePacked &&
    (hasKaloud || hookah.foilPlaced) &&
    hookah.coalsPlaced;

  const stepItems: { num: AssemblyStep; label: string; done: boolean }[] = [
    { num: 1, label: 'Vaso', done: step1Done },
    { num: 2, label: 'Corpo', done: step2Done },
    { num: 3, label: 'Prato/Mang.', done: step3Done },
    { num: 4, label: 'Rosh', done: step4Done },
    { num: 5, label: hasKaloud ? 'Kaloud' : 'Alumínio', done: step5Done },
    { num: 6, label: 'Carvão', done: step6Done },
  ];

  const completedStepsCount = stepItems.filter((s) => s.done).length;

  return (
    <section
      className="flex-1 flex flex-col"
      onPointerUp={() => {
        setFillingWater(false);
        setIsDraggingWash(false);
      }}
      onPointerLeave={() => {
        setFillingWater(false);
        setIsDraggingWash(false);
      }}
    >
      {/* Main Pixel-Art Scene Container */}
      <div
        className="pixel-panel relative overflow-hidden flex-1 min-h-[560px] bg-cover bg-center p-3 flex flex-col justify-between gap-3"
        style={{ backgroundImage: "url('/assets/backgrounds/bg-hookah.png')" }}
      >
        {/* Subtle Vignette for HUD & Controls Contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black/60 pointer-events-none" />

        {/* TOP: Discreet 6-Step Progress Bar */}
        <div className="relative z-10 bg-[#150d1c]/88 backdrop-blur-[2px] border-2 border-[#0b070d] px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-[0_3px_0_rgba(0,0,0,0.55)]">
          <div className="flex items-center gap-1.5 flex-wrap flex-1">
            {stepItems.map((s) => {
              const isActive = step === s.num;
              return (
                <button
                  key={s.num}
                  id={`hookah-step-${s.num}`}
                  onClick={() => setStep(s.num)}
                  className={`px-2 py-1 border-2 border-[#0b070d] font-pixel text-[8px] sm:text-[9px] flex items-center gap-1 cursor-pointer transition-all ${
                    isActive
                      ? 'bg-fuchsia-500 text-white scale-[1.03] shadow-[0_2px_0_#0b070d]'
                      : s.done
                        ? 'bg-emerald-900/90 text-emerald-200 hover:bg-emerald-800'
                        : 'bg-[#261830]/90 text-zinc-300 hover:bg-[#342142]'
                  }`}
                >
                  <span>
                    {s.num}.{s.label}
                  </span>
                  {s.done && <span className="text-emerald-300">✓</span>}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5">
              <div className="w-20 h-2.5 bg-black border border-zinc-600 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-fuchsia-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${(completedStepsCount / 6) * 100}%` }}
                />
              </div>
              <span className="font-pixel text-[8px] text-amber-200">{completedStepsCount}/6</span>
            </div>
            <button
              onClick={handleReset}
              title="Recomeçar montagem"
              className="pixel-btn bg-[#35223e] text-[8px] font-pixel px-2 py-1 text-zinc-200"
            >
              ↺
            </button>
          </div>
        </div>

        {/* MIDDLE: 3-Column Interactive Workbench (Left Tray | Center Live Hookah | Right Burner) */}
        <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {/* LEFT PANEL: Current Step Dedicated Tray / Minigame */}
          <div className="lg:col-span-4 pixel-panel bg-[#170f21]/92 backdrop-blur-[2px] p-3 flex flex-col justify-between gap-2.5">
            {/* ==================== ETAPA 1: VASO + ÁGUA ==================== */}
            {step === 1 && (
              <>
                <div className="space-y-2.5">
                  <div className="border-b-2 border-[#392442] pb-1.5">
                    <div className="font-pixel text-[10px] text-cyan-300">
                      ETAPA 1 — VASO &amp; ÁGUA
                    </div>
                    <p className="text-base text-zinc-300 leading-tight mt-0.5">
                      Escolha o vaso, limpe e encha de água até a marca verde.
                    </p>
                  </div>

                  {/* 3 Visual Vase Options */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {VASES.map((v) => {
                      const selected = hookah.vaseId === v.id;
                      return (
                        <button
                          key={v.id}
                          id={`select-${v.id}`}
                          onClick={() => setHookahPart('vaseId', v.id)}
                          className={`pixel-btn p-1.5 flex flex-col items-center gap-1 ${
                            selected
                              ? 'bg-cyan-400/95 text-[#120d16]'
                              : 'bg-[#261830] text-zinc-100 hover:bg-[#322040]'
                          }`}
                        >
                          <VasePartPreview color={v.color} accent={v.accent} className="w-10 h-11" />
                          <span className="text-sm font-bold leading-none text-center">
                            {v.name.replace('Vaso ', '')}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Compact Vase Hygiene Scrub (keeps V2 hygiene & Electric Brush upgrade!) */}
                  {hookah.vaseDirt > 0 ? (
                    <div
                      onPointerDown={() => {
                        setIsDraggingWash(true);
                        scrubVase();
                        triggerSpark(hasElectricBrush ? '⚡' : '🫧');
                      }}
                      onPointerMove={() => handleDragScrub('vase')}
                      className="bg-[#14222e] border-2 border-[#0b070d] p-2 cursor-pointer select-none hover:bg-[#1a2c3b] relative"
                    >
                      <div className="flex items-center justify-between text-xs mb-1 pointer-events-none">
                        <span className="font-pixel text-[8px] text-cyan-300">
                          🧽 LAVAR VASO ({hookah.vaseDirt}% SUJO)
                        </span>
                        {scrubSpark && <span className="text-base">{scrubSpark}</span>}
                      </div>
                      <div className="w-full h-2.5 bg-black border border-zinc-600 pointer-events-none">
                        <div
                          className="h-full bg-cyan-400 transition-all"
                          style={{ width: `${100 - hookah.vaseDirt}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between mt-1 gap-1">
                        <span className="text-sm text-cyan-100 pointer-events-none">
                          {hasElectricBrush
                            ? '⚡ 1 clique limpa!'
                            : 'Clique ou arraste p/ esfregar'}
                        </span>
                        {hasElectricBrush && (
                          <button
                            id="btn-electric-wash-all"
                            onClick={(e) => {
                              e.stopPropagation();
                              washAllInstant();
                              triggerSpark('⚡');
                            }}
                            className="pixel-btn bg-cyan-400 text-black font-pixel text-[7px] px-1.5 py-0.5"
                          >
                            ⚡ TUDO
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-emerald-950/60 border-2 border-emerald-700 px-2.5 py-1 text-center font-pixel text-[8px] text-emerald-300">
                      ✨ VASO BRILHANDO DE LIMPO! ✓
                    </div>
                  )}

                  {/* Water Fill Minigame */}
                  <div className="bg-[#121c26] border-2 border-[#0b070d] p-2.5 space-y-2">
                    <div className="flex justify-between font-pixel text-[9px]">
                      <span className="text-sky-300">💧 ÁGUA: {hookah.waterLevel}%</span>
                      <span className={waterInIdeal ? 'text-emerald-400' : 'text-amber-300'}>
                        {waterInIdeal
                          ? 'IDEAL ✓'
                          : hookah.waterLevel > 82
                            ? 'MUITO CHEIO!'
                            : 'FAIXA VERDE'}
                      </span>
                    </div>
                    <div className="relative w-full h-5 bg-black border-2 border-zinc-500 overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 bg-emerald-500/35 border-x-2 border-emerald-400 z-10"
                        style={{ left: '65%', width: '17%' }}
                      />
                      <div
                        className="h-full bg-sky-400 transition-all duration-75"
                        style={{ width: `${hookah.waterLevel}%` }}
                      />
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        id="btn-fill-water"
                        onPointerDown={() => setFillingWater(true)}
                        onPointerUp={() => setFillingWater(false)}
                        onPointerLeave={() => setFillingWater(false)}
                        className="pixel-btn flex-1 bg-sky-400 text-black font-pixel text-[9px] py-2.5"
                      >
                        💧 SEGURAR P/ ENCHER
                      </button>
                      <button
                        onClick={resetWater}
                        title="Esvaziar vaso"
                        className="pixel-btn bg-[#2a1c36] text-zinc-200 font-pixel text-[9px] px-2.5"
                      >
                        ↺
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  id="btn-next-step-2"
                  disabled={hookah.waterLevel < 15}
                  onClick={() => setStep(2)}
                  className={`pixel-btn w-full font-pixel text-[10px] py-2.5 ${
                    waterInIdeal && hookah.vaseDirt === 0
                      ? 'bg-emerald-400 text-black'
                      : 'bg-amber-400 text-black'
                  }`}
                >
                  PRÓXIMO: CORPO (STEM) →
                </button>
              </>
            )}

            {/* ==================== ETAPA 2: CORPO (STEM) [DRAG & DROP] ==================== */}
            {step === 2 && (
              <>
                <div className="space-y-2.5">
                  <div className="border-b-2 border-[#392442] pb-1.5">
                    <div className="font-pixel text-[10px] text-amber-300">
                      ETAPA 2 — CORPO (STEM)
                    </div>
                    <p className="text-base text-zinc-300 leading-tight mt-0.5">
                      <strong>Arraste</strong> o corpo escolhido até o topo do vaso (ou clique para
                      encaixar).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {STEMS.map((s) => {
                      const isAttachedThis = hookah.stemAttached && hookah.stemId === s.id;
                      return (
                        <div
                          key={s.id}
                          id={`drag-${s.id}`}
                          onPointerDown={(e) =>
                            startDrag(e, {
                              kind: 'stem',
                              id: s.id,
                              label: s.name,
                              color: s.color,
                              accent: s.accent,
                            })
                          }
                          className={`pixel-btn touch-none select-none px-3 py-2 flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing ${
                            isAttachedThis
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#2a1c35] text-zinc-100 hover:bg-[#382547]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <StemPartPreview
                              color={s.color}
                              accent={s.accent}
                              className="w-8 h-12 shrink-0"
                            />
                            <div>
                              <div className="font-bold text-lg leading-tight">{s.name}</div>
                              <div
                                className={`text-sm leading-tight ${
                                  isAttachedThis ? 'text-emerald-100' : 'text-zinc-400'
                                }`}
                              >
                                {isAttachedThis ? '✓ Encaixado no vaso' : '✋ Arraste ou clique'}
                              </div>
                            </div>
                          </div>
                          <span className="font-pixel text-[9px] shrink-0">
                            {isAttachedThis ? 'OK ✓' : '↗'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setStep(1)}
                    className="pixel-btn bg-[#2d1e38] text-zinc-200 font-pixel text-[9px] px-3 py-2.5"
                  >
                    ←
                  </button>
                  <button
                    id="btn-next-step-3"
                    disabled={!hookah.stemAttached}
                    onClick={() => setStep(3)}
                    className="pixel-btn flex-1 bg-emerald-400 text-black font-pixel text-[10px] py-2.5"
                  >
                    PRÓXIMO: PRATO &amp; MANGUEIRA →
                  </button>
                </div>
              </>
            )}

            {/* ==================== ETAPA 3: PRATO & MANGUEIRA [DRAG & DROP] ==================== */}
            {step === 3 && (
              <>
                <div className="space-y-2.5">
                  <div className="border-b-2 border-[#392442] pb-1.5">
                    <div className="font-pixel text-[10px] text-amber-300">
                      ETAPA 3 — PRATO &amp; MANGUEIRA
                    </div>
                    <p className="text-base text-zinc-300 leading-tight mt-0.5">
                      <strong>Arraste</strong> o prato p/ o topo e a mangueira p/ a lateral (ou
                      clique).
                    </p>
                  </div>

                  {/* Trays */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between font-pixel text-[8px]">
                      <span className="text-cyan-300">PRATO (TOPO DO CORPO)</span>
                      <span className={hookah.trayAttached ? 'text-emerald-400' : 'text-amber-300'}>
                        {hookah.trayAttached ? 'ENCAIXADO ✓' : 'ARRASTE ↗'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {TRAYS.map((t) => {
                        const isAttachedThis = hookah.trayAttached && hookah.trayId === t.id;
                        return (
                          <div
                            key={t.id}
                            id={`drag-${t.id}`}
                            onPointerDown={(e) =>
                              startDrag(e, {
                                kind: 'tray',
                                id: t.id,
                                label: t.name,
                                color: t.color,
                                accent: t.accent,
                              })
                            }
                            className={`pixel-btn touch-none select-none p-1.5 flex flex-col items-center gap-1 cursor-grab active:cursor-grabbing ${
                              isAttachedThis
                                ? 'bg-emerald-600 text-white'
                                : 'bg-[#2a1c35] text-zinc-100 hover:bg-[#382547]'
                            }`}
                          >
                            <TrayPartPreview color={t.color} accent={t.accent} className="w-14 h-7" />
                            <span className="text-sm font-bold leading-none text-center">
                              {t.name.replace('Prato ', '')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Hoses */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between font-pixel text-[8px]">
                      <span className="text-fuchsia-300">MANGUEIRA (SAÍDA LATERAL)</span>
                      <span className={hookah.hoseAttached ? 'text-emerald-400' : 'text-amber-300'}>
                        {hookah.hoseAttached ? 'CONECTADA ✓' : 'ARRASTE ↗'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {HOSES.map((h) => {
                        const isAttachedThis = hookah.hoseAttached && hookah.hoseId === h.id;
                        return (
                          <div
                            key={h.id}
                            id={`drag-${h.id}`}
                            onPointerDown={(e) =>
                              startDrag(e, {
                                kind: 'hose',
                                id: h.id,
                                label: h.name,
                                color: h.color,
                                accent: h.accent,
                              })
                            }
                            className={`pixel-btn touch-none select-none p-1.5 flex flex-col items-center gap-1 cursor-grab active:cursor-grabbing ${
                              isAttachedThis
                                ? 'bg-emerald-600 text-white'
                                : 'bg-[#2a1c35] text-zinc-100 hover:bg-[#382547]'
                            }`}
                          >
                            <HosePartPreview color={h.color} accent={h.accent} className="w-10 h-10" />
                            <span className="text-sm font-bold leading-none text-center">
                              {h.name.replace('Mangueira ', '')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setStep(2)}
                    className="pixel-btn bg-[#2d1e38] text-zinc-200 font-pixel text-[9px] px-3 py-2.5"
                  >
                    ←
                  </button>
                  <button
                    id="btn-next-step-4"
                    disabled={!step3Done}
                    onClick={() => setStep(4)}
                    className="pixel-btn flex-1 bg-emerald-400 text-black font-pixel text-[10px] py-2.5"
                  >
                    PRÓXIMO: ROSH &amp; ESSÊNCIA →
                  </button>
                </div>
              </>
            )}

            {/* ==================== ETAPA 4: ROSH E ESSÊNCIA ==================== */}
            {step === 4 && (
              <>
                <div className="space-y-2">
                  <div className="border-b-2 border-[#392442] pb-1">
                    <div className="font-pixel text-[10px] text-amber-300">
                      ETAPA 4 — ROSH &amp; ESSÊNCIA
                    </div>
                    <p className="text-sm text-zinc-300 leading-tight mt-0.5">
                      Escolha a essência da comanda, monte o rosh e encaixe no topo.
                    </p>
                  </div>

                  {/* Rosh Hygiene Scrub if dirty */}
                  {hookah.roshDirt > 0 && (
                    <div
                      onPointerDown={() => {
                        setIsDraggingWash(true);
                        scrubRosh();
                        triggerSpark(hasElectricBrush ? '⚡' : '✨');
                      }}
                      onPointerMove={() => handleDragScrub('rosh')}
                      className="bg-[#14222e] border-2 border-[#0b070d] px-2 py-1.5 cursor-pointer select-none hover:bg-[#1a2c3b]"
                    >
                      <div className="flex items-center justify-between font-pixel text-[8px] text-cyan-300 mb-1 pointer-events-none">
                        <span>🧽 LAVAR ROSH ({hookah.roshDirt}% SUJO)</span>
                        <span>{hasElectricBrush ? '⚡ 1 CLIQUE' : 'ESFREGUE'}</span>
                      </div>
                      <div className="w-full h-2 bg-black border border-zinc-600 pointer-events-none">
                        <div
                          className="h-full bg-cyan-400 transition-all"
                          style={{ width: `${100 - hookah.roshDirt}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Essences Selector */}
                  <div>
                    <div className="font-pixel text-[8px] text-amber-200 mb-1">
                      ESSÊNCIA: {selectedEssence.name.toUpperCase()}
                    </div>
                    <div className="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto pr-0.5">
                      {ESSENCES.map((ess) => {
                        const unlocked = unlockedEssences.includes(ess.id);
                        const selected = hookah.essenceId === ess.id;
                        return (
                          <button
                            key={ess.id}
                            id={`essence-${ess.id}`}
                            disabled={!unlocked}
                            onClick={() => setHookahPart('essenceId', ess.id)}
                            className={`pixel-btn px-2 py-1 text-left flex items-center gap-1.5 ${
                              !unlocked
                                ? 'bg-[#1a121f] text-zinc-500'
                                : selected
                                  ? 'bg-amber-400 text-black'
                                  : 'bg-[#2a1b33] text-zinc-100'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 border border-black shrink-0"
                              style={{ backgroundColor: unlocked ? ess.color : '#3f3f46' }}
                            />
                            <span className="font-bold text-sm leading-none truncate">
                              {unlocked ? ess.name : `🔒 ${ess.shortName}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Rosh Style Picker (3 visual options) */}
                  <div className="grid grid-cols-3 gap-1">
                    {ROSHS.map((r) => {
                      const selected = hookah.roshId === r.id;
                      return (
                        <button
                          key={r.id}
                          onClick={() => setHookahPart('roshId', r.id)}
                          className={`pixel-btn p-1 flex flex-col items-center gap-0.5 ${
                            selected
                              ? 'bg-cyan-400 text-black'
                              : 'bg-[#261830] text-zinc-200 hover:bg-[#322040]'
                          }`}
                        >
                          <RoshPartPreview
                            color={r.color}
                            accent={r.accent}
                            essenceColor={hookah.essencePacked ? selectedEssence.color : undefined}
                            className="w-10 h-8"
                          />
                          <span className="text-xs font-bold leading-none">
                            {r.name.replace('Rosh ', '')}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Step 4 Actions: Pack Essence + Drag/Attach Rosh */}
                  <button
                    id="btn-pack-essence"
                    disabled={hookah.essencePacked}
                    onClick={packEssence}
                    className={`pixel-btn w-full py-2 px-3 font-pixel text-[9px] flex justify-between items-center ${
                      hookah.essencePacked
                        ? 'bg-emerald-700 text-white'
                        : 'bg-amber-400 text-black'
                    }`}
                  >
                    <span>1) POR ESSÊNCIA NO ROSH</span>
                    <span>{hookah.essencePacked ? 'OK ✓' : '📦'}</span>
                  </button>

                  <div
                    id="btn-attach-rosh"
                    onPointerDown={(e) => {
                      if (!hookah.essencePacked || !hookah.trayAttached) return;
                      startDrag(e, {
                        kind: 'rosh',
                        id: selectedRosh.id,
                        label: selectedRosh.name,
                        color: selectedRosh.color,
                        accent: selectedRosh.accent,
                      });
                    }}
                    className={`pixel-btn touch-none select-none w-full py-2 px-3 font-pixel text-[9px] flex justify-between items-center ${
                      !hookah.essencePacked || !hookah.trayAttached
                        ? 'opacity-45 bg-[#2a1c35] text-zinc-400 cursor-not-allowed'
                        : hookah.roshAttached
                          ? 'bg-emerald-700 text-white'
                          : 'bg-fuchsia-500 text-white cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <span>2) ENCAIXAR ROSH (ARRASTE/CLIQUE)</span>
                    <span>{hookah.roshAttached ? 'OK ✓' : '↗'}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setStep(3)}
                    className="pixel-btn bg-[#2d1e38] text-zinc-200 font-pixel text-[9px] px-3 py-2.5"
                  >
                    ←
                  </button>
                  <button
                    id="btn-next-step-5"
                    disabled={!step4Done}
                    onClick={() => setStep(5)}
                    className="pixel-btn flex-1 bg-emerald-400 text-black font-pixel text-[10px] py-2.5"
                  >
                    PRÓXIMO: {hasKaloud ? 'KALOUD' : 'ALUMÍNIO'} →
                  </button>
                </div>
              </>
            )}

            {/* ==================== ETAPA 5: ALUMÍNIO E FUROS ==================== */}
            {step === 5 && (
              <>
                <div className="space-y-2.5 flex-1 flex flex-col">
                  <div className="border-b-2 border-[#392442] pb-1.5 flex items-center justify-between">
                    <div className="font-pixel text-[10px] text-cyan-300">
                      ETAPA 5 — {hasKaloud ? 'KALOUD VIP' : 'ALUMÍNIO & FUROS'}
                    </div>
                    {!hasKaloud && (
                      <span className="font-pixel text-[9px] text-white">
                        {pokedCount}/{FOIL_HOLE_COUNT}
                      </span>
                    )}
                  </div>

                  {hasKaloud ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 p-3 bg-cyan-950/50 border-2 border-cyan-500">
                      <span className="text-5xl">🛡️</span>
                      <div className="font-pixel text-[10px] text-cyan-300">
                        KALOUD CONTROLADOR DE CALOR
                      </div>
                      <p className="text-lg text-zinc-200 leading-snug">
                        Etapa do alumínio automatizada! Brasa segura até <strong>96%</strong> no
                        fogareiro.
                      </p>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center gap-2.5">
                      {!hookah.foilPlaced ? (
                        <>
                          <div className="w-36 h-36 rounded-full border-4 border-dashed border-zinc-500 flex items-center justify-center text-center p-3 text-lg text-zinc-300">
                            Estique o papel alumínio bem firme sobre o rosh!
                          </div>
                          <button
                            id="btn-place-foil"
                            disabled={!hookah.essencePacked || !hookah.roshAttached}
                            onClick={placeFoil}
                            className="pixel-btn w-full bg-zinc-200 text-black font-pixel text-[10px] py-2.5"
                          >
                            🪙 ESTICAR PAPEL ALUMÍNIO
                          </button>
                        </>
                      ) : (
                        <>
                          {hasFoilFork && pokedCount < FOIL_HOLE_COUNT && (
                            <button
                              id="btn-foil-fork-all"
                              onClick={pokeAllFoilHoles}
                              className="pixel-btn w-full bg-amber-400 text-black font-pixel text-[9px] py-2"
                            >
                              🍴 GARFO FURADOR: FURAR TUDO (1 CLIQUE)
                            </button>
                          )}

                          <div className="relative w-44 h-44 rounded-full bg-gradient-to-br from-zinc-200 via-zinc-300 to-zinc-400 border-4 border-[#0b070d] shadow-inner select-none">
                            {FOIL_DOTS.map((dot, idx) => {
                              const poked = hookah.foilHoles[idx];
                              return (
                                <button
                                  key={idx}
                                  id={`foil-hole-${idx}`}
                                  onClick={() => pokeFoilHole(idx)}
                                  style={{ left: `${dot.x}%`, top: `${dot.y}%` }}
                                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 cursor-pointer transition-transform ${
                                    poked
                                      ? 'bg-[#120d16] border-zinc-600 scale-90'
                                      : 'bg-amber-300/85 border-red-600 hover:scale-125 animate-pulse'
                                  }`}
                                  title={poked ? 'Furado!' : 'Clique para furar'}
                                />
                              );
                            })}
                          </div>

                          <span className="text-base text-zinc-200">
                            {pokedCount === FOIL_HOLE_COUNT
                              ? '✨ Furação perfeita!'
                              : hasFoilFork
                                ? '🍴 1 clique fura tudo!'
                                : 'Clique nos pontinhos amarelos!'}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setStep(4)}
                    className="pixel-btn bg-[#2d1e38] text-zinc-200 font-pixel text-[9px] px-3 py-2.5"
                  >
                    ←
                  </button>
                  <button
                    id="btn-next-step-6"
                    disabled={!hasKaloud && !hookah.foilPlaced}
                    onClick={() => setStep(6)}
                    className={`pixel-btn flex-1 font-pixel text-[10px] py-2.5 ${
                      step5Done ? 'bg-emerald-400 text-black' : 'bg-amber-400 text-black'
                    }`}
                  >
                    PRÓXIMO: CARVÃO &amp; FINALIZAR →
                  </button>
                </div>
              </>
            )}

            {/* ==================== ETAPA 6: CARVÃO E FINALIZAÇÃO ==================== */}
            {step === 6 && (
              <>
                <div className="space-y-3 flex-1 flex flex-col">
                  <div className="border-b-2 border-[#392442] pb-1.5">
                    <div className="font-pixel text-[10px] text-orange-400">
                      ETAPA 6 — CARVÃO &amp; FINALIZAÇÃO
                    </div>
                    <p className="text-base text-zinc-300 leading-tight mt-0.5">
                      Pegue os carvões no ponto ideal (70%–{idealEndPercent}%) do fogareiro e
                      coloque no rosh!
                    </p>
                  </div>

                  {!hookah.coalsPlaced ? (
                    <div className="flex-1 flex flex-col justify-center gap-2.5">
                      {!anyBurnerHasCoals ? (
                        <div className="bg-[#241315] border-2 border-orange-500/60 p-3 text-center space-y-2">
                          <div className="text-3xl">🔥</div>
                          <p className="text-lg text-amber-200 leading-snug">
                            O fogareiro está vazio! Acenda os carvões primeiro.
                          </p>
                          <button
                            onClick={() => putCoalsOnBurner(0)}
                            className="pixel-btn w-full bg-orange-500 text-black font-pixel text-[9px] py-2.5"
                          >
                            🔥 ACENDER CARVÕES AGORA
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div
                            id="btn-place-coals"
                            onPointerDown={(e) => {
                              if ((!hasKaloud && !hookah.foilPlaced) || !hookah.essencePacked) {
                                return;
                              }
                              startDrag(e, {
                                kind: 'coals',
                                id: 'coals',
                                label: 'Carvões em Brasa',
                                color: primaryCoalStatus === 'ideal' ? '#f97316' : '#9a3412',
                                accent: '#fde047',
                              });
                            }}
                            className={`pixel-btn touch-none select-none p-3 flex flex-col items-center gap-2 cursor-grab active:cursor-grabbing ${
                              primaryCoalStatus === 'ideal'
                                ? 'bg-orange-400 text-black animate-pulse'
                                : 'bg-orange-700 text-white'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {[0, 1, 2].map((c) => (
                                <span
                                  key={c}
                                  className={`w-6 h-6 border-2 border-black ${
                                    primaryCoalStatus === 'ideal'
                                      ? 'bg-orange-500 shadow-[0_0_10px_#fde047]'
                                      : primaryCoalStatus === 'ash'
                                        ? 'bg-zinc-400'
                                        : 'bg-zinc-800'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-pixel text-[9px] text-center">
                              🔥 ARRASTE P/ O ROSH OU CLIQUE ({Math.round(burner.heat)}%)
                            </span>
                          </div>

                          <div className="text-center text-base text-amber-200">
                            {primaryCoalStatus === 'ideal'
                              ? '✨ Brasa no ponto perfeito! Coloque agora!'
                              : primaryCoalStatus === 'ash'
                                ? '⚠ Passou do ponto (cinza)! Descarte no fogareiro.'
                                : '⏳ Aguardando atingir 70% (faixa laranja)...'}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 bg-emerald-950/55 border-2 border-emerald-500 p-3">
                      <span className="text-4xl">💨🔥</span>
                      <div className="font-pixel text-[10px] text-emerald-300">
                        NARGUILE PRONTO &amp; FUMEGANDO!
                      </div>
                      <p className="text-lg text-zinc-200 leading-snug">
                        Essência <strong>{selectedEssence.name}</strong> pronta para ir pro Balcão!
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setStep(5)}
                    className="pixel-btn bg-[#2d1e38] text-zinc-200 font-pixel text-[9px] px-3 py-2.5"
                  >
                    ←
                  </button>
                  <button
                    id="btn-send-hookah-tray"
                    disabled={!canSendToTray}
                    onClick={() => {
                      sendHookahToTray();
                      setStep(1);
                      setActiveTab('counter');
                    }}
                    className="pixel-btn flex-1 bg-emerald-400 hover:bg-emerald-300 text-[#120d16] font-pixel text-[10px] py-3"
                  >
                    ✓ ENVIAR P/ BALCÃO
                  </button>
                </div>
              </>
            )}
          </div>

          {/* CENTER STAGE: Live Hookah Assembled Piece-by-Piece on the Wooden Workbench */}
          <div
            ref={stageCenterRef}
            className="lg:col-span-5 flex flex-col items-center justify-between py-2 px-2 relative min-h-[340px]"
          >
            {/* Floating Header Pill */}
            <div className="flex items-center gap-2 bg-[#160e1d]/85 backdrop-blur-[2px] border-2 border-[#0b070d] px-3 py-1 shadow-[3px_3px_0_rgba(0,0,0,0.5)]">
              <span className="font-pixel text-[9px] text-amber-200">
                {hasGoldHookah ? '👑 NARGUILE OURO' : 'BANCADA DE MONTAGEM'}
              </span>
              {hookah.essencePacked && (
                <span className="text-sm px-1.5 py-0.5 bg-black/60 text-cyan-200 border border-black leading-none">
                  {selectedEssence.name}
                </span>
              )}
            </div>

            {/* Live Snap Toast */}
            {stageToast && (
              <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 px-3 py-1 bg-amber-400 text-black font-pixel text-[9px] border-2 border-black shadow-[3px_3px_0_rgba(0,0,0,0.6)] animate-float-up pointer-events-none whitespace-nowrap">
                {stageToast}
              </div>
            )}

            {/* Hookah Canvas + Interactive Drop Zones positioned over the wooden table */}
            <div className="relative flex items-end justify-center mt-auto pb-2 pt-8">
              <HookahPixelArt
                vaseId={hookah.vaseId}
                stemId={hookah.stemId}
                trayId={hookah.trayId}
                roshId={hookah.roshId}
                hoseId={hookah.hoseId}
                essenceId={hookah.essenceId}
                waterLevel={hookah.waterLevel}
                vaseDirt={hookah.vaseDirt}
                roshDirt={hookah.roshDirt}
                stemAttached={hookah.stemAttached}
                trayAttached={hookah.trayAttached}
                hoseAttached={hookah.hoseAttached}
                roshAttached={hookah.roshAttached}
                essencePacked={hookah.essencePacked}
                foilPlaced={hookah.foilPlaced}
                coalsPlaced={hookah.coalsPlaced}
                coalHeat={hookah.coalHeatAtPlacement}
                isGold={hasGoldHookah}
                usedKaloud={hasKaloud}
                snappedPart={snappedPart}
                large
              />

              {/* DROP ZONE: Step 2 — Stem above Vase */}
              {step === 2 && (!hookah.stemAttached || dragItem?.kind === 'stem') && (
                <div
                  ref={stemZoneRef}
                  className={`absolute top-[28%] left-1/2 -translate-x-1/2 w-24 h-28 border-3 border-dashed rounded-md flex items-center justify-center text-center p-1 pointer-events-none transition-all ${
                    overZone === 'stem'
                      ? 'bg-amber-400/35 border-amber-300 scale-105'
                      : 'bg-cyan-500/15 animate-drop-glow'
                  }`}
                >
                  <span className="font-pixel text-[8px] text-white drop-shadow-[0_2px_0_#000]">
                    SOLTE O CORPO AQUI
                  </span>
                </div>
              )}

              {/* DROP ZONE: Step 3 — Tray at top of Stem */}
              {step === 3 && (!hookah.trayAttached || dragItem?.kind === 'tray') && (
                <div
                  ref={trayZoneRef}
                  className={`absolute top-[22%] left-1/2 -translate-x-1/2 w-36 h-12 border-3 border-dashed rounded-md flex items-center justify-center text-center pointer-events-none transition-all ${
                    overZone === 'tray'
                      ? 'bg-amber-400/35 border-amber-300 scale-105'
                      : 'bg-cyan-500/15 animate-drop-glow'
                  }`}
                >
                  <span className="font-pixel text-[8px] text-white drop-shadow-[0_2px_0_#000]">
                    PRATO AQUI
                  </span>
                </div>
              )}

              {/* DROP ZONE: Step 3 — Hose at Side Port */}
              {step === 3 && (!hookah.hoseAttached || dragItem?.kind === 'hose') && (
                <div
                  ref={hoseZoneRef}
                  className={`absolute top-[48%] right-[-8%] w-24 h-20 border-3 border-dashed rounded-md flex items-center justify-center text-center p-1 pointer-events-none transition-all ${
                    overZone === 'hose'
                      ? 'bg-amber-400/35 border-amber-300 scale-105'
                      : 'bg-fuchsia-500/20 animate-drop-glow'
                  }`}
                >
                  <span className="font-pixel text-[7px] text-white drop-shadow-[0_2px_0_#000]">
                    MANGUEIRA AQUI
                  </span>
                </div>
              )}

              {/* DROP ZONE: Step 4 — Rosh on Top */}
              {step === 4 &&
                hookah.essencePacked &&
                (!hookah.roshAttached || dragItem?.kind === 'rosh') && (
                  <div
                    ref={roshZoneRef}
                    className={`absolute top-[10%] left-1/2 -translate-x-1/2 w-28 h-16 border-3 border-dashed rounded-md flex items-center justify-center text-center p-1 pointer-events-none transition-all ${
                      overZone === 'rosh'
                        ? 'bg-amber-400/35 border-amber-300 scale-105'
                        : 'bg-fuchsia-500/20 animate-drop-glow'
                    }`}
                  >
                    <span className="font-pixel text-[8px] text-white drop-shadow-[0_2px_0_#000]">
                      ROSH AQUI
                    </span>
                  </div>
                )}

              {/* DROP ZONE: Step 6 — Coals on Rosh */}
              {step === 6 && !hookah.coalsPlaced && anyBurnerHasCoals && (
                <div
                  ref={coalZoneRef}
                  className={`absolute top-[2%] left-1/2 -translate-x-1/2 w-28 h-16 border-3 border-dashed rounded-md flex items-center justify-center text-center p-1 pointer-events-none transition-all ${
                    overZone === 'coals'
                      ? 'bg-orange-400/40 border-orange-300 scale-105'
                      : 'bg-orange-500/20 animate-drop-glow'
                  }`}
                >
                  <span className="font-pixel text-[8px] text-white drop-shadow-[0_2px_0_#000]">
                    CARVÃO AQUI
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: Persistent Global Coal Burner(s) (aligned with fogareiros on right of bg-hookah) */}
          <div className="lg:col-span-3 flex flex-col justify-end gap-2.5">
            <div className="pixel-panel bg-[#1e1013]/92 backdrop-blur-[2px] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-1">
                <span className="font-pixel text-[9px] text-orange-400">
                  🔥 {hasDualBurner ? 'FOGAREIRO 2x' : 'FOGAREIRO'}
                </span>
                {hasKaloud && (
                  <span className="font-pixel text-[7px] px-1 py-0.5 bg-cyan-900 text-cyan-200 border border-black">
                    70–96%
                  </span>
                )}
              </div>

              {visibleBurnerIndices.map((slotIdx) => {
                const slot = burners[slotIdx];
                const slotStatus = getCoalStatus(slot.heat, hasKaloud);
                return (
                  <div
                    key={slotIdx}
                    className="bg-[#140a0c] border-2 border-[#0b070d] p-2 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-[8px] text-amber-300">
                        {hasDualBurner ? `BOCA ${slotIdx + 1}` : 'RESISTÊNCIA'}
                      </span>
                      <span className="font-pixel text-[8px] text-amber-100">
                        {slot.hasCoals ? `${Math.round(slot.heat)}%` : 'OFF'}
                      </span>
                    </div>

                    {/* Coals Visual (also draggable in Step 6!) */}
                    <div
                      onPointerDown={(e) => {
                        if (
                          step === 6 &&
                          slot.hasCoals &&
                          !hookah.coalsPlaced &&
                          hookah.essencePacked &&
                          (hasKaloud || hookah.foilPlaced)
                        ) {
                          startDrag(e, {
                            kind: 'coals',
                            id: `coals-${slotIdx}`,
                            label: 'Carvões',
                            color: slotStatus === 'ideal' ? '#f97316' : '#9a3412',
                            accent: '#fde047',
                            slotIndex: slotIdx,
                          });
                        }
                      }}
                      className={`h-10 bg-[#0c0507] border-2 border-black flex items-center justify-center gap-2 ${
                        step === 6 && slot.hasCoals && !hookah.coalsPlaced
                          ? 'cursor-grab active:cursor-grabbing touch-none'
                          : ''
                      }`}
                    >
                      {slot.hasCoals ? (
                        [0, 1, 2].map((c) => (
                          <div
                            key={c}
                            className={`w-6 h-6 border-2 border-black transition-colors ${
                              slotStatus === 'ideal'
                                ? 'bg-orange-500 shadow-[0_0_10px_#f97316] animate-pulse'
                                : slotStatus === 'heating'
                                  ? 'bg-orange-900'
                                  : slotStatus === 'ash'
                                    ? 'bg-zinc-400'
                                    : 'bg-zinc-800'
                            }`}
                          />
                        ))
                      ) : (
                        <span className="text-sm text-zinc-500">Vazio</span>
                      )}
                    </div>

                    {/* Heat Gauge */}
                    <div className="relative w-full h-3 bg-black border border-zinc-600 overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 bg-orange-400/35 border-x border-orange-300 z-10"
                        style={{ left: '70%', width: `${idealEndPercent - 70}%` }}
                      />
                      <div
                        className={`h-full transition-all duration-150 ${
                          slotStatus === 'ideal'
                            ? 'bg-orange-500'
                            : slotStatus === 'ash'
                              ? 'bg-zinc-400'
                              : 'bg-amber-600'
                        }`}
                        style={{ width: `${slot.heat}%` }}
                      />
                    </div>

                    <div className="flex gap-1.5">
                      {!slot.hasCoals ? (
                        <button
                          id={`btn-burner-start-${slotIdx}`}
                          onClick={() => putCoalsOnBurner(slotIdx)}
                          className="pixel-btn flex-1 bg-orange-500 text-black font-pixel text-[8px] py-1.5"
                        >
                          🔥 ACENDER
                        </button>
                      ) : (
                        <>
                          {step === 6 &&
                            !hookah.coalsPlaced &&
                            hookah.essencePacked &&
                            (hasKaloud || hookah.foilPlaced) && (
                              <button
                                onClick={() => {
                                  placeCoalsOnRosh(slotIdx);
                                  triggerSnapFeedback(null, '🔥 Carvões em brasa!');
                                }}
                                className="pixel-btn flex-1 bg-amber-400 text-black font-pixel text-[8px] py-1.5"
                              >
                                USAR ↗
                              </button>
                            )}
                          <button
                            onClick={() => discardBurnerCoals(slotIdx)}
                            title="Descartar carvões"
                            className="pixel-btn flex-1 bg-[#35223e] text-zinc-200 font-pixel text-[8px] py-1.5"
                          >
                            🗑 DESCARTAR
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              <p className="text-sm text-zinc-400 leading-tight">
                💡 Dica: acenda o fogareiro enquanto monta para pegar a brasa no ponto!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* FLOATING DRAG GHOST (follows mouse & touch pointer smoothly) */}
      {dragItem && dragItem.moved && (
        <div
          className="fixed pointer-events-none z-50 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_8px_12px_rgba(0,0,0,0.75)] scale-110"
          style={{ left: dragItem.x, top: dragItem.y }}
        >
          {dragItem.kind === 'stem' && (
            <StemPartPreview color={dragItem.color} accent={dragItem.accent} className="w-12 h-20" />
          )}
          {dragItem.kind === 'tray' && (
            <TrayPartPreview color={dragItem.color} accent={dragItem.accent} className="w-20 h-10" />
          )}
          {dragItem.kind === 'hose' && (
            <HosePartPreview color={dragItem.color} accent={dragItem.accent} className="w-16 h-16" />
          )}
          {dragItem.kind === 'rosh' && (
            <RoshPartPreview
              color={dragItem.color}
              accent={dragItem.accent}
              essenceColor={selectedEssence.color}
              className="w-16 h-14"
            />
          )}
          {dragItem.kind === 'coals' && (
            <div className="flex gap-1.5 bg-black/75 p-2 border-2 border-orange-400 rounded">
              {[0, 1, 2].map((c) => (
                <div
                  key={c}
                  className="w-6 h-6 bg-orange-500 border-2 border-black shadow-[0_0_10px_#fde047]"
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
