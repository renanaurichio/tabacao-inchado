import React from 'react';
import { CHARACTERS } from '../data/characters';
import { useGame, type TutorialId } from '../state/gameStore';

interface TutorialCopy {
  badge: string;
  title: string;
  speech: string;
  bullets: string[];
}

const TUTORIAL_CONTENT: Record<TutorialId, TutorialCopy> = {
  day1: {
    badge: 'DIA 1 • BOAS-VINDAS',
    title: 'BEM-VINDO AO TABACÃO INCHADO!',
    speech:
      'Salve! Eu sou a Ellen, dona dessa casa. Hoje você começa só na Tabacaria com Menta e Maracujá — capricha no atendimento pra gente juntar caixa e expandir o negócio!',
    bullets: [
      '1. Aceite o pedido no Balcão para fixar a comanda e iniciar a paciência do cliente.',
      '2. Na Tabacaria, lave o vaso e o rosh na Pia (cliente odeia vaso sujo!).',
      '3. Escolha a essência certa, encha a água na faixa verde e encaixe as peças.',
      '4. Coloque essência, estique e fure o alumínio, e acenda o carvão no Fogareiro até a faixa laranja (70–90%)!',
      '5. Entregue rápido com paciência alta (>65%) para faturar +40% de gorjeta!',
    ],
  },
  adega: {
    badge: 'INAUGURAÇÃO • ADEGA LIBERADA!',
    title: 'AGORA TEMOS BAR NO TABACÃO!',
    speech:
      'Aí sim!! Inauguramos a Adega do Tabacão Inchado! A partir do próximo movimento a galera já vai começar a pedir drinks trincando além dos narguiles!',
    bullets: [
      'A aba 🍹 ADEGA no topo agora está destrancada!',
      'Você já começa com Caipirinha e Copão de Whisky no cardápio (e pode comprar mais drinks na Loja).',
      'Na Adega, clique na bebida da comanda e siga as etapas interativas (cortar, dosar, macerar, chacoalhar) até servir na bandeja.',
    ],
  },
  combos: {
    badge: 'DIA 5+ • MODO COMBOS!',
    title: 'CHEGOU A HORA DOS COMBOS!',
    speech:
      'Segura o ritmo que a casa bombou! A partir de hoje os clientes vão pedir Narguile + Bebida juntos no mesmo pedido. Organização é tudo pra não perder a gorjeta!',
    bullets: [
      'DICA DE OURO DA PATROA: Antes de ir pra Adega, já deixa o carvão acendendo no Fogareiro da Tabacaria!',
      'O fogareiro continua esquentando em tempo real enquanto você prepara o drink na Adega.',
      'Fique de olho no alerta de brasa na Comanda e no topo da tela pra não deixar virar cinza!',
    ],
  },
};

export const EllenTutorialModal: React.FC = () => {
  const { activeTutorial, dismissTutorial } = useGame();

  if (!activeTutorial) return null;

  const content = TUTORIAL_CONTENT[activeTutorial];
  const ellen = CHARACTERS.ellen;

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4">
      <div className="pixel-panel bg-[#1e1326] text-[#f5efe6] w-full max-w-2xl overflow-hidden animate-char-enter">
        {/* Top bar */}
        <div className="bg-fuchsia-800/90 border-b-4 border-[#0b070d] px-4 py-2.5 flex items-center justify-between">
          <span className="font-pixel text-[10px] text-amber-200">
            ★ CHEFONA ELLEN — {content.badge}
          </span>
          <span className="font-pixel text-[9px] text-fuchsia-200">PAUSADO</span>
        </div>

        <div className="p-5 flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Ellen Portrait */}
          <div className="shrink-0 flex flex-col items-center">
            <img
              src={ellen.avatar}
              alt="Ellen"
              className="w-32 h-32 sm:w-36 sm:h-36 object-contain pixelated bg-[#2c1933] border-3 border-[#0b070d]"
            />
            <span className="font-pixel text-[9px] bg-fuchsia-600 text-white px-2 py-0.5 border-2 border-black mt-2">
              ELLEN (DONA)
            </span>
          </div>

          {/* Speech & Tips */}
          <div className="flex-1 space-y-3">
            <h2 className="font-pixel text-xs sm:text-sm text-amber-300 leading-snug">
              {content.title}
            </h2>

            <div className="bg-[#f6eed8] text-[#271b16] p-3 border-2 border-[#0b070d] text-xl leading-snug">
              “{content.speech}”
            </div>

            <ul className="space-y-1.5 bg-[#140d1a] border-2 border-[#392442] p-3 text-lg text-zinc-200 leading-snug">
              {content.bullets.map((line, i) => (
                <li key={i}>▸ {line}</li>
              ))}
            </ul>

            <div className="pt-1 flex justify-end">
              <button
                id="btn-dismiss-tutorial"
                onClick={dismissTutorial}
                className="pixel-btn w-full sm:w-auto bg-emerald-400 hover:bg-emerald-300 text-[#120d16] font-pixel text-xs px-6 py-3"
              >
                ✓ ENTENDI, PATROA!
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
