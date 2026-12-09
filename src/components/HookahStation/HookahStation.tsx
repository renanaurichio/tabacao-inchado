import React, { useEffect, useRef, useState } from 'react';
import { ESSENCES, getEssenceById } from '../../data/essences';
import { HOSES, ROSHS, STEMS, TRAYS, VASES } from '../../data/hookahParts';
import { FOIL_HOLE_COUNT, getCoalStatus, useGame } from '../../state/gameStore';
import { HookahPixelArt } from '../PixelVisuals';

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

type SubStep = 'sink' | 'parts' | 'build' | 'foil';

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

  const [activeSub, setActiveSub] = useState<SubStep>('sink');
  const [fillingWater, setFillingWater] = useState(false);
  const [scrubSpark, setScrubSpark] = useState<string | null>(null);
  const [isDraggingWash, setIsDraggingWash] = useState(false);
  const lastDragScrubRef = useRef(0);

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

  const triggerSpark = (label: string) => {
    setScrubSpark(label);
    window.setTimeout(() => setScrubSpark(null), 450);
  };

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

  const pokedCount = hookah.foilHoles.filter(Boolean).length;
  const anyBurnerHasCoals = burners.some((b) => b.hasCoals);
  const primaryCoalStatus = getCoalStatus(burner.heat, hasKaloud);
  const isClean = hookah.vaseDirt === 0 && hookah.roshDirt === 0;
  const isAssembled = hookah.stemAttached && hookah.trayAttached && hookah.hoseAttached;
  const waterInIdeal = hookah.waterLevel >= 65 && hookah.waterLevel <= 82;
  const canSendToTray =
    isAssembled &&
    hookah.waterLevel > 15 &&
    hookah.essencePacked &&
    (hasKaloud || hookah.foilPlaced) &&
    hookah.coalsPlaced;

  const selectedEssence = getEssenceById(hookah.essenceId);
  const visibleBurnerIndices = hasDualBurner ? [0, 1] : [0];
  const idealEndPercent = hasKaloud ? 96 : 90;

  return (
    <section
      className="flex-1 flex flex-col gap-3"
      onPointerUp={() => {
        setFillingWater(false);
        setIsDraggingWash(false);
      }}
      onPointerLeave={() => {
        setFillingWater(false);
        setIsDraggingWash(false);
      }}
    >
      {/* Top Sub-step Tabs + Global Burner Bar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
        {/* Main Workbench */}
        <div className="xl:col-span-8 pixel-panel bg-[#1e1324] p-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#392442] pb-3">
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-fuchsia-300">
                💨 ESTAÇÃO DA TABACARIA
              </h2>
              <p className="text-lg text-zinc-300 leading-none mt-1">
                1. Lave na pia → 2. Escolha peças &amp; essência → 3. Monte &amp; água → 4.{' '}
                {hasKaloud ? 'Kaloud & carvão' : 'Alumínio & carvão'}
              </p>
            </div>
            <button
              onClick={resetHookahStation}
              className="pixel-btn bg-[#35223e] text-xs font-pixel px-2.5 py-1.5 text-zinc-200"
            >
              ↺ RESETAR
            </button>
          </div>

          {/* Step selector buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'sink' as SubStep, label: '1. PIA', done: isClean },
              { id: 'parts' as SubStep, label: '2. PEÇAS', done: true },
              {
                id: 'build' as SubStep,
                label: '3. MONTAR',
                done: isAssembled && hookah.waterLevel >= 50,
              },
              { id: 'foil' as SubStep, label: '4. ROSH', done: hookah.coalsPlaced },
            ].map((s) => (
              <button
                key={s.id}
                id={`hookah-step-${s.id}`}
                onClick={() => setActiveSub(s.id)}
                className={`pixel-btn py-2 px-2 font-pixel text-[10px] flex items-center justify-center gap-1.5 ${
                  activeSub === s.id
                    ? 'bg-fuchsia-500 text-white'
                    : 'bg-[#2c1c36] text-zinc-200'
                }`}
              >
                <span>{s.label}</span>
                {s.done && <span className="text-emerald-300">✓</span>}
              </button>
            ))}
          </div>

          {/* STEP 1: PIA / HIGIENIZAÇÃO */}
          {activeSub === 'sink' && (
            <div className="bg-[#141c24] border-3 border-[#0b070d] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-pixel text-[11px] text-cyan-300">
                  🚰 PIA DE HIGIENIZAÇÃO
                </span>
                {hasElectricBrush && !isClean ? (
                  <button
                    id="btn-electric-wash-all"
                    onClick={() => {
                      washAllInstant();
                      triggerSpark('⚡');
                    }}
                    className="pixel-btn bg-cyan-400 text-black font-pixel text-[9px] px-3 py-1.5"
                  >
                    ⚡ ESCOVA ELÉTRICA: LAVAR TUDO (1 CLIQUE)
                  </button>
                ) : (
                  <span className="text-lg text-cyan-100">
                    {hasElectricBrush
                      ? '⚡ Escova Elétrica equipada!'
                      : 'Clique ou arraste o mouse para esfregar!'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Vase Sink Box */}
                <div
                  onPointerDown={() => {
                    setIsDraggingWash(true);
                    if (hookah.vaseDirt > 0) {
                      scrubVase();
                      triggerSpark(hasElectricBrush ? '⚡' : '🫧');
                    }
                  }}
                  onPointerMove={() => handleDragScrub('vase')}
                  className={`p-4 border-3 border-[#0b070d] cursor-pointer select-none transition-colors relative ${
                    hookah.vaseDirt === 0
                      ? 'bg-emerald-950/60'
                      : 'bg-[#1c2b38] hover:bg-[#223545]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-pixel text-[10px] text-white">VASO DE VIDRO</span>
                    <span className="font-pixel text-[10px] text-cyan-300">
                      {hookah.vaseDirt === 0 ? 'LIMPO ✓' : `${hookah.vaseDirt}% SUJO`}
                    </span>
                  </div>
                  <div className="h-24 flex items-center justify-center text-5xl relative pointer-events-none">
                    <span>🏺</span>
                    {hookah.vaseDirt > 0 && (
                      <span
                        className="absolute text-3xl"
                        style={{ opacity: hookah.vaseDirt / 100 }}
                      >
                        🟤
                      </span>
                    )}
                    {scrubSpark && hookah.vaseDirt > 0 && (
                      <span className="absolute -top-1 text-2xl animate-float-up">
                        {scrubSpark}
                      </span>
                    )}
                  </div>
                  <div className="w-full h-3 bg-black border border-zinc-600 mt-2 pointer-events-none">
                    <div
                      className="h-full bg-cyan-400 transition-all"
                      style={{ width: `${100 - hookah.vaseDirt}%` }}
                    />
                  </div>
                  <div className="text-center text-base text-cyan-200 mt-1.5 pointer-events-none">
                    {hookah.vaseDirt === 0
                      ? 'Brilhando!'
                      : hasElectricBrush
                        ? '⚡ 1 clique p/ limpar'
                        : '🧽 Clique / Arraste p/ lavar'}
                  </div>
                </div>

                {/* Rosh Sink Box */}
                <div
                  onPointerDown={() => {
                    setIsDraggingWash(true);
                    if (hookah.roshDirt > 0) {
                      scrubRosh();
                      triggerSpark(hasElectricBrush ? '⚡' : '✨');
                    }
                  }}
                  onPointerMove={() => handleDragScrub('rosh')}
                  className={`p-4 border-3 border-[#0b070d] cursor-pointer select-none transition-colors relative ${
                    hookah.roshDirt === 0
                      ? 'bg-emerald-950/60'
                      : 'bg-[#1c2b38] hover:bg-[#223545]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2 pointer-events-none">
                    <span className="font-pixel text-[10px] text-white">ROSH (QUEIMADOR)</span>
                    <span className="font-pixel text-[10px] text-cyan-300">
                      {hookah.roshDirt === 0 ? 'LIMPO ✓' : `${hookah.roshDirt}% SUJO`}
                    </span>
                  </div>
                  <div className="h-24 flex items-center justify-center text-5xl relative pointer-events-none">
                    <span>🥣</span>
                    {hookah.roshDirt > 0 && (
                      <span
                        className="absolute text-3xl"
                        style={{ opacity: hookah.roshDirt / 100 }}
                      >
                        💨
                      </span>
                    )}
                  </div>
                  <div className="w-full h-3 bg-black border border-zinc-600 mt-2 pointer-events-none">
                    <div
                      className="h-full bg-cyan-400 transition-all"
                      style={{ width: `${100 - hookah.roshDirt}%` }}
                    />
                  </div>
                  <div className="text-center text-base text-cyan-200 mt-1.5 pointer-events-none">
                    {hookah.roshDirt === 0
                      ? 'Sem cinzas!'
                      : hasElectricBrush
                        ? '⚡ 1 clique p/ limpar'
                        : '🧽 Clique / Arraste p/ lavar'}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setActiveSub('parts')}
                  className="pixel-btn bg-amber-400 text-black font-pixel text-[10px] px-4 py-2"
                >
                  PRÓXIMO: PEÇAS &amp; ESSÊNCIA →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: SELEÇÃO DE PEÇAS & ESSÊNCIAS */}
          {activeSub === 'parts' && (
            <div className="space-y-3">
              {/* 10 Essences Grid (respects unlockedEssences) */}
              <div className="bg-[#160e1c] border-3 border-[#0b070d] p-2.5">
                <div className="font-pixel text-[9px] text-amber-300 mb-2">
                  ESSÊNCIAS ({unlockedEssences.length}/{ESSENCES.length} LIBERADAS) — ESCOLHIDA:{' '}
                  {selectedEssence.name.toUpperCase()}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {ESSENCES.map((ess) => {
                    const unlocked = unlockedEssences.includes(ess.id);
                    const selected = hookah.essenceId === ess.id;
                    return (
                      <button
                        key={ess.id}
                        id={`essence-${ess.id}`}
                        disabled={!unlocked}
                        title={
                          unlocked
                            ? `${ess.name} (${ess.tag})`
                            : 'Compre esta essência na Loja!'
                        }
                        onClick={() => setHookahPart('essenceId', ess.id)}
                        className={`pixel-btn px-2 py-1.5 text-left flex flex-col gap-0.5 ${
                          !unlocked
                            ? 'bg-[#1a121f] text-zinc-500'
                            : selected
                              ? 'bg-amber-400 text-black'
                              : 'bg-[#2a1b33] text-zinc-100'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 border border-black shrink-0"
                            style={{ backgroundColor: unlocked ? ess.color : '#3f3f46' }}
                          />
                          <span className="font-bold text-base leading-none whitespace-nowrap">
                            {ess.name}
                          </span>
                        </div>
                        <span
                          className={`text-xs leading-none ${
                            selected ? 'text-black/75' : 'text-zinc-400'
                          }`}
                        >
                          {unlocked ? `${ess.tag} • R$${ess.price}` : '🔒 Loja'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hardware Parts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { label: 'VASO', key: 'vaseId' as const, opts: VASES, val: hookah.vaseId },
                  { label: 'CORPO (STEM)', key: 'stemId' as const, opts: STEMS, val: hookah.stemId },
                  { label: 'PRATO', key: 'trayId' as const, opts: TRAYS, val: hookah.trayId },
                  { label: 'ROSH', key: 'roshId' as const, opts: ROSHS, val: hookah.roshId },
                  { label: 'MANGUEIRA', key: 'hoseId' as const, opts: HOSES, val: hookah.hoseId },
                ].map((group) => (
                  <div key={group.key} className="bg-[#160e1c] border-2 border-[#0b070d] p-1.5">
                    <div className="font-pixel text-[8px] text-zinc-400 mb-1">{group.label}</div>
                    <div className="flex gap-1">
                      {group.opts.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => setHookahPart(group.key, opt.id)}
                          className={`pixel-btn flex-1 py-1 px-1 text-sm leading-tight flex items-center justify-center gap-1 ${
                            group.val === opt.id
                              ? 'bg-cyan-400 text-black font-bold'
                              : 'bg-[#2a1b33] text-zinc-200'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 border border-black shrink-0"
                            style={{ backgroundColor: opt.color }}
                          />
                          <span className="truncate">{opt.name.split(' ')[1] ?? opt.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="flex items-end justify-end">
                  <button
                    onClick={() => setActiveSub('build')}
                    className="pixel-btn w-full bg-amber-400 text-black font-pixel text-[10px] py-2.5 px-3"
                  >
                    PRÓXIMO: ÁGUA &amp; MONTAGEM →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: ENCHER ÁGUA & ENCAIXAR PEÇAS */}
          {activeSub === 'build' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Water Fill Minigame */}
              <div className="bg-[#141d26] border-3 border-[#0b070d] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="font-pixel text-[10px] text-cyan-300 mb-1">
                    1. ENCHER VASO DE ÁGUA
                  </div>
                  <p className="text-lg text-zinc-300 leading-tight">
                    Segure o botão até atingir a <strong>faixa verde (65%–82%)</strong>!
                  </p>
                </div>

                {/* Water Meter with green target band */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-pixel text-[10px]">
                    <span>NÍVEL: {hookah.waterLevel}%</span>
                    <span className={waterInIdeal ? 'text-emerald-400' : 'text-amber-300'}>
                      {waterInIdeal
                        ? 'IDEAL ✓'
                        : hookah.waterLevel > 82
                          ? 'MUITO CHEIO!'
                          : 'ENCHA MAIS'}
                    </span>
                  </div>
                  <div className="relative w-full h-7 bg-black border-2 border-zinc-500 overflow-hidden">
                    {/* Ideal green zone 65% to 82% */}
                    <div
                      className="absolute top-0 bottom-0 bg-emerald-500/35 border-x-2 border-emerald-400 z-10"
                      style={{ left: '65%', width: '17%' }}
                    />
                    <div
                      className="h-full bg-sky-400 transition-all duration-75"
                      style={{ width: `${hookah.waterLevel}%` }}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    id="btn-fill-water"
                    onPointerDown={() => setFillingWater(true)}
                    onPointerUp={() => setFillingWater(false)}
                    onPointerLeave={() => setFillingWater(false)}
                    className="pixel-btn flex-1 bg-sky-400 text-black font-pixel text-[10px] py-3"
                  >
                    💧 SEGURAR P/ ENCHER
                  </button>
                  <button
                    onClick={resetWater}
                    className="pixel-btn bg-[#2a1c36] text-zinc-200 font-pixel text-[10px] px-3"
                    title="Esvaziar vaso"
                  >
                    ↺
                  </button>
                </div>
              </div>

              {/* Sequential Assembly */}
              <div className="bg-[#181221] border-3 border-[#0b070d] p-4 flex flex-col justify-between gap-2.5">
                <div className="font-pixel text-[10px] text-amber-300">
                  2. ENCAIXAR PEÇAS NA ORDEM
                </div>

                <button
                  id="btn-attach-stem"
                  disabled={hookah.stemAttached}
                  onClick={attachStem}
                  className={`pixel-btn py-2.5 px-3 font-pixel text-[10px] text-left flex justify-between ${
                    hookah.stemAttached
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-400 text-black'
                  }`}
                >
                  <span>A) ENCAIXAR CORPO NO VASO</span>
                  <span>{hookah.stemAttached ? 'OK ✓' : '→'}</span>
                </button>

                <button
                  id="btn-attach-tray"
                  disabled={!hookah.stemAttached || hookah.trayAttached}
                  onClick={attachTray}
                  className={`pixel-btn py-2.5 px-3 font-pixel text-[10px] text-left flex justify-between ${
                    hookah.trayAttached
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-400 text-black'
                  }`}
                >
                  <span>B) ENCAIXAR PRATO NO CORPO</span>
                  <span>{hookah.trayAttached ? 'OK ✓' : '→'}</span>
                </button>

                <button
                  id="btn-attach-hose"
                  disabled={!hookah.trayAttached || hookah.hoseAttached}
                  onClick={attachHose}
                  className={`pixel-btn py-2.5 px-3 font-pixel text-[10px] text-left flex justify-between ${
                    hookah.hoseAttached
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-400 text-black'
                  }`}
                >
                  <span>C) ENCAIXAR MANGUEIRA</span>
                  <span>{hookah.hoseAttached ? 'OK ✓' : '→'}</span>
                </button>

                <button
                  onClick={() => setActiveSub('foil')}
                  className="pixel-btn bg-fuchsia-500 text-white font-pixel text-[10px] py-2 mt-1"
                >
                  PRÓXIMO: ROSH &amp; CARVÃO →
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: ESSÊNCIA NO ROSH + ALUMÍNIO (OR KALOUD) + CARVÃO */}
          {activeSub === 'foil' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Pack Essence + Place Foil + Coals */}
              <div className="bg-[#181221] border-3 border-[#0b070d] p-4 flex flex-col gap-3">
                <div className="font-pixel text-[10px] text-amber-300">
                  PREPARO DO ROSH ({selectedEssence.name.toUpperCase()})
                </div>

                <button
                  id="btn-pack-essence"
                  disabled={hookah.essencePacked}
                  onClick={packEssence}
                  className={`pixel-btn py-3 px-3 font-pixel text-[10px] flex justify-between items-center ${
                    hookah.essencePacked
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-400 text-black'
                  }`}
                >
                  <span>1) ABRIR &amp; POR ESSÊNCIA</span>
                  <span>{hookah.essencePacked ? 'OK ✓' : '📦'}</span>
                </button>

                {hasKaloud ? (
                  <div className="p-2.5 bg-cyan-950/60 border-2 border-cyan-500 text-cyan-200 text-base">
                    🛡️ <strong>Kaloud equipado!</strong> Etapa do alumínio eliminada — já pode por
                    os carvões direto!
                  </div>
                ) : (
                  <button
                    id="btn-place-foil"
                    disabled={!hookah.essencePacked || hookah.foilPlaced}
                    onClick={placeFoil}
                    className={`pixel-btn py-3 px-3 font-pixel text-[10px] flex justify-between items-center ${
                      hookah.foilPlaced
                        ? 'bg-emerald-700 text-white'
                        : 'bg-zinc-200 text-black'
                    }`}
                  >
                    <span>2) ESTICAR PAPEL ALUMÍNIO</span>
                    <span>{hookah.foilPlaced ? 'OK ✓' : '🪙'}</span>
                  </button>
                )}

                <button
                  id="btn-place-coals"
                  disabled={
                    (!hasKaloud && !hookah.foilPlaced) ||
                    !hookah.essencePacked ||
                    hookah.coalsPlaced ||
                    !anyBurnerHasCoals
                  }
                  onClick={() => placeCoalsOnRosh()}
                  className={`pixel-btn py-3 px-3 font-pixel text-[10px] flex justify-between items-center ${
                    hookah.coalsPlaced
                      ? 'bg-emerald-700 text-white'
                      : primaryCoalStatus === 'ideal'
                        ? 'bg-orange-400 text-black animate-pulse'
                        : 'bg-orange-600 text-white'
                  }`}
                >
                  <span>{hasKaloud ? '2)' : '3)'} POR CARVÕES NO ROSH</span>
                  <span>
                    {hookah.coalsPlaced
                      ? 'OK ✓'
                      : !anyBurnerHasCoals
                        ? 'ACENDA →'
                        : `${Math.round(burner.heat)}%`}
                  </span>
                </button>

                {!anyBurnerHasCoals && !hookah.coalsPlaced && (
                  <p className="text-base text-amber-300">
                    ⚠ Coloque os carvões no <strong>Fogareiro</strong> ao lado primeiro!
                  </p>
                )}
              </div>

              {/* Foil Poking Minigame OR Kaloud Display */}
              <div className="bg-[#14131c] border-3 border-[#0b070d] p-4 flex flex-col items-center justify-between gap-2">
                {hasKaloud ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 p-2">
                    <span className="text-5xl">🛡️</span>
                    <div className="font-pixel text-[10px] text-cyan-300">
                      KALOUD CONTROLADOR DE CALOR
                    </div>
                    <p className="text-lg text-zinc-300 leading-snug">
                      100% automático! Sem alumínio, sem furação e brasa segura até{' '}
                      <strong>96%</strong> no fogareiro.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="w-full flex items-center justify-between">
                      <span className="font-pixel text-[10px] text-cyan-300">FURAR ALUMÍNIO</span>
                      <span className="font-pixel text-[10px] text-white">
                        {pokedCount}/{FOIL_HOLE_COUNT}
                      </span>
                    </div>

                    {!hookah.foilPlaced ? (
                      <div className="w-40 h-40 rounded-full border-4 border-dashed border-zinc-600 flex items-center justify-center text-center p-3 text-lg text-zinc-400">
                        Coloque a essência e o alumínio primeiro!
                      </div>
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
                                    : 'bg-amber-300/80 border-red-600 hover:scale-125 animate-pulse'
                                }`}
                                title={poked ? 'Furado!' : 'Clique para furar'}
                              />
                            );
                          })}
                        </div>
                      </>
                    )}

                    <span className="text-base text-zinc-300">
                      {pokedCount === FOIL_HOLE_COUNT
                        ? '✨ Furação perfeita!'
                        : hasFoilFork
                          ? '🍴 1 clique fura tudo!'
                          : 'Clique nos pontinhos amarelos!'}
                    </span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Hookah Preview + Global Coal Burner(s) */}
        <div className="xl:col-span-4 flex flex-col gap-3">
          {/* Live Hookah Visual Preview */}
          <div className="pixel-panel bg-wood-counter p-4 flex flex-col items-center justify-between gap-2">
            <div className="w-full flex items-center justify-between gap-1">
              <span className="font-pixel text-[10px] text-amber-200">
                {hasGoldHookah ? '👑 NARGUILE OURO' : 'SEU NARGUILE'}
              </span>
              <span className="text-base px-2 py-0.5 bg-black/50 text-cyan-200 border border-black">
                {selectedEssence.name}
              </span>
            </div>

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
              essencePacked={hookah.essencePacked}
              foilPlaced={hookah.foilPlaced}
              coalsPlaced={hookah.coalsPlaced}
              coalHeat={hookah.coalHeatAtPlacement}
              isGold={hasGoldHookah}
              usedKaloud={hasKaloud}
            />

            <button
              id="btn-send-hookah-tray"
              disabled={!canSendToTray}
              onClick={() => {
                sendHookahToTray();
                setActiveTab('counter');
              }}
              className="pixel-btn w-full bg-emerald-400 hover:bg-emerald-300 text-[#120d16] font-pixel text-[10px] py-3"
            >
              ✓ ENVIAR P/ BANDEJA DO BALCÃO
            </button>
          </div>

          {/* Global Real-time Coal Burner(s) */}
          <div className="pixel-panel bg-[#211316] p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[10px] text-orange-400">
                🔥 {hasDualBurner ? 'FOGAREIRO 2 BOCAS' : 'FOGAREIRO GLOBAL'}
              </span>
              {hasKaloud && (
                <span className="font-pixel text-[8px] px-1.5 py-0.5 bg-cyan-900 text-cyan-200 border border-black">
                  KALOUD 70–96%
                </span>
              )}
            </div>

            {visibleBurnerIndices.map((slotIdx) => {
              const slot = burners[slotIdx];
              const slotStatus = getCoalStatus(slot.heat, hasKaloud);
              return (
                <div
                  key={slotIdx}
                  className="bg-[#160c0e] border-2 border-[#0b070d] p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-pixel text-[9px] text-amber-300">
                      {hasDualBurner ? `BOCA ${slotIdx + 1}` : 'RESISTÊNCIA'}
                    </span>
                    <span className="font-pixel text-[9px] text-amber-100">
                      {slot.hasCoals ? `${Math.round(slot.heat)}%` : 'DESLIGADA'}
                    </span>
                  </div>

                  {/* Coals */}
                  <div className="h-12 bg-[#0f0709] border-2 border-black flex items-center justify-center gap-2.5">
                    {slot.hasCoals ? (
                      [0, 1, 2].map((c) => (
                        <div
                          key={c}
                          className={`w-7 h-7 border-2 border-black transition-colors ${
                            slotStatus === 'ideal'
                              ? 'bg-orange-500 shadow-[0_0_12px_#f97316] animate-pulse'
                              : slotStatus === 'heating'
                                ? 'bg-orange-900'
                                : slotStatus === 'ash'
                                  ? 'bg-zinc-400'
                                  : 'bg-zinc-800'
                          }`}
                        />
                      ))
                    ) : (
                      <span className="text-base text-zinc-500">Resistência vazia</span>
                    )}
                  </div>

                  {/* Heat Gauge */}
                  <div className="relative w-full h-4 bg-black border-2 border-zinc-600 overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 bg-orange-400/35 border-x-2 border-orange-300 z-10"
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

                  <div className="flex gap-2">
                    {!slot.hasCoals ? (
                      <button
                        id={`btn-start-burner-${slotIdx}`}
                        onClick={() => putCoalsOnBurner(slotIdx)}
                        className="pixel-btn flex-1 bg-orange-500 text-black font-pixel text-[9px] py-2"
                      >
                        🔥 ACENDER CARVÕES
                      </button>
                    ) : (
                      <>
                        <button
                          disabled={
                            (!hasKaloud && !hookah.foilPlaced) ||
                            !hookah.essencePacked ||
                            hookah.coalsPlaced
                          }
                          onClick={() => placeCoalsOnRosh(slotIdx)}
                          className="pixel-btn flex-1 bg-amber-400 text-black font-pixel text-[9px] py-2"
                        >
                          POR NO ROSH
                        </button>
                        <button
                          onClick={() => discardBurnerCoals(slotIdx)}
                          className="pixel-btn bg-zinc-700 text-white font-pixel text-[9px] px-2.5 py-2"
                          title="Descartar carvões"
                        >
                          🗑
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
