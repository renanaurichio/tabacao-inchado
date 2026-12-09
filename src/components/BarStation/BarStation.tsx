import React, { useState } from 'react';
import { DRINKS, getDrinkById } from '../../data/drinks';
import { getEffectiveDrinkStepTarget, useGame } from '../../state/gameStore';
import { DrinkPixelArt } from '../PixelVisuals';

interface FloatingParticle {
  id: number;
  emoji: string;
  x: number;
}

export const BarStation: React.FC = () => {
  const {
    bar,
    unlockedDrinks,
    upgrades,
    hasUpgrade,
    selectDrink,
    performDrinkStep,
    sendDrinkToTray,
    resetBarStation,
    setActiveTab,
  } = useGame();

  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [isShaking, setIsShaking] = useState(false);

  const hasLimeCutter = hasUpgrade('lime-cutter');
  const hasAutoPourer = hasUpgrade('auto-pourer');
  const hasElectricMixer = hasUpgrade('electric-mixer');
  const hasFreezer = hasUpgrade('freezer-trincando');

  const selectedRecipe = bar.selectedDrinkId ? getDrinkById(bar.selectedDrinkId) : null;
  const currentStep =
    selectedRecipe && !bar.isComplete ? selectedRecipe.steps[bar.stepIndex] : null;
  const effectiveTarget = currentStep ? getEffectiveDrinkStepTarget(currentStep, upgrades) : 1;

  const isStepUpgraded =
    currentStep !== null &&
    ((hasLimeCutter && (currentStep.id === 'cut-lime' || currentStep.id === 'squeeze-lime')) ||
      (hasAutoPourer &&
        ['cachaca', 'whisky', 'gin', 'redbull', 'energy-watermelon'].includes(currentStep.id)) ||
      (hasElectricMixer && ['macerate', 'shake', 'stir'].includes(currentStep.id)));

  const handleActionClick = () => {
    if (!currentStep) return;

    const particleId = Date.now() + Math.random();
    const randomX = 30 + Math.floor(Math.random() * 40);
    setParticles((prev) => [
      ...prev,
      { id: particleId, emoji: isStepUpgraded ? '⚡' : currentStep.particle, x: randomX },
    ]);
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== particleId));
    }, 750);

    if (currentStep.action === 'shake') {
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 260);
    }

    performDrinkStep();
  };

  // Calculate visual fill ratio for the pixel glass
  let fillRatio = 0;
  let hasIce = false;
  let hasLime = false;
  if (selectedRecipe) {
    const totalSteps = selectedRecipe.steps.length;
    fillRatio = bar.isComplete ? 1 : Math.min(1, bar.stepIndex / totalSteps);
    hasIce =
      bar.isComplete ||
      selectedRecipe.steps.slice(0, bar.stepIndex).some((s) => s.id.includes('ice'));
    hasLime =
      bar.isComplete ||
      selectedRecipe.steps.slice(0, bar.stepIndex).some((s) => s.id.includes('lime'));
  }

  return (
    <section className="flex-1 flex flex-col gap-3">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 flex-1">
        {/* Left: 6 Drink Recipes Menu */}
        <div className="xl:col-span-5 pixel-panel bg-[#1c1324] p-3 flex flex-col gap-2">
          <div className="border-b-2 border-[#392442] pb-1.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-pixel text-xs text-cyan-300">
                🍹 CARDÁPIO DA ADEGA ({unlockedDrinks.length}/{DRINKS.length})
              </h2>
            </div>
            <p className="text-base text-zinc-300 leading-none mt-1">
              Escolha a bebida da comanda para preparar:
            </p>
            {(hasLimeCutter || hasAutoPourer || hasElectricMixer || hasFreezer) && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {hasLimeCutter && (
                  <span className="font-pixel text-[7px] px-1.5 py-0.5 bg-lime-900 text-lime-200 border border-black">
                    🍋 CORTADOR
                  </span>
                )}
                {hasAutoPourer && (
                  <span className="font-pixel text-[7px] px-1.5 py-0.5 bg-amber-900 text-amber-200 border border-black">
                    🎯 DOSADOR
                  </span>
                )}
                {hasElectricMixer && (
                  <span className="font-pixel text-[7px] px-1.5 py-0.5 bg-fuchsia-900 text-fuchsia-200 border border-black">
                    🌪️ MIXER
                  </span>
                )}
                {hasFreezer && (
                  <span className="font-pixel text-[7px] px-1.5 py-0.5 bg-cyan-900 text-cyan-200 border border-black">
                    ❄️ FREEZER +15%
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-1.5">
            {DRINKS.map((drink) => {
              const unlocked = unlockedDrinks.includes(drink.id);
              const isSelected = bar.selectedDrinkId === drink.id;
              return (
                <button
                  key={drink.id}
                  id={`drink-select-${drink.id}`}
                  disabled={!unlocked}
                  title={unlocked ? drink.name : 'Compre esta bebida na Loja!'}
                  onClick={() => selectDrink(drink.id)}
                  className={`pixel-btn px-2.5 py-2 text-left flex items-center justify-between gap-2 ${
                    !unlocked
                      ? 'bg-[#191220] text-zinc-500'
                      : isSelected
                        ? 'bg-cyan-400 text-[#120d16]'
                        : 'bg-[#2a1c35] text-[#f5efe6] hover:bg-[#362344]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold text-lg leading-tight truncate">{drink.name}</div>
                    <div
                      className={`text-sm leading-tight truncate ${
                        isSelected ? 'text-black/75' : 'text-zinc-400'
                      }`}
                    >
                      {unlocked ? drink.description : '🔒 Desbloqueie na Loja do Tabacão'}
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span
                      className="w-4 h-4 border-2 border-black mb-0.5"
                      style={{ backgroundColor: unlocked ? drink.liquidColor : '#3f3f46' }}
                    />
                    <span className="font-pixel text-[8px]">
                      {unlocked ? `R$${drink.price}` : '🔒'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Interactive Prep Counter */}
        <div className="xl:col-span-7 pixel-panel bg-wood-counter p-4 flex flex-col justify-between gap-3">
          {!selectedRecipe ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 p-6 bg-black/25 border-3 border-dashed border-[#6b4635]">
              <span className="text-6xl">🍹</span>
              <div className="font-pixel text-xs text-amber-200">
                SELECIONE UMA BEBIDA AO LADO
              </div>
              <p className="text-xl text-amber-100/75 max-w-sm">
                Confira na comanda qual bebida o cliente pediu e clique na receita para começar o
                preparo!
              </p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center justify-between bg-[#1b1117]/90 border-2 border-black px-3 py-2">
                <div>
                  <span className="font-pixel text-[9px] text-cyan-300">PREPARANDO</span>
                  <h3 className="text-2xl font-bold text-white leading-none">
                    {selectedRecipe.name}
                  </h3>
                </div>
                <button
                  onClick={resetBarStation}
                  className="pixel-btn bg-[#35223e] text-white font-pixel text-[9px] px-2.5 py-1.5"
                >
                  ↺ TROCAR
                </button>
              </div>

              {/* Step Progress Dots */}
              <div className="flex flex-wrap gap-1.5">
                {selectedRecipe.steps.map((s, idx) => {
                  const done = bar.isComplete || idx < bar.stepIndex;
                  const active = !bar.isComplete && idx === bar.stepIndex;
                  return (
                    <div
                      key={s.id}
                      className={`px-2 py-1 border-2 border-black text-base leading-none ${
                        done
                          ? 'bg-emerald-500 text-black font-bold'
                          : active
                            ? 'bg-amber-400 text-black font-bold'
                            : 'bg-[#221512] text-zinc-400'
                      }`}
                    >
                      {idx + 1}. {s.label} {done ? '✓' : ''}
                    </div>
                  );
                })}
              </div>

              {/* Glass Stage with Floating Particles */}
              <div className="flex-1 flex flex-col items-center justify-center relative py-2 bg-black/20 border-3 border-[#0b070d]">
                {particles.map((p) => (
                  <span
                    key={p.id}
                    style={{ left: `${p.x}%` }}
                    className="absolute top-6 text-3xl animate-float-up pointer-events-none z-20"
                  >
                    {p.emoji}
                  </span>
                ))}

                <DrinkPixelArt
                  drinkId={selectedRecipe.id}
                  fillRatio={fillRatio}
                  hasIce={hasIce}
                  hasLime={hasLime}
                  shaking={isShaking}
                  isFreezer={hasFreezer}
                />

                {bar.isComplete && (
                  <div className="mt-1 px-3 py-1 bg-emerald-400 text-black font-pixel text-[10px] border-2 border-black">
                    {hasFreezer
                      ? '❄️ TRINCANDO DE GELADA! (+15% GORJETA)'
                      : '✨ BEBIDA PRONTA & TRINCANDO!'}
                  </div>
                )}
              </div>

              {/* Tactile Interactive Action Button */}
              {!bar.isComplete && currentStep ? (
                <div className="space-y-1.5">
                  {effectiveTarget > 1 && (
                    <div className="space-y-1">
                      <div className="flex justify-between font-pixel text-[10px] text-amber-200">
                        <span>{currentStep.label.toUpperCase()}</span>
                        <span>
                          {bar.stepProgress}/{effectiveTarget} CLIQUES
                        </span>
                      </div>
                      <div className="w-full h-3.5 bg-black border-2 border-zinc-600">
                        <div
                          className="h-full bg-amber-400 transition-all duration-75"
                          style={{
                            width: `${(bar.stepProgress / effectiveTarget) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <button
                    id="btn-bar-action"
                    onClick={handleActionClick}
                    className="pixel-btn w-full bg-amber-400 hover:bg-amber-300 text-[#120d16] font-pixel text-xs sm:text-sm py-3.5"
                  >
                    {isStepUpgraded ? '⚡ ' : `${currentStep.particle} `}
                    {currentStep.buttonText}
                    {isStepUpgraded ? ' (1 CLIQUE!)' : ''}
                  </button>
                </div>
              ) : (
                <button
                  id="btn-send-drink-tray"
                  onClick={() => {
                    sendDrinkToTray();
                    setActiveTab('counter');
                  }}
                  className="pixel-btn w-full bg-emerald-400 hover:bg-emerald-300 text-[#120d16] font-pixel text-xs sm:text-sm py-3.5"
                >
                  ✓ SERVIR NA BANDEJA DO BALCÃO
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
