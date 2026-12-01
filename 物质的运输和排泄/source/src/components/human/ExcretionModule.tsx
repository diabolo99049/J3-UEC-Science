import React, { useEffect, useState } from 'react';
import { Droplets, Flame, ShieldAlert, Wind } from 'lucide-react';
import { usePresentation } from '../../context/PresentationContext';
import { useLanguage } from '../../context/LanguageContext';
import { HumanFocusPart } from '../../types';
import { StepReveal } from '../StepReveal';
import { Kw, ThinkCard } from '../CollapsibleCard';

interface ExcretionModuleProps {
  onFocusChange: (part: HumanFocusPart) => void;
}

type KidneyStep = 0 | 1 | 2 | 3;

export const ExcretionModule: React.FC<ExcretionModuleProps> = ({ onFocusChange }) => {
  const { setTotalSteps, currentStep, presentationMode } = usePresentation();
  const { lang, t } = useLanguage();
  const [activityLevel, setActivityLevel] = useState<number>(30);
  const [kidneyStep, setKidneyStep] = useState<KidneyStep>(0);

  useEffect(() => {
    setTotalSteps(2);
  }, [setTotalSteps]);

  useEffect(() => {
    const active = presentationMode ? currentStep : 2;
    if (active === 1) onFocusChange('all');
    else onFocusChange('urinary');
  }, [currentStep, presentationMode, onFocusChange]);

  const sweatPercent = Math.min(90, Math.max(15, activityLevel));
  const urinePercent = 105 - sweatPercent;

  return (
    <div className="space-y-6">
      {/* STEP 1: Definition & Three Excretion Mechanisms (3.5.1) */}
      <StepReveal step={1} accentColor="#D97706">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('1. 人体排泄的概念与三大机制（3.5.1）', '1. Concept & Three Mechanisms of Human Excretion (3.5.1)')}
          </h2>
          <span className="rounded-xl bg-amber-50 px-3 py-1 text-base font-bold text-[#D97706]">
            {t('排泄作用 (Excretion)', 'Excretion')}
          </span>
        </div>

        <p className="text-[19px] text-slate-700 leading-relaxed mb-5">
          {lang === 'zh' ? (
            <>
              生物体将细胞<strong>代谢过程中产生的代谢废物</strong>（如二氧化碳、多余水分、尿素等）通过特定组织或器官排出体外的过程，称为<strong>排泄作用</strong>。人体排泄方式可归纳为三大机制：
            </>
          ) : (
            <>
              The removal of <strong>metabolic waste products</strong> produced during cellular metabolism (such as carbon dioxide, excess water, mineral salts, and urea) from the body via specialised tissues or organs is called <strong>excretion</strong>. Human excretion can be grouped into three main mechanisms:
            </>
          )}
        </p>

        <div className="space-y-4">
          {/* Mechanism 1 */}
          <div
            onMouseEnter={() => onFocusChange('lungs')}
            className="rounded-2xl border border-sky-200 bg-sky-50/60 p-5 transition hover:shadow-xs"
          >
            <div className="flex items-center gap-2.5 text-xl font-bold text-sky-900 mb-2">
              <Wind className="h-6 w-6 text-sky-600" />
              <span>
                {t('机制 ①：运输到特定部位后直接排到外界', 'Mechanism ①: Transported to Specific Organs & Expelled Directly')}
              </span>
            </div>
            <ul className="list-disc pl-6 space-y-1.5 text-base sm:text-[17px] text-slate-700">
              <li>
                {lang === 'zh' ? (
                  <>
                    <strong>肺部与呼吸道：</strong>血液将二氧化碳运至肺泡换气后直接呼出；呼吸道湿润表面在每次呼气时也会以水蒸气形式排出多余水分（运动或高温时加速呼吸助排）。
                  </>
                ) : (
                  <>
                    <strong>Lungs &amp; Respiratory Tract:</strong> Blood transports carbon dioxide to the alveoli for gaseous exchange and exhalation; moist respiratory surfaces also expel excess water as water vapour with each breath (faster during exercise or heat).
                  </>
                )}
              </li>
              <li>
                {lang === 'zh' ? (
                  <>
                    <strong>皮肤：</strong>在未出汗的情况下，表面也有少量水分缓慢蒸发到空气中，称为<strong>不出汗的蒸发（insensible perspiration）</strong>。
                  </>
                ) : (
                  <>
                    <strong>Skin:</strong> Even without visible sweating, a small amount of water slowly evaporates from the skin surface into the air — known as <strong>insensible perspiration</strong>.
                  </>
                )}
              </li>
            </ul>
          </div>

          {/* Mechanism 2 */}
          <div
            onMouseEnter={() => onFocusChange('liver')}
            className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 transition hover:shadow-xs"
          >
            <div className="flex items-center gap-2.5 text-xl font-bold text-amber-900 mb-2">
              <ShieldAlert className="h-6 w-6 text-[#D97706]" />
              <span>
                {t('机制 ②：储存在特定器官，等到合适时机排出', 'Mechanism ②: Stored in Specific Organs & Expelled at the Right Time')}
              </span>
            </div>
            <ul className="list-disc pl-6 space-y-1.5 text-base sm:text-[17px] text-slate-700">
              <li>
                {lang === 'zh' ? (
                  <>
                    <strong>肝脏与胆囊：</strong>如<strong>胆红素（bilirubin）</strong>经肝脏处理后混合在胆汁中并<strong>储存在胆囊</strong>内，等待消化过程将胆汁排入肠道，最终随粪便排出。
                  </>
                ) : (
                  <>
                    <strong>Liver &amp; Gall Bladder:</strong> Metabolic waste such as <strong>bilirubin</strong> is processed by the liver, mixed into bile, and <strong>stored in the gall bladder</strong> until digestion releases bile into the intestine to be expelled with faeces.
                  </>
                )}
              </li>
              <li>
                {lang === 'zh' ? (
                  <>
                    <strong>肾脏与膀胱（最主要途径）：</strong>人体大多数代谢废物被送到<strong>肾脏</strong>处理，形成尿液暂存于膀胱，适时排出体外。
                  </>
                ) : (
                  <>
                    <strong>Kidneys &amp; Urinary Bladder (Primary Pathway):</strong> Most metabolic waste products (urea, uric acid, mineral salts, excess water) are filtered by the <strong>kidneys</strong> to form urine, which is stored temporarily in the urinary bladder before being discharged.
                  </>
                )}
              </li>
            </ul>
          </div>

          {/* Mechanism 3 + Complementary Regulation Interactive */}
          <div
            onMouseEnter={() => onFocusChange('skin')}
            className="rounded-2xl border border-orange-200 bg-orange-50/60 p-5 transition hover:shadow-xs"
          >
            <div className="flex items-center gap-2.5 text-xl font-bold text-orange-900 mb-2">
              <Droplets className="h-6 w-6 text-orange-600" />
              <span>
                {t(
                  '机制 ③：形成分泌物排出（汗液与排尿量互补调节）',
                  'Mechanism ③: Excreted as Secretions (Complementary Sweat & Urine Regulation)'
                )}
              </span>
            </div>
            <p className="text-base sm:text-[17px] text-slate-700 mb-3">
              {lang === 'zh' ? (
                <>
                  <strong>汗腺</strong>生成的<strong>汗液</strong>含有水分、矿物质、尿素等。胆汁与汗液都属分泌物排出，区别在于<strong>汗液生成后直接排出，而胆汁先储存再排出</strong>。
                </>
              ) : (
                <>
                  <strong>Sweat</strong> produced by <strong>sweat glands</strong> contains water, mineral salts, and urea. Both bile and sweat are excreted as secretions, except that <strong>sweat is released immediately upon formation whereas bile is stored first</strong>.
                </>
              )}
            </p>

            {/* Interactive Slider: Temperature / Exercise */}
            <div className="rounded-xl bg-white border border-orange-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-bold text-base text-slate-800 flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-orange-500" />
                  <span>
                    {t('交互演示：环境温度 / 运动强度调节', 'Interactive Demo: Ambient Temperature / Exercise Intensity')}
                  </span>
                </span>
                <span className="text-sm font-bold text-orange-700">
                  {activityLevel < 35
                    ? t('凉爽安静', 'Cool & Resting')
                    : activityLevel < 70
                    ? t('温和活动', 'Moderate Activity')
                    : t('高温 / 剧烈运动', 'Hot / Vigorous Exercise')}
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={90}
                value={activityLevel}
                onChange={(e) => setActivityLevel(Number(e.target.value))}
                className="w-full accent-[#D97706] cursor-pointer"
              />
              <div className="mt-3 grid gap-3 sm:grid-cols-2 text-sm font-semibold">
                <div>
                  <div className="flex justify-between mb-1">
                    <span>{t('皮肤排汗量（水分 + 尿素）', 'Sweat Volume via Skin (Water + Urea)')}</span>
                    <span className="text-orange-700">{sweatPercent}%</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-orange-500 transition-all duration-200"
                      style={{ width: `${sweatPercent}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>{t('肾脏排尿量（呈互补减少）', 'Urine Volume via Kidneys (Decreases Complementarily)')}</span>
                    <span className="text-amber-700">{urinePercent}%</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-amber-500 transition-all duration-200"
                      style={{ width: `${urinePercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <ThinkCard
            title={t('3.5.1 动动脑（分辨排泄概念 2 题）', '3.5.1 Think & Reflect (Distinguishing Excretion · 2 Questions)')}
            items={[
              {
                id: 'ex-think-1',
                question: t(
                  '人体散发体味能不能视为一种排泄行为？为什么？',
                  'Can emitting body odour be considered a form of excretion? Why or why not?'
                ),
                structuredAnswer: {
                  framework: 'claim',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            <Kw>不能</Kw>直接将“散发体味本身”视为排泄行为，但体味的产生与<Kw>汗腺排汗</Kw>
                            这一排泄过程有关。
                          </>
                        ) : (
                          <>
                            <Kw>No</Kw>, emitting body odour itself cannot be directly considered <Kw>excretion</Kw>,
                            although it is linked to sweating.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            排泄是指排出细胞代谢产生的<Kw>代谢废物</Kw>；<Kw>汗腺</Kw>分泌汗液排出<Kw>水分</Kw>、
                            <Kw>无机盐</Kw>和少量<Kw>尿素</Kw>属于排泄，而汗液刚排出时通常没有明显异味。
                          </>
                        ) : (
                          <>
                            Excretion refers to the removal of <Kw>metabolic waste products</Kw> from cellular
                            metabolism; releasing <Kw>water</Kw>, <Kw>mineral salts</Kw>, and <Kw>urea</Kw> via{' '}
                            <Kw>sweat glands</Kw> is excretion, and fresh sweat itself is largely odourless.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            体味实际是皮肤表面的<Kw>细菌分解</Kw>
                            汗液中的有机物后产生的气味，并非人体细胞代谢产物直接排出的过程，因此体味本身不属于排泄。
                          </>
                        ) : (
                          <>
                            Body odour is actually produced when <Kw>bacteria on the skin</Kw> break down organic
                            substances in sweat rather than by direct expulsion of cellular metabolic waste, so body
                            odour itself is not excretion.
                          </>
                        ),
                    },
                  ],
                },
              },
              {
                id: 'ex-think-2',
                question: t(
                  '人体排出粪便是否属于排泄的过程？为什么？',
                  'Is the expulsion of faeces considered excretion? Why or why not?'
                ),
                structuredAnswer: {
                  framework: 'claim',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            一般而言<Kw>不属于</Kw>排泄，生物学上将排出粪便称为<Kw>排遗</Kw>。
                          </>
                        ) : (
                          <>
                            Generally <Kw>no</Kw> — in biology, the expulsion of faeces is called <Kw>defaecation</Kw>{' '}
                            (egestion), not <Kw>excretion</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            粪便的主要成分是食物消化后<Kw>未被吸收的残渣</Kw>，这些物质从未真正进入人体细胞参与
                            <Kw>细胞代谢</Kw>。
                          </>
                        ) : (
                          <>
                            Faeces consist mainly of <Kw>undigested and unabsorbed food residue</Kw> that never entered
                            body cells to take part in <Kw>cellular metabolism</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            不过，随粪便一同排出的<Kw>胆红素</Kw>（由<Kw>肝脏</Kw>处理后混入<Kw>胆汁</Kw>
                            排入肠道）属于人体真正的<Kw>代谢废物</Kw>，其排出过程属于排泄。
                          </>
                        ) : (
                          <>
                            However, <Kw>bilirubin</Kw> expelled together with faeces (processed by the <Kw>liver</Kw>{' '}
                            and released into the intestine via <Kw>bile</Kw>) is a true <Kw>metabolic waste product</Kw>,
                            so its removal is excretion.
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

      {/* STEP 2: Kidney Structure & Urine Formation (High-res Illustration + SVG Overlay) */}
      <StepReveal step={2} accentColor="#D97706">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('2. 肾脏的结构与尿液形成（图 3-20）', '2. Kidney Structure & Urine Formation (Fig. 3-20)')}
          </h2>
          <span className="rounded-xl bg-amber-50 px-3 py-1 text-base font-bold text-[#D97706]">
            {t('过滤 + 重吸收', 'Ultrafiltration + Reabsorption')}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { idx: 0 as const, label: t('① 肾动脉血入', '① Renal Artery Entry') },
            { idx: 1 as const, label: t('② 过滤形成原尿', '② Ultrafiltration (Filtrate)') },
            { idx: 2 as const, label: t('③ 重吸收有用物质', '③ Reabsorption') },
            { idx: 3 as const, label: t('④ 输尿管 → 膀胱 → 尿道', '④ Ureter → Bladder → Urethra') },
          ].map((s) => (
            <button
              key={s.idx}
              type="button"
              onClick={() => setKidneyStep(s.idx)}
              className={`rounded-xl px-3.5 py-2 text-base font-bold border transition ${
                kidneyStep === s.idx
                  ? 'bg-[#D97706] text-white border-[#D97706]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative aspect-square w-full max-w-[420px] mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src="./images/kidney-anatomy.png"
                alt={t('肾脏纵切面解剖图', 'Longitudinal section anatomy of the human kidney')}
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                <defs>
                  <filter id="kidneyGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Step 0: Renal Artery Blood Entry */}
                {kidneyStep === 0 && (
                  <g>
                    <path id="k-art-flow" d="M 760 426 L 560 442 L 420 350" fill="none" stroke="none" />
                    {[0, 0.7, 1.4].map((b, i) => (
                      <circle key={i} r="10" fill="#E11D48" filter="url(#kidneyGlow)">
                        <animateMotion dur="2s" begin={`${b}s`} repeatCount="indefinite">
                          <mpath href="#k-art-flow" />
                        </animateMotion>
                      </circle>
                    ))}
                  </g>
                )}

                {/* Step 1: Filtration in Cortex / Pyramids */}
                {kidneyStep === 1 && (
                  <ellipse
                    cx="400"
                    cy="420"
                    rx="145"
                    ry="220"
                    fill="#F59E0B"
                    fillOpacity="0.18"
                    stroke="#D97706"
                    strokeWidth="6"
                    strokeDasharray="12 8"
                    className="animate-organ-glow"
                    style={{ color: '#D97706' }}
                  />
                )}

                {/* Step 2: Reabsorption into Renal Vein */}
                {kidneyStep === 2 && (
                  <g>
                    <ellipse
                      cx="420"
                      cy="430"
                      rx="130"
                      ry="190"
                      fill="#16A34A"
                      fillOpacity="0.14"
                      stroke="#16A34A"
                      strokeWidth="5"
                    />
                    <path id="k-vein-flow" d="M 485 520 L 590 498 L 760 494" fill="none" stroke="none" />
                    {[0, 0.7, 1.4].map((b, i) => (
                      <circle key={i} r="10" fill="#2563EB" filter="url(#kidneyGlow)">
                        <animateMotion dur="2s" begin={`${b}s`} repeatCount="indefinite">
                          <mpath href="#k-vein-flow" />
                        </animateMotion>
                      </circle>
                    ))}
                  </g>
                )}

                {/* Step 3: Urine through Renal Pelvis & Ureter */}
                {kidneyStep === 3 && (
                  <g>
                    <path id="k-ureter-flow" d="M 520 470 Q 675 525 700 905" fill="none" stroke="none" />
                    {[0, 0.65, 1.3].map((b, i) => (
                      <circle key={i} r="11" fill="#F59E0B" filter="url(#kidneyGlow)">
                        <animateMotion dur="2.1s" begin={`${b}s`} repeatCount="indefinite">
                          <mpath href="#k-ureter-flow" />
                        </animateMotion>
                      </circle>
                    ))}
                  </g>
                )}

                {/* Dynamic Labels */}
                <g onClick={() => setKidneyStep(0)} className="cursor-pointer">
                  <rect
                    x={lang === 'en' ? 675 : 695}
                    y="358"
                    width={lang === 'en' ? 290 : 245}
                    height="46"
                    rx="10"
                    fill={kidneyStep === 0 ? '#E11D48' : '#FFF1F2'}
                    stroke="#E11D48"
                    strokeWidth="2.5"
                  />
                  <text
                    x={lang === 'en' ? 820 : 817}
                    y="388"
                    textAnchor="middle"
                    fill={kidneyStep === 0 ? '#FFFFFF' : '#9F1239'}
                    fontSize={lang === 'en' ? 19 : 22}
                    fontWeight="bold"
                  >
                    {t('肾动脉（含废物血）', 'Renal Artery (Waste)')}
                  </text>
                </g>

                <g onClick={() => setKidneyStep(2)} className="cursor-pointer">
                  <rect
                    x={lang === 'en' ? 675 : 695}
                    y="522"
                    width={lang === 'en' ? 290 : 245}
                    height="46"
                    rx="10"
                    fill={kidneyStep === 2 ? '#2563EB' : '#EFF6FF'}
                    stroke="#2563EB"
                    strokeWidth="2.5"
                  />
                  <text
                    x={lang === 'en' ? 820 : 817}
                    y="552"
                    textAnchor="middle"
                    fill={kidneyStep === 2 ? '#FFFFFF' : '#1E3A8A'}
                    fontSize={lang === 'en' ? 19 : 22}
                    fontWeight="bold"
                  >
                    {t('肾静脉（清洁血回流）', 'Renal Vein (Clean)')}
                  </text>
                </g>

                <g onClick={() => setKidneyStep(1)} className="cursor-pointer">
                  <rect
                    x={lang === 'en' ? 20 : 40}
                    y="150"
                    width={lang === 'en' ? 290 : 210}
                    height="46"
                    rx="10"
                    fill={kidneyStep === 1 ? '#D97706' : '#FEF3C7'}
                    stroke="#D97706"
                    strokeWidth="2.5"
                  />
                  <text
                    x={lang === 'en' ? 165 : 145}
                    y="180"
                    textAnchor="middle"
                    fill={kidneyStep === 1 ? '#FFFFFF' : '#92400E'}
                    fontSize={lang === 'en' ? 18 : 22}
                    fontWeight="bold"
                  >
                    {t('过滤与重吸收区', 'Filtration & Reabsorption')}
                  </text>
                </g>

                <g onClick={() => setKidneyStep(3)} className="cursor-pointer">
                  <rect
                    x={lang === 'en' ? 400 : 415}
                    y="870"
                    width={lang === 'en' ? 270 : 240}
                    height="46"
                    rx="10"
                    fill={kidneyStep === 3 ? '#D97706' : '#FEF3C7'}
                    stroke="#D97706"
                    strokeWidth="2.5"
                  />
                  <text
                    x="535"
                    y="900"
                    textAnchor="middle"
                    fill={kidneyStep === 3 ? '#FFFFFF' : '#92400E'}
                    fontSize={lang === 'en' ? 20 : 22}
                    fontWeight="bold"
                  >
                    {t('输尿管（往膀胱）', 'Ureter (to Bladder)')}
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3 text-[18px] text-slate-700">
            <div className="rounded-2xl border-2 border-[#D97706] bg-amber-50/70 p-5">
              <div className="text-xl font-extrabold text-[#B45309] mb-2">
                {kidneyStep === 0 && t('步骤 ①：血液经肾动脉流入肾脏', 'Step ①: Blood Enters the Kidney via the Renal Artery')}
                {kidneyStep === 1 && t('步骤 ②：过滤形成原尿', 'Step ②: Ultrafiltration Forms Glomerular Filtrate')}
                {kidneyStep === 2 && t('步骤 ③：重吸收有用物质返回血液', 'Step ③: Reabsorption of Useful Substances into Blood')}
                {kidneyStep === 3 && t('步骤 ④：形成尿液经尿路排出', 'Step ④: Urine Exits via the Urinary Tract')}
              </div>
              <p className="leading-relaxed">
                {kidneyStep === 0 &&
                  t(
                    '含有尿素、多余水分和无机盐等代谢废物的血液，由肾动脉源源不断地送入肾脏准备清洁。',
                    'Blood carrying metabolic waste products such as urea, excess water, and mineral salts flows continuously into the kidney through the renal artery for filtration.'
                  )}
                {kidneyStep === 1 &&
                  t(
                    '血液在肾脏内先被过滤，部分水分、葡萄糖及代谢废物滤出形成“原尿”。',
                    'Inside the kidney nephrons (glomerulus and Bowman\'s capsule), blood undergoes ultrafiltration so that water, glucose, mineral salts, and urea filter out to form glomerular filtrate.'
                  )}
                {kidneyStep === 2 &&
                  t(
                    '原尿中的大部分水分和对身体有用的物质（如全部葡萄糖）会被重新吸收回到肾静脉血液中，清洁血液回流全身。',
                    'Most of the water and useful substances (such as all glucose and needed mineral salts) are reabsorbed back into the bloodstream; cleansed blood then leaves via the renal vein.'
                  )}
                {kidneyStep === 3 &&
                  t(
                    '剩余的代谢废物（尿素等）和多余水分形成尿液，经输尿管送入膀胱暂时储存，最后在排尿时通过尿道排出体外。',
                    'The remaining metabolic wastes (urea, uric acid, excess mineral salts) and excess water form urine, which travels down the ureter to the urinary bladder for temporary storage before being discharged through the urethra.'
                  )}
              </p>
            </div>
          </div>
        </div>
      </StepReveal>
    </div>
  );
};
