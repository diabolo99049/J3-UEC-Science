import React, { useEffect, useState } from 'react';
import { ArrowRightLeft, Droplet, ShieldCheck, Truck } from 'lucide-react';
import { usePresentation } from '../../context/PresentationContext';
import { BiText, useLanguage } from '../../context/LanguageContext';
import { HumanFocusPart } from '../../types';
import { StepReveal } from '../StepReveal';
import { Kw, QuizCard, ThinkCard } from '../CollapsibleCard';

interface LymphaticModuleProps {
  onFocusChange: (part: HumanFocusPart) => void;
}

type ExchangeFlowMode = 'nutrition' | 'waste' | 'lipid';
type LinkStage = 'all' | 'filter' | 'lymph' | 'merge';
type ImmuneSiteId = 'neck' | 'armpit' | 'groin' | 'tonsils' | 'spleen';

const IMMUNE_SITE_INFO: Record<
  ImmuneSiteId,
  {
    name: BiText;
    subtitle: BiText;
    coords: [number, number][];
    attackPaths: string[];
    badgeX: number;
    badgeY: number;
    desc: BiText;
    example: BiText;
  }
> = {
  neck: {
    name: { zh: '颈部淋巴结', en: 'Cervical Lymph Nodes' },
    subtitle: { zh: '头部与咽喉淋巴防线', en: 'Head & Throat Immune Defence' },
    coords: [
      [431, 270],
      [564, 270],
    ],
    attackPaths: ['M 455 150 Q 438 205 431 270', 'M 545 150 Q 560 205 564 270'],
    badgeX: 28,
    badgeY: 245,
    desc: {
      zh: '颈部两侧聚集大量淋巴结，负责拦截来自口腔、鼻咽部与头面部的细菌和病毒。',
      en: 'Clusters of lymph nodes along both sides of the neck intercept bacteria and viruses draining from the mouth, pharynx, nasal passages, and head.',
    },
    example: {
      zh: '生活实例：感冒或喉咙发炎时，颈部两侧常摸到肿大并略微压痛的淋巴结，正是免疫细胞全力作战的表现！',
      en: 'Everyday Example: During a cold or sore throat, swollen and tender lymph nodes felt on the sides of the neck show lymphocytes and phagocytes actively fighting pathogens!',
    },
  },
  armpit: {
    name: { zh: '腋窝淋巴结', en: 'Axillary Lymph Nodes' },
    subtitle: { zh: '上肢与胸壁淋巴防线', en: 'Upper Limb & Chest Defence' },
    coords: [
      [368, 404],
      [620, 404],
    ],
    attackPaths: ['M 295 620 Q 332 510 368 404', 'M 690 620 Q 654 510 620 404'],
    badgeX: 736,
    badgeY: 365,
    desc: {
      zh: '腋窝处集中了大量淋巴结，专门过滤来自上肢（手臂、手掌伤口）以及胸壁组织回流的淋巴液。',
      en: 'Concentrated in the armpits, these lymph nodes filter lymph returning from the upper limbs (arms and hands) as well as the chest wall.',
    },
    example: {
      zh: '生活实例：手指受伤感染时，腋窝处的淋巴结会启动免疫过滤，阻止病菌继续随淋巴液进入血液。',
      en: 'Everyday Example: When a finger cut becomes infected, axillary lymph nodes filter and trap pathogens to stop them from entering the bloodstream.',
    },
  },
  groin: {
    name: { zh: '腹股沟淋巴结', en: 'Inguinal Lymph Nodes' },
    subtitle: { zh: '下肢与骨盆淋巴防线', en: 'Lower Limb & Pelvic Defence' },
    coords: [
      [433, 709],
      [553, 708],
    ],
    attackPaths: ['M 442 925 Q 438 820 433 709', 'M 548 925 Q 550 820 553 708'],
    badgeX: 28,
    badgeY: 688,
    desc: {
      zh: '腹股沟（大腿根部两侧）分布着密集的淋巴结群，负责拦截过滤双下肢及下腹部回流淋巴液中的病原体。',
      en: 'Densely grouped in the groin (upper thigh), these lymph nodes filter pathogens out of lymph returning from both lower limbs and the lower abdomen.',
    },
    example: {
      zh: '生活实例：脚部擦伤或足部发炎时，大腿根部（腹股沟）的淋巴结会活跃增殖以清除随淋巴回流的病菌。',
      en: 'Everyday Example: When the foot is scraped or inflamed, inguinal lymph nodes enlarge as immune cells multiply to clear pathogens carried up by the lymph.',
    },
  },
  tonsils: {
    name: { zh: '扁桃体（Tonsils）', en: 'Tonsils' },
    subtitle: { zh: '呼吸道与消化道入口哨兵', en: 'Airway & Digestive Entrance Sentinels' },
    coords: [
      [465, 181],
      [532, 181],
    ],
    attackPaths: ['M 498 105 Q 478 145 465 181', 'M 502 105 Q 520 145 532 181'],
    badgeX: 736,
    badgeY: 145,
    desc: {
      zh: '位于咽喉入口处的一对淋巴器官，第一时间侦测并抵御随空气或食物进入体内的病原体。',
      en: 'A pair of lymphoid organs positioned at the entrance of the pharynx that detect and defend against pathogens entering with inhaled air or ingested food.',
    },
    example: {
      zh: '生活实例：细菌入侵咽喉时常引起扁桃体红肿发炎，是免疫系统发出的早期防御警报。',
      en: 'Everyday Example: Swollen, inflamed tonsils (tonsillitis) during a throat infection are an early immune defence response against invading bacteria.',
    },
  },
  spleen: {
    name: { zh: '脾脏（Spleen）', en: 'Spleen' },
    subtitle: { zh: '人体最大的淋巴免疫器官', en: 'Largest Lymphoid Organ' },
    coords: [[556, 503]],
    attackPaths: ['M 498 440 Q 530 472 556 503'],
    badgeX: 736,
    badgeY: 495,
    desc: {
      zh: '位于腹腔左上方，直接过滤血液中的衰老红细胞与病原体，并储存、释放大量免疫细胞（淋巴细胞、巨噬细胞）与抗体。',
      en: 'Located in the upper-left abdomen, the spleen directly filters worn-out red blood cells and pathogens from the blood while storing and releasing lymphocytes, phagocytes, and antibodies.',
    },
    example: {
      zh: '功能亮点：既参与血液质量清理，又是制造抗体与协调全身免疫防御的核心枢纽。',
      en: 'Key Role: Acts as both a blood filter and a major hub for producing antibodies and coordinating systemic immune defence.',
    },
  },
};

export const LymphaticModule: React.FC<LymphaticModuleProps> = ({ onFocusChange }) => {
  const { setTotalSteps, currentStep, presentationMode } = usePresentation();
  const { lang, t, pick } = useLanguage();
  const [valveMode, setValveMode] = useState<'forward' | 'backflow'>('forward');
  const [exchangeMode, setExchangeMode] = useState<ExchangeFlowMode>('nutrition');
  const [linkStage, setLinkStage] = useState<LinkStage>('all');
  const [selectedImmuneSite, setSelectedImmuneSite] = useState<ImmuneSiteId>('neck');
  const [simulateDefense, setSimulateDefense] = useState(true);

  useEffect(() => {
    setTotalSteps(5);
  }, [setTotalSteps]);

  useEffect(() => {
    const active = presentationMode ? currentStep : 5;
    if (active === 1 || active === 2) onFocusChange('lymph-capillary');
    else if (active === 3) onFocusChange('lymph-vessels');
    else if (active === 4) onFocusChange('thoracic-duct');
    else if (active === 5) onFocusChange('lymph-organs');
    else onFocusChange('all');
  }, [currentStep, presentationMode, onFocusChange]);

  const activeSite = IMMUNE_SITE_INFO[selectedImmuneSite];

  return (
    <div className="space-y-6">
      {/* STEP 1: Origin of Lymphatic Circulation (3.3.1) */}
      <StepReveal step={1} accentColor="#0D9488">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('1. 淋巴循环的起点：毛细淋巴管（3.3.1）', '1. Origin of Lymphatic Circulation: Lymphatic Capillaries (3.3.1)')}
          </h2>
          <span className="rounded-xl bg-teal-50 px-3 py-1 text-base font-bold text-[#0D9488]">
            {t('盲端起点 · 高通透性', 'Blind-Ended · High Permeability')}
          </span>
        </div>

        <p className="text-[19px] text-slate-700 leading-relaxed mb-4">
          {lang === 'zh' ? (
            <>
              人体除了血液循环外，还有辅助运输系统——<strong>淋巴循环</strong>。<strong>毛细淋巴管</strong>是淋巴循环的起点，广泛分布于<strong>组织间隙</strong>中。
            </>
          ) : (
            <>
              Alongside the blood circulatory system, humans possess a complementary transport system — the <strong>lymphatic system</strong>. <strong>Blind-ended lymphatic capillaries</strong> are the starting point of lymphatic circulation, widely distributed in the <strong>intercellular spaces</strong>.
            </>
          )}
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
            <div className="font-bold text-lg text-[#0D9488] mb-1.5">
              {t('结构特点（对比毛细血管）', 'Structural Features (vs Blood Capillaries)')}
            </div>
            <ul className="list-disc pl-5 space-y-1 text-base sm:text-[17px] text-slate-700">
              <li>
                {lang === 'zh' ? (
                  <>
                    一端闭合，形成<strong>盲端起点</strong>（不像毛细血管两端相通）；
                  </>
                ) : (
                  <>
                    Closed at one end, forming <strong>blind-ended lymphatic capillaries</strong> (unlike blood capillaries which are open at both ends);
                  </>
                )}
              </li>
              <li>
                {lang === 'zh' ? (
                  <>
                    同样由<strong>单层细胞</strong>构成，但拥有<strong>更高的通透性</strong>；
                  </>
                ) : (
                  <>
                    Also made of a <strong>single layer of endothelial cells</strong>, but with <strong>higher permeability</strong>;
                  </>
                )}
              </li>
              <li>
                {lang === 'zh' ? (
                  <>大分子物质（如蛋白质、脂类）极易穿透进入。</>
                ) : (
                  <>Large molecules (such as proteins and lipids) can easily enter through overlapping cell gaps.</>
                )}
              </li>
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="font-bold text-lg text-slate-900 mb-1.5">
              {t('核心回收任务', 'Core Drainage & Transport Role')}
            </div>
            <p className="text-base sm:text-[17px] text-slate-700">
              {lang === 'zh' ? (
                <>
                  负责回收组织间隙中<strong>多余的组织液</strong>、部分代谢废物，以及小肠绒毛处吸收的不溶于水的<strong>脂类</strong>物质。
                </>
              ) : (
                <>
                  Drains <strong>excess tissue fluid</strong> and some metabolic wastes from intercellular spaces, and transports water-insoluble <strong>lipids</strong> absorbed via <strong>lacteals</strong> in the villi of the small intestine.
                </>
              )}
            </p>
          </div>
        </div>
      </StepReveal>

      {/* STEP 2: Lymphatic Vessel Structure & Lymph Composition */}
      <StepReveal step={2} accentColor="#0D9488">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('2. 淋巴管结构与淋巴液成分', '2. Lymphatic Vessel Structure & Composition of Lymph')}
          </h2>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-sm font-bold">
            <button
              type="button"
              onClick={() => setValveMode('forward')}
              className={`rounded-lg px-3 py-1.5 transition ${
                valveMode === 'forward' ? 'bg-[#0D9488] text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              {t('正常单向回流（瓣膜开放）', 'Normal Forward Flow (Valves Open)')}
            </button>
            <button
              type="button"
              onClick={() => setValveMode('backflow')}
              className={`rounded-lg px-3 py-1.5 transition ${
                valveMode === 'backflow' ? 'bg-rose-600 text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              {t('模拟尝试倒流（瓣膜关闭拦截）', 'Simulate Backflow (Valves Close)')}
            </button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-3">
            <div className="relative aspect-square w-full max-w-[420px] mx-auto overflow-hidden rounded-xl bg-white">
              <img
                src="./images/lymphatic-valve.png"
                alt={t('图 3-12：毛细淋巴管盲端与单向瓣膜图', 'Fig. 3-12: Blind-ended lymphatic capillary and one-way valves')}
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                <defs>
                  <filter id="lymValveGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="7" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <rect
                  x={lang === 'en' ? 80 : 140}
                  y="135"
                  width={lang === 'en' ? 840 : 720}
                  height="58"
                  rx="14"
                  fill="#0F766E"
                />
                <text
                  x="500"
                  y="173"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={lang === 'en' ? 24 : 29}
                  fontWeight="bold"
                >
                  {t('图 3-12：毛细淋巴管盲端与单向瓣膜', 'Fig. 3-12: Blind-Ended Lymphatic Capillary & One-Way Valves')}
                </text>

                {valveMode === 'forward' ? (
                  <g>
                    {/* Tissue fluid entering through overlapping endothelial flaps */}
                    <path id="lv-in-top" d="M 235 315 Q 245 385 275 450" fill="none" stroke="none" />
                    <path id="lv-in-bot" d="M 325 685 Q 335 615 365 550" fill="none" stroke="none" />
                    <path id="lv-main-fwd" d="M 140 500 L 935 500" fill="none" stroke="none" />
                    {[0, -0.7, -1.4].map((b, i) => (
                      <g key={i}>
                        <circle r="13" fill="#14B8A6" filter="url(#lymValveGlow)">
                          <animateMotion dur="1.7s" begin={`${b}s`} repeatCount="indefinite">
                            <mpath href="#lv-in-top" />
                          </animateMotion>
                        </circle>
                        <circle r="13" fill="#14B8A6" filter="url(#lymValveGlow)">
                          <animateMotion dur="1.7s" begin={`${b - 0.3}s`} repeatCount="indefinite">
                            <mpath href="#lv-in-bot" />
                          </animateMotion>
                        </circle>
                        <circle r="15" fill="#0D9488" filter="url(#lymValveGlow)">
                          <animateMotion dur="2.3s" begin={`${b}s`} repeatCount="indefinite">
                            <mpath href="#lv-main-fwd" />
                          </animateMotion>
                        </circle>
                      </g>
                    ))}
                    <rect
                      x={lang === 'en' ? 24 : 36}
                      y="790"
                      width={lang === 'en' ? 430 : 380}
                      height="54"
                      rx="12"
                      fill="#0F766E"
                    />
                    <text
                      x={lang === 'en' ? 239 : 226}
                      y="826"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={lang === 'en' ? 21 : 26}
                      fontWeight="bold"
                    >
                      {t('盲端（内皮细胞缝隙渗入）', 'Blind End (Fluid Enters via Gaps)')}
                    </text>
                    <rect
                      x={lang === 'en' ? 480 : 495}
                      y="790"
                      width={lang === 'en' ? 496 : 465}
                      height="54"
                      rx="12"
                      fill="#0D9488"
                    />
                    <text
                      x={lang === 'en' ? 728 : 727}
                      y="826"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={lang === 'en' ? 21 : 26}
                      fontWeight="bold"
                    >
                      {t('瓣膜开放 → 淋巴液单向汇流', 'Valves Open → One-Way Lymph Flow')}
                    </text>
                  </g>
                ) : (
                  <g>
                    {/* Closed valve barriers centered on the two pocket valves */}
                    <line x1="622" y1="435" x2="622" y2="565" stroke="#E11D48" strokeWidth="12" strokeLinecap="round" />
                    <line x1="822" y1="435" x2="822" y2="565" stroke="#E11D48" strokeWidth="12" strokeLinecap="round" />
                    <path id="lv-back-blk" d="M 940 500 L 838 500 L 858 500" fill="none" stroke="none" />
                    {[0, -0.65].map((b, i) => (
                      <circle key={i} r="15" fill="#E11D48" filter="url(#lymValveGlow)">
                        <animateMotion dur="1.3s" begin={`${b}s`} repeatCount="indefinite">
                          <mpath href="#lv-back-blk" />
                        </animateMotion>
                      </circle>
                    ))}
                    <rect
                      x={lang === 'en' ? 75 : 150}
                      y="790"
                      width={lang === 'en' ? 850 : 700}
                      height="56"
                      rx="12"
                      fill="#BE123C"
                    />
                    <text
                      x="500"
                      y="827"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={lang === 'en' ? 22 : 26}
                      fontWeight="bold"
                    >
                      {t('单向瓣膜受反向压力紧闭，彻底阻止淋巴液倒流！', 'One-Way Valves Snap Shut to Prevent Backflow of Lymph!')}
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3 text-[18px] text-slate-700">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4">
              <strong className="text-[#0D9488] flex items-center gap-1.5">
                <Droplet className="h-5 w-5" />
                <span>{t('淋巴液（Lymph）的来源与成分', 'Origin & Composition of Lymph')}</span>
              </strong>
              <p className="mt-1.5 text-base sm:text-[17px]">
                {lang === 'zh' ? (
                  <>
                    组织液进入毛细淋巴管后即成为<strong>淋巴液</strong>，呈透明或略带淡黄色。包含：<strong>水、蛋白质、脂类、白细胞和其他细胞碎片</strong>（<strong>不含红细胞</strong>）。
                  </>
                ) : (
                  <>
                    Once tissue fluid enters lymphatic capillaries, it is called <strong>lymph</strong> — a clear or pale-yellow fluid containing <strong>water, dissolved proteins, lipids, white blood cells (lymphocytes), and cell debris</strong> (with <strong>no red blood cells</strong>).
                  </>
                )}
              </p>
            </div>
            <div
              className={`rounded-xl border p-4 text-base sm:text-[17px] transition ${
                valveMode === 'backflow'
                  ? 'border-rose-300 bg-rose-50/70'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <strong>{t('防倒流机制：', 'Anti-Backflow Mechanism: ')}</strong>
              {valveMode === 'forward'
                ? t(
                    '淋巴管内壁具有单向瓣膜结构，当液体顺向推进时瓣膜向内敞开，确保淋巴液顺畅汇向心脏方向。',
                    'Lymphatic vessels contain one-way valves along their inner walls. When lymph is pushed forward, the valves open smoothly to allow unidirectional flow towards the heart.'
                  )
                : t(
                    '当体位变化或压力反向时，口袋状的半月形瓣膜立即合拢紧闭，彻底阻止淋巴液倒流回组织间隙！',
                    'When posture shifts or pressure reverses, the pocket-shaped semilunar valves snap shut immediately, preventing backflow of lymph into the tissue spaces!'
                  )}
            </div>
          </div>
        </div>
      </StepReveal>

      {/* STEP 3: Material Exchange Logistics Animation (High-res Base + SVG Overlay) */}
      <StepReveal step={3} accentColor="#0D9488">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('3. 血液与细胞间的物质交换（“物流系统”）', '3. Material Exchange Between Blood & Cells ("Logistics System")')}
          </h2>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-sm font-bold">
            {[
              { id: 'nutrition' as const, label: t('① 营养派送', '① Nutrient Delivery') },
              { id: 'waste' as const, label: t('② 废物回流', '② Waste Return') },
              { id: 'lipid' as const, label: t('③ 脂类与余液回收', '③ Lipid & Fluid Drainage') },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setExchangeMode(m.id)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  exchangeMode === m.id ? 'bg-[#0D9488] text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 mb-4">
          <div className="relative aspect-square w-full max-w-[540px] mx-auto overflow-hidden rounded-xl bg-white">
            <img
              src="./images/tissue-exchange.png"
              alt={t('毛细血管、组织液与毛细淋巴管物质交换图', 'Material exchange among blood capillary, tissue fluid, and lymphatic capillary')}
              className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
            />
            <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
              <defs>
                <filter id="exchangeGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="7" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <marker id="exNutArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#16A34A" />
                </marker>
                <marker id="exWstArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#2563EB" />
                </marker>
                <marker id="exCapArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#0284C7" />
                </marker>
                <marker id="exLymArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#0D9488" />
                </marker>
                <marker id="exLipArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#D97706" />
                </marker>
              </defs>

              {/* Top Label: Blood Capillary */}
              <rect
                x={lang === 'en' ? 60 : 85}
                y="78"
                width={lang === 'en' ? 450 : 380}
                height="46"
                rx="12"
                fill="#FFF1F2"
                stroke="#E11D48"
                strokeWidth="2.5"
              />
              <text
                x={lang === 'en' ? 285 : 275}
                y="108"
                textAnchor="middle"
                fill="#9F1239"
                fontSize={lang === 'en' ? 21 : 24}
                fontWeight="bold"
              >
                {t('毛细血管（血浆：运输车辆）', 'Blood Capillary (Plasma: Transport)')}
              </text>

              {/* Middle Label: Tissue Fluid */}
              <rect
                x={lang === 'en' ? 68 : 92}
                y="395"
                width={lang === 'en' ? 420 : 390}
                height="78"
                rx="14"
                fill="#FFFFFF"
                fillOpacity="0.92"
                stroke="#0D9488"
                strokeWidth="2.5"
              />
              <text
                x={lang === 'en' ? 278 : 287}
                y="427"
                textAnchor="middle"
                fill="#0F766E"
                fontSize={lang === 'en' ? 21 : 24}
                fontWeight="bold"
              >
                {t('组织液（配送中心）', 'Tissue Fluid (Distribution Hub)')}
              </text>
              <text
                x={lang === 'en' ? 278 : 287}
                y="458"
                textAnchor="middle"
                fill="#0F766E"
                fontSize={lang === 'en' ? 18 : 19}
                fontWeight="600"
              >
                {t('似血浆，蛋白质较低，不含红细胞', 'Like plasma, less protein, no RBCs')}
              </text>

              {/* Right Label: Lymphatic Capillary */}
              <rect
                x={lang === 'en' ? 560 : 612}
                y="366"
                width={lang === 'en' ? 400 : 246}
                height="46"
                rx="12"
                fill="#0D9488"
              />
              <text
                x={lang === 'en' ? 760 : 735}
                y="396"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={lang === 'en' ? 20 : 23}
                fontWeight="bold"
              >
                {t('毛细淋巴管（盲端）', 'Lymphatic Capillary (Blind-Ended)')}
              </text>

              {/* Bottom Label: Tissue Cells */}
              <rect
                x="275"
                y="886"
                width="450"
                height="46"
                rx="12"
                fill="#FEF3C7"
                stroke="#D97706"
                strokeWidth="2.5"
              />
              <text
                x="500"
                y="916"
                textAnchor="middle"
                fill="#92400E"
                fontSize={lang === 'en' ? 22 : 24}
                fontWeight="bold"
              >
                {t('组织细胞（最终收货地）', 'Tissue Cells (Final Destination)')}
              </text>

              {/* Mode 1: Nutrition Delivery */}
              {exchangeMode === 'nutrition' && (
                <g>
                  <path
                    id="ex-nut-1"
                    d="M 180 310 L 180 645"
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="4.5"
                    strokeDasharray="10 7"
                    opacity="0.75"
                    markerEnd="url(#exNutArrow)"
                  />
                  <path
                    id="ex-nut-2"
                    d="M 500 310 L 500 645"
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="4.5"
                    strokeDasharray="10 7"
                    opacity="0.75"
                    markerEnd="url(#exNutArrow)"
                  />
                  {[0, -0.7, -1.4].map((b, i) => (
                    <g key={i}>
                      <circle r="11" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" filter="url(#exchangeGlow)">
                        <animateMotion dur="2s" begin={`${b}s`} repeatCount="indefinite">
                          <mpath href="#ex-nut-1" />
                        </animateMotion>
                      </circle>
                      <circle r="11" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" filter="url(#exchangeGlow)">
                        <animateMotion dur="2s" begin={`${b - 0.3}s`} repeatCount="indefinite">
                          <mpath href="#ex-nut-2" />
                        </animateMotion>
                      </circle>
                    </g>
                  ))}
                  <rect
                    x={lang === 'en' ? 90 : 135}
                    y="568"
                    width={lang === 'en' ? 550 : 440}
                    height="44"
                    rx="12"
                    fill="#16A34A"
                  />
                  <text
                    x={lang === 'en' ? 365 : 355}
                    y="597"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={lang === 'en' ? 20 : 22}
                    fontWeight="bold"
                  >
                    {t('葡萄糖、氨基酸、O₂ → 扩散入细胞', 'Glucose, Amino Acids, O₂ → Diffuse into Cells')}
                  </text>
                </g>
              )}

              {/* Mode 2: Waste Return */}
              {exchangeMode === 'waste' && (
                <g>
                  <path
                    id="ex-wst-1"
                    d="M 335 655 L 335 320"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="4.5"
                    strokeDasharray="10 7"
                    opacity="0.75"
                    markerEnd="url(#exWstArrow)"
                  />
                  <path
                    id="ex-wst-2"
                    d="M 665 655 L 665 320"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="4.5"
                    strokeDasharray="10 7"
                    opacity="0.75"
                    markerEnd="url(#exWstArrow)"
                  />
                  {[0, -0.7, -1.4].map((b, i) => (
                    <g key={i}>
                      <circle r="11" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" filter="url(#exchangeGlow)">
                        <animateMotion dur="2s" begin={`${b}s`} repeatCount="indefinite">
                          <mpath href="#ex-wst-1" />
                        </animateMotion>
                      </circle>
                      <circle r="11" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="2" filter="url(#exchangeGlow)">
                        <animateMotion dur="2s" begin={`${b - 0.3}s`} repeatCount="indefinite">
                          <mpath href="#ex-wst-2" />
                        </animateMotion>
                      </circle>
                    </g>
                  ))}
                  <rect
                    x={lang === 'en' ? 80 : 135}
                    y="568"
                    width={lang === 'en' ? 570 : 440}
                    height="44"
                    rx="12"
                    fill="#2563EB"
                  />
                  <text
                    x={lang === 'en' ? 365 : 355}
                    y="597"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={lang === 'en' ? 20 : 22}
                    fontWeight="bold"
                  >
                    {t('CO₂、尿素 → 经组织液回渗毛细血管', 'CO₂, Urea → Return to Capillary via Tissue Fluid')}
                  </text>
                </g>
              )}

              {/* Mode 3: Tissue Fluid Returns to BOTH Blood Capillary (~90%) & Lymphatic Capillary (~10% + Lipids) */}
              {exchangeMode === 'lipid' && (
                <g>
                  {/* From Tissue Fluid box UP into Blood Capillary */}
                  <path
                    id="ex-rec-cap-1"
                    d="M 275 395 Q 320 340 420 272"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="4.5"
                    strokeDasharray="10 7"
                    markerEnd="url(#exCapArrow)"
                    opacity="0.7"
                  />
                  <path
                    id="ex-rec-cap-2"
                    d="M 418 395 Q 535 335 688 272"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="4.5"
                    strokeDasharray="10 7"
                    markerEnd="url(#exCapArrow)"
                    opacity="0.7"
                  />
                  {/* From Tissue Fluid box RIGHT into Blind-ended Lymphatic Capillary */}
                  <path
                    id="ex-rec-lym-1"
                    d="M 482 435 Q 528 475 585 492 L 900 492"
                    fill="none"
                    stroke="#0D9488"
                    strokeWidth="4.5"
                    strokeDasharray="10 7"
                    markerEnd="url(#exLymArrow)"
                    opacity="0.75"
                  />
                  <path
                    id="ex-rec-lym-2"
                    d="M 465 473 Q 515 510 585 508 L 900 508"
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="4.5"
                    strokeDasharray="10 7"
                    markerEnd="url(#exLipArrow)"
                    opacity="0.75"
                  />

                  {[0, -0.7, -1.4].map((b, i) => (
                    <g key={i}>
                      <circle r="11" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" filter="url(#exchangeGlow)">
                        <animateMotion dur="1.9s" begin={`${b}s`} repeatCount="indefinite">
                          <mpath href="#ex-rec-cap-1" />
                        </animateMotion>
                      </circle>
                      <circle r="11" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" filter="url(#exchangeGlow)">
                        <animateMotion dur="2.1s" begin={`${b - 0.3}s`} repeatCount="indefinite">
                          <mpath href="#ex-rec-cap-2" />
                        </animateMotion>
                      </circle>
                      <circle r="11" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" filter="url(#exchangeGlow)">
                        <animateMotion dur="2.1s" begin={`${b - 0.15}s`} repeatCount="indefinite">
                          <mpath href="#ex-rec-lym-1" />
                        </animateMotion>
                      </circle>
                      <circle r="10.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" filter="url(#exchangeGlow)">
                        <animateMotion dur="2.3s" begin={`${b - 0.45}s`} repeatCount="indefinite">
                          <mpath href="#ex-rec-lym-2" />
                        </animateMotion>
                      </circle>
                    </g>
                  ))}

                  <rect
                    x={lang === 'en' ? 30 : 65}
                    y="568"
                    width={lang === 'en' ? 670 : 540}
                    height="44"
                    rx="12"
                    fill="#0F766E"
                  />
                  <text
                    x={lang === 'en' ? 365 : 335}
                    y="597"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={lang === 'en' ? 19 : 20}
                    fontWeight="bold"
                  >
                    {t(
                      '大部分组织液回流毛细血管 · 余液与脂类入毛细淋巴管',
                      'Most Fluid → Blood Capillary · Excess & Lipids → Lymphatic'
                    )}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-base">
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 flex items-start gap-2.5">
            <Truck className="h-5 w-5 text-[#E11D48] shrink-0 mt-0.5" />
            <div>
              <strong>{t('血液 = 运输车辆', 'Blood = Transport Vehicle')}</strong>
              <p className="text-sm text-slate-600">
                {t('快速长距离运送物质到达组织毛细血管。', 'Rapidly carries substances over long distances to tissue capillaries.')}
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 flex items-start gap-2.5">
            <ArrowRightLeft className="h-5 w-5 text-[#0D9488] shrink-0 mt-0.5" />
            <div>
              <strong>{t('组织液 = 配送中心', 'Tissue Fluid = Distribution Hub')}</strong>
              <p className="text-sm text-slate-600">
                {t('血液与细胞交换的中间媒介（不含红细胞）。', 'Intermediate exchange medium between blood and cells (no RBCs).')}
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 text-sm sm:text-base text-slate-700">
            <strong className="text-[#D97706]">{t('组织细胞 = 收货地：', 'Tissue Cells = Destination: ')}</strong>
            {t('吸收养分与 O₂，释放 CO₂ 与尿素等废物。', 'Absorb nutrients and O₂; release CO₂, urea, and metabolic wastes.')}
          </div>
        </div>

        <div className="mt-5">
          <QuizCard
            title={t('3.1 / 3.3.1 学习检测（2 题）', '3.1 / 3.3.1 Checkpoint Quiz (2 Questions)')}
            questions={[
              {
                id: 'lq1',
                question: t(
                  '试说明营养物质在血液循环系统中主要的运输方式。',
                  'Describe the main ways nutrients and respiratory gases are transported in the blood circulatory system.'
                ),
                structuredAnswer: {
                  framework: 'concept',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            血液循环系统主要通过<Kw>溶解运输</Kw>与<Kw>结合运输</Kw>两种方式运送营养物质与呼吸气体。
                          </>
                        ) : (
                          <>
                            The blood circulatory system transports nutrients and respiratory gases mainly via two modes:{' '}
                            <Kw>dissolved in blood plasma</Kw> and <Kw>bound transport</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            葡萄糖、氨基酸、矿物盐等水溶性营养物质直接溶解在<Kw>血浆</Kw>中随血流运输；氧气则与红细胞中的
                            <Kw>血红蛋白</Kw>结合进行运输。
                          </>
                        ) : (
                          <>
                            Water-soluble nutrients such as <Kw>glucose</Kw>, <Kw>amino acids</Kw>, and{' '}
                            <Kw>mineral salts</Kw> dissolve directly in <Kw>blood plasma</Kw>, whereas <Kw>oxygen</Kw>{' '}
                            binds to <Kw>haemoglobin</Kw> inside <Kw>red blood cells</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            此外，不溶于水的<Kw>脂类</Kw>先进入小肠绒毛的<Kw>毛细淋巴管</Kw>，再经<Kw>胸导管</Kw>
                            汇入血液循环，共同确保各类物质高效送达全身。
                          </>
                        ) : (
                          <>
                            In addition, water-insoluble <Kw>lipids</Kw> first enter <Kw>lacteals</Kw> (lymphatic
                            capillaries) before returning to the bloodstream via the <Kw>thoracic duct</Kw>, ensuring all
                            nutrients reach body cells efficiently.
                          </>
                        ),
                    },
                  ],
                },
              },
              {
                id: 'lq2',
                question: t(
                  '营养物质是如何从血液输送到细胞中的？这个过程中涉及哪些步骤和中间环节？',
                  'How are nutrients delivered from the blood to body cells? What intermediate medium and steps are involved?'
                ),
                structuredAnswer: {
                  framework: 'concept',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            营养物质从血液送入细胞需以<Kw>组织液</Kw>（细胞间隙液）作为中间交换媒介。
                          </>
                        ) : (
                          <>
                            Delivery of nutrients from blood to body cells requires <Kw>tissue fluid</Kw> (interstitial
                            fluid) as the intermediate exchange medium.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            营养物质先随血液流经<Kw>毛细血管</Kw>，从<Kw>血浆</Kw>透过<Kw>毛细血管壁</Kw>
                            渗出进入细胞周围的<Kw>组织液</Kw>。
                          </>
                        ) : (
                          <>
                            Nutrients first travel in blood to <Kw>blood capillaries</Kw> and filter out of{' '}
                            <Kw>blood plasma</Kw> across the <Kw>capillary wall</Kw> into the surrounding{' '}
                            <Kw>tissue fluid</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            随后，这些营养物质通过<Kw>扩散作用</Kw>穿过<Kw>细胞膜</Kw>进入<Kw>组织细胞</Kw>
                            内部，供细胞代谢利用。
                          </>
                        ) : (
                          <>
                            They then enter the <Kw>tissue cells</Kw> by <Kw>diffusion</Kw> across the{' '}
                            <Kw>cell membrane</Kw> to support cellular metabolism.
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

      {/* STEP 4: Connection Between Lymphatic & Blood Circulation (Interactive Diagram + SVG) */}
      <StepReveal step={4} accentColor="#0D9488">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('4. 淋巴循环与血液循环的关联（3.3.2）', '4. Link Between Lymphatic & Blood Circulation (3.3.2)')}
          </h2>
          <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-50 p-1 text-sm font-bold gap-1">
            {[
              { id: 'all' as const, label: t('全程联动', 'Full Flow') },
              { id: 'filter' as const, label: t('① 血浆渗出', '① Plasma Filtration') },
              { id: 'lymph' as const, label: t('② 淋巴单向回收', '② One-Way Lymph Drainage') },
              { id: 'merge' as const, label: t('③ 汇入锁骨下静脉', '③ Into Subclavian Vein') },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setLinkStage(st.id)}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  linkStage === st.id ? 'bg-[#0D9488] text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative aspect-square w-full max-w-[460px] mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src="./images/lymph-blood-link.png"
                alt={t('血液循环与淋巴循环关联途径图', 'Diagram showing the connection between blood and lymphatic circulation')}
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                <defs>
                  <filter id="linkGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="7" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Top Banner */}
                <rect
                  x={lang === 'en' ? 40 : 130}
                  y="14"
                  width={lang === 'en' ? 920 : 740}
                  height="46"
                  rx="12"
                  fill="#0F766E"
                />
                <text
                  x="500"
                  y="45"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={lang === 'en' ? 21 : 24}
                  fontWeight="bold"
                >
                  {t(
                    '血浆 → 组织液 → 淋巴液 → 胸导管 → 锁骨下静脉回归血液',
                    'Plasma → Tissue Fluid → Lymph → Thoracic Duct → Subclavian Vein'
                  )}
                </text>

                {/* Animated Paths matching lymph-blood-link.png */}
                {/* Closed Blood Loop */}
                <path
                  id="lb-art"
                  d="M 472 378 Q 468 282 555 250 Q 722 285 762 395 Q 768 575 755 748"
                  fill="none"
                  stroke="#FDA4AF"
                  strokeWidth="5"
                  strokeDasharray="10 8"
                  opacity={linkStage === 'lymph' ? 0.25 : 0.75}
                />
                <path
                  id="lb-cap"
                  d="M 755 748 Q 635 778 500 782 Q 365 778 245 748"
                  fill="none"
                  stroke="#C084FC"
                  strokeWidth="5"
                  strokeDasharray="10 8"
                  opacity={linkStage === 'lymph' ? 0.3 : 0.75}
                />
                <path
                  id="lb-vein"
                  d="M 245 748 Q 232 575 236 390 Q 262 255 345 224 Q 392 265 398 345"
                  fill="none"
                  stroke="#93C5FD"
                  strokeWidth="5"
                  strokeDasharray="10 8"
                  opacity={linkStage === 'lymph' ? 0.35 : 0.75}
                />

                {/* One-Way Lymphatic Drainage into Left Subclavian Vein (352, 220) */}
                <path
                  id="lb-lymph"
                  d="M 488 765 Q 555 762 602 740 Q 618 635 622 505 Q 620 335 605 205 Q 495 165 352 220"
                  fill="none"
                  stroke="#5EEAD4"
                  strokeWidth="6"
                  strokeDasharray="12 8"
                  opacity={linkStage === 'filter' ? 0.35 : 0.85}
                />
                <path
                  id="lb-merge-in"
                  d="M 352 220 Q 392 265 398 345"
                  fill="none"
                  stroke="none"
                />

                {/* Stage Highlight Rings */}
                {linkStage === 'filter' && (
                  <ellipse
                    cx="500"
                    cy="795"
                    rx="300"
                    ry="95"
                    fill="none"
                    stroke="#0D9488"
                    strokeWidth="6"
                    strokeDasharray="14 8"
                    className="animate-pulse"
                  />
                )}
                {linkStage === 'lymph' && (
                  <g>
                    <circle cx="620" cy="610" r="42" fill="none" stroke="#F59E0B" strokeWidth="5" strokeDasharray="10 6" />
                    <circle cx="622" cy="465" r="42" fill="none" stroke="#F59E0B" strokeWidth="5" strokeDasharray="10 6" />
                  </g>
                )}
                {linkStage === 'merge' && (
                  <circle
                    cx="352"
                    cy="220"
                    r="42"
                    fill="#14B8A6"
                    fillOpacity="0.22"
                    stroke="#F59E0B"
                    strokeWidth="6"
                    className="animate-pulse"
                  />
                )}

                {/* Flowing Particles */}
                {[0, -0.9, -1.8].map((b, i) => (
                  <g key={`lbp-${i}`}>
                    <circle r="10.5" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#linkGlow)">
                      <animateMotion dur="2.7s" begin={`${b}s`} repeatCount="indefinite">
                        <mpath href="#lb-art" />
                      </animateMotion>
                    </circle>
                    <circle r="10" fill="#9333EA" stroke="#FFFFFF" strokeWidth="2" filter="url(#linkGlow)">
                      <animateMotion dur="2.2s" begin={`${b - 0.3}s`} repeatCount="indefinite">
                        <mpath href="#lb-cap" />
                      </animateMotion>
                    </circle>
                    <circle r="10.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#linkGlow)">
                      <animateMotion dur="2.7s" begin={`${b - 0.5}s`} repeatCount="indefinite">
                        <mpath href="#lb-vein" />
                      </animateMotion>
                    </circle>
                    <circle r="11.5" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#linkGlow)">
                      <animateMotion dur="2.9s" begin={`${b - 0.2}s`} repeatCount="indefinite">
                        <mpath href="#lb-lymph" />
                      </animateMotion>
                    </circle>
                    <circle r="10.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" filter="url(#linkGlow)">
                      <animateMotion dur="1.4s" begin={`${b}s`} repeatCount="indefinite">
                        <mpath href="#lb-merge-in" />
                      </animateMotion>
                    </circle>
                  </g>
                ))}

                {/* Clean Non-Overlapping Labels */}
                <line x1="258" y1="128" x2="348" y2="210" stroke="#0F766E" strokeWidth="2.5" strokeDasharray="5 4" />
                <circle cx="348" cy="210" r="5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2" />
                <rect
                  x={lang === 'en' ? 24 : 38}
                  y="88"
                  width={lang === 'en' ? 260 : 236}
                  height="44"
                  rx="10"
                  fill="#0D9488"
                />
                <text
                  x={lang === 'en' ? 154 : 156}
                  y="117"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={lang === 'en' ? 19 : 20}
                  fontWeight="bold"
                >
                  {t('汇入锁骨下静脉', 'Into Subclavian Vein')}
                </text>

                <line x1="695" y1="165" x2="585" y2="188" stroke="#0F766E" strokeWidth="2.5" strokeDasharray="5 4" />
                <circle cx="585" cy="188" r="5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2" />
                <rect
                  x={lang === 'en' ? 688 : 692}
                  y="142"
                  width={lang === 'en' ? 270 : 186}
                  height="42"
                  rx="10"
                  fill="#FFFFFF"
                  stroke="#0D9488"
                  strokeWidth="2.5"
                />
                <text
                  x={lang === 'en' ? 823 : 785}
                  y="170"
                  textAnchor="middle"
                  fill="#0F766E"
                  fontSize={lang === 'en' ? 18 : 20}
                  fontWeight="bold"
                >
                  {t('胸导管（最大）', 'Thoracic Duct (Largest)')}
                </text>

                <line x1="176" y1="535" x2="232" y2="535" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 4" />
                <circle cx="232" cy="535" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                <rect
                  x={lang === 'en' ? 18 : 26}
                  y="514"
                  width={lang === 'en' ? 164 : 150}
                  height="42"
                  rx="10"
                  fill="#FFFFFF"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                />
                <text
                  x={lang === 'en' ? 100 : 101}
                  y="542"
                  textAnchor="middle"
                  fill="#1E40AF"
                  fontSize={lang === 'en' ? 19 : 20}
                  fontWeight="bold"
                >
                  {t('静脉回心', 'Vein to Heart')}
                </text>

                <line x1="816" y1="535" x2="768" y2="535" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                <circle cx="768" cy="535" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                <rect
                  x="816"
                  y="514"
                  width="156"
                  height="42"
                  rx="10"
                  fill="#FFFFFF"
                  stroke="#E11D48"
                  strokeWidth="2.5"
                />
                <text
                  x="894"
                  y="542"
                  textAnchor="middle"
                  fill="#9F1239"
                  fontSize={lang === 'en' ? 19 : 20}
                  fontWeight="bold"
                >
                  {t('动脉离心', 'Artery Away')}
                </text>

                <line x1="472" y1="610" x2="600" y2="610" stroke="#0F766E" strokeWidth="2.5" strokeDasharray="5 4" />
                <circle cx="600" cy="610" r="5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2" />
                <rect
                  x={lang === 'en' ? 320 : 342}
                  y="589"
                  width={lang === 'en' ? 154 : 132}
                  height="40"
                  rx="10"
                  fill="#FFFFFF"
                  stroke="#0D9488"
                  strokeWidth="2.5"
                />
                <text
                  x={lang === 'en' ? 397 : 408}
                  y="616"
                  textAnchor="middle"
                  fill="#0F766E"
                  fontSize={lang === 'en' ? 18 : 19}
                  fontWeight="bold"
                >
                  {t('淋巴结', 'Lymph Nodes')}
                </text>

                <rect
                  x={lang === 'en' ? 50 : 255}
                  y="928"
                  width={lang === 'en' ? 900 : 490}
                  height="44"
                  rx="12"
                  fill="#0F172A"
                  fillOpacity="0.9"
                />
                <text
                  x="500"
                  y="957"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={lang === 'en' ? 20 : 21}
                  fontWeight="bold"
                >
                  {t(
                    '毛细淋巴管盲端回收多余组织液 · 维持体液平衡',
                    'Blind-Ended Capillaries Drain Excess Tissue Fluid · Fluid Balance'
                  )}
                </text>
              </svg>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3 text-base sm:text-[17px]">
            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-slate-800 space-y-2">
              <p>
                {lang === 'zh' ? (
                  <>
                    毛细淋巴管内的淋巴液会汇集进入较大的淋巴管，最终汇入人体内直径最大的淋巴管——<strong>胸导管（thoracic duct）</strong>，并在颈部附近<strong>汇入锁骨下静脉</strong>，重新回到血液循环系统中。
                  </>
                ) : (
                  <>
                    Lymph from lymphatic capillaries merges into larger lymphatic vessels and finally empties into the largest lymphatic vessel — the <strong>thoracic duct</strong> (and the <strong>right lymphatic duct</strong> on the upper right side) — draining into the <strong>subclavian vein</strong> near the neck to rejoin the bloodstream.
                  </>
                )}
              </p>
              <div className="rounded-xl bg-white border border-teal-200 px-3.5 py-2.5 text-center font-bold text-slate-800">
                <span className="text-[#E11D48]">{t('血浆', 'Plasma')}</span> ⇄{' '}
                <span className="text-[#D97706]">{t('组织液', 'Tissue Fluid')}</span> →{' '}
                <span className="text-[#0D9488]">{t('淋巴液（胸导管）', 'Lymph (Thoracic Duct)')}</span> →{' '}
                <span className="text-[#2563EB]">{t('锁骨下静脉', 'Subclavian Vein')}</span> →{' '}
                <span className="text-[#E11D48]">{t('血浆', 'Plasma')}</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setLinkStage('lymph')}
                className={`text-left rounded-xl border p-4 transition ${
                  linkStage === 'lymph' ? 'border-[#0D9488] bg-teal-50 shadow-xs' : 'bg-white border-teal-200 hover:bg-teal-50/40'
                }`}
              >
                <strong className="text-[#0D9488]">{t('单向流动特性：', 'One-Way Flow: ')}</strong>
                <div className="mt-1 text-slate-700 text-sm sm:text-base">
                  {lang === 'zh' ? (
                    <>
                      淋巴循环不像血液循环那样在封闭环路中持续打圈，而是从盲端<strong>单向</strong>收集组织液并送回静脉。
                    </>
                  ) : (
                    <>
                      Unlike the closed loop of blood circulation, lymph flows <strong>unidirectionally</strong> from blind-ended capillaries back into the veins.
                    </>
                  )}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setLinkStage('filter')}
                className={`text-left rounded-xl border p-4 transition ${
                  linkStage === 'filter' ? 'border-[#0D9488] bg-teal-50 shadow-xs' : 'bg-white border-teal-200 hover:bg-teal-50/40'
                }`}
              >
                <strong className="text-[#0D9488]">{t('体液平衡作用：', 'Fluid Balance & Preventing Oedema: ')}</strong>
                <div className="mt-1 text-slate-700 text-sm sm:text-base">
                  {t(
                    '回收血浆渗出形成的多余组织液及脂类大分子，防止组织水肿，维持血容量与体液成分稳定。',
                    'Returns excess tissue fluid and large lipid molecules to the blood, preventing tissue swelling (oedema) and maintaining stable blood volume.'
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <ThinkCard
            title={t('3.3.2 动动脑（淋巴循环的动力）', '3.3.2 Think & Reflect (Driving Force of Lymph Flow)')}
            items={[
              {
                id: 'lymph-think-1',
                question: t(
                  '淋巴循环的动力来源是心脏吗？为什么？',
                  'Is the heart the direct driving force behind lymphatic circulation? Why or why not?'
                ),
                structuredAnswer: {
                  framework: 'claim',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            <Kw>不是</Kw>，心脏不是淋巴循环的直接动力来源。
                          </>
                        ) : (
                          <>
                            <Kw>No</Kw>, the heart is not the direct driving force behind lymphatic circulation.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            淋巴管不像动脉那样直接连接心脏，因此心脏收缩产生的泵血压力无法直接推动<Kw>毛细淋巴管</Kw>
                            内的淋巴液。
                          </>
                        ) : (
                          <>
                            Unlike arteries, lymphatic vessels are not directly connected to the heart, so cardiac pumping
                            pressure cannot directly propel lymph inside <Kw>lymphatic capillaries</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            淋巴液主要依靠周围<Kw>骨骼肌收缩</Kw>的挤压、呼吸运动造成的<Kw>胸腔负压</Kw>以及淋巴管内
                            <Kw>单向瓣膜</Kw>的防倒流作用，才能单向流动并汇回静脉。
                          </>
                        ) : (
                          <>
                            Instead, lymph is propelled unidirectionally back into the veins mainly by the{' '}
                            <Kw>contraction of skeletal muscles</Kw>, <Kw>negative pressure in the thorax</Kw> during
                            breathing, and <Kw>one-way valves</Kw> inside lymphatic vessels that <Kw>prevent backflow</Kw>.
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

      {/* STEP 5: Immune Defense & Major Lymph Node Locations (3.3.3) */}
      <StepReveal step={5} accentColor="#0D9488">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('5. 淋巴循环的免疫防御功能（3.3.3）', '5. Immune Defence Function of the Lymphatic System (3.3.3)')}
          </h2>
          <button
            type="button"
            onClick={() => setSimulateDefense((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm sm:text-base font-bold border transition ${
              simulateDefense
                ? 'bg-[#0D9488] text-white border-[#0D9488] shadow-xs'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>
              {simulateDefense
                ? t('暂停病菌拦截演示', 'Pause Pathogen Interception')
                : t('模拟病菌入侵拦截', 'Simulate Pathogen Interception')}
            </span>
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative aspect-square w-full max-w-[440px] mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src="./images/lymph-immune-map.png"
                alt={t(
                  '人体淋巴结与免疫器官分布图（颈部、腋窝、腹股沟、扁桃体、脾脏）',
                  'Distribution of human lymph nodes and lymphoid organs (cervical, axillary, inguinal, tonsils, spleen)'
                )}
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                <defs>
                  <filter id="immuneGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <rect
                  x={lang === 'en' ? 40 : 135}
                  y="14"
                  width={lang === 'en' ? 920 : 730}
                  height="46"
                  rx="12"
                  fill="#0F766E"
                />
                <text
                  x="500"
                  y="45"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={lang === 'en' ? 21 : 24}
                  fontWeight="bold"
                >
                  {t(
                    '人体免疫哨兵：颈部 · 腋窝 · 腹股沟淋巴结及淋巴器官',
                    'Immune Sentinels: Cervical · Axillary · Inguinal Nodes & Organs'
                  )}
                </text>

                {/* Active Pathogen Interception Simulation along lymphatic vessels into selected nodes */}
                {simulateDefense && (
                  <g>
                    {activeSite.attackPaths.map((d, pIdx) => (
                      <g key={`att-${selectedImmuneSite}-${pIdx}`}>
                        <path
                          id={`imm-att-${pIdx}`}
                          d={d}
                          fill="none"
                          stroke="#E11D48"
                          strokeWidth="4"
                          strokeDasharray="8 6"
                          opacity="0.7"
                        />
                        {[0, -0.9].map((b, i) => (
                          <g key={`pathogen-${i}`} filter="url(#immuneGlow)">
                            <circle r="11" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2.5" />
                            <animateMotion dur="1.8s" begin={`${b - pIdx * 0.3}s`} repeatCount="indefinite">
                              <mpath href={`#imm-att-${pIdx}`} />
                            </animateMotion>
                          </g>
                        ))}
                      </g>
                    ))}
                  </g>
                )}

                {/* Clickable Bilateral Hotspots + Leader Lines for all 5 Immune Sites */}
                {(Object.keys(IMMUNE_SITE_INFO) as ImmuneSiteId[]).map((siteId) => {
                  const info = IMMUNE_SITE_INFO[siteId];
                  const isActive = selectedImmuneSite === siteId;
                  const isRightSide = info.badgeX > 500;
                  const lineStartX = isRightSide ? info.badgeX : info.badgeX + 236;
                  const lineStartY = info.badgeY + 22;
                  // Pick nearest bilateral target coordinate for crisp leader line
                  const target = isRightSide ? info.coords[info.coords.length - 1] : info.coords[0];

                  return (
                    <g
                      key={siteId}
                      onClick={() => setSelectedImmuneSite(siteId)}
                      className="cursor-pointer"
                    >
                      {info.coords.map(([cx, cy], cIdx) => (
                        <g key={cIdx}>
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isActive ? '34' : '22'}
                            fill={isActive ? '#14B8A6' : 'transparent'}
                            fillOpacity={0.22}
                            stroke={isActive ? '#0F766E' : '#0D9488'}
                            strokeOpacity={isActive ? 1 : 0.45}
                            strokeWidth={isActive ? '4.5' : '2'}
                            className={isActive ? 'animate-pulse' : ''}
                          />
                        </g>
                      ))}

                      <line
                        x1={lineStartX}
                        y1={lineStartY}
                        x2={target[0]}
                        y2={target[1]}
                        stroke={isActive ? '#0F766E' : '#64748B'}
                        strokeWidth={isActive ? '3.5' : '2'}
                        strokeDasharray={isActive ? undefined : '5 4'}
                      />
                      <circle
                        cx={target[0]}
                        cy={target[1]}
                        r="5.5"
                        fill={isActive ? '#0F766E' : '#0D9488'}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />

                      <rect
                        x={info.badgeX}
                        y={info.badgeY}
                        width="236"
                        height="44"
                        rx="11"
                        fill={isActive ? '#0D9488' : '#FFFFFF'}
                        stroke="#0D9488"
                        strokeWidth={isActive ? '3' : '2'}
                      />
                      <text
                        x={info.badgeX + 118}
                        y={info.badgeY + 29}
                        textAnchor="middle"
                        fill={isActive ? '#FFFFFF' : '#0F172A'}
                        fontSize={lang === 'en' ? 17 : 19}
                        fontWeight="bold"
                      >
                        {pick(info.name)}
                      </text>
                    </g>
                  );
                })}

                <rect
                  x={lang === 'en' ? 30 : 130}
                  y="928"
                  width={lang === 'en' ? 940 : 740}
                  height="50"
                  rx="12"
                  fill="#0F172A"
                  fillOpacity="0.9"
                />
                <text
                  x="500"
                  y="961"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={lang === 'en' ? 18 : 20}
                  fontWeight="bold"
                >
                  {simulateDefense
                    ? t(
                        `红色病菌顺淋巴回流进入「${activeSite.name.zh}」，被免疫细胞拦截消灭`,
                        `Pathogens enter "${activeSite.name.en}" via lymph & are destroyed by immune cells`
                      )
                    : t(
                        '点击左图或右侧按钮查看各淋巴防线位置与功能',
                        'Click the diagram or buttons to explore each lymphatic defence site'
                      )}
                </text>
              </svg>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(IMMUNE_SITE_INFO) as ImmuneSiteId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedImmuneSite(id)}
                  className={`rounded-xl px-3.5 py-2 text-sm sm:text-base font-bold border transition ${
                    selectedImmuneSite === id
                      ? 'bg-[#0D9488] text-white border-[#0D9488] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {pick(IMMUNE_SITE_INFO[id].name)}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border-2 border-[#0D9488] bg-white p-5 shadow-xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xl sm:text-2xl font-extrabold text-[#0D9488]">
                  {pick(activeSite.name)}
                </span>
                <span className="rounded-lg bg-teal-50 px-2.5 py-1 text-sm font-bold text-[#0F766E]">
                  {pick(activeSite.subtitle)}
                </span>
              </div>
              <p className="text-base sm:text-[17px] text-slate-700 leading-relaxed">
                {pick(activeSite.desc)}
              </p>
              <div className="rounded-xl bg-teal-50/80 border border-teal-200 p-3 text-sm sm:text-base text-slate-700">
                💡 {pick(activeSite.example)}
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D9488] text-white mt-0.5">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <ul className="list-disc pl-5 space-y-1 text-sm sm:text-base text-slate-700">
                <li>
                  {lang === 'zh' ? (
                    <>
                      <strong>免疫器官过滤：</strong>全身重要部位（尤其是<strong>颈部、腋窝与腹股沟</strong>）聚集大量<strong>淋巴结</strong>，并与<strong>脾脏</strong>、<strong>扁桃体</strong>协同过滤血液与淋巴中的病原体；
                    </>
                  ) : (
                    <>
                      <strong>Lymphoid Organ Filtration:</strong> Major regions (especially <strong>cervical, axillary, and inguinal</strong> areas) cluster numerous <strong>lymph nodes</strong>, working alongside the <strong>spleen</strong> and <strong>tonsils</strong> to filter pathogens from blood and lymph;
                    </>
                  )}
                </li>
                <li>
                  {lang === 'zh' ? (
                    <>
                      <strong>免疫协作：</strong>通过淋巴液运输<strong>免疫细胞</strong>和<strong>抗体</strong>，与血液中的白细胞共同构筑防御防线。
                    </>
                  ) : (
                    <>
                      <strong>Immune Cooperation:</strong> Lymph transports <strong>lymphocytes</strong>, <strong>phagocytes</strong>, and <strong>antibodies</strong>, working together with white blood cells in the bloodstream to build systemic immunity.
                    </>
                  )}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <QuizCard
            title={t('3.3 学习检测（4 题）', '3.3 Checkpoint Quiz (4 Questions)')}
            questions={[
              {
                id: 'lq3',
                question: t(
                  '试以简单的示意图辅助，用文字说明血浆、组织液、淋巴液的关联。',
                  'Explain in words (supported by a simple flow diagram) the relationship among blood plasma, tissue fluid, and lymph.'
                ),
                structuredAnswer: {
                  framework: 'cause',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            当血液流经毛细血管时，部分<Kw>血浆</Kw>成分在血压推动下透过<Kw>毛细血管壁</Kw>
                            渗出到细胞间隙，形成不含红细胞的<Kw>组织液</Kw>。
                          </>
                        ) : (
                          <>
                            As blood flows through capillaries, part of <Kw>blood plasma</Kw> filters out through the{' '}
                            <Kw>capillary wall</Kw> into intercellular spaces to form <Kw>tissue fluid</Kw> (which
                            contains <Kw>no red blood cells</Kw>).
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            大部分组织液会直接回渗返回毛细血管，而其余<Kw>多余的组织液</Kw>则进入盲端的
                            <Kw>毛细淋巴管</Kw>，形成<Kw>淋巴液</Kw>。
                          </>
                        ) : (
                          <>
                            Most tissue fluid returns to blood capillaries, while <Kw>excess tissue fluid</Kw> enters{' '}
                            <Kw>blind-ended lymphatic capillaries</Kw> to become <Kw>lymph</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            淋巴液经各级淋巴管汇入<Kw>胸导管</Kw>，最终注入<Kw>锁骨下静脉</Kw>重新回到<Kw>血浆</Kw>
                            中，从而维持体液平衡。
                          </>
                        ) : (
                          <>
                            Lymph then flows through lymphatic vessels into the <Kw>thoracic duct</Kw> and empties into
                            the <Kw>subclavian vein</Kw>, rejoining <Kw>blood plasma</Kw> to maintain fluid balance.
                          </>
                        ),
                    },
                  ],
                },
              },
              {
                id: 'lq4',
                question: t(
                  '简述毛细淋巴管和毛细血管在结构和功能上的主要区别。',
                  'Briefly compare the main structural and functional differences between lymphatic capillaries and blood capillaries.'
                ),
                structuredAnswer: {
                  framework: 'concept',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            在结构上，<Kw>毛细血管</Kw>两端分别连接小动脉和小静脉、通透性较低；而<Kw>毛细淋巴管</Kw>
                            一端闭合为<Kw>盲端</Kw>，由单层细胞构成且<Kw>通透性更高</Kw>，其汇入的较大淋巴管内具有
                            <Kw>单向瓣膜</Kw>。
                          </>
                        ) : (
                          <>
                            Structurally, <Kw>blood capillaries</Kw> connect arterioles to venules at both ends with
                            lower permeability, whereas <Kw>lymphatic capillaries</Kw> are <Kw>blind-ended</Kw>, have{' '}
                            <Kw>higher permeability</Kw> across their single-cell wall, and drain into larger lymphatic
                            vessels with <Kw>one-way valves</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            在功能上，毛细血管主要负责血浆与组织液之间的<Kw>气体交换</Kw>及<Kw>水溶性营养物质</Kw>
                            运输；毛细淋巴管则负责回收<Kw>多余组织液</Kw>及吸收不溶于水的<Kw>脂类</Kw>等大分子物质。
                          </>
                        ) : (
                          <>
                            Functionally, blood capillaries carry out <Kw>gaseous exchange</Kw> and transport{' '}
                            <Kw>water-soluble substances</Kw> between plasma and tissue fluid, while lymphatic capillaries
                            drain <Kw>excess tissue fluid</Kw> and absorb water-insoluble <Kw>lipids</Kw> (via{' '}
                            <Kw>lacteals</Kw>) and large molecules.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            两者结构与功能相适应，既保证细胞高效获取养分与氧气，又防止大分子和多余液体滞留引发
                            <Kw>组织水肿</Kw>。
                          </>
                        ) : (
                          <>
                            Their structures match their functions, ensuring efficient nutrient and oxygen exchange while
                            preventing large molecules and excess fluid from accumulating to cause <Kw>oedema</Kw>.
                          </>
                        ),
                    },
                  ],
                },
              },
              {
                id: 'lq5a',
                question: t(
                  '淋巴循环与血液循环的主要区别是什么？',
                  'What are the key differences between lymphatic circulation and blood circulation?'
                ),
                structuredAnswer: {
                  framework: 'concept',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            <Kw>血液循环</Kw>以<Kw>心脏</Kw>为直接动力，在心脏与血管构成的<Kw>封闭管道</Kw>
                            中持续循环流动。
                          </>
                        ) : (
                          <>
                            <Kw>Blood circulation</Kw> is pumped directly by the <Kw>heart</Kw> in a continuous{' '}
                            <Kw>closed loop</Kw> formed by the heart and blood vessels.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            <Kw>淋巴循环</Kw>没有心脏直接驱动，而是从组织间隙的<Kw>盲端毛细淋巴管</Kw>
                            起始，依靠骨骼肌收缩、呼吸运动与<Kw>单向瓣膜</Kw>推动<Kw>单向流动</Kw>。
                          </>
                        ) : (
                          <>
                            <Kw>Lymphatic circulation</Kw> has no direct heart pump; it begins at{' '}
                            <Kw>blind-ended lymphatic capillaries</Kw> in tissue spaces and flows{' '}
                            <Kw>unidirectionally</Kw>, driven by <Kw>skeletal muscle contraction</Kw>, breathing
                            movements, and <Kw>one-way valves</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            淋巴液最终经<Kw>胸导管</Kw>汇入<Kw>锁骨下静脉</Kw>
                            回归血液，因此淋巴循环是血液循环的重要辅助系统。
                          </>
                        ) : (
                          <>
                            Because lymph eventually returns to the bloodstream via the <Kw>thoracic duct</Kw> and{' '}
                            <Kw>subclavian vein</Kw>, the lymphatic circulation serves as an essential complementary
                            transport system to blood circulation.
                          </>
                        ),
                    },
                  ],
                },
              },
              {
                id: 'lq5b',
                question: t(
                  '淋巴系统有哪些主要功能？',
                  'What are the main functions of the lymphatic system?'
                ),
                structuredAnswer: {
                  framework: 'concept',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            淋巴系统具有<Kw>辅助物质运输</Kw>、<Kw>维持体液平衡</Kw>与<Kw>免疫防御</Kw>三大核心功能。
                          </>
                        ) : (
                          <>
                            The lymphatic system performs three main functions: <Kw>lipid transport</Kw>,{' '}
                            <Kw>maintaining fluid balance</Kw>, and <Kw>immune defence</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            它能吸收并运输<Kw>脂类</Kw>等不溶于水的大分子物质，同时回收组织间隙中<Kw>多余的组织液</Kw>
                            送回血液，防止<Kw>组织水肿</Kw>。
                          </>
                        ) : (
                          <>
                            It absorbs and transports water-insoluble <Kw>lipids</Kw> (via <Kw>lacteals</Kw>) and large
                            molecules, while draining <Kw>excess tissue fluid</Kw> back into the bloodstream to prevent{' '}
                            <Kw>oedema</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            此外，淋巴系统还通过<Kw>淋巴结</Kw>（如颈部、腋窝、腹股沟处）、<Kw>脾脏</Kw>和
                            <Kw>扁桃体</Kw>过滤病原体，并运输<Kw>免疫细胞</Kw>与<Kw>抗体</Kw>，保护人体免受感染。
                          </>
                        ) : (
                          <>
                            Furthermore, it filters pathogens through <Kw>lymph nodes</Kw> (cervical, axillary, inguinal),
                            the <Kw>spleen</Kw>, and <Kw>tonsils</Kw>, while transporting <Kw>lymphocytes</Kw>,{' '}
                            <Kw>phagocytes</Kw>, and <Kw>antibodies</Kw> to protect the body against infection.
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
