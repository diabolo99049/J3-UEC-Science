import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Droplets,
  HeartPulse,
  HelpCircle,
  Leaf,
  Sparkles,
  Sprout,
  UserCheck,
} from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';
import { useLanguage } from '../context/LanguageContext';
import { DiscoveryCard } from './CollapsibleCard';

interface HomeViewProps {
  onSelectHuman: () => void;
  onSelectPlant: () => void;
}

type ArtificialPart = 'ventricles' | 'valves' | 'diaphragm' | 'driver';

const ARTIFICIAL_PART_INFO: Record<
  ArtificialPart,
  { title: { zh: string; en: string }; detail: { zh: string; en: string }; color: string }
> = {
  ventricles: {
    title: {
      zh: '双人工心室（生物相容性材料）',
      en: 'Dual Artificial Ventricles (Biocompatible Material)',
    },
    detail: {
      zh: 'SynCardia 全人工心脏由左、右两个人工心室组成，外科医生依胸腔大小精确定位；采用高度抗疲劳、高强度且生物相容性良好的材料制成，以降低排异反应风险。',
      en: 'The SynCardia Total Artificial Heart consists of left and right artificial ventricles precisely positioned in the thoracic cavity. They are made from high-strength, fatigue-resistant, biocompatible materials to minimise immune rejection.',
    },
    color: '#E11D48',
  },
  valves: {
    title: {
      zh: '4 个单向机械瓣膜',
      en: '4 Unidirectional Mechanical Valves',
    },
    detail: {
      zh: '每个人工心室配有进口与出口共 4 个机械瓣膜，严格控制血液进出方向，防止血液倒流，确保血液循环的有序性。',
      en: 'Each artificial ventricle has an inflow and outflow mechanical valve (4 in total) to ensure one-way blood flow and prevent backflow, maintaining orderly blood circulation.',
    },
    color: '#D97706',
  },
  diaphragm: {
    title: {
      zh: '心室内柔性隔膜',
      en: 'Flexible Internal Diaphragms',
    },
    detail: {
      zh: '气动管道将空气和真空脉冲传入心室底部，使隔膜周期性交替充气鼓起与放气回落，从而挤压或吸入血液，模拟自然心脏的收缩与舒张。',
      en: 'Pneumatic drivelines deliver alternating pulses of air and vacuum beneath the ventricles, inflating and deflating the flexible diaphragms to pump and draw blood—mimicking natural systole and diastole.',
    },
    color: '#2563EB',
  },
  driver: {
    title: {
      zh: '体外气动泵（含运动感应调节）',
      en: 'External Pneumatic Driver (Exercise-Responsive)',
    },
    detail: {
      zh: '产生稳定节拍的空气/真空脉冲。当患者进行运动时，身体需血量增加，现代人工心脏能够感应变化并相应调整跳动速率，确保运动时的血液供应。',
      en: 'Generates rhythmic air/vacuum pulses. During physical exercise when the body demands more oxygenated blood, modern artificial hearts sense the change and adjust the pumping rate accordingly.',
    },
    color: '#0284C7',
  },
};

export const HomeView: React.FC<HomeViewProps> = ({ onSelectHuman, onSelectPlant }) => {
  const { setTotalSteps } = usePresentation();
  const { lang, t } = useLanguage();
  const [heartMode, setHeartMode] = useState<'rest' | 'exercise'>('rest');
  const [selectedPart, setSelectedPart] = useState<ArtificialPart>('ventricles');

  useEffect(() => {
    setTotalSteps(1);
  }, [setTotalSteps]);

  return (
    <div className="mx-auto max-w-[1280px] space-y-8 px-4 py-8 sm:px-6 lg:py-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-sm">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-rose-50/70 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-sky-50/70 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-base font-semibold text-[#E11D48]">
              <Sparkles className="h-4 w-4" />
              <span>
                {t(
                  '初中科学 · 董总 J3 第 3 章互动课堂',
                  'Junior Science · Chapter 3 Interactive Classroom (SPM Bilingual)'
                )}
              </span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              {t('第3章 物质的运输和排泄', 'Chapter 3: Transport and Excretion')}
            </h1>
            <p className="text-[19px] leading-relaxed text-slate-600">
              {t(
                '从血液、心脏与淋巴的精密协作，到植物维管束与物理拉力的巧妙运输，再到生物体如何将代谢废物安全排出体外——点击下方入口开启课堂互动探索。',
                'From the coordination of blood, the heart, and the lymphatic system, to plant vascular tissues and transpiration pull, to how organisms eliminate metabolic waste products—choose a module below to begin.'
              )}
            </p>
          </div>

          {/* Learning Objectives Pill */}
          <div className="shrink-0 rounded-2xl border border-slate-200 bg-slate-50/90 p-5 lg:w-[340px]">
            <div className="mb-2.5 text-base font-bold text-slate-800">
              {t('在本章中，你将学习到：', 'In this chapter, you will learn:')}
            </div>
            <ul className="space-y-1.5 text-base text-slate-700">
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E11D48]" />
                <span>{t('血液组成、血管与心脏双循环', 'Blood components, vessels & double circulation')}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0D9488]" />
                <span>{t('淋巴循环与血液循环的关联', 'Lymphatic system & blood circulation link')}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0284C7]" />
                <span>{t('物质与气体在植物体内的运输', 'Transport of substances & gases in plants')}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
                <span>{t('人类与植物代谢废物的排泄方式', 'Excretion of metabolic wastes in humans & plants')}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Two Core Chapter Questions */}
        <div className="relative mt-8 grid gap-4 md:grid-cols-2">
          <div className="flex items-start gap-4 rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E11D48] text-white">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div>
              <div className="text-sm font-bold uppercase tracking-wider text-[#E11D48]">
                {t('本章核心提问 ①', 'Core Question ①')}
              </div>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {t('人类为什么需要心脏来维持生命？', 'Why do humans need a heart to sustain life?')}
              </p>
              <p className="mt-1 text-base text-slate-600">
                {t(
                  '提示：细胞需要持续获得氧气与养分，并清除代谢废物。',
                  'Hint: Body cells require a continuous supply of oxygen and nutrients, and removal of metabolic waste.'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16A34A] text-white">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div>
              <div className="text-sm font-bold uppercase tracking-wider text-[#16A34A]">
                {t('本章核心提问 ②', 'Core Question ②')}
              </div>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {t(
                  '没有心脏的植物如何运输营养物质来维持生命？',
                  'How do plants transport water and nutrients without a heart?'
                )}
              </p>
              <p className="mt-1 text-base text-slate-600">
                {t(
                  '提示：观察木质部、韧皮部与蒸腾作用产生的强大拉力。',
                  'Hint: Observe xylem, phloem, and the powerful transpiration pull.'
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Two Entry Cards: Human vs Plant (Using Realistic Illustration Thumbnails) */}
      <section className="grid gap-6 md:grid-cols-2">
        {/* Human Card */}
        <button
          type="button"
          onClick={onSelectHuman}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-slate-200 bg-white p-7 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-[#E11D48] hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3.5 py-1.5 text-base font-bold text-[#E11D48]">
                <UserCheck className="h-5 w-5" />
                <span>{t('模块一 · 3.1 – 3.3 & 3.5.1', 'Module 1 · 3.1 – 3.3 & 3.5.1')}</span>
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 group-hover:text-[#E11D48] transition">
                {t('人类', 'Humans')}
              </h2>
              <p className="text-[18px] text-slate-600">
                {t(
                  '半透明解剖透视探索！自由叠加或切换「运输系统」（血液循环 + 淋巴系统）与「排泄系统」（肺、肝胆、皮肤、泌尿系统）。',
                  'Explore translucent anatomy layers! Toggle the Transport System (blood circulatory + lymphatic) and Excretory System (lungs, liver, skin, urinary system).'
                )}
              </p>
            </div>

            {/* Realistic Layered Human Thumbnail */}
            <div className="relative hidden sm:block h-32 w-28 shrink-0 overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-1">
              <img
                src="./images/human-base.png"
                alt={t('人体解剖缩略图', 'Human anatomy thumbnail')}
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply"
              />
              <img
                src="./images/human-circulatory.png"
                alt={t('人体循环缩略图', 'Human circulatory thumbnail')}
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap gap-2 text-sm font-semibold">
              <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-[#E11D48]">
                {t('血液与心脏', 'Blood & Heart')}
              </span>
              <span className="rounded-lg bg-teal-50 px-2.5 py-1 text-[#0D9488]">
                {t('淋巴循环', 'Lymphatic System')}
              </span>
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[#D97706]">
                {t('人体排泄', 'Human Excretion')}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-lg font-bold text-[#E11D48] group-hover:translate-x-1 transition">
              <span>{t('进入人类透视', 'Explore Human Systems')}</span>
              <ArrowRight className="h-5 w-5" />
            </span>
          </div>
        </button>

        {/* Plant Card */}
        <button
          type="button"
          onClick={onSelectPlant}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-slate-200 bg-white p-7 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-[#16A34A] hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-xl bg-green-50 px-3.5 py-1.5 text-base font-bold text-[#16A34A]">
                <Sprout className="h-5 w-5" />
                <span>{t('模块二 · 3.4 & 3.5.2', 'Module 2 · 3.4 & 3.5.2')}</span>
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 group-hover:text-[#16A34A] transition">
                {t('植物', 'Plants')}
              </h2>
              <p className="text-[18px] text-slate-600">
                {t(
                  '整株植物透视与显微切面对比！探索单/双子叶维管束差异、木质部与韧皮部运输机制，以及植物无专门排泄系统的排泄妙招。',
                  'Whole-plant interactive view and microscopic cross-sections! Compare monocot and dicot vascular bundles, xylem vs. phloem transport, and plant excretion.'
                )}
              </p>
            </div>

            {/* Realistic Plant Thumbnail */}
            <div className="relative hidden sm:block h-32 w-28 shrink-0 overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-1">
              <img
                src="./images/plant-whole.png"
                alt={t('植物结构缩略图', 'Plant structure thumbnail')}
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap gap-2 text-sm font-semibold">
              <span className="rounded-lg bg-sky-50 px-2.5 py-1 text-[#0284C7]">
                {t('木质部导管', 'Xylem Vessels')}
              </span>
              <span className="rounded-lg bg-green-50 px-2.5 py-1 text-[#16A34A]">
                {t('韧皮部筛管', 'Phloem Sieve Tubes')}
              </span>
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[#D97706]">
                {t('植物排泄方式', 'Plant Excretion')}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-lg font-bold text-[#16A34A] group-hover:translate-x-1 transition">
              <span>{t('进入植物探索', 'Explore Plant Systems')}</span>
              <ArrowRight className="h-5 w-5" />
            </span>
          </div>
        </button>
      </section>

      {/* Collapsible Reading Card: Science Discovery - Artificial Heart */}
      <section>
        <DiscoveryCard
          title={t('科学发现：人工心脏（Artificial Heart）', 'Scientific Discovery: Artificial Heart')}
          subtitle={t(
            '点击展开阅读 SynCardia 全人工心脏的结构、气动脉冲原理与运动速率调节',
            'Expand to explore the SynCardia Total Artificial Heart, pneumatic pulsing, and exercise rate regulation'
          )}
        >
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <div className="space-y-4 lg:col-span-6">
              <p>
                {t(
                  '人工心脏是一种精密的机电一体化装置，它部分或全部替代了心脏的泵血功能，维持人体的血液循环。按使用时间与功能可分为两类：',
                  'An artificial heart is a precision electromechanical device that partially or completely replaces the pumping function of the natural heart to sustain blood circulation. It is classified into two types:'
                )}
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-slate-700">
                <li>
                  <strong>{t('长期植入式人工心脏', 'Long-term Implantable Artificial Hearts')}</strong>
                  {t(
                    '：包括左心室辅助装置、双心辅助装置以及全人工心脏；',
                    ': Includes left ventricular assist devices (LVAD), biventricular assist devices, and total artificial hearts;'
                  )}
                </li>
                <li>
                  <strong>{t('短期介入心脏减荷器械', 'Short-term Interventional Cardiac Unloading Devices')}</strong>
                  {t(
                    '：在手术中作为辅助设备单次使用以临时支持心脏功能。',
                    ': Used temporarily during surgery to support cardiac function.'
                  )}
                </li>
              </ul>
              <p>
                {t(
                  '目前临床上已有全人工心脏成功应用，例如 SynCardia 全人工心脏，主要用于终末期心力衰竭患者，作为等待心脏移植前的过渡治疗手段。',
                  'Clinically, devices such as the SynCardia Total Artificial Heart are successfully used as a bridge to heart transplantation for patients with end-stage heart failure.'
                )}
              </p>

              {/* Interactive Part Info Box */}
              <div
                className="rounded-2xl border-2 bg-white p-4 shadow-xs transition-all"
                style={{ borderColor: ARTIFICIAL_PART_INFO[selectedPart].color }}
              >
                <div
                  className="font-bold text-lg flex items-center gap-2 mb-1"
                  style={{ color: ARTIFICIAL_PART_INFO[selectedPart].color }}
                >
                  <HeartPulse className="h-5 w-5" />
                  <span>{ARTIFICIAL_PART_INFO[selectedPart].title[lang]}</span>
                </div>
                <p className="text-base sm:text-[17px] text-slate-700 leading-relaxed">
                  {ARTIFICIAL_PART_INFO[selectedPart].detail[lang]}
                </p>
              </div>

              {/* Part Selector Pills */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['ventricles', t('双人工心室', 'Dual Ventricles')],
                    ['valves', t('4 个机械瓣膜', '4 Mechanical Valves')],
                    ['diaphragm', t('柔性隔膜', 'Flexible Diaphragm')],
                    ['driver', t('体外气动泵', 'Pneumatic Driver')],
                  ] as [ArtificialPart, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedPart(key)}
                    className={`rounded-xl px-3.5 py-2 text-sm font-bold border transition ${
                      selectedPart === key
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Diagram of SynCardia-style Artificial Heart */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-base font-bold text-slate-800">
                  {t('图 3-1：全人工心脏脉冲原理交互图', 'Fig. 3-1: Total Artificial Heart Mechanism')}
                </span>
                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-sm font-semibold">
                  <button
                    type="button"
                    onClick={() => setHeartMode('rest')}
                    className={`rounded-lg px-3 py-1 transition ${
                      heartMode === 'rest'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t('静息固定速率', 'Resting Rate')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeartMode('exercise')}
                    className={`rounded-lg px-3 py-1 transition ${
                      heartMode === 'exercise'
                        ? 'bg-[#E11D48] text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t('运动感应加速', 'Exercise Mode')}
                  </button>
                </div>
              </div>

              {/* High-res SynCardia Artificial Heart Illustration + Transparent Interactive SVG Overlay */}
              <div className="relative aspect-square w-full max-w-[420px] mx-auto overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img
                  src="./images/artificial-heart.png"
                  alt={t('SynCardia 全人工心脏解剖与结构图', 'SynCardia Total Artificial Heart diagram')}
                  className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
                />
                <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                  <defs>
                    <filter id="ahGlow" x="-40%" y="-40%" width="180%" height="180%">
                      <feGaussianBlur stdDeviation="8" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Pneumatic Air/Vacuum Pulse Particles inside the two spiral-reinforced drivelines */}
                  <path id="ah-air-r" d="M 310 925 L 254 756 L 218 665" fill="none" stroke="none" />
                  <path id="ah-air-l" d="M 692 920 L 738 756 L 768 650" fill="none" stroke="none" />
                  {[0, -0.55].map((b, i) => (
                    <g key={i}>
                      <circle r="13" fill="#0284C7" filter="url(#ahGlow)">
                        <animateMotion
                          dur={heartMode === 'exercise' ? '0.8s' : '1.6s'}
                          begin={`${b}s`}
                          repeatCount="indefinite"
                        >
                          <mpath href="#ah-air-r" />
                        </animateMotion>
                      </circle>
                      <circle r="13" fill="#38BDF8" filter="url(#ahGlow)">
                        <animateMotion
                          dur={heartMode === 'exercise' ? '0.8s' : '1.6s'}
                          begin={`${b - 0.2}s`}
                          repeatCount="indefinite"
                        >
                          <mpath href="#ah-air-l" />
                        </animateMotion>
                      </circle>
                    </g>
                  ))}

                  {/* Top Vessel Reference Badges */}
                  <rect x="16" y="42" width={lang === 'zh' ? 210 : 255} height="40" rx="10" fill="#2563EB" fillOpacity="0.92" />
                  <text
                    x={lang === 'zh' ? 121 : 143}
                    y="69"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={lang === 'zh' ? 20 : 17}
                    fontWeight="bold"
                  >
                    {t('上腔静脉 / 右心房', 'Vena Cava / Right Atrium')}
                  </text>
                  <line x1={lang === 'zh' ? 226 : 271} y1="62" x2="295" y2="85" stroke="#2563EB" strokeWidth="3" />

                  <rect x={lang === 'zh' ? 742 : 708} y="42" width={lang === 'zh' ? 242 : 276} height="40" rx="10" fill="#E11D48" fillOpacity="0.92" />
                  <text
                    x={lang === 'zh' ? 863 : 846}
                    y="69"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={lang === 'zh' ? 20 : 17}
                    fontWeight="bold"
                  >
                    {t('主动脉弓与肺动脉', 'Aorta & Pulmonary Artery')}
                  </text>
                  <line x1={lang === 'zh' ? 742 : 708} y1="62" x2="670" y2="115" stroke="#E11D48" strokeWidth="3" />

                  {/* Ventricles Hotspots (Left-side Right Ventricle, Right-side Left Ventricle) */}
                  <g onClick={() => setSelectedPart('ventricles')} className="cursor-pointer">
                    <ellipse
                      cx="340"
                      cy="575"
                      rx="185"
                      ry="190"
                      fill={selectedPart === 'ventricles' ? '#2563EB' : 'transparent'}
                      fillOpacity={0.1}
                      stroke={selectedPart === 'ventricles' ? '#2563EB' : 'transparent'}
                      strokeWidth="5"
                      className={selectedPart === 'ventricles' ? 'animate-organ-glow' : ''}
                      style={{ color: '#2563EB' }}
                    />
                    <ellipse
                      cx="715"
                      cy="575"
                      rx="180"
                      ry="190"
                      fill={selectedPart === 'ventricles' ? '#E11D48' : 'transparent'}
                      fillOpacity={0.1}
                      stroke={selectedPart === 'ventricles' ? '#E11D48' : 'transparent'}
                      strokeWidth="5"
                      className={selectedPart === 'ventricles' ? 'animate-organ-glow' : ''}
                      style={{ color: '#E11D48' }}
                    />
                    <rect x="14" y="382" width={lang === 'zh' ? 175 : 210} height="42" rx="10" fill="#2563EB" />
                    <text
                      x={lang === 'zh' ? 101 : 119}
                      y="410"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={lang === 'zh' ? 21 : 17}
                      fontWeight="bold"
                    >
                      {t('右人工心室', 'Right Ventricle')}
                    </text>
                    <line x1="145" y1="424" x2="215" y2="480" stroke="#2563EB" strokeWidth="3.5" />

                    <rect x={lang === 'zh' ? 812 : 776} y="382" width={lang === 'zh' ? 174 : 210} height="42" rx="10" fill="#E11D48" />
                    <text
                      x={lang === 'zh' ? 899 : 881}
                      y="410"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={lang === 'zh' ? 21 : 17}
                      fontWeight="bold"
                    >
                      {t('左人工心室', 'Left Ventricle')}
                    </text>
                    <line x1="855" y1="424" x2="800" y2="480" stroke="#E11D48" strokeWidth="3.5" />
                  </g>

                  {/* Diaphragm & Air Chamber Transparent Front Domes */}
                  <g onClick={() => setSelectedPart('diaphragm')} className="cursor-pointer">
                    <ellipse
                      cx="290"
                      cy="650"
                      rx="145"
                      ry="152"
                      fill={selectedPart === 'diaphragm' ? '#0284C7' : 'transparent'}
                      fillOpacity={0.16}
                      stroke={selectedPart === 'diaphragm' ? '#0284C7' : 'transparent'}
                      strokeWidth="5"
                      className={selectedPart === 'diaphragm' ? 'animate-organ-glow' : ''}
                      style={{ color: '#0284C7' }}
                    />
                    <ellipse
                      cx="742"
                      cy="642"
                      rx="145"
                      ry="152"
                      fill={selectedPart === 'diaphragm' ? '#0284C7' : 'transparent'}
                      fillOpacity={0.16}
                      stroke={selectedPart === 'diaphragm' ? '#0284C7' : 'transparent'}
                      strokeWidth="5"
                      className={selectedPart === 'diaphragm' ? 'animate-organ-glow' : ''}
                      style={{ color: '#0284C7' }}
                    />
                    {selectedPart === 'diaphragm' && (
                      <>
                        <rect x="315" y="758" width="370" height="42" rx="10" fill="#0369A1" />
                        <text x="500" y="786" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 20 : 18} fontWeight="bold">
                          {t('透明前盖内柔性隔膜', 'Flexible Internal Diaphragms')}
                        </text>
                      </>
                    )}
                  </g>

                  {/* 4 Mechanical Valves & Crossing Grafts Hotspots */}
                  <g onClick={() => setSelectedPart('valves')} className="cursor-pointer">
                    {[
                      [288, 352],
                      [482, 286],
                      [555, 290],
                      [704, 316],
                    ].map(([vx, vy], idx) => (
                      <circle
                        key={idx}
                        cx={vx}
                        cy={vy}
                        r={selectedPart === 'valves' ? '40' : '28'}
                        fill={selectedPart === 'valves' ? '#F59E0B' : 'transparent'}
                        fillOpacity={0.26}
                        stroke={selectedPart === 'valves' ? '#D97706' : '#F59E0B'}
                        strokeWidth={selectedPart === 'valves' ? '5' : '2.5'}
                        strokeDasharray="6 4"
                      />
                    ))}
                    {selectedPart === 'valves' && (
                      <>
                        <rect x="260" y="14" width="480" height="42" rx="10" fill="#D97706" />
                        <text x="500" y="42" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 20 : 18} fontWeight="bold">
                          {t('交叉人工血管内含 4 个机械瓣膜', '4 Unidirectional Mechanical Valves')}
                        </text>
                      </>
                    )}
                  </g>

                  {/* External Pneumatic Driver Connection Bar at Bottom */}
                  <g onClick={() => setSelectedPart('driver')} className="cursor-pointer">
                    <line x1="310" y1="922" x2="365" y2="950" stroke="#0284C7" strokeWidth="4" strokeDasharray="6 4" />
                    <line x1="690" y1="918" x2="635" y2="950" stroke="#0284C7" strokeWidth="4" strokeDasharray="6 4" />
                    <rect
                      x="220"
                      y="936"
                      width="560"
                      height="52"
                      rx="14"
                      fill="#0F172A"
                      stroke={selectedPart === 'driver' ? '#38BDF8' : '#334155'}
                      strokeWidth="4"
                    />
                    <text x="500" y="968" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? 21 : 18} fontWeight="bold">
                      {lang === 'zh'
                        ? `接体外气动泵（${heartMode === 'rest' ? '固定 75 次/分' : '运动加速 125 次/分'}）`
                        : `External Pneumatic Driver (${heartMode === 'rest' ? 'Rest: 75 bpm' : 'Exercise: 125 bpm'})`}
                    </text>
                  </g>
                </svg>
              </div>

              <div className="mt-2 flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-slate-600 border border-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <Activity className="h-4 w-4 text-[#E11D48]" />
                  {t('当前状态：', 'Mode: ')}
                  {heartMode === 'rest'
                    ? t('静息模式', 'Resting Mode')
                    : t('运动模式（感应供血需求↑）', 'Exercise Mode (Higher Blood Demand ↑)')}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                  <Droplets className="h-4 w-4 text-sky-600" />
                  {heartMode === 'rest' ? t('约 75 次/分', '~75 bpm') : t('约 125 次/分', '~125 bpm')}
                </span>
              </div>
            </div>
          </div>
        </DiscoveryCard>
      </section>

      {/* Subtle Footer Note */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-5 text-sm text-slate-700">
        <span className="inline-flex items-center gap-1.5">
          <Leaf className="h-4 w-4 text-[#16A34A]" />
          <span>
            {t(
              '依据董总初中科学 J3 第3章《物质的运输和排泄》课程框架设计',
              'Aligned with Junior Science Chapter 3 & Malaysian SPM KSSM Biology Terminology'
            )}
          </span>
        </span>
        <span>
          {t(
            '建议课堂投影时保持「演示模式：开启」，使用键盘 → 或空格键逐条揭露',
            'Tip: Keep Presentation Mode ON for projection; press → or Space to step through'
          )}
        </span>
      </footer>
    </div>
  );
};
