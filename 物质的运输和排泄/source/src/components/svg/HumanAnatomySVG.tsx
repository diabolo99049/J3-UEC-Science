import React, { useState } from 'react';
import { HumanFocusPart } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface HumanAnatomySVGProps {
  showBlood: boolean;
  showLymph: boolean;
  showExcretion: boolean;
  focusPart?: HumanFocusPart;
  compact?: boolean;
  onOrganClick?: (system: 'blood' | 'lymph' | 'excretion', label: string) => void;
}

export const HumanAnatomySVG: React.FC<HumanAnatomySVGProps> = ({
  showBlood,
  showLymph,
  showExcretion,
  focusPart = null,
  compact = false,
  onOrganClick,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { lang, t } = useLanguage();

  const isHeartFocus =
    focusPart === 'heart' ||
    focusPart === 'double-circulation' ||
    focusPart === 'pulse' ||
    hoveredId === 'heart';
  const isVesselsFocus =
    focusPart === 'vessels' ||
    focusPart === 'blood-cells' ||
    focusPart === 'double-circulation';
  const isPulseFocus = focusPart === 'pulse' || hoveredId === 'pulse';

  const isLymphCapillary = focusPart === 'lymph-capillary' || focusPart === 'lymph-vessels';
  const isThoracicDuct = focusPart === 'thoracic-duct' || hoveredId === 'thoracic-duct';
  const isLymphOrgans = focusPart === 'lymph-organs' || hoveredId === 'spleen' || hoveredId === 'tonsils';

  const isSkinFocus = focusPart === 'skin' || hoveredId === 'skin';
  const isLungsFocus = focusPart === 'lungs' || hoveredId === 'lungs';
  const isLiverFocus = focusPart === 'liver' || hoveredId === 'liver';
  const isUrinaryFocus = focusPart === 'urinary' || hoveredId === 'urinary';

  return (
    <div className="relative flex flex-col items-center">
      <div
        className={`relative w-full aspect-square overflow-hidden rounded-2xl bg-white ${
          compact ? 'max-w-[540px]' : 'max-w-[560px]'
        }`}
      >
        {/* Base Layer: Semi-transparent Human Silhouette */}
        <img
          src="./images/human-base.png"
          alt={t('人体解剖基础轮廓', 'Human anatomy base silhouette')}
          className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
        />

        {/* Overlay Layer: Blood Circulatory System */}
        {showBlood && (
          <img
            src="./images/human-circulatory.png"
            alt={t('人体血液循环系统', 'Human blood circulatory system')}
            className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none transition-opacity duration-300"
          />
        )}

        {/* Overlay Layer: Lymphatic System */}
        {showLymph && (
          <img
            src="./images/human-lymphatic.png"
            alt={t('人体淋巴系统', 'Human lymphatic system')}
            className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none transition-opacity duration-300"
          />
        )}

        {/* Overlay Layer: Excretory System */}
        {showExcretion && (
          <img
            src="./images/human-excretory.png"
            alt={t('人体排泄系统', 'Human excretory system')}
            className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none transition-opacity duration-300"
          />
        )}

        {/* Top Transparent Interactive & Animated SVG Layer */}
        <svg
          viewBox="0 0 1000 1000"
          className="absolute inset-0 h-full w-full select-none"
          role="img"
          aria-label={t('人体解剖透视交互覆盖层', 'Human anatomy interactive SVG overlay')}
        >
          <defs>
            <filter id="organGlowFilter" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* BLOOD CIRCULATORY HOTSPOTS & FLOW PARTICLES */}
          {showBlood && (
            <g>
              {/* Animated Arterial (Red) & Venous (Blue) Particle Flows */}
              {(isVesselsFocus || isHeartFocus || focusPart === 'all') && (
                <g>
                  {/* Arterial flow from heart to left arm & legs */}
                  <path
                    id="human-art-leg-l"
                    d="M 510 278 L 508 425 L 465 560 L 456 890"
                    fill="none"
                    stroke="none"
                  />
                  <path
                    id="human-art-leg-r"
                    d="M 510 278 L 508 425 L 538 560 L 548 890"
                    fill="none"
                    stroke="none"
                  />
                  <path
                    id="human-art-arm"
                    d="M 505 228 Q 415 212 385 330 L 352 488"
                    fill="none"
                    stroke="none"
                  />
                  <path
                    id="human-vein-leg-l"
                    d="M 446 890 L 455 560 L 492 425 L 494 265"
                    fill="none"
                    stroke="none"
                  />

                  {[0, 0.8, 1.6].map((begin, idx) => (
                    <g key={`art-${idx}`}>
                      <circle r="6" fill="#E11D48" filter="url(#organGlowFilter)">
                        <animateMotion dur="2.4s" begin={`${begin}s`} repeatCount="indefinite">
                          <mpath href="#human-art-leg-l" />
                        </animateMotion>
                      </circle>
                      <circle r="6" fill="#E11D48" filter="url(#organGlowFilter)">
                        <animateMotion dur="2.4s" begin={`${begin + 0.3}s`} repeatCount="indefinite">
                          <mpath href="#human-art-leg-r" />
                        </animateMotion>
                      </circle>
                      <circle r="5.5" fill="#E11D48" filter="url(#organGlowFilter)">
                        <animateMotion dur="1.8s" begin={`${begin}s`} repeatCount="indefinite">
                          <mpath href="#human-art-arm" />
                        </animateMotion>
                      </circle>
                      <circle r="6" fill="#2563EB" filter="url(#organGlowFilter)">
                        <animateMotion dur="2.6s" begin={`${begin}s`} repeatCount="indefinite">
                          <mpath href="#human-vein-leg-l" />
                        </animateMotion>
                      </circle>
                    </g>
                  ))}
                </g>
              )}

              {/* Heart Hotspot */}
              <g
                onClick={() => onOrganClick?.('blood', t('心脏与血液循环系统', 'Heart & Blood Circulatory System'))}
                onMouseEnter={() => setHoveredId('heart')}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
              >
                <circle
                  cx="512"
                  cy="275"
                  r={isHeartFocus ? 52 : 42}
                  fill={isHeartFocus ? '#E11D48' : 'transparent'}
                  fillOpacity={isHeartFocus ? 0.16 : 0}
                  stroke={isHeartFocus ? '#E11D48' : 'transparent'}
                  strokeWidth="5"
                  strokeDasharray="10 6"
                  className={isHeartFocus ? 'animate-organ-glow' : ''}
                  style={{ color: '#E11D48' }}
                />
                {isHeartFocus && (
                  <g transform="translate(568, 252)">
                    <rect width={lang === 'zh' ? 206 : 210} height="46" rx="12" fill="#E11D48" />
                    <text x={lang === 'zh' ? 103 : 105} y="31" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                      {t('心脏（动力源）', 'Heart (Pump)')}
                    </text>
                  </g>
                )}
              </g>

              {/* Pulse Touch Points */}
              {isPulseFocus && (
                <g
                  onClick={() =>
                    onOrganClick?.(
                      'blood',
                      t('脉搏触摸点（颈动脉 / 腕部桡动脉）', 'Pulse Points (Carotid / Radial Artery)')
                    )
                  }
                  onMouseEnter={() => setHoveredId('pulse')}
                  onMouseLeave={() => setHoveredId(null)}
                  className="cursor-pointer"
                >
                  {/* Neck Carotid Pulse */}
                  <circle
                    cx="484"
                    cy="185"
                    r="18"
                    fill="#E11D48"
                    fillOpacity="0.25"
                    stroke="#E11D48"
                    strokeWidth="4"
                    className="animate-organ-glow"
                    style={{ color: '#E11D48' }}
                  />
                  <line x1="466" y1="185" x2="368" y2="170" stroke="#E11D48" strokeWidth="3" />
                  <rect x="148" y="146" width="220" height="46" rx="12" fill="#BE123C" />
                  <text x="258" y="177" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                    {t('颈部脉搏点', 'Carotid Pulse')}
                  </text>

                  {/* Wrist Radial Pulse */}
                  <circle
                    cx="350"
                    cy="488"
                    r="20"
                    fill="#E11D48"
                    fillOpacity="0.25"
                    stroke="#E11D48"
                    strokeWidth="4"
                    className="animate-organ-glow"
                    style={{ color: '#E11D48' }}
                  />
                  <line x1="330" y1="488" x2="255" y2="488" stroke="#E11D48" strokeWidth="3" />
                  <rect x="36" y="466" width="218" height="46" rx="12" fill="#BE123C" />
                  <text x="145" y="497" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                    {t('手腕脉搏点', 'Radial Pulse')}
                  </text>
                </g>
              )}
            </g>
          )}

          {/* LYMPHATIC HOTSPOTS & FLOW PARTICLES */}
          {showLymph && (
            <g>
              {/* Unidirectional Lymphatic Flow Particles up Thoracic Duct to Left Subclavian Vein */}
              {(isThoracicDuct || isLymphCapillary || focusPart === 'all') && (
                <g>
                  <path
                    id="lymph-duct-path"
                    d="M 465 510 L 500 410 L 500 230 Q 515 212 528 214"
                    fill="none"
                    stroke="none"
                  />
                  <path
                    id="lymph-arm-path"
                    d="M 358 492 L 395 340 L 424 275 L 485 218"
                    fill="none"
                    stroke="none"
                  />
                  {[0, 0.9, 1.8].map((begin, idx) => (
                    <g key={`lym-${idx}`}>
                      <circle r="6" fill="#0D9488" filter="url(#organGlowFilter)">
                        <animateMotion dur="2.5s" begin={`${begin}s`} repeatCount="indefinite">
                          <mpath href="#lymph-duct-path" />
                        </animateMotion>
                      </circle>
                      <circle r="5" fill="#14B8A6" filter="url(#organGlowFilter)">
                        <animateMotion dur="2.3s" begin={`${begin + 0.4}s`} repeatCount="indefinite">
                          <mpath href="#lymph-arm-path" />
                        </animateMotion>
                      </circle>
                    </g>
                  ))}
                </g>
              )}

              {/* Thoracic Duct & Subclavian Vein Junction */}
              <g
                onClick={() => onOrganClick?.('lymph', t('胸导管汇入锁骨下静脉', 'Thoracic Duct → Subclavian Vein'))}
                onMouseEnter={() => setHoveredId('thoracic-duct')}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
              >
                <circle
                  cx="522"
                  cy="214"
                  r={isThoracicDuct ? 26 : 18}
                  fill={isThoracicDuct ? '#0D9488' : 'transparent'}
                  fillOpacity={0.22}
                  stroke={isThoracicDuct ? '#0F766E' : 'transparent'}
                  strokeWidth="4.5"
                  className={isThoracicDuct ? 'animate-organ-glow' : ''}
                  style={{ color: '#0D9488' }}
                />
                {isThoracicDuct && (
                  <g>
                    <line x1="548" y1="210" x2={lang === 'zh' ? 604 : 566} y2="178" stroke="#0F766E" strokeWidth="3" />
                    <rect x={lang === 'zh' ? 604 : 566} y="150" width={lang === 'zh' ? 300 : 422} height="48" rx="12" fill="#0F766E" />
                    <text x={lang === 'zh' ? 754 : 777} y="182" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                      {t('胸导管 → 锁骨下静脉', 'Thoracic Duct → Subclavian')}
                    </text>
                  </g>
                )}
              </g>

              {/* Tonsils & Spleen */}
              <g
                onClick={() => onOrganClick?.('lymph', t('扁桃体与脾脏（免疫防御器官）', 'Tonsils & Spleen (Immune Organs)'))}
                onMouseEnter={() => setHoveredId('spleen')}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
              >
                {/* Tonsils */}
                <ellipse
                  cx="500"
                  cy="146"
                  rx="30"
                  ry="18"
                  fill={isLymphOrgans ? '#0D9488' : 'transparent'}
                  fillOpacity={0.2}
                  stroke={isLymphOrgans ? '#0F766E' : 'transparent'}
                  strokeWidth="4"
                />
                {/* Spleen */}
                <ellipse
                  cx="542"
                  cy="356"
                  rx="28"
                  ry="32"
                  fill={isLymphOrgans ? '#0D9488' : 'transparent'}
                  fillOpacity={0.24}
                  stroke={isLymphOrgans ? '#0F766E' : 'transparent'}
                  strokeWidth="4.5"
                  className={isLymphOrgans ? 'animate-organ-glow' : ''}
                  style={{ color: '#0D9488' }}
                />
                {(isLymphOrgans || compact) && (
                  <>
                    <line x1="570" y1="356" x2="646" y2="356" stroke="#0F766E" strokeWidth="2.5" />
                    <rect x="646" y="334" width={lang === 'zh' ? 110 : 136} height="46" rx="10" fill="#0F766E" />
                    <text x={lang === 'zh' ? 701 : 714} y="365" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                      {t('脾脏', 'Spleen')}
                    </text>
                  </>
                )}
                {isLymphOrgans && (
                  <>
                    <line x1="530" y1="144" x2="640" y2="122" stroke="#0F766E" strokeWidth="2.5" />
                    <rect x="640" y="98" width={lang === 'zh' ? 130 : 142} height="46" rx="10" fill="#0F766E" />
                    <text x={lang === 'zh' ? 705 : 711} y="129" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                      {t('扁桃体', 'Tonsils')}
                    </text>
                  </>
                )}
              </g>
            </g>
          )}

          {/* EXCRETORY HOTSPOTS */}
          {showExcretion && (
            <g>
              {/* Lungs */}
              <g
                onClick={() => onOrganClick?.('excretion', t('肺部（排出二氧化碳和水蒸气）', 'Lungs (Excrete CO₂ & Water Vapour)'))}
                onMouseEnter={() => setHoveredId('lungs')}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
              >
                <ellipse
                  cx="500"
                  cy="272"
                  rx="82"
                  ry="68"
                  fill={isLungsFocus ? '#D97706' : 'transparent'}
                  fillOpacity={0.14}
                  stroke={isLungsFocus ? '#D97706' : 'transparent'}
                  strokeWidth="4.5"
                  strokeDasharray="10 6"
                  className={isLungsFocus ? 'animate-organ-glow' : ''}
                  style={{ color: '#D97706' }}
                />
                {isLungsFocus && (
                  <>
                    <line x1="582" y1="255" x2={lang === 'zh' ? 630 : 596} y2="232" stroke="#B45309" strokeWidth="2.5" />
                    <rect x={lang === 'zh' ? 630 : 596} y="206" width={lang === 'zh' ? 286 : 390} height="48" rx="12" fill="#B45309" />
                    <text x={lang === 'zh' ? 773 : 791} y="238" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                      {t('肺：排 CO₂ 与水蒸气', 'Lungs: CO₂ & Water Vapour')}
                    </text>
                  </>
                )}
              </g>

              {/* Liver & Gallbladder */}
              <g
                onClick={() => onOrganClick?.('excretion', t('肝脏与胆囊（处理胆红素并混入胆汁排出）', 'Liver & Gall Bladder (Bile Pigments)'))}
                onMouseEnter={() => setHoveredId('liver')}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
              >
                <ellipse
                  cx="482"
                  cy="364"
                  rx="56"
                  ry="38"
                  fill={isLiverFocus ? '#D97706' : 'transparent'}
                  fillOpacity={0.18}
                  stroke={isLiverFocus ? '#B45309' : 'transparent'}
                  strokeWidth="4.5"
                  className={isLiverFocus ? 'animate-organ-glow' : ''}
                  style={{ color: '#D97706' }}
                />
                {(isLiverFocus || compact) && (
                  <>
                    <line x1="426" y1="362" x2="352" y2="352" stroke="#92400E" strokeWidth="2.5" />
                    <rect x={lang === 'zh' ? 168 : 66} y="328" width={lang === 'zh' ? 184 : 286} height="46" rx="10" fill="#92400E" />
                    <text x={lang === 'zh' ? 260 : 209} y="359" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                      {t('肝脏与胆囊', 'Liver & Gall Bladder')}
                    </text>
                  </>
                )}
              </g>

              {/* Urinary System: Kidneys, Ureters, Bladder, Urethra */}
              <g
                onClick={() => onOrganClick?.('excretion', t('泌尿系统（肾脏、输尿管、膀胱、尿道）', 'Urinary System (Kidneys, Ureters, Bladder, Urethra)'))}
                onMouseEnter={() => setHoveredId('urinary')}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
              >
                <rect
                  x="440"
                  y="382"
                  width="124"
                  height="156"
                  rx="24"
                  fill={isUrinaryFocus ? '#EA580C' : 'transparent'}
                  fillOpacity={0.14}
                  stroke={isUrinaryFocus ? '#EA580C' : 'transparent'}
                  strokeWidth="4.5"
                  strokeDasharray="10 6"
                  className={isUrinaryFocus ? 'animate-organ-glow' : ''}
                  style={{ color: '#EA580C' }}
                />
                {isUrinaryFocus && (
                  <>
                    <path
                      id="urine-ureter-l"
                      d="M 476 420 Q 492 455 496 488"
                      fill="none"
                      stroke="none"
                    />
                    <path
                      id="urine-ureter-r"
                      d="M 526 420 Q 510 455 504 488"
                      fill="none"
                      stroke="none"
                    />
                    {[0, 0.9].map((begin, i) => (
                      <g key={i}>
                        <circle r="5.5" fill="#F59E0B" filter="url(#organGlowFilter)">
                          <animateMotion dur="1.8s" begin={`${begin}s`} repeatCount="indefinite">
                            <mpath href="#urine-ureter-l" />
                          </animateMotion>
                        </circle>
                        <circle r="5.5" fill="#F59E0B" filter="url(#organGlowFilter)">
                          <animateMotion dur="1.8s" begin={`${begin}s`} repeatCount="indefinite">
                            <mpath href="#urine-ureter-r" />
                          </animateMotion>
                        </circle>
                      </g>
                    ))}
                    <line x1="564" y1="490" x2={lang === 'zh' ? 620 : 590} y2="490" stroke="#B45309" strokeWidth="2.5" />
                    <rect x={lang === 'zh' ? 620 : 590} y="464" width={lang === 'zh' ? 308 : 396} height="48" rx="12" fill="#B45309" />
                    <text x={lang === 'zh' ? 774 : 788} y="496" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                      {t('肾脏 → 输尿管 → 膀胱', 'Kidneys → Ureters → Bladder')}
                    </text>
                  </>
                )}
              </g>

              {/* Skin Sweat Gland Highlight */}
              <g
                onClick={() => onOrganClick?.('excretion', t('皮肤汗腺（分泌汗液及不出汗的蒸发）', 'Skin Sweat Glands (Sweating & Evaporation)'))}
                onMouseEnter={() => setHoveredId('skin')}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
              >
                <circle
                  cx="396"
                  cy="318"
                  r={isSkinFocus ? 28 : 20}
                  fill={isSkinFocus ? '#D97706' : 'transparent'}
                  fillOpacity={0.2}
                  stroke={isSkinFocus ? '#D97706' : '#D97706'}
                  strokeWidth={isSkinFocus ? '4.5' : '2.5'}
                  strokeDasharray="6 4"
                  className={isSkinFocus ? 'animate-organ-glow' : ''}
                  style={{ color: '#D97706' }}
                />
                <line x1="370" y1="312" x2="296" y2="290" stroke="#B45309" strokeWidth="2.5" />
                <rect x={lang === 'zh' ? 114 : 34} y="266" width={lang === 'zh' ? 182 : 262} height="46" rx="10" fill="#B45309" />
                <text x={lang === 'zh' ? 205 : 165} y="297" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                  {t('皮肤汗腺', 'Skin Sweat Glands')}
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
