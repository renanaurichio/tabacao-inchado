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
  essencePacked: boolean;
  foilPlaced: boolean;
  coalsPlaced: boolean;
  coalHeat?: number | null;
  coalStatusOverride?: CoalStatus;
  compact?: boolean;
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
  essencePacked,
  foilPlaced,
  coalsPlaced,
  coalHeat = 80,
  coalStatusOverride,
  compact = false,
}) => {
  const vase = VASES.find((v) => v.id === vaseId) ?? VASES[0];
  const stem = STEMS.find((s) => s.id === stemId) ?? STEMS[0];
  const tray = TRAYS.find((t) => t.id === trayId) ?? TRAYS[0];
  const rosh = ROSHS.find((r) => r.id === roshId) ?? ROSHS[0];
  const hose = HOSES.find((h) => h.id === hoseId) ?? HOSES[0];
  const essence = getEssenceById(essenceId);

  const coalStatus = coalStatusOverride ?? getCoalStatus(coalHeat ?? 0);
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

  return (
    <svg
      viewBox="0 0 180 220"
      className={`${compact ? 'w-20 h-24' : 'w-44 h-52'} select-none drop-shadow-[0_6px_0_rgba(0,0,0,0.45)]`}
      shapeRendering="crispEdges"
    >
      {/* Subtle table shadow */}
      <rect x="44" y="202" width="92" height="10" fill="rgba(0,0,0,0.4)" />

      {/* Hose (behind stem) */}
      {hoseAttached && (
        <g>
          <path
            d="M 102 118 L 128 118 L 140 130 L 146 154 L 140 176 L 154 182 L 160 162 L 164 134"
            fill="none"
            stroke="#0b070d"
            strokeWidth="12"
          />
          <path
            d="M 102 118 L 128 118 L 140 130 L 146 154 L 140 176 L 154 182 L 160 162 L 164 134"
            fill="none"
            stroke={hose.color}
            strokeWidth="6"
          />
          {/* Mouthpiece */}
          <rect x="159" y="114" width="10" height="24" fill={hose.accent} stroke="#0b070d" strokeWidth="2" />
        </g>
      )}

      {/* Vase outline & glass */}
      <g>
        {/* Neck */}
        <rect x="74" y="122" width="32" height="18" fill={vase.color} stroke="#0b070d" strokeWidth="3" />
        {/* Bulb */}
        <polygon
          points="74,140 106,140 124,166 124,194 114,202 66,202 56,194 56,166"
          fill={vase.color}
          fillOpacity="0.45"
          stroke="#0b070d"
          strokeWidth="3"
        />
        {/* Water inside vase */}
        {clampedWater > 0 && (
          <clipPath id={`vase-clip-${compact ? 'c' : 'm'}`}>
            <polygon points="75,142 105,142 121,167 121,193 113,199 67,199 59,193 59,167" />
          </clipPath>
        )}
        {clampedWater > 0 && (
          <g clipPath={`url(#vase-clip-${compact ? 'c' : 'm'})`}>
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
        <rect x="64" y="164" width="6" height="24" fill="#ffffff" fillOpacity="0.35" />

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
        <g>
          {/* Downstem visible inside water */}
          <rect x="86" y="128" width="8" height="58" fill="#94a3b8" fillOpacity="0.7" />
          {/* Main body */}
          <rect x="80" y="64" width="20" height="62" fill={stem.color} stroke="#0b070d" strokeWidth="3" />
          <rect x="84" y="68" width="4" height="52" fill={stem.accent} />
          {/* Decorative rings */}
          <rect x="75" y="112" width="30" height="10" fill={stem.accent} stroke="#0b070d" strokeWidth="2" />
          <rect x="77" y="84" width="26" height="8" fill={stem.accent} stroke="#0b070d" strokeWidth="2" />
        </g>
      )}

      {/* Tray (Prato) */}
      {trayAttached && (
        <g>
          <polygon
            points="46,60 134,60 124,70 56,70"
            fill={tray.color}
            stroke="#0b070d"
            strokeWidth="3"
          />
          <rect x="54" y="62" width="72" height="3" fill={tray.accent} />
        </g>
      )}

      {/* Rosh (Bowl) */}
      {(trayAttached || essencePacked || foilPlaced) && (
        <g>
          {/* Rosh base */}
          <rect x="82" y="48" width="16" height="14" fill={rosh.color} stroke="#0b070d" strokeWidth="3" />
          {/* Rosh cup */}
          <polygon
            points="66,30 114,30 106,50 74,50"
            fill={rosh.color}
            stroke="#0b070d"
            strokeWidth="3"
          />
          <rect x="72" y="34" width="6" height="12" fill={rosh.accent} fillOpacity="0.5" />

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

          {/* Aluminum foil */}
          {foilPlaced && (
            <g>
              <rect x="64" y="26" width="52" height="10" fill="#e2e8f0" stroke="#0b070d" strokeWidth="2" />
              <rect x="68" y="28" width="44" height="3" fill="#ffffff" />
            </g>
          )}

          {/* Coals on top */}
          {coalsPlaced && (
            <g className={coalStatus === 'ideal' ? 'animate-ember' : ''}>
              <rect x="70" y="16" width="12" height="12" fill={coalColor} stroke="#0b070d" strokeWidth="2" />
              <rect x="84" y="14" width="12" height="12" fill={coalColor} stroke="#0b070d" strokeWidth="2" />
              <rect x="98" y="16" width="12" height="12" fill={coalColor} stroke="#0b070d" strokeWidth="2" />
              {coalStatus === 'ideal' && (
                <>
                  <rect x="73" y="19" width="4" height="4" fill="#fde047" />
                  <rect x="87" y="17" width="4" height="4" fill="#fde047" />
                  <rect x="101" y="19" width="4" height="4" fill="#fde047" />
                  {/* Wisps of pixel smoke */}
                  <rect x="78" y="4" width="6" height="6" fill="#e2e8f0" fillOpacity="0.55" />
                  <rect x="92" y="2" width="8" height="6" fill="#e2e8f0" fillOpacity="0.4" />
                </>
              )}
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

interface DrinkSvgProps {
  drinkId: DrinkId;
  fillRatio?: number; // 0 to 1
  hasIce?: boolean;
  hasLime?: boolean;
  shaking?: boolean;
  compact?: boolean;
}

export const DrinkPixelArt: React.FC<DrinkSvgProps> = ({
  drinkId,
  fillRatio = 1,
  hasIce = true,
  hasLime = false,
  shaking = false,
  compact = false,
}) => {
  const drink = getDrinkById(drinkId);
  const ratio = Math.max(0, Math.min(1, fillRatio));
  const maxLiquidH = 74;
  const liquidH = Math.round(ratio * maxLiquidH);
  const liquidY = 122 - liquidH;

  const isCopao = drink.glassType === 'copao';
  const isLowball = drink.glassType === 'lowball';
  const showLime =
    hasLime || drinkId === 'caipirinha' || drinkId === 'agua-gas';

  return (
    <svg
      viewBox="0 0 120 145"
      className={`${compact ? 'w-16 h-20' : 'w-36 h-44'} select-none drop-shadow-[0_5px_0_rgba(0,0,0,0.45)] ${
        shaking ? 'animate-shake' : ''
      }`}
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
        fillOpacity="0.22"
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
        fill="#f8fafc"
        stroke="#0b070d"
        strokeWidth="2"
      />
    </svg>
  );
};
