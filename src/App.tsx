import React from 'react';
import { BarStation } from './components/BarStation/BarStation';
import { CounterStation } from './components/Counter/CounterStation';
import { EllenTutorialModal } from './components/EllenTutorialModal';
import { HookahStation } from './components/HookahStation/HookahStation';
import { OrderTicket } from './components/OrderTicket';
import { ShopModal } from './components/ShopModal';
import { TitleScreen } from './components/TitleScreen';
import { TopNav } from './components/TopNav';
import { GameProvider, useGame } from './state/gameStore';

const GameShell: React.FC = () => {
  const { phase, activeTab } = useGame();

  if (phase === 'title') {
    return <TitleScreen />;
  }

  const showSideTicket = phase === 'playing';

  return (
    <div className="min-h-screen bg-[#120d16] text-[#f5efe6] flex flex-col">
      <TopNav />

      <main className="flex-1 w-full max-w-7xl mx-auto p-3 sm:p-4 flex flex-col lg:flex-row gap-4 items-stretch">
        {/* Main Active Station */}
        <div className="flex-1 flex flex-col min-w-0">
          {phase !== 'playing' || activeTab === 'counter' ? (
            <CounterStation />
          ) : activeTab === 'hookah' ? (
            <HookahStation />
          ) : (
            <BarStation />
          )}
        </div>

        {/* Persistent Side Order Ticket across all stations */}
        {showSideTicket && <OrderTicket />}
      </main>

      {/* Modals */}
      <ShopModal />
      <EllenTutorialModal />
    </div>
  );
};

export function App() {
  return (
    <GameProvider>
      <GameShell />
    </GameProvider>
  );
}

export default App;
