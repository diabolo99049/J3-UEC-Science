import React, { useState } from 'react';
import { PlantFocusPart } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface PlantAnatomySVGProps {
  mode: 'transport' | 'excretion';
  focusPart?: PlantFocusPart;
  onPartClick?: (part: 'leaf' | 'stem' | 'root', label: string) => void;
}

export const PlantAnatomySVG: React.FC<PlantAnatomySVGProps> = ({
  mode,
  focusPart = null,
  onPartClick,
}) => {
  const [hoveredPart, setHoveredPart] = useState<'leaf' | 'stem' | 'root' | null>(null);
  const { lang, t } = useLanguage();

  const showWaterRise =
    mode === 'transport' &&
    (focusPart === 'xylem' ||
      focusPart === 'transpiration' ||
      focusPart === 'capillary' ||
      focusPart === 'root-pressure' ||
      focusPart === 'all' ||
      !focusPart);

  const showPhloemFlow =
    mode === 'transport' && (focusPart === 'phloem' || focusPart === 'all');

  const showTranspiration =
    focusPart === 'transpiration' ||
    focusPart === 'stomata' ||
    focusPart === 'leaf' ||
    hoveredPart === 'leaf' ||
    (mode === 'excretion' && (focusPart === 'all' || !focusPart));

  const showLenticel = focusPart === 'lenticel' || focusPart === 'stem' || hoveredPart === 'stem';
  const showRootHighlight =
    focusPart === 'root-pressure' ||
    focusPart === 'root-hair' ||
    focusPart === 'root' ||
    hoveredPart === 'root';

  const showShedding = mode === 'excretion' && (focusPart === 'vacuole-shed' || focusPart === 'all');
  const showSecretion = mode === 'excretion' && (focusPart === 'secretion' || focusPart === 'all');

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative w-full aspect-square max-w-[540px] overflow-hidden rounded-2xl bg-white">
        <img
          src="./images/plant-whole.png"
          alt={t('整株绿色被子植物解剖透视图', 'Whole flowering plant anatomy diagram')}
          className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
        />

        <svg
          viewBox="0 0 1000 1000"
          className="absolute inset-0 h-full w-full select-none"
          role="img"
          aria-label={t('整株植物透视交互覆盖层', 'Whole-plant interactive SVG overlay')}
        >
          <defs>
            <filter id="plantGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Top-left Semantic Legend */}
          <g transform="translate(24, 24)">
            <rect width={lang === 'zh' ? 295 : 388} height="92" rx="16" fill="#FFFFFF" fillOpacity="0.94" stroke="#CBD5E1" strokeWidth="2" />
            <line x1="22" y1="32" x2="66" y2="32" stroke="#0284C7" strokeWidth="8" strokeLinecap="round" />
            <text x="82" y="39" fill="#0F172A" fontSize={lang === 'zh' ? 22 : 17} fontWeight="bold">
              {t('木质部（水/矿物质↑）', 'Xylem (Water & Minerals ↑)')}
            </text>
            <line x1="22" y1="68" x2="66" y2="68" stroke="#16A34A" strokeWidth="8" strokeLinecap="round" />
            <text x="82" y="75" fill="#0F172A" fontSize={lang === 'zh' ? 22 : 17} fontWeight="bold">
              {t('韧皮部（养分双向↕）', 'Phloem (Organic Nutrients ↕)')}
            </text>
          </g>

          {/* WATER RISE ANIMATION: Root Hairs -> Xylem -> Leaves -> Transpiration */}
          {showWaterRise && (
            <g>
              <path
                id="plant-water-l"
                d="M 320 790 Q 430 740 478 670 L 478 400 Q 420 330 245 312"
                fill="none"
                stroke="none"
              />
              <path
                id="plant-water-r"
                d="M 670 790 Q 560 740 482 670 L 482 390 Q 570 330 745 312"
                fill="none"
                stroke="none"
              />
              {[0, 0.7, 1.4, 2.1].map((begin, idx) => (
                <g key={`pw-${idx}`}>
                  <circle r="8" fill="#0284C7" filter="url(#plantGlow)">
                    <animateMotion dur="2.8s" begin={`${begin}s`} repeatCount="indefinite">
                      <mpath href="#plant-water-l" />
                    </animateMotion>
                  </circle>
                  <circle r="8" fill="#38BDF8" filter="url(#plantGlow)">
                    <animateMotion dur="2.8s" begin={`${begin + 0.35}s`} repeatCount="indefinite">
                      <mpath href="#plant-water-r" />
                    </animateMotion>
                  </circle>
                </g>
              ))}
            </g>
          )}

          {/* PHLOEM BIDIRECTIONAL NUTRIENT FLOW */}
          {showPhloemFlow && (
            <g>
              <path id="plant-phloem-down" d="M 522 395 L 522 725" fill="none" stroke="none" />
              <path id="plant-phloem-up" d="M 522 725 L 522 395" fill="none" stroke="none" />
              {[0, 0.9, 1.8].map((begin, idx) => (
                <g key={`pp-${idx}`}>
                  <circle r="7.5" fill="#16A34A" filter="url(#plantGlow)">
                    <animateMotion dur="2.4s" begin={`${begin}s`} repeatCount="indefinite">
                      <mpath href="#plant-phloem-down" />
                    </animateMotion>
                  </circle>
                  <circle r="7.5" fill="#4ADE80" filter="url(#plantGlow)">
                    <animateMotion dur="2.4s" begin={`${begin + 0.4}s`} repeatCount="indefinite">
                      <mpath href="#plant-phloem-up" />
                    </animateMotion>
                  </circle>
                </g>
              ))}
            </g>
          )}

          {/* LEAF HOTSPOT & TRANSPIRATION / GAS EXCHANGE */}
          <g
            onClick={() =>
              onPartClick?.(
                'leaf',
                t(
                  '叶片与气孔（光合作用制造养分、蒸腾拉力、气体与水分排出）',
                  'Leaves & Stomata (Photosynthesis, Transpiration Pull, Gas Exchange)'
                )
              )
            }
            onMouseEnter={() => setHoveredPart('leaf')}
            onMouseLeave={() => setHoveredPart(null)}
            className="cursor-pointer"
          >
            <ellipse
              cx="500"
              cy="285"
              rx="380"
              ry="210"
              fill={showTranspiration ? '#0284C7' : 'transparent'}
              fillOpacity={showTranspiration ? 0.06 : 0}
              stroke={showTranspiration ? '#0284C7' : 'transparent'}
              strokeWidth="4"
              strokeDasharray="12 8"
            />
            {showTranspiration && (
              <g>
                {/* Vapor rising from left and right leaves */}
                <g className="animate-rise">
                  <circle cx="235" cy="240" r="8" fill="#0284C7" />
                  <circle cx="265" cy="210" r="6" fill="#38BDF8" />
                  <path d="M 248 250 L 248 168" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
                </g>
                <g className="animate-rise">
                  <circle cx="760" cy="240" r="8" fill="#0284C7" />
                  <circle cx="790" cy="210" r="6" fill="#38BDF8" />
                  <path d="M 775 250 L 775 168" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
                </g>
                <rect x={lang === 'zh' ? 652 : 624} y="102" width={lang === 'zh' ? 290 : 346} height="44" rx="12" fill="#0284C7" />
                <text x={lang === 'zh' ? 797 : 797} y="131" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 20 : 17} fontWeight="bold">
                  {t('气孔：蒸腾拉力 / 气体交换', 'Stomata: Transpiration / Gas Exchange')}
                </text>
              </g>
            )}
          </g>

          {/* STEM HOTSPOT & CAPILLARY / LENTICEL */}
          <g
            onClick={() =>
              onPartClick?.(
                'stem',
                t(
                  '茎部（木质部导管向上运水、韧皮部筛管双向运养分、皮孔透气）',
                  'Stem (Xylem Water Flow, Phloem Translocation, Lenticels)'
                )
              )
            }
            onMouseEnter={() => setHoveredPart('stem')}
            onMouseLeave={() => setHoveredPart(null)}
            className="cursor-pointer"
          >
            <rect
              x="432"
              y="395"
              width="136"
              height="270"
              rx="22"
              fill={focusPart === 'capillary' || showLenticel ? '#0284C7' : 'transparent'}
              fillOpacity={focusPart === 'capillary' || showLenticel ? 0.12 : 0}
              stroke={focusPart === 'capillary' || showLenticel ? '#0284C7' : 'transparent'}
              strokeWidth="5"
              className={focusPart === 'capillary' || showLenticel ? 'animate-organ-glow' : ''}
              style={{ color: '#0284C7' }}
            />
            {showLenticel && (
              <g>
                <ellipse cx="548" cy="545" rx="10" ry="18" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="3" />
                <line x1="562" y1="545" x2="646" y2="545" stroke="#16A34A" strokeWidth="3.5" />
                <rect x="646" y="523" width={lang === 'zh' ? 240 : 285} height="44" rx="12" fill="#16A34A" />
                <text x={lang === 'zh' ? 766 : 788} y="552" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 20 : 17} fontWeight="bold">
                  {t('皮孔（茎表皮气体交换）', 'Lenticels (Stem Gas Exchange)')}
                </text>
              </g>
            )}
          </g>

          {/* ROOT HOTSPOT & ROOT PRESSURE / ROOT HAIR */}
          <g
            onClick={() =>
              onPartClick?.(
                'root',
                t('根部与根毛（吸收水分矿物质、根压、气体交换）', 'Roots & Root Hairs (Osmosis, Root Pressure, Gas Exchange)')
              )
            }
            onMouseEnter={() => setHoveredPart('root')}
            onMouseLeave={() => setHoveredPart(null)}
            className="cursor-pointer"
          >
            <ellipse
              cx="500"
              cy="815"
              rx="290"
              ry="135"
              fill={showRootHighlight ? '#0284C7' : 'transparent'}
              fillOpacity={showRootHighlight ? 0.12 : 0}
              stroke={showRootHighlight ? '#0284C7' : 'transparent'}
              strokeWidth="5"
              strokeDasharray="12 8"
              className={showRootHighlight ? 'animate-organ-glow' : ''}
              style={{ color: '#0284C7' }}
            />
            {showRootHighlight && (
              <g>
                <rect x={lang === 'zh' ? 655 : 620} y="720" width={lang === 'zh' ? 295 : 340} height="44" rx="12" fill="#0369A1" />
                <text x={lang === 'zh' ? 802 : 790} y="749" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 20 : 17} fontWeight="bold">
                  {t('根毛渗透吸水 → 产生根压', 'Root Hairs: Osmosis → Root Pressure')}
                </text>
              </g>
            )}
          </g>

          {/* EXCRETION MODE OVERLAYS */}
          {showShedding && (
            <g>
              <g className="animate-leaf-fall">
                <path
                  d="M 280 480 C 210 500, 175 560, 220 585 C 260 605, 315 535, 280 480 Z"
                  fill="#F59E0B"
                  stroke="#B45309"
                  strokeWidth="4"
                />
              </g>
              <rect x="24" y="600" width={lang === 'zh' ? 290 : 340} height="44" rx="12" fill="#B45309" />
              <text x={lang === 'zh' ? 169 : 194} y="629" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 20 : 16} fontWeight="bold">
                {t('落叶 / 树皮带走草酸盐结晶', 'Shedding Leaves Removes Crystals')}
              </text>
            </g>
          )}

          {showSecretion && (
            <g>
              {/* Resin droplet on bark */}
              <path
                d="M 446 530 C 415 536, 412 580, 434 585 C 455 588, 458 552, 446 530 Z"
                fill="#F59E0B"
                stroke="#92400E"
                strokeWidth="3.5"
                className="animate-organ-glow"
                style={{ color: '#D97706' }}
              />
              <line x1="418" y1="556" x2="324" y2="556" stroke="#B45309" strokeWidth="3.5" />
              <rect x="24" y="534" width={lang === 'zh' ? 300 : 300} height="44" rx="12" fill="#B45309" />
              <text x="174" y="563" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 20 : 17} fontWeight="bold">
                {t('分泌树脂（桃胶）/ 乳汁', 'Secretion of Resin / Latex')}
              </text>

              {/* Root secretion into soil */}
              <circle cx="315" cy="835" r="12" fill="#16A34A" className="animate-organ-glow" style={{ color: '#16A34A' }} />
              <circle cx="675" cy="842" r="12" fill="#16A34A" className="animate-organ-glow" style={{ color: '#16A34A' }} />
              <rect x={lang === 'zh' ? 650 : 620} y="874" width={lang === 'zh' ? 276 : 335} height="44" rx="12" fill="#15803D" />
              <text x={lang === 'zh' ? 788 : 787} y="903" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 20 : 16} fontWeight="bold">
                {t('根部分泌代谢物至土壤', 'Roots Secrete Wastes into Soil')}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
