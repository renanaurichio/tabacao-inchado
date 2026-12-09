import React from 'react';
import { CHARACTERS } from '../../data/characters';
import { getDrinkById } from '../../data/drinks';
import { getEssenceById } from '../../data/essences';
import { useGame } from '../../state/gameStore';
import {
  CounterTvPixelArt,
  DrinkPixelArt,
  HookahPixelArt,
  JblSpeakerPixelArt,
} from '../PixelVisuals';

export const CounterStation: React.FC = () => {
  const {
    phase,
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
    currentOrder,
    lastEvaluation,
    patience,
    trayHookah,
    trayDrink,
    clearTrayHookah,
    clearTrayDrink,
    hasUpgrade,
    musicPlaying,
    setShopOpen,
    startShift,
    acceptCurrentOrder,
    deliverOrder,
    nextCustomer,
    nextDay,
    repeatDay,
    setActiveTab,
  } = useGame();

  const ellen = CHARACTERS.ellen;
  const hasNeon = hasUpgrade('neon-sign');
  const hasJbl = hasUpgrade('jbl-8bit');
  const hasTv = hasUpgrade('counter-tv');
  const hasGoldHookah = hasUpgrade('gold-hookah');
  const hasFreezer = hasUpgrade('freezer-trincando');

  // --- DAY INTRO (Ellen passes the shift goal & tips) ---
  if (phase === 'day_intro') {
    const ellenLine = ellen.greetings[(day - 1) % ellen.greetings.length];
    const modeLabel = dayConfig.allowCombos
      ? 'Combos (Narguile + Bebida)'
      : dayConfig.allowDrinks
        ? 'Narguile OU Bebida (Adega)'
        : 'Só Narguile (Tabacaria)';

    return (
      <section className="flex-1 flex flex-col">
        <div className="pixel-panel bg-brick-wall relative overflow-hidden flex-1 flex flex-col justify-between min-h-[520px]">
          {/* Sign on brick wall */}
          <div className="pt-5 px-4 flex justify-center">
            <div
              className={`px-6 py-2.5 text-center ${
                hasNeon
                  ? 'neon-sign-box animate-neon'
                  : 'bg-[#2a1a15] border-3 border-[#0b070d]'
              }`}
            >
              <span
                className={`font-pixel text-sm sm:text-lg ${
                  hasNeon ? 'neon-text-purple' : 'text-amber-200'
                }`}
              >
                TABACÃO INCHADO
              </span>
              <span
                className={`block font-pixel text-[9px] mt-1 ${
                  hasNeon ? 'neon-text-cyan' : 'text-zinc-400'
                }`}
              >
                NOITE #{day} — ABERTURA DO TURNO
              </span>
            </div>
          </div>

          {/* Ellen at Counter */}
          <div className="flex flex-col md:flex-row items-center md:items-end justify-center gap-6 px-6 pt-6">
            <img
              src={ellen.avatar}
              alt="Ellen"
              className="w-52 h-52 sm:w-60 sm:h-60 object-contain pixelated animate-char-enter drop-shadow-[0_6px_0_rgba(0,0,0,0.65)]"
            />
            <div className="pixel-panel bg-[#f6eed8] text-[#271b16] p-4 sm:p-5 max-w-md mb-6 relative">
              <div className="font-pixel text-[10px] text-fuchsia-800 mb-2">
                ★ ELLEN (DONA DO TABACÃO)
              </div>
              <p className="text-2xl leading-snug mb-3">“{ellenLine}”</p>
              <div className="bg-[#e8dcc0] border-2 border-[#a8946e] p-2.5 text-lg space-y-1">
                <div>
                  <strong>Meta do Dia {day}:</strong> R$ {dayGoal}
                </div>
                <div>
                  <strong>Movimento previsto:</strong> {dayConfig.customerCount} clientes na fila
                </div>
                <div>
                  <strong>Pedidos de hoje:</strong> {modeLabel}
                </div>
                <div className="text-base text-[#5a4530] pt-1 border-t border-[#c4b18e]">
                  Caixa acumulado: <strong>R$ {totalMoney}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Wooden Counter Surface */}
          <div className="bg-wood-counter border-t-4 border-[#0b070d] p-5 flex flex-wrap items-center justify-center gap-3">
            <button
              id="btn-open-shop-intro"
              onClick={() => setShopOpen(true)}
              className="pixel-btn bg-amber-400 hover:bg-amber-300 text-[#120d16] font-pixel text-xs px-6 py-3.5"
            >
              🛒 ABRIR LOJA (R$ {totalMoney})
            </button>
            <button
              id="btn-start-shift"
              onClick={startShift}
              className="pixel-btn bg-emerald-400 hover:bg-emerald-300 text-[#120d16] font-pixel text-xs sm:text-sm px-8 py-3.5"
            >
              ▶ COMEÇAR EXPEDIENTE (DIA {day})
            </button>
          </div>
        </div>
      </section>
    );
  }

  // --- DAY SUMMARY (End of shift report + Shop + Next/Repeat Day) ---
  if (phase === 'day_summary') {
    const avgScore =
      dayScores.length > 0
        ? Math.round(dayScores.reduce((a, b) => a + b, 0) / dayScores.length)
        : 0;
    const avgTime =
      dayOrderTimes.length > 0
        ? Math.round(dayOrderTimes.reduce((a, b) => a + b, 0) / dayOrderTimes.length)
        : 0;
    const dayTotal = dayRevenue + dayTips;
    const hitGoal = dayTotal >= dayGoal;

    const ellenVerdict = hitGoal
      ? dayLost === 0
        ? 'Bateu a meta sem perder um único cliente!! A casa bombou hoje, passa na Loja pra investir esse caixa!'
        : 'Bateu a meta!! Mesmo perdendo algum cliente na correria, o caixa fechou bonito. Bora evoluir na Loja!'
      : 'Não batemos a meta hoje, mas o dinheiro no caixa continua seu! Passa na Loja, compra uns upgrades e tenta de novo esse dia!';

    return (
      <section className="flex-1 flex flex-col">
        <div className="pixel-panel bg-brick-wall relative overflow-hidden flex-1 flex flex-col justify-between min-h-[520px]">
          <div className="pt-5 px-4 flex justify-center">
            <div className="neon-sign-box px-6 py-2.5 text-center">
              <span className="font-pixel text-sm sm:text-lg neon-text-amber">
                RESUMO DO EXPEDIENTE — DIA {day}
              </span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-end justify-center gap-6 px-6 pt-4">
            <img
              src={ellen.avatar}
              alt="Ellen"
              className="w-48 h-48 sm:w-56 sm:h-56 object-contain pixelated animate-char-enter"
            />
            <div className="pixel-panel bg-[#1e1424] p-5 max-w-xl w-full mb-4 space-y-3.5">
              {/* Row 1: Delivered / Lost / Avg Time */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#2c1d35] border-2 border-[#0b070d] p-2">
                  <div className="font-pixel text-[8px] text-emerald-300">ENTREGUES</div>
                  <div className="text-2xl text-white font-bold mt-0.5">{dayDelivered}</div>
                </div>
                <div className="bg-[#2c1d35] border-2 border-[#0b070d] p-2">
                  <div className="font-pixel text-[8px] text-rose-400">PERDIDOS</div>
                  <div className="text-2xl text-rose-300 font-bold mt-0.5">{dayLost}</div>
                </div>
                <div className="bg-[#2c1d35] border-2 border-[#0b070d] p-2">
                  <div className="font-pixel text-[8px] text-cyan-300">TEMPO MÉDIO</div>
                  <div className="text-2xl text-cyan-200 font-bold mt-0.5">{avgTime}s</div>
                </div>
              </div>

              {/* Row 2: Base Revenue / Tips / Avg Precision */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#2c1d35] border-2 border-[#0b070d] p-2">
                  <div className="font-pixel text-[8px] text-amber-300">FATURAMENTO</div>
                  <div className="text-2xl text-emerald-300 font-bold mt-0.5">R$ {dayRevenue}</div>
                </div>
                <div className="bg-[#2c1d35] border-2 border-[#0b070d] p-2">
                  <div className="font-pixel text-[8px] text-yellow-300">GORJETAS</div>
                  <div className="text-2xl text-amber-300 font-bold mt-0.5">R$ {dayTips}</div>
                </div>
                <div className="bg-[#2c1d35] border-2 border-[#0b070d] p-2">
                  <div className="font-pixel text-[8px] text-fuchsia-300">PRECISÃO</div>
                  <div className="text-2xl text-white font-bold mt-0.5">{avgScore}%</div>
                </div>
              </div>

              {/* Goal Banner */}
              <div
                className={`p-3 border-2 border-[#0b070d] text-xl flex flex-wrap items-center justify-between gap-2 ${
                  hitGoal
                    ? 'bg-emerald-900/60 text-emerald-200'
                    : 'bg-rose-950/70 text-rose-200'
                }`}
              >
                <span>
                  Total do Dia: <strong>R$ {dayTotal}</strong> (Caixa:{' '}
                  <strong>R$ {totalMoney}</strong>)
                </span>
                <span className="font-pixel text-[10px]">
                  {hitGoal ? '✓ META BATIDA!' : `✕ META: R$ ${dayGoal}`}
                </span>
              </div>

              <div className="bg-[#f6eed8] text-[#271b16] p-3 border-2 border-[#0b070d]">
                <div className="font-pixel text-[9px] text-fuchsia-800 mb-1">
                  COMENTÁRIO DA ELLEN:
                </div>
                <p className="text-xl leading-snug">“{ellenVerdict}”</p>
              </div>
            </div>
          </div>

          <div className="bg-wood-counter border-t-4 border-[#0b070d] p-5 flex flex-wrap items-center justify-center gap-3">
            <button
              id="btn-open-shop"
              onClick={() => setShopOpen(true)}
              className="pixel-btn bg-cyan-400 hover:bg-cyan-300 text-[#120d16] font-pixel text-xs sm:text-sm px-6 py-3.5"
            >
              🛒 ABRIR LOJA (R$ {totalMoney})
            </button>

            {hitGoal ? (
              <button
                id="btn-next-day"
                onClick={nextDay}
                className="pixel-btn bg-amber-400 hover:bg-amber-300 text-[#120d16] font-pixel text-xs sm:text-sm px-8 py-3.5"
              >
                🌙 PRÓXIMO DIA (DIA {day + 1})
              </button>
            ) : (
              <button
                id="btn-repeat-day"
                onClick={repeatDay}
                className="pixel-btn bg-amber-400 hover:bg-amber-300 text-[#120d16] font-pixel text-xs sm:text-sm px-8 py-3.5"
              >
                🔄 REPETIR DIA {day}
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // --- ACTIVE COUNTER SERVICE ---
  if (!currentOrder) return null;
  const customer = CHARACTERS[currentOrder.customerId];
  const canDeliver =
    currentOrder.accepted && !lastEvaluation && (trayHookah !== null || trayDrink !== null);

  const roundedPatience = Math.round(patience);
  const patienceBarColor =
    roundedPatience > 65
      ? 'bg-emerald-500'
      : roundedPatience >= 30
        ? 'bg-amber-400'
        : 'bg-rose-600 animate-pulse';

  return (
    <section className="flex-1 flex flex-col">
      <div className="pixel-panel bg-brick-wall relative overflow-hidden flex-1 flex flex-col justify-between min-h-[540px]">
        {/* Background Wall: Neon Sign (or rustic plaque) + Optional Wall TV + Shelves */}
        <div className="pt-4 px-4 flex flex-col items-center gap-3 relative z-10">
          <div className="w-full flex items-start justify-center relative">
            {/* Sign */}
            {hasNeon ? (
              <div className="neon-sign-box px-6 py-2 animate-neon text-center">
                <h1 className="font-pixel text-sm sm:text-xl neon-text-purple tracking-wider">
                  TABACÃO INCHADO
                </h1>
                <span className="block font-pixel text-[8px] neon-text-cyan mt-0.5">
                  ★ NEON VIP • GORJETA +55% ★
                </span>
              </div>
            ) : (
              <div className="bg-[#2b1a14] border-3 border-[#0b070d] px-6 py-2 shadow-[4px_4px_0_rgba(0,0,0,0.6)]">
                <h1 className="font-pixel text-sm sm:text-lg text-amber-200/85 tracking-wider">
                  TABACÃO INCHADO
                </h1>
              </div>
            )}

            {/* Wall TV Upgrade */}
            {hasTv && (
              <div
                title="TV no Balcão passando jogo: -20% velocidade de queda da paciência!"
                className="hidden sm:flex flex-col items-center absolute right-2 top-0"
              >
                <CounterTvPixelArt />
                <span className="font-pixel text-[7px] bg-black/80 text-emerald-300 px-1.5 py-0.5 border border-black -mt-1">
                  ⚽ JOGO AO VIVO
                </span>
              </div>
            )}
          </div>

          {/* Decorative pixel shelf bottles & essences */}
          <div className="hidden sm:flex items-end gap-4 px-6 py-1.5 border-b-4 border-[#4d2f22] bg-black/25">
            {['#22d3ee', '#f43f5e', '#facc15', '#a855f7', '#4ade80', '#fb923c', '#38bdf8'].map(
              (color, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className="w-2 h-2 bg-zinc-200 border border-black" />
                  <div
                    className="w-4 h-7 border-2 border-black"
                    style={{ backgroundColor: color }}
                  />
                </div>
              )
            )}
          </div>
        </div>

        {/* Customer Stage & Speech / Evaluation */}
        <div className="flex-1 flex flex-col md:flex-row items-center md:items-end justify-center gap-5 px-4 sm:px-6 pt-4 relative z-10">
          {/* Customer Sprite */}
          <div className="flex flex-col items-center shrink-0">
            <img
              key={customer.id}
              src={customer.avatar}
              alt={customer.name}
              className="w-48 h-48 sm:w-56 sm:h-56 object-contain pixelated animate-char-enter drop-shadow-[0_6px_0_rgba(0,0,0,0.65)]"
            />
          </div>

          {/* Speech Bubble OR Evaluation Card */}
          {!lastEvaluation ? (
            <div className="pixel-panel bg-[#f6eed8] text-[#271b16] p-4 sm:p-5 max-w-md w-full mb-5">
              <div className="flex items-center justify-between mb-2">
                <span className="font-pixel text-xs text-[#3b2016]">{customer.name}</span>
                <span className="font-pixel text-[9px] px-2 py-0.5 bg-amber-300 border border-black">
                  {currentOrder.orderType === 'combo'
                    ? 'COMBO'
                    : currentOrder.orderType === 'hookah'
                      ? 'NARGUILE'
                      : 'ADEGA'}
                </span>
              </div>

              {/* Patience Bar inside Counter card once accepted */}
              {currentOrder.accepted && (
                <div className="mb-2.5 space-y-1">
                  <div className="flex justify-between text-sm font-bold text-[#4a3724]">
                    <span>PACIÊNCIA DO CLIENTE</span>
                    <span>{roundedPatience}%</span>
                  </div>
                  <div className="w-full h-3 bg-[#271b16] border border-black overflow-hidden relative">
                    <div className="absolute top-0 bottom-0 left-[30%] w-px bg-white/40 z-10" />
                    <div className="absolute top-0 bottom-0 left-[65%] w-px bg-white/40 z-10" />
                    <div
                      className={`h-full transition-all duration-150 ${patienceBarColor}`}
                      style={{ width: `${roundedPatience}%` }}
                    />
                  </div>
                </div>
              )}

              <p className="text-2xl leading-snug mb-3">“{currentOrder.speech}”</p>

              {!currentOrder.accepted ? (
                <button
                  id="btn-accept-order"
                  onClick={acceptCurrentOrder}
                  className="pixel-btn w-full bg-emerald-400 hover:bg-emerald-300 text-[#120d16] font-pixel text-xs py-3"
                >
                  ✓ ACEITAR PEDIDO &amp; FIXAR COMANDA
                </button>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(currentOrder.orderType === 'hookah' || currentOrder.orderType === 'combo') &&
                    !trayHookah && (
                      <button
                        onClick={() => setActiveTab('hookah')}
                        className="pixel-btn flex-1 bg-fuchsia-500 text-white font-pixel text-[10px] py-2.5 px-3"
                      >
                        💨 IR P/ TABACARIA
                      </button>
                    )}
                  {(currentOrder.orderType === 'drink' || currentOrder.orderType === 'combo') &&
                    !trayDrink && (
                      <button
                        onClick={() => setActiveTab('bar')}
                        className="pixel-btn flex-1 bg-cyan-400 text-[#120d16] font-pixel text-[10px] py-2.5 px-3"
                      >
                        🍹 IR P/ ADEGA
                      </button>
                    )}
                </div>
              )}
            </div>
          ) : (
            /* Evaluation Result Card + Ellen's Reaction */
            <div className="pixel-panel bg-[#1d1323] p-4 max-w-lg w-full mb-4 space-y-3">
              <div className="flex items-center justify-between border-b-2 border-[#392442] pb-2">
                <div>
                  <div
                    className={`font-pixel text-[10px] ${
                      lastEvaluation.walkedOut ? 'text-rose-400' : 'text-amber-300'
                    }`}
                  >
                    {lastEvaluation.walkedOut
                      ? '⚠ CLIENTE DESISTIU DO PEDIDO!'
                      : 'AVALIAÇÃO DO PEDIDO'}
                  </div>
                  <p className="text-xl text-[#f5efe6] mt-0.5">“{lastEvaluation.customerLine}”</p>
                </div>
                <div
                  className={`font-pixel text-xl px-3 py-2 border-3 border-black ${
                    lastEvaluation.totalScore >= 80
                      ? 'bg-emerald-400 text-black'
                      : lastEvaluation.totalScore >= 60
                        ? 'bg-amber-400 text-black'
                        : 'bg-rose-500 text-white'
                  }`}
                >
                  {lastEvaluation.totalScore}%
                </div>
              </div>

              {/* Breakdown */}
              <div className="grid grid-cols-4 gap-1.5 text-center text-base">
                <div className="bg-[#2b1c34] p-1.5 border border-black">
                  <div className="text-xs text-zinc-400">Itens</div>
                  <div className="font-bold text-white">{lastEvaluation.itemScore}%</div>
                </div>
                <div className="bg-[#2b1c34] p-1.5 border border-black">
                  <div className="text-xs text-zinc-400">Higiene</div>
                  <div className="font-bold text-cyan-300">{lastEvaluation.hygieneScore}%</div>
                </div>
                <div className="bg-[#2b1c34] p-1.5 border border-black">
                  <div className="text-xs text-zinc-400">Preparo</div>
                  <div className="font-bold text-amber-300">{lastEvaluation.minigameScore}%</div>
                </div>
                <div className="bg-[#2b1c34] p-1.5 border border-black">
                  <div className="text-xs text-zinc-400">Paciência</div>
                  <div className="font-bold text-emerald-300">
                    {lastEvaluation.patienceRemaining}%
                  </div>
                </div>
              </div>

              {/* Notes */}
              <ul className="text-base text-zinc-200 space-y-0.5">
                {lastEvaluation.details.map((d, i) => (
                  <li key={i}>• {d}</li>
                ))}
              </ul>

              {/* Payment & Tip */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#13221a] border-2 border-black px-3 py-2 text-xl">
                <span className="text-emerald-300">
                  Base: <strong>R$ {lastEvaluation.payment}</strong>
                </span>
                <span className="text-amber-300">
                  Gorjeta: <strong>+R$ {lastEvaluation.tip}</strong>{' '}
                  <span className="text-sm text-amber-200/80">
                    ({lastEvaluation.tipTierLabel})
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-3 bg-[#f6eed8] text-[#271b16] p-2.5 border-2 border-black">
                <img
                  src={ellen.avatar}
                  alt="Ellen"
                  className="w-14 h-14 object-contain pixelated bg-[#2a1c2e] border-2 border-black shrink-0"
                />
                <div>
                  <div className="font-pixel text-[8px] text-fuchsia-800">
                    ELLEN{' '}
                    {lastEvaluation.ellenMood === 'happy'
                      ? '★ ELOGIOU!'
                      : lastEvaluation.ellenMood === 'angry'
                        ? '⚠ DEU BRONCA!'
                        : '• OBSERVOU'}
                  </div>
                  <p className="text-lg leading-tight mt-0.5">“{lastEvaluation.ellenLine}”</p>
                </div>
              </div>

              <button
                id="btn-next-customer"
                onClick={nextCustomer}
                className="pixel-btn w-full bg-amber-400 hover:bg-amber-300 text-[#120d16] font-pixel text-xs py-3"
              >
                ▶ PRÓXIMO CLIENTE
              </button>
            </div>
          )}
        </div>

        {/* Wooden Delivery Counter & Tray (+ JBL 8-Bit Speaker if owned) */}
        <div className="bg-wood-counter border-t-4 border-[#0b070d] p-4">
          <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Delivery Tray */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* JBL 8-Bit Speaker on the Counter */}
              {hasJbl && (
                <div
                  title="Caixinha JBL 8-Bit: Beat VIP ativo e -20% queda de paciência!"
                  className="hidden md:flex flex-col items-center shrink-0"
                >
                  <JblSpeakerPixelArt active={musicPlaying} />
                  <span className="font-pixel text-[7px] text-amber-300 mt-0.5">JBL 8-BIT</span>
                </div>
              )}

              <div className="font-pixel text-[10px] text-amber-200/80 uppercase">
                BANDEJA DE
                <br />
                ENTREGA:
              </div>

              {/* Hookah Slot */}
              <div className="w-28 h-24 bg-[#231410] border-3 border-[#0b070d] flex flex-col items-center justify-center relative p-1">
                {trayHookah ? (
                  <>
                    <HookahPixelArt
                      vaseId={trayHookah.vaseId}
                      stemId={trayHookah.stemId}
                      trayId={trayHookah.trayId}
                      roshId={trayHookah.roshId}
                      hoseId={trayHookah.hoseId}
                      essenceId={trayHookah.essenceId}
                      waterLevel={75}
                      stemAttached
                      trayAttached
                      hoseAttached
                      essencePacked
                      foilPlaced
                      coalsPlaced
                      coalStatusOverride={trayHookah.coalStatus}
                      isGold={hasGoldHookah}
                      usedKaloud={trayHookah.usedKaloud}
                      compact
                    />
                    <span className="text-xs bg-black/80 text-amber-200 px-1 absolute bottom-0.5">
                      {getEssenceById(trayHookah.essenceId).shortName}
                    </span>
                    <button
                      onClick={clearTrayHookah}
                      title="Descartar narguile"
                      className="absolute -top-2 -right-2 w-5 h-5 bg-rose-600 text-white text-xs border border-black cursor-pointer"
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <span className="text-sm text-amber-200/40 text-center">💨 Vazio</span>
                )}
              </div>

              {/* Drink Slot */}
              <div className="w-28 h-24 bg-[#231410] border-3 border-[#0b070d] flex flex-col items-center justify-center relative p-1">
                {trayDrink ? (
                  <>
                    <DrinkPixelArt
                      drinkId={trayDrink.drinkId}
                      fillRatio={1}
                      hasIce
                      isFreezer={hasFreezer}
                      compact
                    />
                    <span className="text-xs bg-black/80 text-cyan-200 px-1 absolute bottom-0.5 truncate max-w-full">
                      {getDrinkById(trayDrink.drinkId).shortName}
                    </span>
                    <button
                      onClick={clearTrayDrink}
                      title="Descartar bebida"
                      className="absolute -top-2 -right-2 w-5 h-5 bg-rose-600 text-white text-xs border border-black cursor-pointer"
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <span className="text-sm text-amber-200/40 text-center">🍹 Vazio</span>
                )}
              </div>
            </div>

            {/* Deliver Button */}
            <button
              id="btn-deliver-order"
              disabled={!canDeliver}
              onClick={deliverOrder}
              className="pixel-btn bg-emerald-400 hover:bg-emerald-300 text-[#120d16] font-pixel text-xs px-6 py-3.5 w-full sm:w-auto"
            >
              🛎 ENTREGAR PEDIDO
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
