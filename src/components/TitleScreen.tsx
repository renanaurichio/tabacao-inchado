import React from 'react';
import { CHARACTERS, CUSTOMER_IDS } from '../data/characters';
import { useGame } from '../state/gameStore';

export const TitleScreen: React.FC = () => {
  const {
    hasSavedGame,
    day,
    totalMoney,
    startNewGame,
    continueSavedGame,
    muted,
    toggleMute,
  } = useGame();
  const topRowIds = CUSTOMER_IDS.slice(0, 7);
  const bottomRowIds = CUSTOMER_IDS.slice(7);

  return (
    <div className="min-h-screen bg-brick-wall flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient neon glow */}
      <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[520px] h-[220px] rounded-full bg-fuchsia-600/20 blur-3xl" />

      <div className="max-w-3xl w-full flex flex-col items-center gap-4 relative z-10">
        {/* Neon Sign */}
        <div className="neon-sign-box px-6 py-4 sm:px-10 sm:py-5 text-center animate-neon">
          <p className="font-pixel text-[10px] sm:text-xs neon-text-cyan tracking-[0.25em] mb-2">
            ★ TABACARIA &amp; ADEGA PAULISTANA • V3 ★
          </p>
          <h1 className="font-pixel text-2xl sm:text-4xl neon-text-purple leading-snug">
            BRISA &amp; GELO
          </h1>
          <p className="text-xl text-amber-200/90 mt-2 tracking-wide">
            Evolua sua tabacaria, desbloqueie a adega, equipe upgrades e mande o beat 8-bit!
          </p>
        </div>

        {/* Ellen + Regulars Preview */}
        <div className="pixel-panel bg-[#1c1221]/95 w-full p-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 border-b-2 border-[#392442] pb-3 mb-3">
            <img
              src={CHARACTERS.ellen.avatar}
              alt="Ellen"
              className="w-24 h-24 object-contain pixelated shrink-0 bg-[#2c1933] border-3 border-[#0b070d]"
            />
            <div className="text-center sm:text-left">
              <span className="inline-block font-pixel text-[10px] bg-fuchsia-600 text-white px-2 py-0.5 border-2 border-black mb-1.5">
                ELLEN — CHEFONA DO BRISA &amp; GELO
              </span>
              <p className="text-xl leading-snug text-[#f5efe6]">
                “Comece na <strong>Tabacaria</strong>, bata a meta do dia, junte caixa pra{' '}
                <strong>Loja</strong> e inaugure a <strong>Adega</strong>! Atendimento rápido garante
                gorjeta gorda — e não deixa o carvão virar cinza!”
              </p>
            </div>
          </div>

          {/* Regulars Strip — all 13 customers in 2 centered rows */}
          <div className="flex flex-col items-center gap-2.5 pt-1">
            {[topRowIds, bottomRowIds].map((row, rowIndex) => (
              <div
                key={rowIndex}
                className="flex flex-wrap items-end justify-center gap-x-2.5 gap-y-2 sm:gap-x-4"
              >
                {row.map((id) => (
                  <div key={id} className="flex flex-col items-center w-14 sm:w-16">
                    <img
                      src={CHARACTERS[id].avatar}
                      alt={CHARACTERS[id].name}
                      className="w-12 h-12 sm:w-14 sm:h-14 object-contain pixelated"
                    />
                    <span className="font-pixel text-[7px] sm:text-[8px] text-amber-200/85 mt-1 text-center leading-tight">
                      {CHARACTERS[id].name.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Start Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {hasSavedGame ? (
            <>
              <button
                id="btn-continue-game"
                onClick={continueSavedGame}
                className="pixel-btn bg-emerald-400 hover:bg-emerald-300 text-[#120d16] font-pixel text-xs sm:text-sm px-7 py-3.5"
              >
                ▶ CONTINUAR (DIA {day} • R$ {totalMoney})
              </button>
              <button
                id="btn-start-game"
                onClick={startNewGame}
                className="pixel-btn bg-amber-400 hover:bg-amber-300 text-[#120d16] font-pixel text-xs px-5 py-3.5"
              >
                ↺ NOVO JOGO
              </button>
            </>
          ) : (
            <button
              id="btn-start-game"
              onClick={startNewGame}
              className="pixel-btn bg-amber-400 hover:bg-amber-300 text-[#120d16] font-pixel text-xs sm:text-sm px-8 py-3.5"
            >
              ▶ ABRIR O BRISA &amp; GELO
            </button>
          )}

          <button
            onClick={toggleMute}
            className="pixel-btn bg-[#2f1e36] text-[#f5efe6] font-pixel text-xs px-4 py-3.5"
          >
            {muted ? '🔇 SFX: OFF' : '🔊 SFX: ON'}
          </button>
        </div>
      </div>
    </div>
  );
};
