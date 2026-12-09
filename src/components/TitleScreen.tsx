import React from 'react';
import { CHARACTERS, CUSTOMER_IDS } from '../data/characters';
import { useGame } from '../state/gameStore';

export const TitleScreen: React.FC = () => {
  const { startGame, muted, toggleMute } = useGame();
  const showcaseIds = CUSTOMER_IDS.slice(0, 6);

  return (
    <div className="min-h-screen bg-brick-wall flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient neon glow */}
      <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[520px] h-[220px] rounded-full bg-fuchsia-600/20 blur-3xl" />

      <div className="max-w-3xl w-full flex flex-col items-center gap-4 relative z-10">
        {/* Neon Sign */}
        <div className="neon-sign-box px-6 py-4 sm:px-10 sm:py-5 text-center animate-neon">
          <p className="font-pixel text-[10px] sm:text-xs neon-text-cyan tracking-[0.25em] mb-2">
            ★ TABACARIA &amp; ADEGA PAULISTANA ★
          </p>
          <h1 className="font-pixel text-2xl sm:text-4xl neon-text-purple leading-snug">
            TABACÃO INCHADO
          </h1>
          <p className="text-xl text-amber-200/90 mt-2 tracking-wide">
            Lave o vaso, acerte o ponto do carvão e mande o melhor copão da noite!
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
                ELLEN — CHEFONA DO TABACÃO
              </span>
              <p className="text-xl leading-snug text-[#f5efe6]">
                “Bem-vindo ao turno da noite! Atende a galera no <strong>Balcão</strong>, monta o
                narguile caprichado na <strong>Tabacaria</strong> e prepara os drinks trincando na{' '}
                <strong>Adega</strong>. E olho vivo no fogareiro!”
              </p>
            </div>
          </div>

          {/* Regulars Strip */}
          <div className="flex items-end justify-center gap-2 sm:gap-3 overflow-hidden pt-1">
            {showcaseIds.map((id) => (
              <div key={id} className="flex flex-col items-center">
                <img
                  src={CHARACTERS[id].avatar}
                  alt={CHARACTERS[id].name}
                  className="w-16 h-16 object-contain pixelated"
                />
                <span className="font-pixel text-[8px] text-amber-200/80 mt-1">
                  {CHARACTERS[id].name.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Start Actions */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            id="btn-start-game"
            onClick={startGame}
            className="pixel-btn bg-amber-400 hover:bg-amber-300 text-[#120d16] font-pixel text-xs sm:text-sm px-8 py-3.5"
          >
            ▶ ABRIR O TABACÃO
          </button>

          <button
            onClick={toggleMute}
            className="pixel-btn bg-[#2f1e36] text-[#f5efe6] font-pixel text-xs px-4 py-3.5"
          >
            {muted ? '🔇 SOM: OFF' : '🔊 SOM: ON'}
          </button>
        </div>
      </div>
    </div>
  );
};
