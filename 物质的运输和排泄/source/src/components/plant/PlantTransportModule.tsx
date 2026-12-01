import React, { useEffect, useState } from 'react';
import { ArrowDownUp, ArrowUp, Droplets, Info, Wind } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { usePresentation } from '../../context/PresentationContext';
import { PlantFocusPart } from '../../types';
import { StepReveal } from '../StepReveal';
import { Kw, QuizCard, ThinkCard } from '../CollapsibleCard';

interface PlantTransportModuleProps {
  onFocusChange: (part: PlantFocusPart) => void;
}

type SectionOrgan = 'stem' | 'root';
type TubeFocus = 'both' | 'xylem' | 'phloem';
type WaterForce = 'all' | 'transpiration' | 'capillary' | 'root-pressure';
type GasPart = 'stomata' | 'lenticel' | 'root-hair';
type LeafGasMode = 'day' | 'night';

export const PlantTransportModule: React.FC<PlantTransportModuleProps> = ({ onFocusChange }) => {
  const { lang, t } = useLanguage();
  const { setTotalSteps, currentStep, presentationMode } = usePresentation();

  const [sectionOrgan, setSectionOrgan] = useState<SectionOrgan>('stem');
  const [tubeFocus, setTubeFocus] = useState<TubeFocus>('both');
  const [waterForce, setWaterForce] = useState<WaterForce>('all');
  const [gasPart, setGasPart] = useState<GasPart>('stomata');
  const [leafGasMode, setLeafGasMode] = useState<LeafGasMode>('day');

  useEffect(() => {
    setTotalSteps(4);
  }, [setTotalSteps]);

  useEffect(() => {
    const active = presentationMode ? currentStep : 4;
    if (active === 1) onFocusChange('stem');
    else if (active === 2) onFocusChange('xylem');
    else if (active === 3) onFocusChange(waterForce);
    else if (active === 4) onFocusChange(gasPart);
    else onFocusChange('all');
    // Only auto-switch focus when navigating steps or toggling presentation mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, presentationMode, onFocusChange]);

  return (
    <div className="space-y-6">
      {/* STEP 1: Monocot vs Dicot Vascular Bundles (3.4.1) */}
      <StepReveal step={1} accentColor="#0284C7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('1. 单子叶 vs 双子叶植物维管束分布（3.4.1）', '1. Vascular Bundle Arrangement: Monocot vs Dicot (3.4.1)')}
          </h2>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-base font-bold">
            <button
              type="button"
              onClick={() => setSectionOrgan('stem')}
              className={`rounded-lg px-4 py-1.5 transition ${
                sectionOrgan === 'stem' ? 'bg-[#0284C7] text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              {t('茎部横切面', 'Stem Cross-Section')}
            </button>
            <button
              type="button"
              onClick={() => setSectionOrgan('root')}
              className={`rounded-lg px-4 py-1.5 transition ${
                sectionOrgan === 'root' ? 'bg-[#16A34A] text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              {t('根部横切面', 'Root Cross-Section')}
            </button>
          </div>
        </div>

        <p className="text-[19px] text-slate-700 mb-4">
          {lang === 'zh' ? (
            <>
              植物以<strong>水</strong>为主要运输媒介，依赖专门的输导组织——<strong>维管束</strong>（由<span className="font-bold text-[#0284C7]">木质部</span>与<span className="font-bold text-[#16A34A]">韧皮部</span>构成）。
              {sectionOrgan === 'stem'
                ? '双子叶植物茎在两者之间还有「形成层」，可不断分裂分化并促进茎的加粗生长。'
                : '根部维管束中，木质部与韧皮部呈交互排列。'}
            </>
          ) : (
            <>
              Plants use <strong>water</strong> as the primary transport medium and rely on specialised vascular tissues—<strong>vascular bundles</strong> (composed of <span className="font-bold text-[#0284C7]">xylem</span> and <span className="font-bold text-[#16A34A]">phloem</span>).{' '}
              {sectionOrgan === 'stem'
                ? 'Dicotyledonous stems also possess a vascular cambium between the xylem and phloem, which divides continuously to enable secondary thickening (growth in girth).'
                : 'In roots, the xylem and phloem are arranged alternately within the vascular cylinder.'}
            </>
          )}
        </p>

        {/* High-res 2x2 Cross Section Image (Cropped Top=Stem / Bottom=Root) + Transparent SVG Overlay */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 mb-5">
          <div className="grid grid-cols-2 gap-4 text-center mb-2">
            <div className="text-lg font-extrabold text-slate-900">
              {sectionOrgan === 'stem'
                ? t('双子叶植物的茎（环状排列）', 'Dicotyledon Stem (Ring Arrangement)')
                : t('双子叶植物的根（中央星状）', 'Dicotyledon Root (Central Star-Shaped)')}
            </div>
            <div className="text-lg font-extrabold text-slate-900">
              {sectionOrgan === 'stem'
                ? t('单子叶植物的茎（散状排列）', 'Monocotyledon Stem (Scattered)')
                : t('单子叶植物的根（环状交互）', 'Monocotyledon Root (Alternating Ring)')}
            </div>
          </div>

          <div className="relative w-full aspect-[2/1] overflow-hidden rounded-xl bg-white">
            <img
              src="./images/plant-cross-sections.png"
              alt={
                sectionOrgan === 'stem'
                  ? t('双子叶与单子叶植物茎横切面对比图', 'Comparison of dicotyledon and monocotyledon stem cross-sections')
                  : t('双子叶与单子叶植物根横切面对比图', 'Comparison of dicotyledon and monocotyledon root cross-sections')
              }
              className="block w-full h-auto mix-blend-multiply select-none pointer-events-none transition-transform duration-300"
              style={{
                transform: sectionOrgan === 'stem' ? 'translateY(0%)' : 'translateY(-50%)',
              }}
            />
            <svg viewBox="0 0 1000 500" className="absolute inset-0 h-full w-full select-none">
              {sectionOrgan === 'stem' ? (
                <>
                  {/* Dicot Stem Leader Lines & Labels */}
                  <line x1="142" y1="42" x2="256" y2="130" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="256" cy="130" r="6" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="14" y="22" width={lang === 'zh' ? 132 : 140} height="40" rx="9" fill="#0284C7" />
                  <text x={lang === 'zh' ? 80 : 84} y="49" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 19 : 17} fontWeight="bold">
                    {t('内侧木质部', 'Inner Xylem')}
                  </text>

                  <line x1="368" y1="62" x2="340" y2="111" stroke="#16A34A" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="340" cy="111" r="6" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x={lang === 'zh' ? 356 : 344} y="22" width={lang === 'zh' ? 132 : 148} height="40" rx="9" fill="#16A34A" />
                  <text x={lang === 'zh' ? 422 : 418} y="49" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 19 : 17} fontWeight="bold">
                    {t('外侧韧皮部', 'Outer Phloem')}
                  </text>

                  <line x1="168" y1="446" x2="148" y2="352" stroke="#D97706" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="148" cy="352" r="6" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="14" y="440" width={lang === 'zh' ? 218 : 292} height="42" rx="10" fill="#FFFFFF" fillOpacity="0.95" stroke="#F59E0B" strokeWidth="2.5" />
                  <text x={lang === 'zh' ? 123 : 160} y="468" textAnchor="middle" fill="#B45309" fontSize={lang === 'zh' ? 19 : 16} fontWeight="bold">
                    {t('形成层（橙环可加粗）', 'Vascular Cambium (Thickening)')}
                  </text>

                  {/* Monocot Stem Leader Lines & Labels */}
                  <line x1="598" y1="62" x2="641" y2="130" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="641" cy="130" r="6" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="518" y="22" width={lang === 'zh' ? 132 : 140} height="40" rx="9" fill="#0284C7" />
                  <text x={lang === 'zh' ? 584 : 588} y="49" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 19 : 17} fontWeight="bold">
                    {t('内侧木质部', 'Inner Xylem')}
                  </text>

                  <line x1="872" y1="62" x2="843" y2="114" stroke="#16A34A" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="843" cy="114" r="6" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x={lang === 'zh' ? 854 : 838} y="22" width={lang === 'zh' ? 132 : 148} height="40" rx="9" fill="#16A34A" />
                  <text x={lang === 'zh' ? 920 : 912} y="49" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 19 : 17} fontWeight="bold">
                    {t('外侧韧皮部', 'Outer Phloem')}
                  </text>

                  <rect x={lang === 'zh' ? 635 : 596} y="442" width={lang === 'zh' ? 228 : 306} height="40" rx="10" fill="#0F172A" fillOpacity="0.88" />
                  <text x="749" y="469" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 19 : 16.5} fontWeight="bold">
                    {t('散状排列 · 无形成层', 'Scattered · No Vascular Cambium')}
                  </text>
                </>
              ) : (
                <>
                  {/* Dicot Root Leader Lines & Labels */}
                  <line x1="164" y1="43" x2="256" y2="177" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="256" cy="177" r="6" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="14" y="22" width={lang === 'zh' ? 154 : 192} height="40" rx="9" fill="#0284C7" />
                  <text x={lang === 'zh' ? 91 : 110} y="49" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 19 : 17} fontWeight="bold">
                    {t('中央星状木质部', 'Star-Shaped Xylem')}
                  </text>

                  <line x1="355" y1="62" x2="313" y2="185" stroke="#16A34A" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="313" cy="185" r="6" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x={lang === 'zh' ? 330 : 276} y="22" width={lang === 'zh' ? 156 : 216} height="40" rx="9" fill="#16A34A" />
                  <text x={lang === 'zh' ? 408 : 384} y="49" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 19 : 16.5} fontWeight="bold">
                    {t('臂间韧皮部（少）', 'Phloem (Between Arms)')}
                  </text>

                  {/* Monocot Root Leader Lines & Labels */}
                  <line x1="595" y1="62" x2="683" y2="176" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="683" cy="176" r="6" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="518" y="22" width={lang === 'zh' ? 146 : 154} height="40" rx="9" fill="#0284C7" />
                  <text x={lang === 'zh' ? 591 : 595} y="49" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 19 : 17} fontWeight="bold">
                    {t('环状木质部', 'Ringed Xylem')}
                  </text>

                  <line x1="875" y1="62" x2="784" y2="153" stroke="#16A34A" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="784" cy="153" r="6" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x={lang === 'zh' ? 818 : 780} y="22" width={lang === 'zh' ? 168 : 206} height="40" rx="9" fill="#16A34A" />
                  <text x={lang === 'zh' ? 902 : 883} y="49" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 19 : 16.5} fontWeight="bold">
                    {t('韧皮部（交互多）', 'Phloem (Alternating)')}
                  </text>

                  <rect x={lang === 'zh' ? 615 : 585} y="442" width={lang === 'zh' ? 260 : 320} height="40" rx="10" fill="#0F172A" fillOpacity="0.88" />
                  <text x="745" y="469" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 19 : 16.5} fontWeight="bold">
                    {t('交互呈环状 · 韧皮部数量多', 'Alternating Ring · Numerous Phloem')}
                  </text>
                </>
              )}
            </svg>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-base sm:text-[17px]">
            <thead>
              <tr className="bg-slate-100 text-slate-900">
                <th className="p-3 font-bold border-b border-slate-200">{t('比较项目', 'Feature')}</th>
                <th className="p-3 font-bold border-b border-slate-200">{t('双子叶植物', 'Dicotyledon (Dicot)')}</th>
                <th className="p-3 font-bold border-b border-slate-200">{t('单子叶植物', 'Monocotyledon (Monocot)')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {sectionOrgan === 'stem' ? (
                <>
                  <tr>
                    <td className="p-3 font-bold">{t('维管束排列', 'Vascular Bundle Arrangement')}</td>
                    <td className="p-3">
                      {lang === 'zh' ? (
                        <>呈规律的<strong>环状排列</strong></>
                      ) : (
                        <>Arranged regularly in a <strong>ring</strong></>
                      )}
                    </td>
                    <td className="p-3">
                      {lang === 'zh' ? (
                        <>呈不规律的<strong>散状排列</strong></>
                      ) : (
                        <><strong>Scattered</strong> irregularly throughout the stem</>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">{t('木质部 / 韧皮部位置', 'Xylem / Phloem Position')}</td>
                    <td className="p-3">{t('木质部向中心侧，韧皮部向外侧', 'Xylem towards the inside; phloem towards the outside')}</td>
                    <td className="p-3">{t('木质部向中心侧，韧皮部向外侧', 'Xylem towards the inside; phloem towards the outside')}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">{t('形成层', 'Vascular Cambium')}</td>
                    <td className="p-3 text-amber-700 font-bold">{t('有形成层（可加粗生长）', 'Present (enables secondary thickening)')}</td>
                    <td className="p-3 text-slate-600">{t('无形成层', 'Absent')}</td>
                  </tr>
                </>
              ) : (
                <>
                  <tr>
                    <td className="p-3 font-bold">{t('维管束排列', 'Vascular Bundle Arrangement')}</td>
                    <td className="p-3">
                      {lang === 'zh' ? (
                        <>交互排列，呈<strong>放射状</strong></>
                      ) : (
                        <>Alternating in a <strong>radial</strong> pattern</>
                      )}
                    </td>
                    <td className="p-3">
                      {lang === 'zh' ? (
                        <>交互排列，呈<strong>环状</strong></>
                      ) : (
                        <>Alternating in a <strong>ring</strong> pattern</>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">{t('木质部位置', 'Xylem Position')}</td>
                    <td className="p-3">
                      {lang === 'zh' ? (
                        <>集中在中央，呈<strong>星状</strong></>
                      ) : (
                        <>Concentrated at the centre in a <strong>star-shaped</strong> pattern</>
                      )}
                    </td>
                    <td className="p-3">{t('分散排列在中央外围', 'Arranged in a ring around the central pith')}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">{t('韧皮部特点', 'Phloem Characteristics')}</td>
                    <td className="p-3">{t('位于木质部臂之间，数量较少', 'Located between the xylem arms; fewer in number')}</td>
                    <td className="p-3">{t('位于木质部之间，数量多', 'Alternating between xylem strands; numerous')}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5">
          <ThinkCard
            title={t('3.4.1 动动脑（双子叶茎维管束排列）', '3.4.1 Think & Discuss (Dicot Stem Vascular Bundles)')}
            items={[
              {
                id: 'pt-think-1',
                question: t(
                  '为什么维管束在双子叶植物的茎中会呈规律的环状分布？',
                  'Why are vascular bundles arranged in a regular ring in dicotyledonous stems?'
                ),
                structuredAnswer: {
                  framework: 'concept',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            双子叶植物茎的维管束由内侧<Kw>木质部</Kw>、外侧<Kw>韧皮部</Kw>以及介于两者之间的
                            <Kw>形成层</Kw>共同组成，三者呈规律的<Kw>环状排列</Kw>。
                          </>
                        ) : (
                          <>
                            In dicotyledonous stems, vascular bundles consist of inner <Kw>xylem</Kw>, outer{' '}
                            <Kw>phloem</Kw>, and a <Kw>vascular cambium</Kw> between them arranged in a regular{' '}
                            <Kw>ring</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            由于形成层连成完整圆环，它能均匀地向内分裂产生新木质部、向外分裂产生新韧皮部，从而实现茎的
                            <Kw>加粗生长</Kw>（次生生长）。
                          </>
                        ) : (
                          <>
                            Because the vascular cambium forms a continuous ring, it divides uniformly to produce
                            new xylem inward and new phloem outward for <Kw>secondary thickening</Kw> (growth in
                            girth).
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            同时，环状排列形成的圆筒状木质部能提供更强的<Kw>机械支撑力</Kw>与抗弯曲能力以支撑高大枝叶，并便于水分与养分向四周叶片均匀输送。
                          </>
                        ) : (
                          <>
                            In addition, this cylindrical ring of lignified xylem provides stronger{' '}
                            <Kw>mechanical support</Kw> and resistance to bending for tall branches while
                            distributing water and nutrients evenly to leaves in all directions.
                          </>
                        ),
                    },
                  ],
                },
              },
            ]}
          />
        </div>
      </StepReveal>

      {/* STEP 2: Xylem Vessels vs Phloem Sieve Tubes */}
      <StepReveal step={2} accentColor="#0284C7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('2. 木质部导管 vs 韧皮部筛管结构（图 3-17）', '2. Xylem Vessels vs Phloem Sieve Tubes (Fig. 3-17)')}
          </h2>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-sm font-bold">
            {[
              { id: 'both' as const, label: t('同步对比', 'Compare Both') },
              { id: 'xylem' as const, label: t('聚焦木质部导管', 'Focus: Xylem Vessels') },
              { id: 'phloem' as const, label: t('聚焦韧皮部筛管', 'Focus: Phloem Sieve Tubes') },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTubeFocus(item.id);
                  onFocusChange(item.id === 'both' ? 'all' : item.id);
                }}
                className={`rounded-lg px-3 py-1.5 transition ${
                  tubeFocus === item.id ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12 items-center">
          {/* High-res Xylem & Phloem Cutaway Illustration + Animated SVG Overlay */}
          <div className="lg:col-span-6">
            <div className="relative aspect-square w-full max-w-[420px] mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src="./images/xylem-phloem-tubes.png"
                alt={t('图 3-17：木质部导管与韧皮部筛管纵切面对比图', 'Fig. 3-17: Longitudinal comparison of xylem vessels and phloem sieve tubes')}
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                <defs>
                  <filter id="tubeGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="7" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <marker id="xpArrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#0284C7" />
                  </marker>
                  <marker id="xpArrowGreen" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#16A34A" />
                  </marker>
                </defs>

                {/* Dimming veils when focusing single tube */}
                {tubeFocus === 'phloem' && (
                  <rect x="65" y="45" width="340" height="900" rx="24" fill="#FFFFFF" fillOpacity="0.62" />
                )}
                {tubeFocus === 'xylem' && (
                  <rect x="575" y="45" width="355" height="900" rx="24" fill="#FFFFFF" fillOpacity="0.62" />
                )}

                {/* Xylem Upward Water & Minerals Particles */}
                {tubeFocus !== 'phloem' && (
                  <g>
                    <path
                      id="xp-xy-up"
                      d="M 233 905 L 233 135"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="5"
                      strokeDasharray="12 8"
                      opacity="0.7"
                      markerEnd="url(#xpArrowBlue)"
                    />
                    {[0, -0.7, -1.4].map((b, i) => (
                      <circle key={i} r="14" fill="#0284C7" stroke="#FFFFFF" strokeWidth="3" filter="url(#tubeGlow)">
                        <animateMotion dur="2.1s" begin={`${b}s`} repeatCount="indefinite">
                          <mpath href="#xp-xy-up" />
                        </animateMotion>
                      </circle>
                    ))}
                  </g>
                )}

                {/* Phloem Bidirectional Nutrient Particles + Osmotic Water Push */}
                {tubeFocus !== 'xylem' && (
                  <g>
                    <path
                      id="xp-ph-down"
                      d="M 668 140 L 668 895"
                      fill="none"
                      stroke="#4ADE80"
                      strokeWidth="4.5"
                      strokeDasharray="10 8"
                      opacity="0.7"
                      markerEnd="url(#xpArrowGreen)"
                    />
                    <path
                      id="xp-ph-up"
                      d="M 744 895 L 744 140"
                      fill="none"
                      stroke="#22C55E"
                      strokeWidth="4.5"
                      strokeDasharray="10 8"
                      opacity="0.7"
                      markerEnd="url(#xpArrowGreen)"
                    />
                    {[0, -0.8, -1.6].map((b, i) => (
                      <g key={i}>
                        <circle r="13" fill="#16A34A" stroke="#FFFFFF" strokeWidth="3" filter="url(#tubeGlow)">
                          <animateMotion dur="2.3s" begin={`${b}s`} repeatCount="indefinite">
                            <mpath href="#xp-ph-down" />
                          </animateMotion>
                        </circle>
                        <circle r="13" fill="#15803D" stroke="#FFFFFF" strokeWidth="3" filter="url(#tubeGlow)">
                          <animateMotion dur="2.3s" begin={`${b - 0.4}s`} repeatCount="indefinite">
                            <mpath href="#xp-ph-up" />
                          </animateMotion>
                        </circle>
                      </g>
                    ))}
                    {/* Osmotic water push from Xylem to Phloem */}
                    <path
                      d="M 382 500 L 598 500"
                      stroke="#0284C7"
                      strokeWidth="7"
                      strokeDasharray="14 10"
                      markerEnd="url(#xpArrowBlue)"
                      className="animate-flow"
                    />
                    <rect x={lang === 'zh' ? 394 : 386} y="446" width={lang === 'zh' ? 194 : 210} height="40" rx="10" fill="#0284C7" />
                    <text x="491" y="473" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 20 : 18} fontWeight="bold">
                      {t('水渗透压间接推动', 'Osmotic Water Push')}
                    </text>
                  </g>
                )}

                {/* Top Banners */}
                <rect x={lang === 'zh' ? 85 : 64} y="16" width={lang === 'zh' ? 295 : 336} height="44" rx="10" fill="#0284C7" />
                <text x="232" y="45" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 23 : 20} fontWeight="bold">
                  {t('木质部导管（死细胞↑）', 'Xylem Vessel (Dead Cells ↑)')}
                </text>

                <rect x={lang === 'zh' ? 575 : 560} y="16" width={lang === 'zh' ? 335 : 365} height="44" rx="10" fill="#16A34A" />
                <text x="742" y="45" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 23 : 20} fontWeight="bold">
                  {t('韧皮部筛管（活细胞↕）', 'Phloem Sieve Tube (Living ↕)')}
                </text>

                {/* Structural Leader Lines & Callout Badges */}
                <line x1="392" y1="196" x2="295" y2="235" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="295" cy="235" r="6" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                <rect x={lang === 'zh' ? 386 : 356} y="174" width={lang === 'zh' ? 204 : 264} height="42" rx="10" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
                <text x="488" y="202" textAnchor="middle" fill="#0369A1" fontSize={lang === 'zh' ? 20 : 16.5} fontWeight="bold">
                  {t('中空通道（无端壁）', 'Hollow Lumen (No End Walls)')}
                </text>

                <line x1="392" y1="670" x2="342" y2="682" stroke="#B45309" strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="342" cy="682" r="6" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
                <rect x={lang === 'zh' ? 386 : 374} y="648" width={lang === 'zh' ? 204 : 228} height="42" rx="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.5" />
                <text x="488" y="676" textAnchor="middle" fill="#92400E" fontSize={lang === 'zh' ? 20 : 18} fontWeight="bold">
                  {t('螺旋加厚木质壁', 'Spiral Lignified Wall')}
                </text>

                <line x1="584" y1="345" x2="686" y2="352" stroke="#15803D" strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="686" cy="352" r="6" fill="#15803D" stroke="#FFFFFF" strokeWidth="2" />
                <rect x={lang === 'zh' ? 396 : 376} y="324" width={lang === 'zh' ? 188 : 228} height="42" rx="10" fill="#FFFFFF" stroke="#15803D" strokeWidth="2.5" />
                <text x="490" y="352" textAnchor="middle" fill="#15803D" fontSize={lang === 'zh' ? 21 : 18} fontWeight="bold">
                  {t('多孔筛板', 'Perforated Sieve Plate')}
                </text>

                <line x1="785" y1="936" x2="854" y2="789" stroke="#0F172A" strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="854" cy="789" r="6" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="2" />
                <rect x={lang === 'zh' ? 720 : 680} y="936" width={lang === 'zh' ? 244 : 296} height="42" rx="10" fill="#0F172A" fillOpacity="0.9" />
                <text x={lang === 'zh' ? 842 : 828} y="964" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 20 : 18} fontWeight="bold">
                  {t('伴胞（有细胞核 · 辅助呼吸）', 'Companion Cell (Nucleated)')}
                </text>
              </svg>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {/* Xylem Card */}
            <div
              onClick={() => {
                setTubeFocus('xylem');
                onFocusChange('xylem');
              }}
              onMouseEnter={() => onFocusChange('xylem')}
              className={`cursor-pointer rounded-2xl border-2 p-5 transition ${
                tubeFocus === 'phloem'
                  ? 'border-slate-200 bg-slate-50 opacity-60'
                  : 'border-sky-300 bg-sky-50/50 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl font-extrabold text-[#0284C7] flex items-center gap-2">
                  <ArrowUp className="h-6 w-6" />
                  <span>{t('木质部：导管', 'Xylem: Xylem Vessels')}</span>
                </span>
                <span className="rounded-lg bg-sky-100 px-2.5 py-1 text-sm font-bold text-[#0284C7]">
                  {t('死细胞 · 单向向上', 'Dead Cells · Unidirectional ↑')}
                </span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-base sm:text-[17px] text-slate-700">
                {lang === 'zh' ? (
                  <>
                    <li>多个细胞首尾相接，分隔的<strong>端部结构消失</strong>，连成中空连续长管；</li>
                    <li>成熟后不再有生命活动（<strong>死细胞</strong>）；</li>
                    <li><strong>单向运输</strong>：仅将<strong>水分和矿物质</strong>自根部向上运到茎和叶。</li>
                  </>
                ) : (
                  <>
                    <li>Cells join end-to-end with <strong>no cross/end walls</strong>, forming a continuous hollow tube with <strong>lignified walls</strong>;</li>
                    <li>Composed of <strong>dead cells</strong> at maturity (no protoplasm);</li>
                    <li><strong>Unidirectional transport</strong>: carries <strong>water and mineral salts</strong> upwards only, from roots to stems and leaves.</li>
                  </>
                )}
              </ul>
            </div>

            {/* Phloem Card */}
            <div
              onClick={() => {
                setTubeFocus('phloem');
                onFocusChange('phloem');
              }}
              onMouseEnter={() => onFocusChange('phloem')}
              className={`cursor-pointer rounded-2xl border-2 p-5 transition ${
                tubeFocus === 'xylem'
                  ? 'border-slate-200 bg-slate-50 opacity-60'
                  : 'border-green-300 bg-green-50/50 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl font-extrabold text-[#16A34A] flex items-center gap-2">
                  <ArrowDownUp className="h-6 w-6" />
                  <span>{t('韧皮部：筛管', 'Phloem: Sieve Tubes')}</span>
                </span>
                <span className="rounded-lg bg-green-100 px-2.5 py-1 text-sm font-bold text-[#16A34A]">
                  {t('活细胞 · 双向运输', 'Living Cells · Bidirectional ↕')}
                </span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-base sm:text-[17px] text-slate-700">
                {lang === 'zh' ? (
                  <>
                    <li>筛管细胞成熟后仍是<strong>活细胞</strong>（内部结构简化腾出运输空间），细胞间由带小孔的<strong>筛板</strong>相连；</li>
                    <li><strong>双向运输</strong>养分（叶片 → 根部储存，或储存部位 → 生长部位）；</li>
                    <li>受<strong>水分渗透压间接推动</strong>（养分入筛管后浓度升高，使导管水分渗透进入筛管推动养分移动）。</li>
                  </>
                ) : (
                  <>
                    <li>Sieve tube elements remain <strong>living cells</strong> at maturity (assisted by nucleated <strong>companion cells</strong>) and are connected by perforated <strong>sieve plates</strong>;</li>
                    <li><strong>Bidirectional translocation</strong> of organic substances (sucrose and amino acids) from leaves to roots/storage organs, or from storage organs to growing regions;</li>
                    <li>Driven indirectly by <strong>osmotic pressure</strong> (loading sucrose raises solute concentration, drawing water from xylem by osmosis to push sap along the sieve tube).</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </StepReveal>

      {/* STEP 3: Power Sources of Water Transport (3.4.2) */}
      <StepReveal step={3} accentColor="#0284C7">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('3. 植物水分运输的动力来源（3.4.2）', '3. Forces Driving Water Transport in Plants (3.4.2)')}
          </h2>
          <span className="rounded-xl bg-sky-50 px-3 py-1 text-base font-bold text-[#0284C7]">
            {t('根、茎、叶协同作用', 'Coordinated Action of Roots, Stems & Leaves')}
          </span>
        </div>

        <p className="text-[19px] text-slate-700 mb-4">
          {t(
            '没有心脏的植物依靠物理作用推动水分上升。点击下方卡片在左侧植物图上分别高亮查看三种动力：',
            'Without a heart, plants rely on physical forces to move water upwards. Click a card below to highlight each driving force on the plant diagram:'
          )}
        </p>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-4">
          {[
            { id: 'all' as const, title: t('三力协同全览', 'All Three Forces'), sub: t('整体上升效应', 'Combined upward flow') },
            { id: 'transpiration' as const, title: t('① 蒸腾作用', '① Transpiration Pull'), sub: t('主要拉力（叶）', 'Main pulling force (leaves)') },
            { id: 'capillary' as const, title: t('② 毛细管作用', '② Capillary Action'), sub: t('管壁附着力（茎）', 'Cohesion & adhesion (stem)') },
            { id: 'root-pressure' as const, title: t('③ 根压', '③ Root Pressure'), sub: t('渗透压推动（根）', 'Osmotic push (roots)') },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => {
                setWaterForce(btn.id);
                onFocusChange(btn.id);
              }}
              className={`rounded-2xl border-2 p-3.5 text-left transition ${
                waterForce === btn.id
                  ? 'border-[#0284C7] bg-sky-50 shadow-xs'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="font-extrabold text-lg text-slate-900">{btn.title}</div>
              <div className="text-sm font-medium text-[#0284C7]">{btn.sub}</div>
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div
            className={`rounded-2xl border p-4 transition ${
              waterForce === 'transpiration' || waterForce === 'all'
                ? 'border-sky-300 bg-sky-50/70'
                : 'border-slate-200 bg-slate-50 opacity-60'
            }`}
          >
            <strong className="text-lg text-[#0284C7] flex items-center gap-1.5">
              <Droplets className="h-5 w-5" />
              <span>{t('蒸腾作用（Transpiration）—— 最主要的向上拉力', 'Transpiration Pull — Primary Upward Pulling Force')}</span>
            </strong>
            <p className="mt-1 text-base sm:text-[17px] text-slate-700">
              {lang === 'zh' ? (
                <>当植物叶片将水分蒸散到空气中时，会产生一种强大的<strong>拉力</strong>，使木质部导管中的水柱受牵引而不断上升。</>
              ) : (
                <>As leaves lose water vapour to the atmosphere through stomata, a strong <strong>pulling force (transpiration pull)</strong> is generated, drawing the continuous column of water upwards through the xylem vessels.</>
              )}
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 transition ${
              waterForce === 'capillary' || waterForce === 'all'
                ? 'border-sky-300 bg-sky-50/70'
                : 'border-slate-200 bg-slate-50 opacity-60'
            }`}
          >
            <strong className="text-lg text-[#0284C7]">{t('毛细管作用（Capillary Action）', 'Capillary Action (Cohesion & Adhesion)')}</strong>
            <p className="mt-1 text-base sm:text-[17px] text-slate-700">
              {t(
                '木质部导管的口径极小，管壁对水有良好的附着力，使水分能够克服重力而沿管壁附依上升。',
                'Xylem vessels are extremely narrow; cohesive forces between water molecules and adhesive forces between water and the lignified xylem walls allow water to rise against gravity.'
              )}
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 transition ${
              waterForce === 'root-pressure' || waterForce === 'all'
                ? 'border-sky-300 bg-sky-50/70'
                : 'border-slate-200 bg-slate-50 opacity-60'
            }`}
          >
            <strong className="text-lg text-[#0284C7]">{t('根压（Root Pressure）', 'Root Pressure')}</strong>
            <p className="mt-1 text-base sm:text-[17px] text-slate-700">
              {lang === 'zh' ? (
                <>根部导管内外的浓度差使土壤中的水分经<strong>渗透作用</strong>进入导管，形成向上推动水分的压力。</>
              ) : (
                <>Active transport of mineral ions into root xylem creates a concentration gradient, causing soil water to enter the xylem by <strong>osmosis</strong> and generating an upward pushing pressure.</>
              )}
            </p>
          </div>
        </div>
      </StepReveal>

      {/* STEP 4: Gas Transport in Plants */}
      <StepReveal step={4} accentColor="#16A34A">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('4. 阅读：植物体内气体的运输（短距离交换）', '4. Reading: Gas Exchange & Transport in Plants (Short-Distance Diffusion)')}
          </h2>
          <span className="rounded-xl bg-green-50 px-3 py-1 text-base font-bold text-[#16A34A]">
            {t('无专门气体运输系统', 'No Specialised Gas Transport System')}
          </span>
        </div>

        <p className="text-[19px] text-slate-700 mb-4">
          {lang === 'zh' ? (
            <>植物不像人体通过血液循环运送气体，而是通过不同部位的特化结构完成<strong>短距离气体交换</strong>：</>
          ) : (
            <>Unlike humans who transport gases via blood circulation, plants rely on specialised structures in different organs for <strong>short-distance gas exchange</strong>:</>
          )}
        </p>

        <div className="grid gap-3 sm:grid-cols-3 mb-4">
          {[
            {
              id: 'stomata' as const,
              title: t('叶 · 气孔（Stomata）', 'Leaf · Stomata'),
              desc: t(
                '白天吸入二氧化碳进行光合作用，同时释放氧气。',
                'Take in carbon dioxide (CO₂) for photosynthesis and release oxygen (O₂) during the daytime.'
              ),
            },
            {
              id: 'lenticel' as const,
              title: t('茎 · 皮孔（Lenticel）', 'Stem · Lenticels'),
              desc: t(
                '位于茎表皮外层，允许氧气进入以供内部细胞呼吸。',
                'Pores on the outer bark/epidermis of woody stems allowing O₂ to diffuse in for cellular respiration.'
              ),
            },
            {
              id: 'root-hair' as const,
              title: t('根 · 根毛（Root Hair）', 'Root · Root Hairs'),
              desc: t(
                '吸收土壤空隙中的氧气，为根系细胞呼吸提供能量。',
                'Absorb oxygen from air spaces in the soil to supply root cells for cellular respiration.'
              ),
            },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                setGasPart(g.id);
                onFocusChange(g.id);
              }}
              className={`rounded-2xl border-2 p-4 text-left transition ${
                gasPart === g.id
                  ? 'border-[#16A34A] bg-green-50 shadow-xs'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="font-extrabold text-lg text-slate-900 flex items-center gap-1.5">
                <Wind className="h-5 w-5 text-[#16A34A]" />
                <span>{g.title}</span>
              </div>
              <p className="mt-1.5 text-base text-slate-700">{g.desc}</p>
            </button>
          ))}
        </div>

        {/* Interactive Leaf Stomata Cross-Section (Fig 3-19) */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 mb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="font-bold text-lg text-slate-900">
              {t(
                '图 3-19：叶片气孔与细胞间隙气体扩散（1 → 2 → 3）',
                'Fig. 3-19: Gas Diffusion via Stomata & Intercellular Air Spaces (1 → 2 → 3)'
              )}
            </span>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-sm font-bold">
              <button
                type="button"
                onClick={() => setLeafGasMode('day')}
                className={`rounded-lg px-3 py-1 transition ${
                  leafGasMode === 'day' ? 'bg-[#16A34A] text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {t('白天光合作用（CO₂进 / O₂出）', 'Daytime Photosynthesis (CO₂ in / O₂ out)')}
              </button>
              <button
                type="button"
                onClick={() => setLeafGasMode('night')}
                className={`rounded-lg px-3 py-1 transition ${
                  leafGasMode === 'night' ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {t('夜晚呼吸作用（O₂进 / CO₂出）', 'Nighttime Respiration (O₂ in / CO₂ out)')}
              </button>
            </div>
          </div>

          <div className="relative aspect-square w-full max-w-[440px] mx-auto overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img
              src="./images/leaf-gas-exchange.png"
              alt={t('图 3-19：绿色叶片横切面与气孔气体交换图', 'Fig. 3-19: Green leaf cross-section and gas exchange through stomata')}
              className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
            />
            <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
              <defs>
                <filter id="leafGasGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="7" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <marker id="leafArrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#0284C7" />
                </marker>
                <marker id="leafArrowRed" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#E11D48" />
                </marker>
              </defs>

              {/* Top Structural Labels */}
              <rect x={lang === 'zh' ? 45 : 18} y="42" width={lang === 'zh' ? 180 : 258} height="44" rx="10" fill="#15803D" />
              <text x={lang === 'zh' ? 135 : 147} y="72" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 24 : 18.5} fontWeight="bold">
                {t('上表皮与角质层', 'Upper Epidermis & Cuticle')}
              </text>
              <line x1="135" y1="86" x2="135" y2="145" stroke="#15803D" strokeWidth="3.5" />

              <rect x={lang === 'zh' ? 330 : 302} y="42" width={lang === 'zh' ? 160 : 216} height="44" rx="10" fill="#16A34A" />
              <text x="410" y="72" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 24 : 19} fontWeight="bold">
                {t('栅栏组织', 'Palisade Mesophyll')}
              </text>
              <line x1="410" y1="86" x2="410" y2="230" stroke="#16A34A" strokeWidth="3.5" />

              <rect x={lang === 'zh' ? 570 : 542} y="42" width={lang === 'zh' ? 290 : 346} height="44" rx="10" fill="#0F172A" fillOpacity="0.86" />
              <text x="715" y="72" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 23 : 19} fontWeight="bold">
                {t('海绵组织（具细胞间隙）', 'Spongy Mesophyll (Air Spaces)')}
              </text>
              <line x1="715" y1="86" x2="715" y2="415" stroke="#0F172A" strokeWidth="3" strokeDasharray="6 4" />

              {/* Vascular Bundle (Leaf Vein) Label */}
              <rect x={lang === 'zh' ? 30 : 26} y="542" width={lang === 'zh' ? 110 : 124} height="42" rx="10" fill="#0284C7" />
              <text x={lang === 'zh' ? 85 : 88} y="570" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 22 : 20} fontWeight="bold">
                {t('叶脉', 'Leaf Vein')}
              </text>

              {/* Visible Dashed Arrows & Animated 1->2->3 Gas Diffusion through Stoma */}
              <path
                id="lg-in"
                d="M 526 894 L 526 770 Q 515 570 460 445 Q 405 365 365 315"
                fill="none"
                stroke={leafGasMode === 'day' ? '#0284C7' : '#E11D48'}
                strokeWidth="5.5"
                strokeDasharray="12 8"
                opacity="0.82"
                markerEnd={leafGasMode === 'day' ? 'url(#leafArrowBlue)' : 'url(#leafArrowRed)'}
              />
              <path
                id="lg-out"
                d="M 710 315 Q 725 510 620 665 Q 565 765 556 894"
                fill="none"
                stroke={leafGasMode === 'day' ? '#E11D48' : '#0284C7'}
                strokeWidth="5.5"
                strokeDasharray="12 8"
                opacity="0.82"
                markerEnd={leafGasMode === 'day' ? 'url(#leafArrowRed)' : 'url(#leafArrowBlue)'}
              />
              {[0, -0.75, -1.5].map((b, i) => (
                <g key={i}>
                  <circle r="14" fill={leafGasMode === 'day' ? '#0284C7' : '#E11D48'} stroke="#FFFFFF" strokeWidth="2.5" filter="url(#leafGasGlow)">
                    <animateMotion dur="2.4s" begin={`${b}s`} repeatCount="indefinite">
                      <mpath href="#lg-in" />
                    </animateMotion>
                  </circle>
                  <circle r="14" fill={leafGasMode === 'day' ? '#E11D48' : '#0284C7'} stroke="#FFFFFF" strokeWidth="2.5" filter="url(#leafGasGlow)">
                    <animateMotion dur="2.4s" begin={`${b - 0.4}s`} repeatCount="indefinite">
                      <mpath href="#lg-out" />
                    </animateMotion>
                  </circle>
                </g>
              ))}

              {/* Bottom Stoma & Guard Cell Labels + Mode Flow Badges */}
              <rect x={lang === 'zh' ? 30 : 18} y="916" width={lang === 'zh' ? 380 : 392} height="54" rx="12" fill={leafGasMode === 'day' ? '#0284C7' : '#E11D48'} />
              <text x={lang === 'zh' ? 220 : 214} y="951" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 23 : 18.5} fontWeight="bold">
                {leafGasMode === 'day'
                  ? t('① CO₂进气孔 → ②③ 扩散入细胞', '① CO₂ enters stoma → ②③ into cells')
                  : t('① O₂进气孔 → ②③ 供细胞呼吸', '① O₂ enters stoma → ②③ to cells')}
              </text>

              <rect x={lang === 'zh' ? 430 : 422} y="916" width={lang === 'zh' ? 190 : 206} height="54" rx="12" fill="#0F172A" />
              <text x="525" y="951" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 22 : 18} fontWeight="bold">
                {t('气孔（保卫细胞）', 'Stoma (Guard Cells)')}
              </text>

              <rect x="640" y="916" width={lang === 'zh' ? 330 : 342} height="54" rx="12" fill={leafGasMode === 'day' ? '#E11D48' : '#0284C7'} />
              <text x={lang === 'zh' ? 805 : 811} y="951" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 23 : 18.5} fontWeight="bold">
                {leafGasMode === 'day'
                  ? t('O₂ → 细胞间隙 → 气孔排出', 'O₂ → Air Spaces → Out Stoma')
                  : t('CO₂ → 细胞间隙 → 气孔排出', 'CO₂ → Air Spaces → Out Stoma')}
              </text>
            </svg>
          </div>
        </div>

        {/* Comparison Notice: Plant Intercellular Fluid vs Animal Tissue Fluid */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3">
          <Info className="h-6 w-6 text-[#D97706] shrink-0 mt-0.5" />
          <div className="text-base sm:text-[17px] text-slate-800 space-y-1">
            {lang === 'zh' ? (
              <>
                <div>
                  <strong>内部细胞气体传递：</strong>远离气孔、皮孔和根毛的细胞，依赖<strong>细胞间隙液体</strong>溶解氧气和二氧化碳并扩散给邻近细胞。
                </div>
                <div className="text-slate-700">
                  <strong>注意区分：</strong>植物<strong>细胞间隙液体</strong>主要存在于植物细胞间隙中，只溶解简单的气体分子；而动物体内的<strong>组织液</strong>含有丰富的营养物质和代谢废物，负责更复杂的物质交换。
                </div>
              </>
            ) : (
              <>
                <div>
                  <strong>Gas diffusion to inner cells:</strong> Cells located far from stomata, lenticels, or root hairs rely on the <strong>intercellular fluid</strong> (thin film of moisture on cell walls) to dissolve O₂ and CO₂ and diffuse them to neighbouring cells.
                </div>
                <div className="text-slate-700">
                  <strong>Key distinction:</strong> Plant <strong>intercellular fluid</strong> mainly dissolves simple respiratory/photosynthetic gases, whereas animal <strong>tissue fluid (interstitial fluid)</strong> carries rich nutrients and metabolic waste products for much more complex material exchange.
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-5">
          <QuizCard
            title={t('3.4 学习检测（2 题）', '3.4 Mastery Check (2 Questions)')}
            questions={[
              {
                id: 'pq1',
                question: t(
                  '比较木质部和韧皮部在物质运输中的功能与运输方向的不同。',
                  'Compare the functions and directions of transport in xylem and phloem.'
                ),
                structuredAnswer: {
                  framework: 'concept',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            植物维管束中的<Kw>木质部</Kw>主要由死细胞构成<Kw>导管</Kw>，而<Kw>韧皮部</Kw>主要由活细胞构成
                            <Kw>筛管</Kw>，二者在功能与运输方向上明显不同。
                          </>
                        ) : (
                          <>
                            In plant vascular bundles, <Kw>xylem</Kw> consists mainly of dead{' '}
                            <Kw>xylem vessels</Kw> whereas <Kw>phloem</Kw> consists of living{' '}
                            <Kw>sieve tubes</Kw>, and they differ in both function and direction of transport.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            木质部负责运输<Kw>水分和矿物质</Kw>，运输方向为<Kw>单向向上</Kw>（从根部运往茎和叶）。
                          </>
                        ) : (
                          <>
                            Xylem transports <Kw>water and mineral salts</Kw> <Kw>unidirectionally upwards</Kw>{' '}
                            from the roots to the stems and leaves.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            相反，韧皮部负责运输光合作用制造的<Kw>有机物</Kw>（如蔗糖等养分），运输方向为
                            <Kw>双向运输</Kw>（既可从叶片运往根等储存器官，也可从储存部位运往生长部位）。
                          </>
                        ) : (
                          <>
                            In contrast, phloem carries out <Kw>translocation</Kw> of{' '}
                            <Kw>organic substances</Kw> (such as sucrose and amino acids){' '}
                            <Kw>bidirectionally</Kw>, moving them from leaves to roots or storage organs and from
                            storage organs to growing regions.
                          </>
                        ),
                    },
                  ],
                },
              },
              {
                id: 'pq2',
                question: t(
                  '假如某植物根部受损，根压几乎为零，但其叶片仍然可以获得水分。以下哪项是最可能的解释？',
                  'If a plant’s roots are damaged such that root pressure is nearly zero, yet its leaves still receive water, which of the following is the most likely explanation?'
                ),
                options: [
                  { key: 'a', label: t('毛细作用补偿了根压的作用。', 'Capillary action fully compensates for the loss of root pressure.') },
                  { key: 'b', label: t('蒸腾牵引力仍然有效，拉动水分运输。', 'Transpiration pull remains active and continues to draw water upwards.') },
                  { key: 'c', label: t('蒸腾作用停止时，根部压力转为扩散作用支持。', 'When transpiration stops, root pressure switches to diffusion.') },
                  { key: 'd', label: t('韧皮部取代木质部完成水分运输。', 'Phloem replaces xylem to transport water upwards.') },
                ],
                correctOption: 'b',
                structuredAnswer: {
                  framework: 'cause',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            选 b)。在植物水分运输的三大动力中，叶片<Kw>蒸腾作用</Kw>产生的<Kw>蒸腾牵引力</Kw>（拉力）是最主要的向上动力，而非根压。
                          </>
                        ) : (
                          <>
                            Answer: b). Among the three driving forces of water transport in plants,{' '}
                            <Kw>transpiration pull</Kw> generated by <Kw>transpiration</Kw> in the leaves is the
                            primary upward force rather than root pressure.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            当叶片水分不断经气孔蒸散到空气中时，会在木质部导管内产生持续的负压拉力，牵引连续的
                            <Kw>水柱</Kw>沿导管向上移动。
                          </>
                        ) : (
                          <>
                            As water vapour continually evaporates from the leaves through the stomata, a
                            continuous pulling force draws the unbroken <Kw>water column</Kw> upwards through the{' '}
                            <Kw>xylem vessels</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            因此，即使根部受损导致<Kw>根压</Kw>几乎为零，只要蒸腾作用仍在进行且木质部水柱保持连续，叶片依然可以持续获得水分。
                          </>
                        ) : (
                          <>
                            Therefore, even when root damage reduces <Kw>root pressure</Kw> to nearly zero, the
                            leaves can still receive water as long as transpiration continues and the xylem water
                            column remains intact.
                          </>
                        ),
                    },
                  ],
                },
              },
            ]}
          />
        </div>
      </StepReveal>
    </div>
  );
};
