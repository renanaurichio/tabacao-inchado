import React from 'react';
import { getDrinkById, type DrinkId } from '../data/drinks';
import { getEssenceById, type EssenceId } from '../data/essences';
import { HOSES, ROSHS, STEMS, TRAYS, VASES } from '../data/hookahParts';
import { getCoalStatus, type CoalStatus } from '../state/gameStore';

interface HookahSvgProps {
  vaseId: string;
  stemId: string;
  trayId: string;
  roshId: string;
  hoseId: string;
  essenceId: EssenceId;
  waterLevel: number;
  vaseDirt?: number;
  roshDirt?: number;
  stemAttached: boolean;
  trayAttached: boolean;
  hoseAttached: boolean;
  roshAttached?: boolean;
  essencePacked: boolean;
  foilPlaced: boolean;
  coalsPlaced: boolean;
  coalHeat?: number | null;
  coalStatusOverride?: CoalStatus;
  compact?: boolean;
  large?: boolean;
  isGold?: boolean;
  usedKaloud?: boolean;
  snappedPart?: 'stem' | 'tray' | 'hose' | 'rosh' | null;
}

export const HookahPixelArt: React.FC<HookahSvgProps> = ({
  vaseId,
  stemId,
  trayId,
  roshId,
  hoseId,
  essenceId,
  waterLevel,
  vaseDirt = 0,
  roshDirt = 0,
  stemAttached,
  trayAttached,
  hoseAttached,
  roshAttached = true,
  essencePacked,
  foilPlaced,
  coalsPlaced,
  coalHeat = 80,
  coalStatusOverride,
  compact = false,
  large = false,
  isGold = false,
  usedKaloud = false,
  snappedPart = null,
}) => {
  const vase = VASES.find((v) => v.id === vaseId) ?? VASES[0];
  const stem = STEMS.find((s) => s.id === stemId) ?? STEMS[0];
  const tray = TRAYS.find((t) => t.id === trayId) ?? TRAYS[0];
  const rosh = ROSHS.find((r) => r.id === roshId) ?? ROSHS[0];
  const hose = HOSES.find((h) => h.id === hoseId) ?? HOSES[0];
  const essence = getEssenceById(essenceId);

  // Override palette when Setup Premium / Narguile de Ouro is owned
  const vaseColor = isGold ? '#f59e0b' : vase.color;
  const stemColor = isGold ? '#eab308' : stem.color;
  const stemAccent = isGold ? '#fef08a' : stem.accent;
  const trayColor = isGold ? '#fbbf24' : tray.color;
  const trayAccent = isGold ? '#fef9c3' : tray.accent;
  const roshColor = isGold ? '#d97706' : rosh.color;
  const roshAccent = isGold ? '#fde047' : rosh.accent;
  const hoseColor = isGold ? '#ca8a04' : hose.color;
  const hoseAccent = isGold ? '#fef08a' : hose.accent;

  const coalStatus = coalStatusOverride ?? getCoalStatus(coalHeat ?? 0, usedKaloud);
  const coalColor =
    coalStatus === 'ideal'
      ? '#f97316'
      : coalStatus === 'heating'
        ? '#9a3412'
        : coalStatus === 'ash'
          ? '#9ca3af'
          : '#1f2937';

  // Water fill height inside vase (vase interior y from 140 down to 198)
  const clampedWater = Math.max(0, Math.min(100, waterLevel));
  const waterH = Math.round((clampedWater / 100) * 52);
  const waterY = 198 - waterH;

  const sizeClass = compact ? 'w-20 h-24' : large ? 'w-56 h-68 sm:w-60 sm:h-72' : 'w-44 h-52';
  const showRosh = roshAttached || essencePacked || foilPlaced || coalsPlaced;

  return (
    <svg
      viewBox="0 0 180 225"
      className={`${sizeClass} select-none overflow-visible ${
        isGold
          ? 'drop-shadow-[0_0_12px_rgba(250,204,21,0.55)]'
          : 'drop-shadow-[0_6px_0_rgba(0,0,0,0.5)]'
      }`}
      shapeRendering="crispEdges"
    >
      {/* Subtle table shadow */}
      <ellipse cx="90" cy="208" rx="46" ry="7" fill="rgba(0,0,0,0.45)" />

      {/* Hose (behind stem) */}
      {hoseAttached && (
        <g
          className={snappedPart === 'hose' ? 'animate-snap' : ''}
          style={{ transformOrigin: '130px 145px' }}
        >
          <path
            d="M 102 118 L 128 118 L 140 130 L 146 154 L 140 176 L 154 182 L 160 162 L 164 134"
            fill="none"
            stroke="#0b070d"
            strokeWidth="12"
          />
          <path
            d="M 102 118 L 128 118 L 140 130 L 146 154 L 140 176 L 154 182 L 160 162 L 164 134"
            fill="none"
            stroke={hoseColor}
            strokeWidth="6"
          />
          {/* Mouthpiece */}
          <rect x="159" y="114" width="10" height="24" fill={hoseAccent} stroke="#0b070d" strokeWidth="2" />
        </g>
      )}

      {/* Vase outline & glass */}
      <g>
        {/* Neck */}
        <rect x="74" y="122" width="32" height="18" fill={vaseColor} stroke="#0b070d" strokeWidth="3" />
        {/* Bulb */}
        <polygon
          points="74,140 106,140 124,166 124,194 114,202 66,202 56,194 56,166"
          fill={vaseColor}
          fillOpacity={isGold ? '0.68' : '0.45'}
          stroke="#0b070d"
          strokeWidth="3"
        />
        {/* Water inside vase */}
        {clampedWater > 0 && (
          <clipPath id={`vase-clip-${compact ? 'c' : large ? 'l' : 'm'}`}>
            <polygon points="75,142 105,142 121,167 121,193 113,199 67,199 59,193 59,167" />
          </clipPath>
        )}
        {clampedWater > 0 && (
          <g clipPath={`url(#vase-clip-${compact ? 'c' : large ? 'l' : 'm'})`}>
            <rect x="54" y={waterY} width="72" height={waterH + 4} fill="#38bdf8" fillOpacity="0.82" />
            <rect x="54" y={waterY} width="72" height="4" fill="#e0f2fe" />
          </g>
        )}
        {/* Ideal water mark guide when not compact */}
        {!compact && (
          <g>
            <line x1="48" y1="158" x2="58" y2="158" stroke="#4ade80" strokeWidth="3" />
            <line x1="122" y1="158" x2="132" y2="158" stroke="#4ade80" strokeWidth="3" />
          </g>
        )}
        {/* Glass highlight */}
        <rect x="64" y="164" width="6" height="24" fill="#ffffff" fillOpacity={isGold ? '0.6' : '0.35'} />

        {/* Vase dirt spots */}
        {vaseDirt > 10 && (
          <g opacity={Math.min(0.9, vaseDirt / 100)}>
            <rect x="68" y="156" width="12" height="8" fill="#5c4033" />
            <rect x="92" y="172" width="16" height="10" fill="#4a3728" />
            <rect x="74" y="182" width="10" height="8" fill="#6b4f3a" />
            <rect x="98" y="152" width="10" height="8" fill="#5c4033" />
          </g>
        )}
      </g>

      {/* Stem */}
      {stemAttached && (
        <g
          className={snappedPart === 'stem' ? 'animate-snap' : ''}
          style={{ transformOrigin: '90px 95px' }}
        >
          {/* Downstem visible inside water */}
          <rect x="86" y="128" width="8" height="58" fill="#94a3b8" fillOpacity="0.7" />
          {/* Main body */}
          <rect x="80" y="64" width="20" height="62" fill={stemColor} stroke="#0b070d" strokeWidth="3" />
          <rect x="84" y="68" width="4" height="52" fill={stemAccent} />
          {/* Decorative rings */}
          <rect x="75" y="112" width="30" height="10" fill={stemAccent} stroke="#0b070d" strokeWidth="2" />
          <rect x="77" y="84" width="26" height="8" fill={stemAccent} stroke="#0b070d" strokeWidth="2" />
          {/* Side hose port */}
          <rect x="99" y="114" width="8" height="8" fill={stemAccent} stroke="#0b070d" strokeWidth="2" />
        </g>
      )}

      {/* Tray (Prato) */}
      {trayAttached && (
        <g
          className={snappedPart === 'tray' ? 'animate-snap' : ''}
          style={{ transformOrigin: '90px 65px' }}
        >
          <polygon
            points="46,60 134,60 124,70 56,70"
            fill={trayColor}
            stroke="#0b070d"
            strokeWidth="3"
          />
          <rect x="54" y="62" width="72" height="3" fill={trayAccent} />
        </g>
      )}

      {/* Rosh (Bowl) */}
      {showRosh && (
        <g
          className={snappedPart === 'rosh' ? 'animate-snap' : ''}
          style={{ transformOrigin: '90px 42px' }}
        >
          {/* Rosh base */}
          <rect x="82" y="48" width="16" height="14" fill={roshColor} stroke="#0b070d" strokeWidth="3" />
          {/* Rosh cup */}
          <polygon
            points="66,30 114,30 106,50 74,50"
            fill={roshColor}
            stroke="#0b070d"
            strokeWidth="3"
          />
          <rect x="72" y="34" width="6" height="12" fill={roshAccent} fillOpacity="0.5" />

          {/* Rosh dirt */}
          {roshDirt > 10 && (
            <g opacity={Math.min(0.9, roshDirt / 100)}>
              <rect x="74" y="34" width="12" height="6" fill="#291d16" />
              <rect x="92" y="38" width="10" height="8" fill="#3a281f" />
            </g>
          )}

          {/* Essence inside rosh */}
          {essencePacked && !foilPlaced && (
            <g>
              <rect x="70" y="26" width="40" height="6" fill={essence.color} stroke="#0b070d" strokeWidth="2" />
              <rect x="76" y="24" width="10" height="4" fill={essence.accent} />
              <rect x="94" y="24" width="12" height="4" fill={essence.accent} />
            </g>
          )}

          {/* Kaloud Heat Manager OR Aluminum foil */}
          {foilPlaced && usedKaloud ? (
            <g>
              <rect x="64" y="22" width="52" height="12" fill="#94a3b8" stroke="#0b070d" strokeWidth="2" />
              <rect x="68" y="24" width="44" height="4" fill="#f1f5f9" />
              <rect x="114" y="24" width="10" height="5" fill="#1e293b" stroke="#0b070d" strokeWidth="1.5" />
            </g>
          ) : (
            foilPlaced && (
              <g>
                <rect x="64" y="26" width="52" height="10" fill="#e2e8f0" stroke="#0b070d" strokeWidth="2" />
                <rect x="68" y="28" width="44" height="3" fill="#ffffff" />
              </g>
            )
          )}

          {/* Coals on top + rising ember smoke */}
          {coalsPlaced && (
            <g className={coalStatus === 'ideal' ? 'animate-ember' : ''}>
              <rect x="70" y="14" width="12" height="12" fill={coalColor} stroke="#0b070d" strokeWidth="2" />
              <rect x="84" y="12" width="12" height="12" fill={coalColor} stroke="#0b070d" strokeWidth="2" />
              <rect x="98" y="14" width="12" height="12" fill={coalColor} stroke="#0b070d" strokeWidth="2" />
              {(coalStatus === 'ideal' || coalStatus === 'heating') && (
                <>
                  <rect x="73" y="17" width="4" height="4" fill="#fde047" />
                  <rect x="87" y="15" width="4" height="4" fill="#fde047" />
                  <rect x="101" y="17" width="4" height="4" fill="#fde047" />
                  {/* Animated rising pixel smoke wisps */}
                  <g className="animate-smoke-1">
                    <rect x="74" y="-2" width="8" height="8" fill="#f1f5f9" fillOpacity="0.65" />
                    <rect x="78" y="-8" width="6" height="6" fill="#cbd5e1" fillOpacity="0.45" />
                  </g>
                  <g className="animate-smoke-2">
                    <rect x="88" y="-6" width="10" height="8" fill="#f8fafc" fillOpacity="0.6" />
                    <rect x="94" y="-14" width="6" height="6" fill="#e2e8f0" fillOpacity="0.4" />
                  </g>
                  <g className="animate-smoke-3">
                    <rect x="100" y="-2" width="7" height="7" fill="#e2e8f0" fillOpacity="0.55" />
                  </g>
                </>
              )}
            </g>
          )}
        </g>
      )}

      {/* Golden Sparkles when Setup Premium / Ouro */}
      {isGold && (
        <g className="animate-pulse">
          <rect x="38" y="76" width="6" height="6" fill="#fef08a" />
          <rect x="134" y="148" width="6" height="6" fill="#fde047" />
          <rect x="46" y="168" width="5" height="5" fill="#fef9c3" />
          <rect x="124" y="42" width="5" height="5" fill="#fef08a" />
        </g>
      )}
    </svg>
  );
};

// Individual Hookah Part Pixel-Art Previews (for step trays & drag ghosts)
export const VasePartPreview: React.FC<{ color: string; accent: string; className?: string }> = ({
  color,
  accent,
  className = 'w-11 h-12',
}) => (
  <svg viewBox="0 0 64 72" className={`${className} select-none`} shapeRendering="crispEdges">
    <rect x="20" y="6" width="24" height="14" fill={color} stroke="#0b070d" strokeWidth="3" />
    <polygon
      points="20,20 44,20 56,40 56,60 48,66 16,66 8,60 8,40"
      fill={color}
      fillOpacity="0.72"
      stroke="#0b070d"
      strokeWidth="3"
    />
    <rect x="15" y="40" width="5" height="18" fill={accent} fillOpacity="0.8" />
    <rect x="24" y="9" width="4" height="8" fill={accent} />
  </svg>
);

export const StemPartPreview: React.FC<{ color: string; accent: string; className?: string }> = ({
  color,
  accent,
  className = 'w-10 h-16',
}) => (
  <svg viewBox="0 0 48 84" className={`${className} select-none`} shapeRendering="crispEdges">
    <rect x="20" y="62" width="8" height="18" fill="#94a3b8" stroke="#0b070d" strokeWidth="2" />
    <rect x="14" y="6" width="20" height="58" fill={color} stroke="#0b070d" strokeWidth="3" />
    <rect x="18" y="10" width="4" height="48" fill={accent} />
    <rect x="9" y="50" width="30" height="10" fill={accent} stroke="#0b070d" strokeWidth="2" />
    <rect x="11" y="24" width="26" height="8" fill={accent} stroke="#0b070d" strokeWidth="2" />
  </svg>
);

export const TrayPartPreview: React.FC<{ color: string; accent: string; className?: string }> = ({
  color,
  accent,
  className = 'w-16 h-8',
}) => (
  <svg viewBox="0 0 96 36" className={`${className} select-none`} shapeRendering="crispEdges">
    <polygon
      points="6,10 90,10 80,26 16,26"
      fill={color}
      stroke="#0b070d"
      strokeWidth="3"
    />
    <rect x="14" y="13" width="68" height="4" fill={accent} />
  </svg>
);

export const HosePartPreview: React.FC<{ color: string; accent: string; className?: string }> = ({
  color,
  accent,
  className = 'w-12 h-12',
}) => (
  <svg viewBox="0 0 64 64" className={`${className} select-none`} shapeRendering="crispEdges">
    <path
      d="M 8 18 L 26 18 L 36 28 L 40 44 L 34 54 L 48 56 L 54 42 L 54 24"
      fill="none"
      stroke="#0b070d"
      strokeWidth="10"
    />
    <path
      d="M 8 18 L 26 18 L 36 28 L 40 44 L 34 54 L 48 56 L 54 42 L 54 24"
      fill="none"
      stroke={color}
      strokeWidth="5"
    />
    <rect x="49" y="8" width="10" height="18" fill={accent} stroke="#0b070d" strokeWidth="2" />
  </svg>
);

export const RoshPartPreview: React.FC<{
  color: string;
  accent: string;
  essenceColor?: string;
  className?: string;
}> = ({ color, accent, essenceColor, className = 'w-12 h-10' }) => (
  <svg viewBox="0 0 64 52" className={`${className} select-none`} shapeRendering="crispEdges">
    {essenceColor && (
      <rect x="14" y="6" width="36" height="8" fill={essenceColor} stroke="#0b070d" strokeWidth="2" />
    )}
    <rect x="24" y="32" width="16" height="14" fill={color} stroke="#0b070d" strokeWidth="3" />
    <polygon
      points="10,12 54,12 46,34 18,34"
      fill={color}
      stroke="#0b070d"
      strokeWidth="3"
    />
    <rect x="17" y="16" width="6" height="14" fill={accent} fillOpacity="0.65" />
  </svg>
);

interface DrinkSvgProps {
  drinkId: DrinkId;
  fillRatio?: number; // 0 to 1
  hasIce?: boolean;
  hasLime?: boolean;
  shaking?: boolean;
  compact?: boolean;
  isFreezer?: boolean;
}

export const DrinkPixelArt: React.FC<DrinkSvgProps> = ({
  drinkId,
  fillRatio = 1,
  hasIce = true,
  hasLime = false,
  shaking = false,
  compact = false,
  isFreezer = false,
}) => {
  const drink = getDrinkById(drinkId);
  const ratio = Math.max(0, Math.min(1, fillRatio));
  const maxLiquidH = 74;
  const liquidH = Math.round(ratio * maxLiquidH);
  const liquidY = 122 - liquidH;

  const isCopao = drink.glassType === 'copao';
  const isLowball = drink.glassType === 'lowball';
  const showLime = hasLime || drinkId === 'caipirinha' || drinkId === 'agua-gas';

  return (
    <svg
      viewBox="0 0 120 145"
      className={`${compact ? 'w-16 h-20' : 'w-36 h-44'} select-none ${
        isFreezer
          ? 'drop-shadow-[0_0_10px_rgba(34,211,238,0.55)]'
          : 'drop-shadow-[0_5px_0_rgba(0,0,0,0.45)]'
      } ${shaking ? 'animate-shake' : ''}`}
      shapeRendering="crispEdges"
    >
      {/* Shadow */}
      <rect x="26" y="128" width="68" height="8" fill="rgba(0,0,0,0.4)" />

      {/* Straw for copao / tall */}
      {(isCopao || drink.glassType === 'tall') && ratio > 0.2 && (
        <g>
          <polygon points="74,10 82,10 66,90 58,90" fill="#f43f5e" stroke="#0b070d" strokeWidth="2" />
        </g>
      )}

      {/* Glass Body */}
      <polygon
        points={
          isCopao
            ? '24,28 96,28 84,126 36,126'
            : isLowball
              ? '26,48 94,48 88,126 32,126'
              : '30,32 90,32 84,126 36,126'
        }
        fill="#e0f2fe"
        fillOpacity={isFreezer ? '0.35' : '0.22'}
        stroke="#0b070d"
        strokeWidth="4"
      />

      {/* Liquid Fill */}
      {ratio > 0 && (
        <g>
          <rect
            x={isCopao ? 34 : 36}
            y={liquidY}
            width={isCopao ? 52 : 48}
            height={liquidH}
            fill={drink.liquidColor}
          />
          {drink.secondaryColor && (
            <rect
              x={isCopao ? 34 : 36}
              y={liquidY}
              width={isCopao ? 52 : 48}
              height="7"
              fill={drink.secondaryColor}
            />
          )}
        </g>
      )}

      {/* Ice cubes */}
      {hasIce && (
        <g>
          <rect x="42" y="72" width="14" height="14" fill="#f0f9ff" fillOpacity="0.88" stroke="#0b070d" strokeWidth="2" />
          <rect x="62" y="64" width="14" height="14" fill="#e0f2fe" fillOpacity="0.88" stroke="#0b070d" strokeWidth="2" />
          <rect x="52" y="88" width="14" height="14" fill="#f0f9ff" fillOpacity="0.82" stroke="#0b070d" strokeWidth="2" />
        </g>
      )}

      {/* Lime slice */}
      {showLime && (
        <g>
          <rect x="76" y="24" width="20" height="20" fill="#65a30d" stroke="#0b070d" strokeWidth="2" />
          <rect x="80" y="28" width="12" height="12" fill="#bef264" />
        </g>
      )}

      {/* Glass Rim & Highlight */}
      <rect x="34" y="42" width="5" height="64" fill="#ffffff" fillOpacity="0.32" />
      <rect
        x={isCopao ? 22 : isLowball ? 24 : 28}
        y={isCopao ? 26 : isLowball ? 46 : 30}
        width={isCopao ? 76 : isLowball ? 72 : 64}
        height="5"
        fill={isFreezer ? '#cffafe' : '#f8fafc'}
        stroke="#0b070d"
        strokeWidth="2"
      />

      {/* Freezer Trincando frost sparkles */}
      {isFreezer && (
        <g className="animate-pulse">
          <rect x="14" y="46" width="5" height="5" fill="#67e8f9" />
          <rect x="100" y="62" width="5" height="5" fill="#cffafe" />
          <rect x="18" y="96" width="4" height="4" fill="#a5f3fc" />
        </g>
      )}
    </svg>
  );
};

// Pixel-art JBL 8-Bit Speaker on the Counter
export const JblSpeakerPixelArt: React.FC<{ active?: boolean }> = ({ active = true }) => (
  <svg
    viewBox="0 0 88 54"
    className="w-20 h-12 select-none drop-shadow-[0_4px_0_rgba(0,0,0,0.6)]"
    shapeRendering="crispEdges"
  >
    {/* Handle */}
    <rect x="28" y="4" width="32" height="5" fill="#18181b" stroke="#0b070d" strokeWidth="2" />
    {/* Cylindrical body */}
    <rect x="8" y="10" width="72" height="34" rx="4" fill="#dc2626" stroke="#0b070d" strokeWidth="3" />
    {/* Grille mesh */}
    <rect x="16" y="14" width="56" height="26" fill="#18181b" />
    {/* Left & right woofers */}
    <rect
      x="18"
      y="18"
      width="16"
      height="18"
      fill="#3f3f46"
      stroke="#0b070d"
      strokeWidth="2"
      className={active ? 'animate-pulse' : ''}
    />
    <rect x="23" y="23" width="6" height="8" fill="#f97316" />
    <rect
      x="54"
      y="18"
      width="16"
      height="18"
      fill="#3f3f46"
      stroke="#0b070d"
      strokeWidth="2"
      className={active ? 'animate-pulse' : ''}
    />
    <rect x="59" y="23" width="6" height="8" fill="#f97316" />
    {/* Center badge */}
    <rect x="37" y="22" width="14" height="10" fill="#f97316" stroke="#0b070d" strokeWidth="2" />
    <rect x="40" y="25" width="8" height="4" fill="#ffffff" />
    {/* Sound waves */}
    {active && (
      <g className="animate-pulse">
        <rect x="2" y="18" width="3" height="16" fill="#22d3ee" />
        <rect x="83" y="18" width="3" height="16" fill="#22d3ee" />
      </g>
    )}
  </svg>
);

// Pixel-art Wall TV showing a soccer match
export const CounterTvPixelArt: React.FC = () => (
  <svg
    viewBox="0 0 112 76"
    className="w-28 h-20 select-none drop-shadow-[0_4px_0_rgba(0,0,0,0.65)]"
    shapeRendering="crispEdges"
  >
    {/* TV Frame */}
    <rect x="4" y="4" width="104" height="62" fill="#18181b" stroke="#0b070d" strokeWidth="4" />
    {/* Stand / Bracket */}
    <rect x="46" y="66" width="20" height="6" fill="#3f3f46" stroke="#0b070d" strokeWidth="2" />
    {/* Soccer Pitch Screen */}
    <rect x="10" y="10" width="92" height="50" fill="#16a34a" />
    {/* Pitch stripes */}
    <rect x="24" y="10" width="16" height="50" fill="#15803d" />
    <rect x="56" y="10" width="16" height="50" fill="#15803d" />
    <rect x="88" y="10" width="14" height="50" fill="#15803d" />
    {/* Center line & box */}
    <rect x="55" y="10" width="2" height="50" fill="#ffffff" fillOpacity="0.7" />
    <rect x="10" y="24" width="10" height="22" fill="none" stroke="#ffffff" strokeWidth="2" />
    <rect x="92" y="24" width="10" height="22" fill="none" stroke="#ffffff" strokeWidth="2" />
    {/* Scoreboard HUD */}
    <rect x="14" y="12" width="32" height="8" fill="#09090b" />
    <rect x="16" y="14" width="6" height="4" fill="#ffffff" />
    <rect x="24" y="14" width="4" height="4" fill="#fbbf24" />
    <rect x="30" y="14" width="6" height="4" fill="#ef4444" />
    {/* Pixel Players */}
    <rect x="32" y="34" width="5" height="8" fill="#ffffff" stroke="#000" strokeWidth="1" />
    <rect x="48" y="26" width="5" height="8" fill="#ffffff" stroke="#000" strokeWidth="1" />
    <rect x="66" y="38" width="5" height="8" fill="#ef4444" stroke="#000" strokeWidth="1" />
    <rect x="78" y="28" width="5" height="8" fill="#ef4444" stroke="#000" strokeWidth="1" />
    {/* Animated Ball */}
    <rect x="53" y="33" width="5" height="5" fill="#fef08a" className="animate-bounce" />
    {/* LIVE dot */}
    <rect x="90" y="13" width="5" height="5" fill="#ef4444" className="animate-pulse" />
  </svg>
);
