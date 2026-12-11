import React from 'react';
import { getCoalStatus, useGame, type StationTab } from '../state/gameStore';

export const TopNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    day,
    dayGoal,
    dayRevenue,
    dayTips,
    totalMoney,
    currentIndex,
    queue,
    burner,
    trayHookah,
    trayDrink,
    adegaUnlocked,
    hasUpgrade,
    muted,
    toggleMute,
    musicPlaying,
    toggleMusic,
    musicVolume,
    setMusicVolume,
  } = useGame();

  const hasKaloud = hasUpgrade('kaloud');
  const hasJbl = hasUpgrade('jbl-8bit');
  const coalStatus = getCoalStatus(burner.heat, hasKaloud);
  const coalBadgeColor =
    coalStatus === 'ideal'
      ? 'bg-orange-500 text-black animate-pulse'
      : coalStatus === 'ash'
        ? 'bg-zinc-500 text-white'
        : coalStatus === 'heating'
          ? 'bg-amber-700 text-amber-100'
          : 'bg-zinc-800 text-zinc-300';

  const tabs: { id: StationTab; label: string; icon: string; badge?: string; locked?: boolean }[] =
    [
      {
        id: 'counter',
        label: 'BALCÃO',
        icon: '🏪',
        badge: trayHookah || trayDrink ? 'PRONTO!' : undefined,
      },
      {
        id: 'hookah',
        label: 'TABACARIA',
        icon: '💨',
        badge: burner.hasCoals
          ? coalStatus === 'ideal'
            ? '🔥 BRASA!'
            : coalStatus === 'ash'
              ? '⚠️ CINZA'
              : `${Math.round(burner.heat)}%`
          : undefined,
      },
      {
        id: 'bar',
        label: 'ADEGA',
        icon: adegaUnlocked ? '🍹' : '🔒',
        locked: !adegaUnlocked,
      },
    ];

  const dayTotal = dayRevenue + dayTips;

  return (
    <header className="w-full bg-[#1a101f] border-b-4 border-[#0b070d] px-3 py-2 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
        {/* Brand + Day HUD */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="px-2 py-1 bg-[#120918] border-2 border-fuchsia-500 shadow-[0_0_10px_rgba(217,70,239,0.45)]">
            <span className="font-pixel text-[9px] xl:text-[10px] neon-text-purple tracking-wider whitespace-nowrap">
              BRISA &amp; GELO
            </span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 text-base leading-none whitespace-nowrap">
            <span className="px-2 py-1 bg-[#2a1c2e] border-2 border-[#0b070d] text-amber-300">
              DIA {day}
            </span>
            <span className="px-2 py-1 bg-[#2a1c2e] border-2 border-[#0b070d] text-cyan-300">
              {Math.min(currentIndex + 1, Math.max(1, queue.length))}/{queue.length}
            </span>
          </div>
        </div>

        {/* Station Navigation Tabs */}
        <nav aria-label="Estações do Brisa & Gelo" className="flex items-center gap-1.5 shrink-0">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                disabled={tab.locked}
                title={
                  tab.locked
                    ? 'Compre a Adega na Loja (R$ 150) para desbloquear!'
                    : undefined
                }
                onClick={() => setActiveTab(tab.id)}
                className={`pixel-btn px-2.5 py-1.5 xl:px-3 xl:py-1.5 flex items-center gap-1 text-[9px] xl:text-[11px] font-pixel whitespace-nowrap ${
                  tab.locked
                    ? 'bg-[#1b1320] text-zinc-500'
                    : isActive
                      ? 'bg-amber-400 text-[#120d16]'
                      : 'bg-[#2f1e36] text-[#f5efe6] hover:bg-[#3e2847]'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`ml-0.5 px-1 py-0.5 text-[8px] font-pixel border border-black ${
                      tab.id === 'hookah' ? coalBadgeColor : 'bg-emerald-400 text-black'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Money + Funk 8-Bit Audio Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div
            title={`Total acumulado no caixa: R$ ${totalMoney}`}
            className="px-2 py-1 bg-[#14221b] border-2 border-[#0b070d] text-emerald-300 text-base leading-none flex items-center gap-1.5 whitespace-nowrap"
          >
            <span className="font-bold">R$ {dayTotal}</span>
            <span className="text-sm text-emerald-500/90 hidden xl:inline">
              / Meta R$ {dayGoal}
            </span>
          </div>

          {/* 8-bit Funk Beat Play/Mute + Volume Slider */}
          <div className="flex items-center gap-1.5 px-2 py-1 bg-[#25162c] border-2 border-[#0b070d]">
            <button
              id="btn-toggle-music"
              onClick={toggleMusic}
              title={
                musicPlaying
                  ? 'Pausar beat de funk 8-bit'
                  : 'Tocar beat de funk paulista 8-bit'
              }
              className={`font-pixel text-[8px] px-1.5 py-1 border border-black cursor-pointer whitespace-nowrap ${
                musicPlaying
                  ? hasJbl
                    ? 'bg-fuchsia-500 text-white'
                    : 'bg-emerald-400 text-black'
                  : 'bg-zinc-700 text-zinc-300'
              }`}
            >
              {musicPlaying ? (hasJbl ? '🎵 JBL' : '🎵 ON') : '🔇 BEAT'}
            </button>
            <input
              id="input-music-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={musicVolume}
              onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
              aria-label="Volume do beat 8-bit"
              title={`Volume da música: ${Math.round(musicVolume * 100)}%`}
              className="w-14 sm:w-16 accent-fuchsia-400 cursor-pointer"
            />
          </div>

          <button
            id="btn-toggle-mute"
            onClick={toggleMute}
            title={muted ? 'Ativar efeitos sonoros' : 'Silenciar efeitos sonoros'}
            className="pixel-btn px-2 py-1 bg-[#2a1c2e] text-base leading-none"
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>
    </header>
  );
};
