import React from 'react';
import { CHARACTERS } from '../data/characters';
import { getDrinkById } from '../data/drinks';
import { getEssenceById } from '../data/essences';
import { getCoalStatus, useGame } from '../state/gameStore';

export const OrderTicket: React.FC = () => {
  const {
    currentOrder,
    elapsedSeconds,
    patience,
    trayHookah,
    trayDrink,
    burners,
    hasUpgrade,
    setActiveTab,
  } = useGame();

  if (!currentOrder || !currentOrder.accepted) {
    return (
      <aside className="order-ticket p-3 w-full lg:w-64 shrink-0">
        <div className="border-b-2 border-dashed border-[#8c7a5b] pb-2 mb-2 flex items-center justify-between">
          <span className="font-pixel text-[10px] text-[#3a281f]">COMANDA</span>
          <span className="text-sm text-[#7a684d]">AGUARDANDO</span>
        </div>
        <p className="text-lg leading-tight text-[#5a4a35]">
          Vá ao <strong>BALCÃO</strong> e aceite o pedido do cliente para fixar a comanda aqui!
        </p>
      </aside>
    );
  }

  const customer = CHARACTERS[currentOrder.customerId];
  const needsHookah = currentOrder.orderType === 'hookah' || currentOrder.orderType === 'combo';
  const needsDrink = currentOrder.orderType === 'drink' || currentOrder.orderType === 'combo';
  const essence = currentOrder.essenceId ? getEssenceById(currentOrder.essenceId) : null;
  const drink = currentOrder.drinkId ? getDrinkById(currentOrder.drinkId) : null;

  const hasKaloud = hasUpgrade('kaloud');
  const hasNeon = hasUpgrade('neon-sign');
  const roundedPatience = Math.round(patience);

  const patienceColor =
    roundedPatience > 65
      ? 'bg-emerald-500'
      : roundedPatience >= 30
        ? 'bg-amber-400'
        : 'bg-rose-600 animate-pulse';

  const tipBonusLabel =
    roundedPatience > 65
      ? hasNeon
        ? '😎 +55% gorjeta'
        : '😎 +40% gorjeta'
      : roundedPatience >= 30
        ? '🙂 +15% gorjeta'
        : '😤 sem gorjeta!';

  const activeBurners = burners
    .map((b, idx) => ({ ...b, idx }))
    .filter((b) => b.hasCoals);

  return (
    <aside className="order-ticket p-3 w-full lg:w-64 shrink-0 flex flex-col gap-2.5">
      {/* Header */}
      <div className="border-b-2 border-dashed border-[#8c7a5b] pb-2 flex items-center justify-between">
        <span className="font-pixel text-[10px] text-[#3a281f]">
          COMANDA #{currentOrder.id.slice(-3).toUpperCase()}
        </span>
        <span className="font-pixel text-[10px] px-1.5 py-0.5 border border-[#3a281f] bg-amber-200 text-[#271b16]">
          ⏱ {elapsedSeconds}s
        </span>
      </div>

      {/* Live Patience Bar */}
      <div className="bg-[#e8dcc0] border-2 border-[#a8946e] p-2 space-y-1">
        <div className="flex items-center justify-between text-sm leading-none font-bold text-[#271b16]">
          <span>PACIÊNCIA</span>
          <span>{roundedPatience}%</span>
        </div>
        <div className="w-full h-3.5 bg-[#271b16] border border-[#0b070d] overflow-hidden relative">
          {/* 30% and 65% markers */}
          <div className="absolute top-0 bottom-0 left-[30%] w-px bg-white/40 z-10" />
          <div className="absolute top-0 bottom-0 left-[65%] w-px bg-white/40 z-10" />
          <div
            className={`h-full transition-all duration-150 ${patienceColor}`}
            style={{ width: `${roundedPatience}%` }}
          />
        </div>
        <div className="text-sm leading-none text-[#4a3724] font-bold">{tipBonusLabel}</div>
      </div>

      {/* Customer Mini Portrait */}
      <div className="flex items-center gap-2.5 bg-[#ebe0c4] p-1.5 border-2 border-[#c2b28f]">
        <img
          src={customer.avatar}
          alt={customer.name}
          className="w-12 h-12 object-contain pixelated bg-[#2a1c2e] border-2 border-[#0b070d]"
        />
        <div>
          <div className="font-pixel text-[11px] text-[#271b16]">{customer.name}</div>
          <div className="text-base leading-none text-[#5c4b34] mt-0.5">
            {currentOrder.orderType === 'combo'
              ? 'Combo Completo'
              : currentOrder.orderType === 'hookah'
                ? 'Só Narguile'
                : 'Só Bebida'}
          </div>
        </div>
      </div>

      {/* Requested Items */}
      <div className="flex flex-col gap-2">
        {needsHookah && essence && (
          <button
            onClick={() => setActiveTab('hookah')}
            className="text-left p-2 bg-[#efe5cc] hover:bg-[#e5d7b5] border-2 border-[#7a684d] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[9px] text-[#5c4b34]">💨 NARGUILE</span>
              <span
                className={`font-pixel text-[8px] px-1 py-0.5 ${
                  trayHookah ? 'bg-emerald-600 text-white' : 'bg-amber-300 text-[#271b16]'
                }`}
              >
                {trayHookah ? 'OK ✓' : 'FAZER'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className="inline-block w-3 h-3 border border-black"
                style={{ backgroundColor: essence.color }}
              />
              <span className="text-xl font-bold leading-none text-[#1e130e]">
                {essence.name}
              </span>
            </div>
            <div className="text-sm text-[#5c4b34] mt-0.5">
              {hasKaloud ? 'Pia • Água • Kaloud • Brasa' : 'Pia • Água • Alumínio • Brasa'}
            </div>
          </button>
        )}

        {needsDrink && drink && (
          <button
            onClick={() => setActiveTab('bar')}
            className="text-left p-2 bg-[#efe5cc] hover:bg-[#e5d7b5] border-2 border-[#7a684d] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[9px] text-[#5c4b34]">🍹 ADEGA</span>
              <span
                className={`font-pixel text-[8px] px-1 py-0.5 ${
                  trayDrink ? 'bg-emerald-600 text-white' : 'bg-amber-300 text-[#271b16]'
                }`}
              >
                {trayDrink ? 'OK ✓' : 'FAZER'}
              </span>
            </div>
            <div className="text-xl font-bold leading-tight text-[#1e130e] mt-1">
              {drink.name}
            </div>
          </button>
        )}
      </div>

      {/* Live Global Burner Alerts inside Ticket */}
      {activeBurners.map((slot) => {
        const coalStatus = getCoalStatus(slot.heat, hasKaloud);
        return (
          <button
            key={slot.idx}
            onClick={() => setActiveTab('hookah')}
            className={`p-2 border-2 border-[#0b070d] text-left cursor-pointer ${
              coalStatus === 'ideal'
                ? 'bg-orange-400 text-black animate-pulse'
                : coalStatus === 'ash'
                  ? 'bg-zinc-700 text-white'
                  : 'bg-[#2a1c2e] text-amber-200'
            }`}
          >
            <div className="font-pixel text-[9px] flex justify-between">
              <span>🔥 BOCA {slot.idx + 1}</span>
              <span>{Math.round(slot.heat)}%</span>
            </div>
            <div className="text-base leading-tight mt-0.5">
              {coalStatus === 'ideal'
                ? 'PONTO IDEAL! Tira agora!'
                : coalStatus === 'ash'
                  ? 'Virou cinza! Troque o carvão.'
                  : 'Acendendo os carvões...'}
            </div>
          </button>
        );
      })}
    </aside>
  );
};
