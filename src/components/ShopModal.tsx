import React, { useState } from 'react';
import { DRINKS } from '../data/drinks';
import { ESSENCES } from '../data/essences';
import {
  ADEGA_UNLOCK_PRICE,
  DRINK_SHOP_PRICES,
  ESSENCE_SHOP_PRICES,
  UPGRADES,
  type ShopTabId,
} from '../data/shop';
import { useGame } from '../state/gameStore';

const SHOP_TABS: { id: ShopTabId; label: string; icon: string }[] = [
  { id: 'menu', label: 'CARDÁPIO', icon: '📋' },
  { id: 'hookah', label: 'TABACARIA', icon: '💨' },
  { id: 'bar', label: 'ADEGA', icon: '🍹' },
  { id: 'counter', label: 'AMBIENTE', icon: '✨' },
];

export const ShopModal: React.FC = () => {
  const {
    shopOpen,
    setShopOpen,
    totalMoney,
    adegaUnlocked,
    unlockedEssences,
    unlockedDrinks,
    upgrades,
    buyAdega,
    buyEssence,
    buyDrink,
    buyUpgrade,
  } = useGame();

  const [activeTab, setActiveTab] = useState<ShopTabId>('menu');

  if (!shopOpen) return null;

  const purchasableEssences = ESSENCES.filter((e) => ESSENCE_SHOP_PRICES[e.id] > 0);
  const purchasableDrinks = DRINKS.filter((d) => DRINK_SHOP_PRICES[d.id] > 0);
  const tabUpgrades = UPGRADES.filter((u) => u.tab === activeTab);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4">
      <div className="pixel-panel bg-[#1a1020] text-[#f5efe6] w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#281631] border-b-4 border-[#0b070d] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm neon-text-amber">
              🛒 LOJA DO BRISA &amp; GELO
            </h2>
            <p className="text-lg text-zinc-300 leading-none mt-1">
              Invista seu caixa em novas essências, bebidas e upgrades pro rolê render mais!
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 bg-[#12261c] border-2 border-[#0b070d] text-emerald-300 font-pixel text-xs">
              CAIXA: R$ {totalMoney}
            </div>
            <button
              id="btn-close-shop"
              onClick={() => setShopOpen(false)}
              className="pixel-btn bg-rose-600 text-white font-pixel text-xs px-3 py-1.5"
            >
              ✕ FECHAR
            </button>
          </div>
        </div>

        {/* 4 Shop Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-[#140c1a] border-b-2 border-[#362040]">
          {SHOP_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`shop-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`pixel-btn py-2 px-2 font-pixel text-[9px] sm:text-[10px] flex items-center justify-center gap-1.5 ${
                  isActive
                    ? 'bg-amber-400 text-[#120d16]'
                    : 'bg-[#2a1a34] text-zinc-200 hover:bg-[#3a2448]'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* TAB 1: CARDÁPIO & DESBLOQUEIOS */}
          {activeTab === 'menu' && (
            <>
              {/* Adega Grand Unlock Card */}
              <div
                className={`p-4 border-3 border-[#0b070d] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                  adegaUnlocked
                    ? 'bg-emerald-950/50'
                    : 'bg-gradient-to-r from-[#2c1538] to-[#1a293a]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🍹</span>
                    <span className="font-pixel text-xs text-cyan-300">
                      DESBLOQUEAR ADEGA (BAR)
                    </span>
                    {adegaUnlocked && (
                      <span className="font-pixel text-[8px] px-2 py-0.5 bg-emerald-500 text-black border border-black">
                        DESBLOQUEADA ✓
                      </span>
                    )}
                  </div>
                  <p className="text-lg text-zinc-200 leading-snug">
                    Libera a aba <strong>Adega</strong> no topo e já vem com 2 drinks iniciais:{' '}
                    <strong>Caipirinha</strong> e <strong>Copão de Whisky</strong>! Os clientes
                    passam a pedir bebidas e (a partir do Dia 5) combos completos.
                  </p>
                </div>

                {!adegaUnlocked && (
                  <button
                    id="btn-buy-adega"
                    disabled={totalMoney < ADEGA_UNLOCK_PRICE}
                    onClick={buyAdega}
                    className="pixel-btn shrink-0 bg-cyan-400 hover:bg-cyan-300 text-[#120d16] font-pixel text-xs px-5 py-3"
                  >
                    COMPRAR R$ {ADEGA_UNLOCK_PRICE}
                  </button>
                )}
              </div>

              {/* Essences Grid */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-pixel text-[10px] text-fuchsia-300">
                    💨 NOVAS ESSÊNCIAS ({unlockedEssences.length}/{ESSENCES.length})
                  </h3>
                  <span className="text-base text-zinc-400">
                    Iniciais já liberadas: Menta e Maracujá
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {purchasableEssences.map((ess) => {
                    const owned = unlockedEssences.includes(ess.id);
                    const price = ESSENCE_SHOP_PRICES[ess.id];
                    const canAfford = totalMoney >= price;
                    return (
                      <div
                        key={ess.id}
                        className={`p-3 border-2 border-[#0b070d] flex flex-col justify-between gap-2 ${
                          owned ? 'bg-emerald-950/40' : 'bg-[#24162c]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className="w-4 h-4 border-2 border-black shrink-0"
                              style={{ backgroundColor: ess.color }}
                            />
                            <span className="font-bold text-xl leading-none">{ess.name}</span>
                          </div>
                          <div className="text-base text-zinc-400 mt-1">
                            {ess.tag} • Vende por R$ {ess.price}
                          </div>
                        </div>

                        {owned ? (
                          <div className="text-center font-pixel text-[9px] py-1.5 bg-emerald-700/70 text-emerald-100 border border-black">
                            ✓ NO CARDÁPIO
                          </div>
                        ) : (
                          <button
                            id={`buy-essence-${ess.id}`}
                            disabled={!canAfford}
                            onClick={() => buyEssence(ess.id)}
                            className="pixel-btn w-full bg-amber-400 text-[#120d16] font-pixel text-[9px] py-2"
                          >
                            COMPRAR R$ {price}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Drinks Grid */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-pixel text-[10px] text-cyan-300">
                    🍹 BEBIDAS DA ADEGA ({unlockedDrinks.length}/{DRINKS.length})
                  </h3>
                  {!adegaUnlocked && (
                    <span className="text-base text-amber-300">
                      🔒 Desbloqueie a Adega primeiro!
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {purchasableDrinks.map((drink) => {
                    const owned = unlockedDrinks.includes(drink.id);
                    const price = DRINK_SHOP_PRICES[drink.id];
                    const canAfford = adegaUnlocked && totalMoney >= price;
                    return (
                      <div
                        key={drink.id}
                        className={`p-3 border-2 border-[#0b070d] flex items-center justify-between gap-3 ${
                          owned
                            ? 'bg-emerald-950/40'
                            : !adegaUnlocked
                              ? 'bg-[#19121f] opacity-65'
                              : 'bg-[#24162c]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-4 h-4 border-2 border-black shrink-0"
                              style={{ backgroundColor: drink.liquidColor }}
                            />
                            <span className="font-bold text-xl leading-none truncate">
                              {drink.name}
                            </span>
                          </div>
                          <p className="text-base text-zinc-400 leading-tight mt-1">
                            Vende por R$ {drink.price} — {drink.description}
                          </p>
                        </div>

                        {owned ? (
                          <span className="shrink-0 font-pixel text-[8px] px-2.5 py-2 bg-emerald-700/70 text-emerald-100 border border-black">
                            ✓ LIBERADA
                          </span>
                        ) : (
                          <button
                            id={`buy-drink-${drink.id}`}
                            disabled={!canAfford}
                            onClick={() => buyDrink(drink.id)}
                            className="pixel-btn shrink-0 bg-cyan-400 text-[#120d16] font-pixel text-[9px] px-3 py-2"
                          >
                            {adegaUnlocked ? `R$ ${price}` : '🔒 ADEGA'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* TABS 2, 3, 4: UPGRADES */}
          {activeTab !== 'menu' && (
            <div className="space-y-3">
              {activeTab === 'bar' && !adegaUnlocked && (
                <div className="p-3 bg-amber-950/60 border-2 border-amber-500 text-amber-200 text-lg">
                  🔒 Desbloqueie a <strong>Adega (Bar)</strong> na aba <strong>Cardápio</strong>{' '}
                  para comprar os upgrades da Adega!
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {tabUpgrades.map((item) => {
                  const owned = upgrades.includes(item.id);
                  const lockedByAdega = Boolean(item.requiresAdega && !adegaUnlocked);
                  const canAfford = !lockedByAdega && totalMoney >= item.price;

                  return (
                    <div
                      key={item.id}
                      className={`p-4 border-3 border-[#0b070d] flex flex-col justify-between gap-3 ${
                        owned
                          ? 'bg-emerald-950/45'
                          : lockedByAdega
                            ? 'bg-[#19121f] opacity-60'
                            : 'bg-[#25172e]'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{item.icon}</span>
                            <h3 className="font-pixel text-[10px] sm:text-[11px] text-amber-300 leading-snug">
                              {item.name}
                            </h3>
                          </div>
                          <span className="shrink-0 font-pixel text-[8px] px-1.5 py-0.5 bg-[#120918] text-cyan-300 border border-cyan-500/40">
                            {item.effectBadge}
                          </span>
                        </div>
                        <p className="text-lg text-zinc-200 leading-snug">{item.description}</p>
                      </div>

                      {owned ? (
                        <div className="text-center font-pixel text-[10px] py-2 bg-emerald-700/80 text-white border-2 border-black">
                          ✓ EQUIPADO NO BRISA &amp; GELO
                        </div>
                      ) : (
                        <button
                          id={`buy-upgrade-${item.id}`}
                          disabled={!canAfford}
                          onClick={() => buyUpgrade(item.id)}
                          className="pixel-btn w-full bg-amber-400 hover:bg-amber-300 text-[#120d16] font-pixel text-[10px] py-2.5"
                        >
                          {lockedByAdega ? '🔒 REQUER ADEGA' : `COMPRAR POR R$ ${item.price}`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
