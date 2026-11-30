import React, { useEffect, useState } from 'react';
import { ArrowDownUp, ArrowUp, Droplets, Info, Wind } from 'lucide-react';
import { usePresentation } from '../../context/PresentationContext';
import { PlantFocusPart } from '../../types';
import { StepReveal } from '../StepReveal';
import { QuizCard, ThinkCard } from '../CollapsibleCard';

interface PlantTransportModuleProps {
  onFocusChange: (part: PlantFocusPart) => void;
}

type SectionOrgan = 'stem' | 'root';
type TubeFocus = 'both' | 'xylem' | 'phloem';
type WaterForce = 'all' | 'transpiration' | 'capillary' | 'root-pressure';
type GasPart = 'stomata' | 'lenticel' | 'root-hair';
type LeafGasMode = 'day' | 'night';

export const PlantTransportModule: React.FC<PlantTransportModuleProps> = ({ onFocusChange }) => {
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
            1. 单子叶 vs 双子叶植物维管束分布（3.4.1）
          </h2>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-base font-bold">
            <button
              type="button"
              onClick={() => setSectionOrgan('stem')}
              className={`rounded-lg px-4 py-1.5 transition ${
                sectionOrgan === 'stem' ? 'bg-[#0284C7] text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              茎部横切面
            </button>
            <button
              type="button"
              onClick={() => setSectionOrgan('root')}
              className={`rounded-lg px-4 py-1.5 transition ${
                sectionOrgan === 'root' ? 'bg-[#16A34A] text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              根部横切面
            </button>
          </div>
        </div>

        <p className="text-[19px] text-slate-700 mb-4">
          植物以<strong>水</strong>为主要运输媒介，依赖专门的输导组织——<strong>维管束</strong>（由<span className="font-bold text-[#0284C7]">木质部</span>与<span className="font-bold text-[#16A34A]">韧皮部</span>构成）。
          {sectionOrgan === 'stem'
            ? '双子叶植物茎在两者之间还有「形成层」，可不断分裂分化并促进茎的加粗生长。'
            : '根部维管束中，木质部与韧皮部呈交互排列。'}
        </p>

        {/* High-res 2x2 Cross Section Image (Cropped Top=Stem / Bottom=Root) + Transparent SVG Overlay */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 mb-5">
          <div className="grid grid-cols-2 gap-4 text-center mb-2">
            <div className="text-lg font-extrabold text-slate-900">
              {sectionOrgan === 'stem' ? '双子叶植物的茎（环状排列）' : '双子叶植物的根（中央星状）'}
            </div>
            <div className="text-lg font-extrabold text-slate-900">
              {sectionOrgan === 'stem' ? '单子叶植物的茎（散状排列）' : '单子叶植物的根（环状交互）'}
            </div>
          </div>

          <div className="relative w-full aspect-[2/1] overflow-hidden rounded-xl bg-white">
            <img
              src="./images/plant-cross-sections.png"
              alt={sectionOrgan === 'stem' ? '双子叶与单子叶植物茎横切面对比图' : '双子叶与单子叶植物根横切面对比图'}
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
                  <rect x="14" y="22" width="132" height="40" rx="9" fill="#0284C7" />
                  <text x="80" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                    内侧木质部
                  </text>

                  <line x1="368" y1="62" x2="340" y2="111" stroke="#16A34A" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="340" cy="111" r="6" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="356" y="22" width="132" height="40" rx="9" fill="#16A34A" />
                  <text x="422" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                    外侧韧皮部
                  </text>

                  <line x1="168" y1="446" x2="148" y2="352" stroke="#D97706" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="148" cy="352" r="6" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="14" y="440" width="218" height="42" rx="10" fill="#FFFFFF" fillOpacity="0.95" stroke="#F59E0B" strokeWidth="2.5" />
                  <text x="123" y="468" textAnchor="middle" fill="#B45309" fontSize="19" fontWeight="bold">
                    形成层（橙环可加粗）
                  </text>

                  {/* Monocot Stem Leader Lines & Labels */}
                  <line x1="598" y1="62" x2="641" y2="130" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="641" cy="130" r="6" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="518" y="22" width="132" height="40" rx="9" fill="#0284C7" />
                  <text x="584" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                    内侧木质部
                  </text>

                  <line x1="872" y1="62" x2="843" y2="114" stroke="#16A34A" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="843" cy="114" r="6" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="854" y="22" width="132" height="40" rx="9" fill="#16A34A" />
                  <text x="920" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                    外侧韧皮部
                  </text>

                  <rect x="635" y="442" width="228" height="40" rx="10" fill="#0F172A" fillOpacity="0.88" />
                  <text x="749" y="469" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                    散状排列 · 无形成层
                  </text>
                </>
              ) : (
                <>
                  {/* Dicot Root Leader Lines & Labels */}
                  <line x1="164" y1="43" x2="256" y2="177" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="256" cy="177" r="6" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="14" y="22" width="154" height="40" rx="9" fill="#0284C7" />
                  <text x="91" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                    中央星状木质部
                  </text>

                  <line x1="355" y1="62" x2="313" y2="185" stroke="#16A34A" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="313" cy="185" r="6" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="330" y="22" width="156" height="40" rx="9" fill="#16A34A" />
                  <text x="408" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                    臂间韧皮部（少）
                  </text>

                  {/* Monocot Root Leader Lines & Labels */}
                  <line x1="595" y1="62" x2="683" y2="176" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="683" cy="176" r="6" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="518" y="22" width="146" height="40" rx="9" fill="#0284C7" />
                  <text x="591" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                    环状木质部
                  </text>

                  <line x1="875" y1="62" x2="784" y2="153" stroke="#16A34A" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="784" cy="153" r="6" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="818" y="22" width="168" height="40" rx="9" fill="#16A34A" />
                  <text x="902" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                    韧皮部（交互多）
                  </text>

                  <rect x="615" y="442" width="260" height="40" rx="10" fill="#0F172A" fillOpacity="0.88" />
                  <text x="745" y="469" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                    交互呈环状 · 韧皮部数量多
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
                <th className="p-3 font-bold border-b border-slate-200">比较项目</th>
                <th className="p-3 font-bold border-b border-slate-200">双子叶植物</th>
                <th className="p-3 font-bold border-b border-slate-200">单子叶植物</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {sectionOrgan === 'stem' ? (
                <>
                  <tr>
                    <td className="p-3 font-bold">维管束排列</td>
                    <td className="p-3">呈规律的<strong>环状排列</strong></td>
                    <td className="p-3">呈不规律的<strong>散状排列</strong></td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">木质部 / 韧皮部位置</td>
                    <td className="p-3">木质部向中心侧，韧皮部向外侧</td>
                    <td className="p-3">木质部向中心侧，韧皮部向外侧</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">形成层</td>
                    <td className="p-3 text-amber-700 font-bold">有形成层（可加粗生长）</td>
                    <td className="p-3 text-slate-600">无形成层</td>
                  </tr>
                </>
              ) : (
                <>
                  <tr>
                    <td className="p-3 font-bold">维管束排列</td>
                    <td className="p-3">交互排列，呈<strong>放射状</strong></td>
                    <td className="p-3">交互排列，呈<strong>环状</strong></td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">木质部位置</td>
                    <td className="p-3">集中在中央，呈<strong>星状</strong></td>
                    <td className="p-3">分散排列在中央外围</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">韧皮部特点</td>
                    <td className="p-3">位于木质部臂之间，数量较少</td>
                    <td className="p-3">位于木质部之间，数量多</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5">
          <ThinkCard
            title="3.4.1 动动脑（双子叶茎维管束排列）"
            items={[
              {
                id: 'pt-think-1',
                question: '为什么维管束在双子叶植物的茎中会呈规律的环状分布？',
                answer:
                  '① 双子叶植物茎中的形成层也呈环状分布，位于木质部与韧皮部之间，环状排列使形成层能均匀地向内产生新木质部、向外产生新韧皮部，从而实现茎的加粗生长；② 环状排列构成的圆筒状木质部支撑力更强，能有效抗弯曲、支撑高大枝叶（类似空心钢管力学原理），也方便营养与水分向四周叶片均匀输送。',
              },
            ]}
          />
        </div>
      </StepReveal>

      {/* STEP 2: Xylem Vessels vs Phloem Sieve Tubes */}
      <StepReveal step={2} accentColor="#0284C7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            2. 木质部导管 vs 韧皮部筛管结构（图 3-17）
          </h2>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-sm font-bold">
            {[
              { id: 'both' as const, label: '同步对比' },
              { id: 'xylem' as const, label: '聚焦木质部导管' },
              { id: 'phloem' as const, label: '聚焦韧皮部筛管' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTubeFocus(t.id);
                  onFocusChange(t.id === 'both' ? 'all' : t.id);
                }}
                className={`rounded-lg px-3 py-1.5 transition ${
                  tubeFocus === t.id ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                {t.label}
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
                alt="图 3-17：木质部导管与韧皮部筛管纵切面对比图"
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
                    <rect x="394" y="446" width="194" height="40" rx="10" fill="#0284C7" />
                    <text x="491" y="473" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="bold">
                      水渗透压间接推动
                    </text>
                  </g>
                )}

                {/* Top Banners */}
                <rect x="85" y="16" width="295" height="44" rx="10" fill="#0284C7" />
                <text x="232" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="23" fontWeight="bold">
                  木质部导管（死细胞↑）
                </text>

                <rect x="575" y="16" width="335" height="44" rx="10" fill="#16A34A" />
                <text x="742" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="23" fontWeight="bold">
                  韧皮部筛管（活细胞↕）
                </text>

                {/* Structural Leader Lines & Callout Badges */}
                <line x1="392" y1="196" x2="295" y2="235" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="295" cy="235" r="6" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="386" y="174" width="204" height="42" rx="10" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
                <text x="488" y="202" textAnchor="middle" fill="#0369A1" fontSize="20" fontWeight="bold">
                  中空通道（无端壁）
                </text>

                <line x1="392" y1="670" x2="342" y2="682" stroke="#B45309" strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="342" cy="682" r="6" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="386" y="648" width="204" height="42" rx="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.5" />
                <text x="488" y="676" textAnchor="middle" fill="#92400E" fontSize="20" fontWeight="bold">
                  螺旋加厚木质壁
                </text>

                <line x1="584" y1="345" x2="686" y2="352" stroke="#15803D" strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="686" cy="352" r="6" fill="#15803D" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="396" y="324" width="188" height="42" rx="10" fill="#FFFFFF" stroke="#15803D" strokeWidth="2.5" />
                <text x="490" y="352" textAnchor="middle" fill="#15803D" fontSize="21" fontWeight="bold">
                  多孔筛板
                </text>

                <line x1="785" y1="936" x2="854" y2="789" stroke="#0F172A" strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="854" cy="789" r="6" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="720" y="936" width="244" height="42" rx="10" fill="#0F172A" fillOpacity="0.9" />
                <text x="842" y="964" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="bold">
                  伴胞（有细胞核 · 辅助呼吸）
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
                  <span>木质部：导管</span>
                </span>
                <span className="rounded-lg bg-sky-100 px-2.5 py-1 text-sm font-bold text-[#0284C7]">
                  死细胞 · 单向向上
                </span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-base sm:text-[17px] text-slate-700">
                <li>多个细胞首尾相接，分隔的<strong>端部结构消失</strong>，连成中空连续长管；</li>
                <li>成熟后不再有生命活动（<strong>死细胞</strong>）；</li>
                <li><strong>单向运输</strong>：仅将<strong>水分和矿物质</strong>自根部向上运到茎和叶。</li>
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
                  <span>韧皮部：筛管</span>
                </span>
                <span className="rounded-lg bg-green-100 px-2.5 py-1 text-sm font-bold text-[#16A34A]">
                  活细胞 · 双向运输
                </span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-base sm:text-[17px] text-slate-700">
                <li>筛管细胞成熟后仍是<strong>活细胞</strong>（内部结构简化腾出运输空间），细胞间由带小孔的<strong>筛板</strong>相连；</li>
                <li><strong>双向运输</strong>养分（叶片 → 根部储存，或储存部位 → 生长部位）；</li>
                <li>受<strong>水分渗透压间接推动</strong>（养分入筛管后浓度升高，使导管水分渗透进入筛管推动养分移动）。</li>
              </ul>
            </div>
          </div>
        </div>
      </StepReveal>

      {/* STEP 3: Power Sources of Water Transport (3.4.2) */}
      <StepReveal step={3} accentColor="#0284C7">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            3. 植物水分运输的动力来源（3.4.2）
          </h2>
          <span className="rounded-xl bg-sky-50 px-3 py-1 text-base font-bold text-[#0284C7]">
            根、茎、叶协同作用
          </span>
        </div>

        <p className="text-[19px] text-slate-700 mb-4">
          没有心脏的植物依靠物理作用推动水分上升。点击下方卡片在左侧植物图上分别高亮查看三种动力：
        </p>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-4">
          {[
            { id: 'all' as const, title: '三力协同全览', sub: '整体上升效应' },
            { id: 'transpiration' as const, title: '① 蒸腾作用', sub: '主要拉力（叶）' },
            { id: 'capillary' as const, title: '② 毛细管作用', sub: '管壁附着力（茎）' },
            { id: 'root-pressure' as const, title: '③ 根压', sub: '渗透压推动（根）' },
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
              <span>蒸腾作用（Transpiration）—— 最主要的向上拉力</span>
            </strong>
            <p className="mt-1 text-base sm:text-[17px] text-slate-700">
              当植物叶片将水分蒸散到空气中时，会产生一种强大的<strong>拉力</strong>，使木质部导管中的水柱受牵引而不断上升。
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 transition ${
              waterForce === 'capillary' || waterForce === 'all'
                ? 'border-sky-300 bg-sky-50/70'
                : 'border-slate-200 bg-slate-50 opacity-60'
            }`}
          >
            <strong className="text-lg text-[#0284C7]">毛细管作用（Capillary Action）</strong>
            <p className="mt-1 text-base sm:text-[17px] text-slate-700">
              木质部导管的口径极小，管壁对水有良好的附着力，使水分能够克服重力而沿管壁附依上升。
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 transition ${
              waterForce === 'root-pressure' || waterForce === 'all'
                ? 'border-sky-300 bg-sky-50/70'
                : 'border-slate-200 bg-slate-50 opacity-60'
            }`}
          >
            <strong className="text-lg text-[#0284C7]">根压（Root Pressure）</strong>
            <p className="mt-1 text-base sm:text-[17px] text-slate-700">
              根部导管内外的浓度差使土壤中的水分经<strong>渗透作用</strong>进入导管，形成向上推动水分的压力。
            </p>
          </div>
        </div>
      </StepReveal>

      {/* STEP 4: Gas Transport in Plants */}
      <StepReveal step={4} accentColor="#16A34A">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            4. 阅读：植物体内气体的运输（短距离交换）
          </h2>
          <span className="rounded-xl bg-green-50 px-3 py-1 text-base font-bold text-[#16A34A]">
            无专门气体运输系统
          </span>
        </div>

        <p className="text-[19px] text-slate-700 mb-4">
          植物不像人体通过血液循环运送气体，而是通过不同部位的特化结构完成<strong>短距离气体交换</strong>：
        </p>

        <div className="grid gap-3 sm:grid-cols-3 mb-4">
          {[
            {
              id: 'stomata' as const,
              title: '叶 · 气孔（Stomata）',
              desc: '白天吸入二氧化碳进行光合作用，同时释放氧气。',
            },
            {
              id: 'lenticel' as const,
              title: '茎 · 皮孔（Lenticel）',
              desc: '位于茎表皮外层，允许氧气进入以供内部细胞呼吸。',
            },
            {
              id: 'root-hair' as const,
              title: '根 · 根毛（Root Hair）',
              desc: '吸收土壤空隙中的氧气，为根系细胞呼吸提供能量。',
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
              图 3-19：叶片气孔与细胞间隙气体扩散（1 → 2 → 3）
            </span>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-sm font-bold">
              <button
                type="button"
                onClick={() => setLeafGasMode('day')}
                className={`rounded-lg px-3 py-1 transition ${
                  leafGasMode === 'day' ? 'bg-[#16A34A] text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                白天光合作用（CO₂进 / O₂出）
              </button>
              <button
                type="button"
                onClick={() => setLeafGasMode('night')}
                className={`rounded-lg px-3 py-1 transition ${
                  leafGasMode === 'night' ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                夜晚呼吸作用（O₂进 / CO₂出）
              </button>
            </div>
          </div>

          <div className="relative aspect-square w-full max-w-[440px] mx-auto overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img
              src="./images/leaf-gas-exchange.png"
              alt="图 3-19：绿色叶片横切面与气孔气体交换图"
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
              <rect x="45" y="42" width="180" height="44" rx="10" fill="#15803D" />
              <text x="135" y="72" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                上表皮与角质层
              </text>
              <line x1="135" y1="86" x2="135" y2="145" stroke="#15803D" strokeWidth="3.5" />

              <rect x="330" y="42" width="160" height="44" rx="10" fill="#16A34A" />
              <text x="410" y="72" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                栅栏组织
              </text>
              <line x1="410" y1="86" x2="410" y2="230" stroke="#16A34A" strokeWidth="3.5" />

              <rect x="570" y="42" width="290" height="44" rx="10" fill="#0F172A" fillOpacity="0.86" />
              <text x="715" y="72" textAnchor="middle" fill="#FFFFFF" fontSize="23" fontWeight="bold">
                海绵组织（具细胞间隙）
              </text>
              <line x1="715" y1="86" x2="715" y2="415" stroke="#0F172A" strokeWidth="3" strokeDasharray="6 4" />

              {/* Vascular Bundle (Leaf Vein) Label */}
              <rect x="30" y="542" width="110" height="42" rx="10" fill="#0284C7" />
              <text x="85" y="570" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="bold">
                叶脉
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
              <rect x="30" y="916" width="380" height="54" rx="12" fill={leafGasMode === 'day' ? '#0284C7' : '#E11D48'} />
              <text x="220" y="951" textAnchor="middle" fill="#FFFFFF" fontSize="23" fontWeight="bold">
                {leafGasMode === 'day' ? '① CO₂进气孔 → ②③ 扩散入细胞' : '① O₂进气孔 → ②③ 供细胞呼吸'}
              </text>

              <rect x="430" y="916" width="190" height="54" rx="12" fill="#0F172A" />
              <text x="525" y="951" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="bold">
                气孔（保卫细胞）
              </text>

              <rect x="640" y="916" width="330" height="54" rx="12" fill={leafGasMode === 'day' ? '#E11D48' : '#0284C7'} />
              <text x="805" y="951" textAnchor="middle" fill="#FFFFFF" fontSize="23" fontWeight="bold">
                {leafGasMode === 'day' ? 'O₂ → 细胞间隙 → 气孔排出' : 'CO₂ → 细胞间隙 → 气孔排出'}
              </text>
            </svg>
          </div>
        </div>

        {/* Comparison Notice: Plant Intercellular Fluid vs Animal Tissue Fluid */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3">
          <Info className="h-6 w-6 text-[#D97706] shrink-0 mt-0.5" />
          <div className="text-base sm:text-[17px] text-slate-800 space-y-1">
            <div>
              <strong>内部细胞气体传递：</strong>远离气孔、皮孔和根毛的细胞，依赖<strong>细胞间隙液体</strong>溶解氧气和二氧化碳并扩散给邻近细胞。
            </div>
            <div className="text-slate-700">
              <strong>注意区分：</strong>植物<strong>细胞间隙液体</strong>主要存在于植物细胞间隙中，只溶解简单的气体分子；而动物体内的<strong>组织液</strong>含有丰富的营养物质和代谢废物，负责更复杂的物质交换。
            </div>
          </div>
        </div>

        <div className="mt-5">
          <QuizCard
            title="3.4 学习检测（2 题）"
            questions={[
              {
                id: 'pq1',
                question: '比较木质部和韧皮部在物质运输中的功能与运输方向的不同。',
                answer:
                  '木质部（主要由死细胞构成导管）：功能是运输水分和矿物质，运输方向为单向向上（从根部运往茎和叶）。韧皮部（主要由活细胞构成筛管）：功能是运输光合作用制造的养分（如蔗糖等有机物），运输方向为双向（可从叶片运往根等器官储存，也可从储存部位调运至生长部位）。',
              },
              {
                id: 'pq2',
                question: '假如某植物根部受损，根压几乎为零，但其叶片仍然可以获得水分。以下哪项是最可能的解释？',
                options: [
                  { key: 'a', label: '毛细作用补偿了根压的作用。' },
                  { key: 'b', label: '蒸腾牵引力仍然有效，拉动水分运输。' },
                  { key: 'c', label: '蒸腾作用停止时，根部压力转为扩散作用支持。' },
                  { key: 'd', label: '韧皮部取代木质部完成水分运输。' },
                ],
                correctOption: 'b',
                answer:
                  '选 b)。在植物水分运输的三大动力中，叶片蒸腾作用产生的蒸腾牵引力（拉力）才是最主要的动力；即使根压因根部受损几乎为零，只要叶片蒸腾作用仍在进行且木质部水柱连续，蒸腾拉力依然能将水分不断拉向叶片。',
              },
            ]}
          />
        </div>
      </StepReveal>
    </div>
  );
};
