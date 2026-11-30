import React, { useEffect, useState } from 'react';
import {
  Activity,
  FlaskConical,
  Heart,
  Sliders,
} from 'lucide-react';
import { usePresentation } from '../../context/PresentationContext';
import { HumanFocusPart } from '../../types';
import { StepReveal } from '../StepReveal';
import { QuizCard, ThinkCard } from '../CollapsibleCard';
import { LiveHeartRateMonitor } from './LiveHeartRateMonitor';

interface BloodCirculationModuleProps {
  onFocusChange: (part: HumanFocusPart) => void;
}

type VesselType = 'artery' | 'vein' | 'capillary';
type HeartPartId =
  | 'ra'
  | 'rv'
  | 'la'
  | 'lv'
  | 'av-valve'
  | 'art-valve'
  | 'septum'
  | 'aorta'
  | 'pulm-art'
  | 'pulm-vein'
  | 'sup-vena-cava'
  | 'inf-vena-cava';

type IndicatorPreset = 'rest' | 'athlete' | 'exercise' | 'hypertension' | 'hypotension' | 'arrhythmia';

const HEART_PART_INFO: Record<
  HeartPartId,
  { name: string; color: string; desc: string }
> = {
  ra: {
    name: '右心房',
    color: '#2563EB',
    desc: '连接上、下腔静脉，负责接收全身回流的缺氧血（心腔内标为蓝色），并将其送入右心室。',
  },
  rv: {
    name: '右心室',
    color: '#2563EB',
    desc: '连接肺动脉，收缩时将缺氧血（心腔内标为蓝色）泵向肺部进行气体交换。',
  },
  la: {
    name: '左心房',
    color: '#E11D48',
    desc: '连接肺静脉，负责接收来自肺部的充氧血（心腔内标为红色），并将其送入左心室。',
  },
  lv: {
    name: '左心室',
    color: '#E11D48',
    desc: '连接主动脉，心室壁最厚，收缩时产生强大压力将充氧血（心腔内标为红色）泵往全身。',
  },
  'av-valve': {
    name: '房室瓣',
    color: '#D97706',
    desc: '位于心房与心室之间（右侧三尖瓣、左侧二尖瓣），确保血液只能从心房流向心室，防止血液倒流。',
  },
  'art-valve': {
    name: '动脉瓣（半月瓣）',
    color: '#D97706',
    desc: '位于心室与动脉出口交界处（肺动脉瓣与主动脉瓣），呈半月形白色瓣膜，确保血液只能从心室泵入动脉、防止倒流回心室。',
  },
  septum: {
    name: '心肌间隔',
    color: '#9F1239',
    desc: '厚实的心肌将左、右心结构彼此完全隔开，避免充氧血与缺氧血混合。',
  },
  aorta: {
    name: '主动脉',
    color: '#E11D48',
    desc: '与左心室相连的体循环主干动脉，将充氧血送离心脏输往全身各组织（含冠状动脉分支）。',
  },
  'pulm-art': {
    name: '肺动脉',
    color: '#E11D48',
    desc: '动脉定义：将血液送离心脏的血管（故图中管壁标为红色）。注意特例：肺动脉虽属动脉，但内部流的是来自右心室的缺氧血（送往肺部换气）。',
  },
  'pulm-vein': {
    name: '肺静脉',
    color: '#2563EB',
    desc: '静脉定义：将血液送回心脏的血管（故图中管壁标为蓝色）。注意特例：肺静脉虽属静脉，但内部流的是经肺部换气后的充氧血。',
  },
  'sup-vena-cava': {
    name: '上腔静脉',
    color: '#2563EB',
    desc: '汇集头部、颈部及上肢回流的缺氧血，从心脏上方注入右心房。',
  },
  'inf-vena-cava': {
    name: '下腔静脉',
    color: '#2563EB',
    desc: '汇集躯干下部与下肢回流的缺氧血，从心脏下方注入右心房。',
  },
};

const INDICATOR_PRESETS: Record<
  IndicatorPreset,
  {
    label: string;
    bp: string;
    sys: number;
    dia: number;
    hr: string;
    bpmNum: number;
    pulseDesc: string;
    badgeColor: string;
    summary: string;
  }
> = {
  rest: {
    label: '安静正常状态',
    bp: '120 / 80 mmHg',
    sys: 120,
    dia: 80,
    hr: '72 次/分',
    bpmNum: 72,
    pulseDesc: '节律规整有力，脉搏次数 = 心率（72 次/分）',
    badgeColor: 'bg-emerald-100 text-emerald-800',
    summary: '成人安静正常心率 60–100 次/分，理想血压约为 120/80 mmHg，确保各器官稳定供氧。',
  },
  athlete: {
    label: '经常运动者静息',
    bp: '112 / 72 mmHg',
    sys: 112,
    dia: 72,
    hr: '50 次/分',
    bpmNum: 50,
    pulseDesc: '搏动沉稳有力，每搏输出量大，脉搏 = 心率',
    badgeColor: 'bg-sky-100 text-sky-800',
    summary: '经常运动的人心肌强健、泵血效率高，静息心率可低至 40–60 次/分。',
  },
  exercise: {
    label: '跑步运动中',
    bp: '152 / 84 mmHg',
    sys: 152,
    dia: 84,
    hr: '138 次/分',
    bpmNum: 138,
    pulseDesc: '跳动明显加快且有力，满足肌肉大量需氧需求',
    badgeColor: 'bg-amber-100 text-amber-800',
    summary: '运动时心率与收缩压上升，加快血液循环以向肌肉细胞运送更多氧气和葡萄糖。',
  },
  hypertension: {
    label: '高血压异常',
    bp: '162 / 102 mmHg',
    sys: 162,
    dia: 102,
    hr: '86 次/分',
    bpmNum: 86,
    pulseDesc: '血管壁承受过高压力，长期导致动脉壁变厚变硬',
    badgeColor: 'bg-rose-100 text-rose-800',
    summary: '收缩压长期偏高会加重心脏负担、引发脑中风或心脏病；舒张压偏高常与小动脉硬化有关。',
  },
  hypotension: {
    label: '低血压异常',
    bp: '84 / 52 mmHg',
    sys: 84,
    dia: 52,
    hr: '95 次/分',
    bpmNum: 95,
    pulseDesc: '脉搏偏弱，舒张压过低可能提示血管弹性下降',
    badgeColor: 'bg-indigo-100 text-indigo-800',
    summary: '收缩压过低会导致器官供血不足，引起头晕、乏力甚至晕厥。',
  },
  arrhythmia: {
    label: '心律不齐',
    bp: '116 / 76 mmHg',
    sys: 116,
    dia: 76,
    hr: '不规则 (约 88 次/分)',
    bpmNum: 88,
    pulseDesc: '快慢不一、强弱不一，脉搏次数可能少于实际心跳次数！',
    badgeColor: 'bg-purple-100 text-purple-800',
    summary: '部分微弱心跳收缩力不足，未能有效推动血液形成脉搏，通常需借助心电图（ECG）检测。',
  },
};

type BloodCompId = 'rbc' | 'wbc' | 'platelet' | 'plasma';

const BLOOD_SAMPLE_CLUES: {
  id: number;
  label: string;
  top: string;
  bot: string;
  note: string;
  detail: string;
}[] = [
  {
    id: 1,
    label: '① 新鲜血液',
    top: '#991B1B',
    bot: '#991B1B',
    note: '均匀暗红',
    detail: '未加抗凝剂且未静置/离心，血细胞均匀悬浮于血浆中，整体呈暗红色黏稠液体。',
  },
  {
    id: 2,
    label: '② 正常分层',
    top: '#FDE68A',
    bot: '#7F1D1D',
    note: '上清淡黄',
    detail: '加抗凝剂静置分层后的正常血液：上层淡黄色透明血浆（55%），下层暗红色血细胞（45%）。',
  },
  {
    id: 3,
    label: '③ 红血球破裂',
    top: '#F87171',
    bot: '#7F1D1D',
    note: '血清泛红',
    detail: '红细胞破裂（溶血）后，内部的红色血红蛋白释放到上层液体中，使血清呈现明显红色。',
  },
  {
    id: 4,
    label: '④ 高脂质混浊',
    top: '#F4F3EC',
    bot: '#7F1D1D',
    note: '混浊乳白',
    detail: '血液中脂质含量较高（如刚进食高脂食物），导致上层血清不再透明，而呈浅乳白色混浊模糊状。',
  },
];

const FourBloodTubesInteractive: React.FC = () => {
  const [activeTube, setActiveTube] = useState<number>(2);
  const current = BLOOD_SAMPLE_CLUES.find((t) => t.id === activeTube) ?? BLOOD_SAMPLE_CLUES[1];

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-slate-700">点击试管 ①–④ 观察样本外观特征：</span>
        <div className="flex gap-1.5">
          {BLOOD_SAMPLE_CLUES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTube(t.id)}
              className={`rounded-lg px-2.5 py-1 text-sm font-bold border transition ${
                activeTube === t.id
                  ? 'bg-[#E11D48] text-white border-[#E11D48]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative aspect-square w-full max-w-[360px] mx-auto overflow-hidden rounded-xl border border-slate-200 bg-white">
        <img
          src="./images/blood-samples-4tubes.png"
          alt="图 3-5：四支不同的血液样本对比图"
          className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
        />
        <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
          {BLOOD_SAMPLE_CLUES.map((t, i) => {
            const centerX = 148 + i * 234;
            const isPicked = activeTube === t.id;
            return (
              <g
                key={t.id}
                onClick={() => setActiveTube(t.id)}
                className="cursor-pointer"
              >
                <rect
                  x={centerX - 105}
                  y="85"
                  width="210"
                  height="848"
                  rx="26"
                  fill={isPicked ? 'transparent' : '#FFFFFF'}
                  fillOpacity={isPicked ? 0 : 0.4}
                  stroke={isPicked ? '#E11D48' : 'transparent'}
                  strokeWidth="7"
                  strokeDasharray="14 8"
                />
                <rect
                  x={centerX - 96}
                  y="22"
                  width="192"
                  height="50"
                  rx="12"
                  fill={isPicked ? '#E11D48' : '#FFFFFF'}
                  stroke="#E11D48"
                  strokeWidth="3"
                />
                <text
                  x={centerX}
                  y="56"
                  textAnchor="middle"
                  fill={isPicked ? '#FFFFFF' : '#9F1239'}
                  fontSize="26"
                  fontWeight="bold"
                >
                  {t.label}
                </text>
                <rect
                  x={centerX - 88}
                  y="938"
                  width="176"
                  height="44"
                  rx="10"
                  fill={isPicked ? '#0F172A' : '#F1F5F9'}
                />
                <text
                  x={centerX}
                  y="968"
                  textAnchor="middle"
                  fill={isPicked ? '#FFFFFF' : '#475569'}
                  fontSize="24"
                  fontWeight="bold"
                >
                  {t.note}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-base text-slate-700">
        <strong className="text-[#E11D48]">{current.label} 观察提示：</strong>
        {current.detail}
      </div>
    </div>
  );
};

export const BloodCirculationModule: React.FC<BloodCirculationModuleProps> = ({
  onFocusChange,
}) => {
  const { setTotalSteps, currentStep, presentationMode } = usePresentation();

  // Step 1 interactive states
  const [tubeSettled, setTubeSettled] = useState(false);
  const [gasExchangeTab, setGasExchangeTab] = useState<'alveolus' | 'tissue' | 'hemoglobin'>('alveolus');
  const [hbHighO2, setHbHighO2] = useState(true);
  const [selectedBloodComp, setSelectedBloodComp] = useState<BloodCompId>('rbc');

  // Step 2 interactive states
  const [selectedVessel, setSelectedVessel] = useState<VesselType>('artery');
  const [muscleSqueeze, setMuscleSqueeze] = useState(false);
  const [capillaryExchange, setCapillaryExchange] = useState(true);

  // Step 3 interactive states
  const [pumpPhase, setPumpPhase] = useState<'auto' | 'diastole' | 'systole'>('auto');

  // Step 4 interactive states
  const [selectedHeartPart, setSelectedHeartPart] = useState<HeartPartId>('lv');

  // Step 5 interactive states
  const [circViewMode, setCircViewMode] = useState<'heart' | 'pulmonary' | 'systemic' | 'coronary'>('heart');
  const [showPulmonary, setShowPulmonary] = useState(true);
  const [showSystemic, setShowSystemic] = useState(true);
  const [showCoronary, setShowCoronary] = useState(false);

  // Step 6 interactive states
  const [preset, setPreset] = useState<IndicatorPreset>('rest');

  useEffect(() => {
    setTotalSteps(6);
  }, [setTotalSteps]);

  useEffect(() => {
    const active = presentationMode ? currentStep : 6;
    if (active <= 1) onFocusChange('blood-cells');
    else if (active === 2) onFocusChange('vessels');
    else if (active === 3 || active === 4) onFocusChange('heart');
    else if (active === 5) onFocusChange('double-circulation');
    else if (active === 6) onFocusChange('pulse');
    else onFocusChange('all');
  }, [currentStep, presentationMode, onFocusChange]);

  const activePreset = INDICATOR_PRESETS[preset];

  return (
    <div className="space-y-6">
      {/* STEP 1: Blood Composition & Transport Modes (3.1.1) */}
      <StepReveal step={1} accentColor="#E11D48">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            1. 血液的成分与运输方式（3.1）
          </h2>
          <span className="rounded-xl bg-rose-50 px-3 py-1 text-base font-bold text-[#E11D48]">
            体重的 7%–8%
          </span>
        </div>

        <p className="text-[19px] text-slate-700 leading-relaxed mb-5">
          人体内运输营养物质、氧气和代谢废物的主要媒介是<strong>血液</strong>。成年人的血液总量约为体重的 7~8%。
        </p>

        {/* Interactive Test Tube + Hemoglobin */}
        <div className="grid gap-5 lg:grid-cols-2 mb-6">
          {/* Interactive Anticoagulant Settling Test Tube */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="font-bold text-lg text-slate-900 flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-[#E11D48]" />
                <span>图 3-2：血液分层实验</span>
              </div>
              <button
                type="button"
                onClick={() => setTubeSettled((v) => !v)}
                className={`rounded-xl px-4 py-2 text-base font-bold transition shadow-xs ${
                  tubeSettled
                    ? 'bg-slate-800 text-white hover:bg-slate-700'
                    : 'bg-[#E11D48] text-white hover:bg-rose-700'
                }`}
              >
                {tubeSettled ? '重置为新鲜血液' : '加抗凝剂（柠檬酸钠）并静置'}
              </button>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div className="relative aspect-square w-full max-w-[300px] overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img
                  src="./images/blood-centrifuge.png"
                  alt="新鲜血液与抗凝剂静置分层试管对比图"
                  className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
                />
                <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                  {/* Left tube highlight */}
                  <rect
                    x="228"
                    y="75"
                    width="242"
                    height="855"
                    rx="32"
                    fill={!tubeSettled ? 'transparent' : '#FFFFFF'}
                    fillOpacity={!tubeSettled ? 0 : 0.45}
                    stroke={!tubeSettled ? '#E11D48' : 'transparent'}
                    strokeWidth="6"
                    strokeDasharray="12 8"
                  />
                  {/* Right tube highlight / veil */}
                  <rect
                    x="530"
                    y="75"
                    width="242"
                    height="855"
                    rx="32"
                    fill={tubeSettled ? 'transparent' : '#FFFFFF'}
                    fillOpacity={tubeSettled ? 0 : 0.72}
                    stroke={tubeSettled ? '#D97706' : 'transparent'}
                    strokeWidth="6"
                  />

                  {!tubeSettled ? (
                    <>
                      <rect x="200" y="932" width="300" height="52" rx="12" fill="#991B1B" />
                      <text x="350" y="966" textAnchor="middle" fill="#FFFFFF" fontSize="28" fontWeight="bold">
                        新鲜血液（未分层）
                      </text>
                    </>
                  ) : (
                    <>
                      <rect x="782" y="390" width="204" height="54" rx="12" fill="#D97706" />
                      <text x="884" y="426" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                        血浆 55%
                      </text>
                      <line x1="740" y1="417" x2="782" y2="417" stroke="#D97706" strokeWidth="4" />

                      <rect x="782" y="750" width="204" height="54" rx="12" fill="#991B1B" />
                      <text x="884" y="786" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                        血细胞 45%
                      </text>
                      <line x1="740" y1="777" x2="782" y2="777" stroke="#991B1B" strokeWidth="4" />

                      <rect x="500" y="932" width="300" height="52" rx="12" fill="#0F172A" />
                      <text x="650" y="966" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                        静置分层后样本
                      </text>
                    </>
                  )}
                </svg>
              </div>

              <div className="w-full space-y-2.5 text-base sm:text-[17px] text-slate-700 leading-relaxed">
                {!tubeSettled ? (
                  <p>
                    点击按钮加入<strong>抗凝剂（如柠檬酸钠）</strong>防止血液凝固并静置离心，观察血液的分层现象。
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
                      <strong className="text-amber-900">上层：血浆（约 55%）</strong>
                      <div className="text-sm text-slate-700 mt-0.5">
                        透明淡黄色液体；<strong>90% 以上是水</strong>，其余 10% 为蛋白质、葡萄糖、矿物盐等溶质。
                      </div>
                    </div>
                    <div className="rounded-xl bg-rose-50 border border-rose-200 p-3">
                      <strong className="text-rose-900">下层：血细胞（约 45%）</strong>
                      <div className="text-sm text-slate-700 mt-0.5">
                        呈暗红色，包含红细胞、白细胞和血小板。
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Fig 3-4: Alveolus, Tissue Cell & Hemoglobin Exchange */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="font-bold text-lg text-slate-900">
                图 3-4：肺泡与组织细胞的物质交换
              </div>
              <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 text-sm font-bold gap-1">
                <button
                  type="button"
                  onClick={() => setGasExchangeTab('alveolus')}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    gasExchangeTab === 'alveolus' ? 'bg-[#E11D48] text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  肺泡气体交换
                </button>
                <button
                  type="button"
                  onClick={() => setGasExchangeTab('tissue')}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    gasExchangeTab === 'tissue' ? 'bg-[#2563EB] text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  组织细胞交换
                </button>
                <button
                  type="button"
                  onClick={() => setGasExchangeTab('hemoglobin')}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    gasExchangeTab === 'hemoglobin' ? 'bg-[#D97706] text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  血红蛋白载氧
                </button>
              </div>
            </div>

            {gasExchangeTab === 'hemoglobin' && (
              <div className="mb-3 flex justify-center">
                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setHbHighO2(true)}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      hbHighO2 ? 'bg-[#E11D48] text-white' : 'text-slate-600'
                    }`}
                  >
                    肺泡高氧区（结合 4 O₂）
                  </button>
                  <button
                    type="button"
                    onClick={() => setHbHighO2(false)}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      !hbHighO2 ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    组织细胞低氧区（释放 O₂）
                  </button>
                </div>
              </div>
            )}

            <div className="relative aspect-square w-full max-w-[400px] mx-auto overflow-hidden rounded-xl border border-slate-200 bg-white">
              <img
                src={
                  gasExchangeTab === 'alveolus'
                    ? './images/alveolus-exchange.png'
                    : gasExchangeTab === 'tissue'
                    ? './images/tissue-cell-exchange.png'
                    : './images/hemoglobin-oxygen.png'
                }
                alt={
                  gasExchangeTab === 'alveolus'
                    ? '肺泡与毛细血管气体交换底图'
                    : gasExchangeTab === 'tissue'
                    ? '毛细血管与组织细胞气体、营养及代谢废物交换底图'
                    : '红细胞内血红蛋白四亚基与血红素铁离子结合位点图'
                }
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                <defs>
                  <filter id="hbGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <marker id="exArrowAmber" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#D97706" />
                  </marker>
                  <marker id="exArrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#2563EB" />
                  </marker>
                  <marker id="exArrowGreen" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#16A34A" />
                  </marker>
                  <marker id="exArrowPurple" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#7C3AED" />
                  </marker>
                  <marker id="exArrowRed" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#E11D48" />
                  </marker>
                </defs>

                {gasExchangeTab === 'alveolus' && (
                  <g>
                    {/* Top Banner */}
                    <rect x="115" y="14" width="770" height="52" rx="14" fill="#E11D48" />
                    <text x="500" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                      肺泡高氧区：O₂ 扩散入血 · CO₂ 扩散排出肺泡
                    </text>

                    {/* Left Inflow (Deoxygenated) & Right Outflow (Oxygenated) */}
                    <path
                      d="M 65 210 L 92 290"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="7"
                      strokeLinecap="round"
                      markerEnd="url(#exArrowBlue)"
                    />
                    <rect x="18" y="152" width="154" height="40" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
                    <text x="95" y="179" textAnchor="middle" fill="#1D4ED8" fontSize="22" fontWeight="bold">
                      缺氧血流入
                    </text>

                    <path
                      d="M 906 292 L 932 212"
                      fill="none"
                      stroke="#E11D48"
                      strokeWidth="7"
                      strokeLinecap="round"
                      markerEnd="url(#exArrowRed)"
                    />
                    <rect x="828" y="152" width="154" height="40" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.5" />
                    <text x="905" y="179" textAnchor="middle" fill="#BE123C" fontSize="22" fontWeight="bold">
                      充氧血流出
                    </text>

                    {/* Alveolus Cavity Label */}
                    <rect x="385" y="318" width="230" height="44" rx="12" fill="#FFFFFF" fillOpacity="0.92" stroke="#BE123C" strokeWidth="2.5" />
                    <text x="500" y="348" textAnchor="middle" fill="#9F1239" fontSize="23" fontWeight="bold">
                      肺泡腔（高氧）
                    </text>

                    {/* Capillary Label */}
                    <line x1="225" y1="848" x2="310" y2="718" stroke="#1E293B" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="310" cy="718" r="5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="35" y="836" width="205" height="42" rx="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
                    <text x="137" y="864" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="bold">
                      肺泡毛细血管
                    </text>

                    {/* Bidirectional Exchange Paths + Animated Particles (negative begin!) */}
                    {/* O2: Alveolus -> Capillary */}
                    <path
                      id="alv-o2-1"
                      d="M 415 475 Q 320 515 215 568"
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="5"
                      strokeDasharray="10 7"
                      markerEnd="url(#exArrowAmber)"
                    />
                    <path
                      id="alv-o2-2"
                      d="M 595 475 Q 705 510 800 546"
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="5"
                      strokeDasharray="10 7"
                      markerEnd="url(#exArrowAmber)"
                    />
                    {/* CO2: Capillary -> Alveolus */}
                    <path
                      id="alv-co2-1"
                      d="M 155 442 Q 248 424 345 412"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="5"
                      strokeDasharray="10 7"
                      markerEnd="url(#exArrowBlue)"
                    />
                    <path
                      id="alv-co2-2"
                      d="M 548 776 Q 535 690 520 595"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="5"
                      strokeDasharray="10 7"
                      markerEnd="url(#exArrowBlue)"
                    />

                    {[0, 1.0].map((b, i) => (
                      <g key={`alv-p-${i}`}>
                        <g filter="url(#hbGlow)">
                          <circle r="22" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="3" />
                          <text y="7" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                            O₂
                          </text>
                          <animateMotion dur="2s" begin={`${-b}s`} repeatCount="indefinite">
                            <mpath href="#alv-o2-1" />
                          </animateMotion>
                        </g>
                        <g filter="url(#hbGlow)">
                          <circle r="22" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="3" />
                          <text y="7" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                            O₂
                          </text>
                          <animateMotion dur="2s" begin={`${-(b + 0.5)}s`} repeatCount="indefinite">
                            <mpath href="#alv-o2-2" />
                          </animateMotion>
                        </g>
                        <g filter="url(#hbGlow)">
                          <circle r="24" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
                          <text y="7" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="bold">
                            CO₂
                          </text>
                          <animateMotion dur="2.1s" begin={`${-(b + 0.25)}s`} repeatCount="indefinite">
                            <mpath href="#alv-co2-1" />
                          </animateMotion>
                        </g>
                        <g filter="url(#hbGlow)">
                          <circle r="24" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
                          <text y="7" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="bold">
                            CO₂
                          </text>
                          <animateMotion dur="2.1s" begin={`${-(b + 0.75)}s`} repeatCount="indefinite">
                            <mpath href="#alv-co2-2" />
                          </animateMotion>
                        </g>
                      </g>
                    ))}

                    <rect x="85" y="926" width="830" height="52" rx="12" fill="#0F172A" fillOpacity="0.88" />
                    <text x="500" y="960" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                      肺泡与毛细血管壁极薄 · O₂ 入血与血红蛋白结合成充氧血
                    </text>
                  </g>
                )}

                {gasExchangeTab === 'tissue' && (
                  <g>
                    {/* Top Banner */}
                    <rect x="70" y="12" width="860" height="50" rx="14" fill="#2563EB" />
                    <text x="500" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                      组织细胞低氧区：释放 O₂ 与养分 · 带走 CO₂ 与代谢废物
                    </text>

                    {/* Compact Molecule Legend Row inside top open white band (y=74..114) */}
                    <rect x="64" y="74" width="204" height="38" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                    <text x="166" y="100" textAnchor="middle" fill="#92400E" fontSize="20" fontWeight="bold">
                      ● O₂ 氧气
                    </text>
                    <rect x="282" y="74" width="212" height="38" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
                    <text x="388" y="100" textAnchor="middle" fill="#166534" fontSize="20" fontWeight="bold">
                      ● 葡萄糖 / 养分
                    </text>
                    <rect x="508" y="74" width="210" height="38" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                    <text x="613" y="100" textAnchor="middle" fill="#1E40AF" fontSize="20" fontWeight="bold">
                      ● CO₂ 二氧化碳
                    </text>
                    <rect x="732" y="74" width="204" height="38" rx="10" fill="#F3E8FF" stroke="#7C3AED" strokeWidth="2" />
                    <text x="834" y="100" textAnchor="middle" fill="#5B21B6" fontSize="20" fontWeight="bold">
                      ● 代谢废物
                    </text>

                    {/* Clean Anatomical Callouts in open white spaces */}
                    <line x1="120" y1="392" x2="175" y2="305" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="175" cy="305" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="20" y="388" width="128" height="42" rx="10" fill="#FFFFFF" stroke="#BE123C" strokeWidth="2.5" />
                    <text x="84" y="416" textAnchor="middle" fill="#9F1239" fontSize="22" fontWeight="bold">
                      红细胞
                    </text>

                    <line x1="168" y1="675" x2="295" y2="625" stroke="#1E293B" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="295" cy="625" r="5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="20" y="655" width="152" height="42" rx="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
                    <text x="96" y="683" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="bold">
                      毛细血管
                    </text>

                    <line x1="820" y1="365" x2="735" y2="415" stroke="#B45309" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="735" cy="415" r="5" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="818" y="340" width="154" height="44" rx="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.5" />
                    <text x="895" y="369" textAnchor="middle" fill="#92400E" fontSize="22" fontWeight="bold">
                      组织细胞
                    </text>

                    {/* Exchange Paths across capillary wall <-> tissue cells */}
                    {/* 1. O2: Capillary -> Main Tissue Cell */}
                    <path
                      id="tis-o2"
                      d="M 275 495 Q 375 445 505 422"
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="5"
                      strokeDasharray="10 7"
                      markerEnd="url(#exArrowAmber)"
                    />
                    {/* 2. Nutrients: Capillary -> Upper-mid Tissue Cell */}
                    <path
                      id="tis-nut"
                      d="M 218 405 Q 315 310 448 258"
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth="5"
                      strokeDasharray="10 7"
                      markerEnd="url(#exArrowGreen)"
                    />
                    {/* 3. CO2: Main Tissue Cell -> Capillary */}
                    <path
                      id="tis-co2"
                      d="M 555 505 Q 478 575 390 645"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="5"
                      strokeDasharray="10 7"
                      markerEnd="url(#exArrowBlue)"
                    />
                    {/* 4. Metabolic Waste: Main Tissue Cell -> Capillary */}
                    <path
                      id="tis-waste"
                      d="M 638 528 Q 578 640 512 738"
                      fill="none"
                      stroke="#7C3AED"
                      strokeWidth="5"
                      strokeDasharray="10 7"
                      markerEnd="url(#exArrowPurple)"
                    />

                    {[0, 1.05].map((b, i) => (
                      <g key={`tis-p-${i}`}>
                        <g filter="url(#hbGlow)">
                          <circle r="22" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="3" />
                          <text y="7" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                            O₂
                          </text>
                          <animateMotion dur="2.1s" begin={`${-b}s`} repeatCount="indefinite">
                            <mpath href="#tis-o2" />
                          </animateMotion>
                        </g>
                        <g filter="url(#hbGlow)">
                          <rect x="-26" y="-16" width="52" height="32" rx="14" fill="#16A34A" stroke="#FFFFFF" strokeWidth="3" />
                          <text y="6" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="bold">
                            养分
                          </text>
                          <animateMotion dur="2.1s" begin={`${-(b + 0.4)}s`} repeatCount="indefinite">
                            <mpath href="#tis-nut" />
                          </animateMotion>
                        </g>
                        <g filter="url(#hbGlow)">
                          <circle r="24" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
                          <text y="7" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="bold">
                            CO₂
                          </text>
                          <animateMotion dur="2.1s" begin={`${-(b + 0.2)}s`} repeatCount="indefinite">
                            <mpath href="#tis-co2" />
                          </animateMotion>
                        </g>
                        <g filter="url(#hbGlow)">
                          <rect x="-26" y="-16" width="52" height="32" rx="14" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="3" />
                          <text y="6" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="bold">
                            废物
                          </text>
                          <animateMotion dur="2.1s" begin={`${-(b + 0.65)}s`} repeatCount="indefinite">
                            <mpath href="#tis-waste" />
                          </animateMotion>
                        </g>
                      </g>
                    ))}

                    <rect x="75" y="926" width="850" height="52" rx="12" fill="#0F172A" fillOpacity="0.88" />
                    <text x="500" y="960" textAnchor="middle" fill="#FFFFFF" fontSize="23" fontWeight="bold">
                      血红蛋白释放 O₂ 与养分供细胞利用 · 回收 CO₂ 与尿素等废物
                    </text>
                  </g>
                )}

                {gasExchangeTab === 'hemoglobin' && (
                  <g>
                    {/* Top State Pill */}
                    <rect
                      x="190"
                      y="24"
                      width="620"
                      height="58"
                      rx="16"
                      fill={hbHighO2 ? '#E11D48' : '#2563EB'}
                    />
                    <text x="500" y="62" textAnchor="middle" fill="#FFFFFF" fontSize="28" fontWeight="bold">
                      {hbHighO2 ? '氧合血红蛋白（结合 4 个 O₂）' : '血红蛋白（低氧释放 O₂）'}
                    </text>

                    {hbHighO2 ? (
                      <g>
                        {[
                          { id: 'hb-bind-1', cx: 405, cy: 398, d: 'M 60 190 Q 220 240 405 398' },
                          { id: 'hb-bind-2', cx: 595, cy: 398, d: 'M 940 190 Q 780 240 595 398' },
                          { id: 'hb-bind-3', cx: 405, cy: 602, d: 'M 60 830 Q 220 760 405 602' },
                          { id: 'hb-bind-4', cx: 595, cy: 602, d: 'M 940 830 Q 780 760 595 602' },
                        ].map((p, idx) => (
                          <g key={p.id}>
                            <circle
                              cx={p.cx}
                              cy={p.cy}
                              r="32"
                              fill="#F59E0B"
                              fillOpacity="0.18"
                              stroke="#F59E0B"
                              strokeWidth="3.5"
                            />
                            <path
                              id={p.id}
                              d={p.d}
                              fill="none"
                              stroke="#F59E0B"
                              strokeWidth="4"
                              strokeDasharray="10 8"
                              opacity="0.65"
                              markerEnd="url(#exArrowAmber)"
                            />
                            <g filter="url(#hbGlow)">
                              <circle r="28" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="4" />
                              <text y="9" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="bold">
                                O₂
                              </text>
                              <animateMotion dur="2s" begin={`${-(idx * 0.25)}s`} repeatCount="indefinite">
                                <mpath href={`#${p.id}`} />
                              </animateMotion>
                            </g>
                          </g>
                        ))}
                      </g>
                    ) : (
                      <g>
                        {[
                          { id: 'hb-rel-1', d: 'M 405 398 Q 220 240 60 190' },
                          { id: 'hb-rel-2', d: 'M 595 398 Q 780 240 940 190' },
                          { id: 'hb-rel-3', d: 'M 405 602 Q 220 760 60 830' },
                          { id: 'hb-rel-4', d: 'M 595 602 Q 780 760 940 830' },
                        ].map((p, idx) => (
                          <g key={p.id}>
                            <path
                              id={p.id}
                              d={p.d}
                              fill="none"
                              stroke="#F59E0B"
                              strokeWidth="4"
                              strokeDasharray="10 8"
                              opacity="0.65"
                              markerEnd="url(#exArrowAmber)"
                            />
                            <g filter="url(#hbGlow)">
                              <circle r="28" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="4" />
                              <text y="9" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="bold">
                                O₂
                              </text>
                              <animateMotion dur="2s" begin={`${-(idx * 0.25)}s`} repeatCount="indefinite">
                                <mpath href={`#${p.id}`} />
                              </animateMotion>
                            </g>
                          </g>
                        ))}
                      </g>
                    )}

                    <rect x="275" y="922" width="450" height="52" rx="12" fill="#0F172A" fillOpacity="0.88" />
                    <text x="500" y="957" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                      {hbHighO2 ? '肺泡高氧区 · 紧密结合氧气' : '组织细胞区 · 释放氧气供呼吸'}
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed">
              {gasExchangeTab === 'alveolus' ? (
                <>
                  <strong>肺泡气体交换（高氧区）：</strong>肺泡内氧气浓度高、二氧化碳浓度低。氧气穿过肺泡壁和毛细血管壁进入血液，与红细胞内<strong>血红蛋白</strong>结合（1 个血红蛋白最多结合 4 个 O₂），使缺氧血转为充氧血；同时血液中的二氧化碳扩散进入肺泡排出体外。
                </>
              ) : gasExchangeTab === 'tissue' ? (
                <>
                  <strong>组织细胞物质交换（低氧区）：</strong>组织细胞因不断进行呼吸作用消耗氧气并产生二氧化碳，血液中的氧合血红蛋白在此释放氧气，连同血浆中的葡萄糖等<strong>养分</strong>一起穿过毛细血管壁进入组织细胞；细胞产生的<strong>二氧化碳和尿素等代谢废物</strong>则扩散进入毛细血管随血液运走。
                </>
              ) : hbHighO2 ? (
                <>
                  <strong>血红蛋白特性（高氧环境）：</strong>血红蛋白（占红细胞干重 97%）在氧浓度高的肺泡处与氧结合能力强，1 个血红蛋白最多可结合 <strong>4 个氧气分子</strong>形成鲜红色的氧合血红蛋白。
                </>
              ) : (
                <>
                  <strong>血红蛋白特性（低氧环境）：</strong>到达氧浓度低的组织细胞处时，血红蛋白与氧的结合能力减弱，氧气脱离并扩散进入细胞供呼吸作用使用。
                </>
              )}
            </p>
          </div>
        </div>

        {/* Interactive Blood Cells Microscopy Panel (Fig 3-3) */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="font-bold text-lg text-slate-900">
              图 3-3：血液成分交互观察（点击细胞或下方表格行联动高亮）
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['rbc', '红细胞', '#E11D48'],
                  ['wbc', '白细胞', '#4338CA'],
                  ['platelet', '血小板', '#B45309'],
                  ['plasma', '血浆环境', '#D97706'],
                ] as [BloodCompId, string, string][]
              ).map(([id, label, col]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedBloodComp(id)}
                  className={`rounded-lg px-3 py-1 text-sm font-bold border transition ${
                    selectedBloodComp === id
                      ? 'text-white'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                  style={selectedBloodComp === id ? { backgroundColor: col, borderColor: col } : undefined}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-12 items-center">
            <div className="sm:col-span-7">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img
                  src="./images/blood-cells.png"
                  alt="人类血液中的三种血细胞（红细胞、白细胞、血小板）显微对比图"
                  className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
                />
                <svg viewBox="0 0 1000 562" className="absolute inset-0 h-full w-full select-none">
                  {/* Plasma ambient frame */}
                  {selectedBloodComp === 'plasma' && (
                    <rect
                      x="14"
                      y="14"
                      width="972"
                      height="534"
                      rx="24"
                      fill="#FEF3C7"
                      fillOpacity="0.28"
                      stroke="#D97706"
                      strokeWidth="8"
                    />
                  )}

                  {/* RBC Hotspot (Left) */}
                  <g onClick={() => setSelectedBloodComp('rbc')} className="cursor-pointer">
                    <ellipse
                      cx="315"
                      cy="281"
                      rx="145"
                      ry="145"
                      fill="transparent"
                      stroke={selectedBloodComp === 'rbc' ? '#E11D48' : 'transparent'}
                      strokeWidth="6"
                      strokeDasharray="12 8"
                    />
                    <rect
                      x="185"
                      y="468"
                      width="240"
                      height="54"
                      rx="12"
                      fill={selectedBloodComp === 'rbc' ? '#E11D48' : '#FFFFFF'}
                      stroke="#E11D48"
                      strokeWidth="3"
                    />
                    <text
                      x="305"
                      y="504"
                      textAnchor="middle"
                      fill={selectedBloodComp === 'rbc' ? '#FFFFFF' : '#9F1239'}
                      fontSize="26"
                      fontWeight="bold"
                    >
                      红细胞（双凹无核）
                    </text>
                  </g>

                  {/* WBC Hotspot (Center) */}
                  <g onClick={() => setSelectedBloodComp('wbc')} className="cursor-pointer">
                    <circle
                      cx="530"
                      cy="281"
                      r="125"
                      fill="transparent"
                      stroke={selectedBloodComp === 'wbc' ? '#4338CA' : 'transparent'}
                      strokeWidth="6"
                      strokeDasharray="12 8"
                    />
                    <rect
                      x="432"
                      y="468"
                      width="216"
                      height="54"
                      rx="12"
                      fill={selectedBloodComp === 'wbc' ? '#4338CA' : '#FFFFFF'}
                      stroke="#4338CA"
                      strokeWidth="3"
                    />
                    <text
                      x="540"
                      y="504"
                      textAnchor="middle"
                      fill={selectedBloodComp === 'wbc' ? '#FFFFFF' : '#3730A3'}
                      fontSize="26"
                      fontWeight="bold"
                    >
                      白细胞（有核）
                    </text>
                  </g>

                  {/* Platelets Hotspot (Right) */}
                  <g onClick={() => setSelectedBloodComp('platelet')} className="cursor-pointer">
                    <ellipse
                      cx="740"
                      cy="281"
                      rx="105"
                      ry="120"
                      fill="transparent"
                      stroke={selectedBloodComp === 'platelet' ? '#D97706' : 'transparent'}
                      strokeWidth="6"
                      strokeDasharray="12 8"
                    />
                    <rect
                      x="656"
                      y="468"
                      width="216"
                      height="54"
                      rx="12"
                      fill={selectedBloodComp === 'platelet' ? '#D97706' : '#FFFFFF'}
                      stroke="#D97706"
                      strokeWidth="3"
                    />
                    <text
                      x="764"
                      y="504"
                      textAnchor="middle"
                      fill={selectedBloodComp === 'platelet' ? '#FFFFFF' : '#92400E'}
                      fontSize="26"
                      fontWeight="bold"
                    >
                      血小板（碎片）
                    </text>
                  </g>
                </svg>
              </div>
            </div>
            <div className="sm:col-span-5 rounded-xl bg-white border border-slate-200 p-3.5 text-base text-slate-700">
              {selectedBloodComp === 'rbc' && (
                <>
                  <strong className="text-[#E11D48]">红细胞（450万–600万/μL）：</strong>
                  数量最多，成熟时无细胞核，表面特定物质决定人类血型，依赖血红蛋白运输氧气。
                </>
              )}
              {selectedBloodComp === 'wbc' && (
                <>
                  <strong className="text-indigo-700">白细胞（4000–11000/μL）：</strong>
                  体积最大、有细胞核，可变形穿过毛细血管壁进入组织间隙吞噬病原体。
                </>
              )}
              {selectedBloodComp === 'platelet' && (
                <>
                  <strong className="text-amber-700">血小板（15万–45万/μL）：</strong>
                  体积最小、无核细胞碎片，在伤口处聚集形成临时栓塞并释放物质促进血液凝固。
                </>
              )}
              {selectedBloodComp === 'plasma' && (
                <>
                  <strong className="text-amber-600">血浆（占全血约 55%）：</strong>
                  液态基质（90%+水），运送血细胞并溶解营养物质和废物，部分渗出形成组织液。
                </>
              )}
            </div>
          </div>
        </div>

        {/* Blood Cells & Plasma Comparison Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-base sm:text-[17px]">
            <thead>
              <tr className="bg-slate-100 text-slate-900">
                <th className="p-3.5 font-bold border-b border-slate-200 w-36">成分</th>
                <th className="p-3.5 font-bold border-b border-slate-200">形态与数量特点</th>
                <th className="p-3.5 font-bold border-b border-slate-200">主要功能</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              <tr
                onClick={() => setSelectedBloodComp('rbc')}
                className={`cursor-pointer transition ${selectedBloodComp === 'rbc' ? 'bg-rose-50/80' : 'hover:bg-slate-50'}`}
              >
                <td className="p-3.5 font-bold text-[#E11D48]">红细胞</td>
                <td className="p-3.5 text-slate-700">
                  双凹圆盘型、数量最多（450万–600万个/微升）、<strong>成熟时无细胞核</strong>、寿命约120天；细胞膜表面特定物质是判定血型依据。
                </td>
                <td className="p-3.5 font-medium text-slate-800">主要运输氧气（依靠血红蛋白）。</td>
              </tr>
              <tr
                onClick={() => setSelectedBloodComp('wbc')}
                className={`cursor-pointer transition ${selectedBloodComp === 'wbc' ? 'bg-indigo-50/80' : 'hover:bg-slate-50'}`}
              >
                <td className="p-3.5 font-bold text-indigo-700">白细胞</td>
                <td className="p-3.5 text-slate-700">
                  通常球型，可变形穿过血管壁；数量最少（4000–11000个/微升）；种类多且<strong>有细胞核</strong>。
                </td>
                <td className="p-3.5 font-medium text-slate-800">负责免疫功能，识别并消灭入侵的病原体。</td>
              </tr>
              <tr
                onClick={() => setSelectedBloodComp('platelet')}
                className={`cursor-pointer transition ${selectedBloodComp === 'platelet' ? 'bg-amber-50/80' : 'hover:bg-slate-50'}`}
              >
                <td className="p-3.5 font-bold text-amber-700">血小板</td>
                <td className="p-3.5 text-slate-700">
                  小而不规则的细胞碎片，体积最小；数量中等（15万–45万个/微升）；<strong>无细胞核</strong>，寿命7–10天。
                </td>
                <td className="p-3.5 font-medium text-slate-800">止血与凝血关键：伤口处聚集形成临时栓塞并促凝血。</td>
              </tr>
              <tr
                onClick={() => setSelectedBloodComp('plasma')}
                className={`cursor-pointer transition ${selectedBloodComp === 'plasma' ? 'bg-yellow-50/80' : 'hover:bg-slate-50'}`}
              >
                <td className="p-3.5 font-bold text-amber-600">血浆</td>
                <td className="p-3.5 text-slate-700">血液中的液态成分，无细胞结构（含90%以上水及蛋白质、葡萄糖、矿物盐等）。</td>
                <td className="p-3.5 font-medium text-slate-800">运送血细胞；部分渗出毛细血管形成组织液进行物质交换。</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Two Transport Modes */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-base">
            <strong className="text-amber-900">方式 ① 溶解运输：</strong>
            营养物质（葡萄糖、氨基酸、矿物盐等）溶解在<strong>血浆</strong>中进行运输。
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-base">
            <strong className="text-rose-900">方式 ② 结合运输：</strong>
            氧气透过<strong>红细胞中的血红蛋白</strong>结合后进行运输。
          </div>
        </div>

        <div className="mt-5">
          <ThinkCard
            title="3.1 动动脑（红细胞结构与图 3-5 血液样本）"
            items={[
              {
                id: 't1',
                question: '红细胞两面凹陷的圆盘型结构为什么有利于物质运输？',
                answer:
                  '双凹圆盘型结构大大增加了红细胞的表面积与体积比，有利于氧气更快速地扩散进出红细胞；同时成熟红细胞没有细胞核，能腾出更多空间容纳血红蛋白，且形态柔软易于变形通过狭窄的毛细血管。',
              },
              {
                id: 't2',
                question:
                  '图 3-5 的四管血液中：①为新鲜血液，②为分层后的正常血液，③为红血球破裂后形成的血清，④为因血液中脂质含量较高而呈现混浊的血清。将 ③ 和 ④ 的血液与 ② 相比较，可以发现有什么不同？',
                visual: <FourBloodTubesInteractive />,
                answer:
                  '② 的上层血浆呈透明淡黄色；③ 因红细胞破裂导致血红蛋白释放到血清中，上层液体呈红色且可能含有血凝块（自然凝固后的血清）；④ 因血液中脂质含量过高，上层血清呈浅乳白色混浊状而不透明。',
              },
            ]}
          />
        </div>
      </StepReveal>

      {/* STEP 2: Blood Vessels Comparison (3.2) */}
      <StepReveal step={2} accentColor="#2563EB">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            2. 血管的构造与种类差异（3.2）
          </h2>
          <span className="rounded-xl bg-blue-50 px-3 py-1 text-base font-bold text-[#2563EB]">
            封闭式循环系统
          </span>
        </div>

        <p className="text-[19px] text-slate-700 mb-4">
          血管与心脏构成<strong>封闭式循环系统</strong>，减少血液与外界接触、降低病原体入侵风险。点击下方切换查看三种血管的结构特点：
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { id: 'artery' as const, label: '动脉（Artery）', color: '#E11D48' },
            { id: 'vein' as const, label: '静脉（Vein）', color: '#2563EB' },
            { id: 'capillary' as const, label: '毛细血管（Capillary）', color: '#D97706' },
          ].map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedVessel(v.id)}
              className={`rounded-xl px-4 py-2 text-base font-bold transition border ${
                selectedVessel === v.id
                  ? 'text-white shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
              style={
                selectedVessel === v.id
                  ? { backgroundColor: v.color, borderColor: v.color }
                  : undefined
              }
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-12 items-center rounded-2xl border border-slate-200 bg-slate-50 p-5">
          {/* High-res Vessel Cross-Section + Transparent SVG Overlay */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
              <img
                src={
                  selectedVessel === 'artery'
                    ? './images/vessel-artery.png'
                    : selectedVessel === 'vein'
                    ? './images/vessel-vein.png'
                    : './images/vessel-capillary.png'
                }
                alt={
                  selectedVessel === 'artery'
                    ? '动脉纵切面构造图'
                    : selectedVessel === 'vein'
                    ? '静脉纵切面与单向瓣膜图'
                    : '毛细血管单层上皮细胞图'
                }
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 750" className="absolute inset-0 h-full w-full select-none">
                <defs>
                  <filter id="vesselGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {selectedVessel === 'artery' && (
                  <g>
                    <rect x="120" y="20" width="760" height="58" rx="14" fill="#BE123C" />
                    <text x="500" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="28" fontWeight="bold">
                      动脉：管壁厚、弹性纤维与平滑肌发达
                    </text>

                    {/* High pressure arterial flow */}
                    <path id="va-flow" d="M 150 375 L 860 375" fill="none" stroke="none" />
                    {[0, 0.5, 1.0].map((b, i) => (
                      <circle key={i} r="13" fill="#FFF1F2" stroke="#E11D48" strokeWidth="4" filter="url(#vesselGlow)">
                        <animateMotion dur="1.4s" begin={`${-b}s`} repeatCount="indefinite">
                          <mpath href="#va-flow" />
                        </animateMotion>
                      </circle>
                    ))}

                    {/* Top & Bottom Structural Labels */}
                    <rect x="145" y="100" width="235" height="46" rx="10" fill="#FFFFFF" stroke="#BE123C" strokeWidth="2.5" />
                    <text x="262" y="131" textAnchor="middle" fill="#9F1239" fontSize="22" fontWeight="bold">
                      结缔组织与弹性纤维
                    </text>
                    <line x1="262" y1="146" x2="262" y2="215" stroke="#BE123C" strokeWidth="3" />

                    <rect x="615" y="100" width="245" height="46" rx="10" fill="#FFFFFF" stroke="#BE123C" strokeWidth="2.5" />
                    <text x="737" y="131" textAnchor="middle" fill="#9F1239" fontSize="22" fontWeight="bold">
                      厚平滑肌（抗高压）
                    </text>
                    <line x1="737" y1="146" x2="737" y2="265" stroke="#BE123C" strokeWidth="3" />

                    <rect x="200" y="666" width="600" height="52" rx="12" fill="#0F172A" fillOpacity="0.88" />
                    <text x="500" y="701" textAnchor="middle" fill="#FFFFFF" fontSize="25" fontWeight="bold">
                      血压高 · 承受强血流冲击 · 离心方向输送
                    </text>
                  </g>
                )}

                {selectedVessel === 'vein' && (
                  <g>
                    <rect x="130" y="20" width="740" height="58" rx="14" fill="#1D4ED8" />
                    <text x="500" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="28" fontWeight="bold">
                      静脉：管壁较薄、内有单向瓣膜防倒流
                    </text>

                    {/* Skeletal muscle squeeze indicators */}
                    {muscleSqueeze && (
                      <g>
                        <rect x="230" y="95" width="540" height="46" rx="12" fill="#D97706" />
                        <text x="500" y="126" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                          ↓ 骨骼肌收缩挤压管壁，推动血液回流 ↓
                        </text>
                        <rect x="230" y="608" width="540" height="46" rx="12" fill="#D97706" />
                        <text x="500" y="639" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                          ↑ 骨骼肌收缩挤压管壁，瓣膜开放 ↑
                        </text>
                      </g>
                    )}

                    {/* Venous flow */}
                    <path id="vv-flow" d="M 150 375 L 860 375" fill="none" stroke="none" />
                    {[0, 0.7, 1.4].map((b, i) => (
                      <circle key={i} r="13" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="4" filter="url(#vesselGlow)">
                        <animateMotion dur={muscleSqueeze ? '1.1s' : '2.3s'} begin={`${-b}s`} repeatCount="indefinite">
                          <mpath href="#vv-flow" />
                        </animateMotion>
                      </circle>
                    ))}

                    {/* Valve Callout */}
                    <circle
                      cx="505"
                      cy="375"
                      r="96"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="5"
                      strokeDasharray="12 8"
                    />
                    <rect x="345" y="672" width="310" height="50" rx="12" fill="#0F172A" fillOpacity="0.9" />
                    <text x="500" y="705" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                      {muscleSqueeze ? '挤压加速回流 · 瓣膜单向开放' : '单向半月形瓣膜（防倒流）'}
                    </text>
                  </g>
                )}

                {selectedVessel === 'capillary' && (
                  <g>
                    <defs>
                      <marker id="capArrowGreen" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                        <path d="M0,0 L8,4 L0,8 Z" fill="#16A34A" />
                      </marker>
                      <marker id="capArrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                        <path d="M0,0 L8,4 L0,8 Z" fill="#2563EB" />
                      </marker>
                    </defs>

                    <rect x="130" y="12" width="740" height="50" rx="12" fill="#B45309" />
                    <text x="500" y="46" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="bold">
                      毛细血管：单层上皮细胞壁 · 与周围组织细胞交换物质
                    </text>

                    {/* Top Legend Pills above top tissue cells (y < 135) */}
                    <rect x="128" y="72" width="356" height="40" rx="10" fill="#16A34A" />
                    <text x="306" y="99" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="bold">
                      O₂ / 养分 → 渗出进入组织细胞
                    </text>

                    <rect x="516" y="72" width="356" height="40" rx="10" fill="#2563EB" />
                    <text x="694" y="99" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="bold">
                      CO₂ / 废物 ← 从组织细胞回渗
                    </text>

                    {/* Subtle dashed directional guide arrows between lumen (y=374) & top/bottom tissue cells */}
                    <path
                      id="vc-out-top-1"
                      d="M 285 360 L 285 204"
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth="3.5"
                      strokeDasharray="7 5"
                      markerEnd="url(#capArrowGreen)"
                      opacity="0.7"
                    />
                    <path
                      id="vc-out-top-2"
                      d="M 425 360 L 425 204"
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth="3.5"
                      strokeDasharray="7 5"
                      markerEnd="url(#capArrowGreen)"
                      opacity="0.7"
                    />
                    <path
                      id="vc-out-bot-1"
                      d="M 355 388 L 355 544"
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth="3.5"
                      strokeDasharray="7 5"
                      markerEnd="url(#capArrowGreen)"
                      opacity="0.7"
                    />

                    <path
                      id="vc-in-top-1"
                      d="M 645 204 L 645 360"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="3.5"
                      strokeDasharray="7 5"
                      markerEnd="url(#capArrowBlue)"
                      opacity="0.7"
                    />
                    <path
                      id="vc-in-bot-1"
                      d="M 575 544 L 575 388"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="3.5"
                      strokeDasharray="7 5"
                      markerEnd="url(#capArrowBlue)"
                      opacity="0.7"
                    />
                    <path
                      id="vc-in-bot-2"
                      d="M 715 544 L 715 388"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="3.5"
                      strokeDasharray="7 5"
                      markerEnd="url(#capArrowBlue)"
                      opacity="0.7"
                    />

                    {/* Exchange particle animation */}
                    {capillaryExchange && (
                      <g>
                        {[0, 0.85].map((b, i) => (
                          <g key={i}>
                            <circle r="11" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#vesselGlow)">
                              <animateMotion dur="1.7s" begin={`${-b}s`} repeatCount="indefinite">
                                <mpath href="#vc-out-top-1" />
                              </animateMotion>
                            </circle>
                            <circle r="11" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#vesselGlow)">
                              <animateMotion dur="1.7s" begin={`${-(b + 0.4)}s`} repeatCount="indefinite">
                                <mpath href="#vc-out-top-2" />
                              </animateMotion>
                            </circle>
                            <circle r="11" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#vesselGlow)">
                              <animateMotion dur="1.7s" begin={`${-(b + 0.25)}s`} repeatCount="indefinite">
                                <mpath href="#vc-out-bot-1" />
                              </animateMotion>
                            </circle>
                            <circle r="11" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#vesselGlow)">
                              <animateMotion dur="1.7s" begin={`${-(b + 0.15)}s`} repeatCount="indefinite">
                                <mpath href="#vc-in-top-1" />
                              </animateMotion>
                            </circle>
                            <circle r="11" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#vesselGlow)">
                              <animateMotion dur="1.7s" begin={`${-(b + 0.5)}s`} repeatCount="indefinite">
                                <mpath href="#vc-in-bot-1" />
                              </animateMotion>
                            </circle>
                            <circle r="11" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#vesselGlow)">
                              <animateMotion dur="1.7s" begin={`${-(b + 0.35)}s`} repeatCount="indefinite">
                                <mpath href="#vc-in-bot-2" />
                              </animateMotion>
                            </circle>
                          </g>
                        ))}
                      </g>
                    )}

                    {/* Bottom Tissue Cells caption + Summary bar inside bottom white margin (y > 615) */}
                    <rect x="270" y="620" width="460" height="36" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                    <text x="500" y="645" textAnchor="middle" fill="#92400E" fontSize="20" fontWeight="bold">
                      上下两侧为周围组织细胞 · 经组织液完成双向交换
                    </text>

                    <rect x="175" y="668" width="650" height="50" rx="12" fill="#0F172A" fillOpacity="0.88" />
                    <text x="500" y="701" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                      管壁极薄 · 红细胞单行通过 · 物质交换主要场所
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Description */}
          <div className="lg:col-span-6 space-y-3 text-[18px] text-slate-700">
            {selectedVessel === 'artery' && (
              <>
                <div className="font-bold text-xl text-[#E11D48]">动脉（离心运输）</div>
                <p>将血液从心脏输送至全身，<strong>血压高，管壁厚且具弹性</strong>（平滑肌与弹性纤维丰富），可承受强血流冲击。</p>
                <p className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-base">
                  ⚠️ <strong>注意特例：</strong>除了<strong>肺动脉</strong>（流缺氧血）外，一般动脉流的是富含氧气的充氧血。
                </p>
              </>
            )}
            {selectedVessel === 'vein' && (
              <>
                <div className="font-bold text-xl text-[#2563EB]">静脉（回心运输）</div>
                <p>将血液从身体各部回流心脏，<strong>血压低，管壁较薄且弹性小</strong>，内有<strong>单向瓣膜</strong>防止血液倒流。</p>
                <button
                  type="button"
                  onClick={() => setMuscleSqueeze((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-base font-bold text-white hover:bg-blue-700 transition"
                >
                  <Activity className="h-4 w-4" />
                  <span>{muscleSqueeze ? '停止骨骼肌挤压' : '模拟骨骼肌收缩挤压回流'}</span>
                </button>
                <p className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-base">
                  ⚠️ <strong>注意特例：</strong>除了<strong>肺静脉</strong>（流充氧血）外，一般静脉流的是富含二氧化碳的缺氧血。
                </p>
              </>
            )}
            {selectedVessel === 'capillary' && (
              <>
                <div className="font-bold text-xl text-[#D97706]">毛细血管（物质交换站）</div>
                <p>连接小动脉与小静脉，<strong>管壁极薄，仅由一层上皮细胞构成</strong>，血流速度最慢，只允许红细胞单行通过，是气体与营养物质交换的主要场所。</p>
                <button
                  type="button"
                  onClick={() => setCapillaryExchange((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-4 py-2 text-base font-bold text-white hover:bg-amber-700 transition"
                >
                  <Activity className="h-4 w-4" />
                  <span>{capillaryExchange ? '暂停物质交换演示' : '演示物质交换动画'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </StepReveal>

      {/* STEP 3: Power Source of Blood Flow (3.2.1) */}
      <StepReveal step={3} accentColor="#E11D48">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            3. 血液流动的动力来源（3.2.1）
          </h2>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-sm font-bold">
            {[
              { id: 'auto' as const, label: '周期自动跳动' },
              { id: 'diastole' as const, label: '心脏舒张（回流）' },
              { id: 'systole' as const, label: '心脏收缩（泵出）' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPumpPhase(m.id)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  pumpPhase === m.id ? 'bg-[#E11D48] text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[19px] text-slate-700 mb-5">
          血液流动的动力来源是<strong>心脏</strong>。心脏通过<strong>周期性的收缩与舒张</strong>产生压力，配合三种血管推动血液持续循环。
        </p>

        {/* Heart Diastole / Systole Pumping Cycle Animated GIF Visual */}
        <div className="grid gap-5 lg:grid-cols-12 items-center mb-5">
          <div className="lg:col-span-6">
            <div className="relative aspect-square w-full max-w-[440px] mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src={
                  pumpPhase === 'diastole'
                    ? './images/heart-pump-diastole.gif'
                    : pumpPhase === 'systole'
                    ? './images/heart-pump-systole.gif'
                    : './images/heart-pump-cycle.gif'
                }
                alt="图 3-8：心脏收缩泵出与舒张回流动画图"
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                <rect
                  x="130"
                  y="14"
                  width="740"
                  height="48"
                  rx="12"
                  fill={pumpPhase === 'diastole' ? '#2563EB' : pumpPhase === 'systole' ? '#E11D48' : '#0F172A'}
                  fillOpacity="0.92"
                />
                <text x="500" y="46" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                  {pumpPhase === 'diastole'
                    ? '心脏舒张：心腔扩大，血液顺压回流心腔'
                    : pumpPhase === 'systole'
                    ? '心脏收缩：心室加压，血液强势泵出动脉'
                    : '图 3-8：心脏周期性收缩（泵出）与舒张（回流）'}
                </text>

                <rect x="115" y="932" width="365" height="44" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.5" />
                <text x="297" y="961" textAnchor="middle" fill="#BE123C" fontSize="20" fontWeight="bold">
                  ● 红色荧光＝充氧血及流向
                </text>

                <rect x="520" y="932" width="365" height="44" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
                <text x="702" y="961" textAnchor="middle" fill="#1D4ED8" fontSize="20" fontWeight="bold">
                  ● 蓝色荧光＝缺氧血及流向
                </text>
              </svg>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div
              onClick={() => setPumpPhase('diastole')}
              className={`cursor-pointer rounded-2xl border-2 p-5 transition ${
                pumpPhase === 'diastole' ? 'border-[#2563EB] bg-blue-50/70 shadow-xs' : 'border-slate-200 bg-slate-50 hover:bg-blue-50/30'
              }`}
            >
              <div className="text-xl font-bold text-[#2563EB] mb-2">心脏舒张阶段（回流充盈）</div>
              <p className="text-base sm:text-[17px] text-slate-700">
                心腔体积扩大、内部压强降低，静脉中的血液顺着压力差<strong>回流进入心房</strong>并充盈心室（缺氧血入右心、充氧血入左心）。
              </p>
            </div>
            <div
              onClick={() => setPumpPhase('systole')}
              className={`cursor-pointer rounded-2xl border-2 p-5 transition ${
                pumpPhase === 'systole' ? 'border-[#E11D48] bg-rose-50/70 shadow-xs' : 'border-slate-200 bg-slate-50 hover:bg-rose-50/30'
              }`}
            >
              <div className="text-xl font-bold text-[#E11D48] mb-2">心脏收缩阶段（高压泵出）</div>
              <p className="text-base sm:text-[17px] text-slate-700">
                心肌强力收缩使心室体积急剧减小、内部产生<strong>高压</strong>，推开动脉瓣将血液<strong>泵入动脉</strong>流向肺部与全身。
              </p>
            </div>
          </div>
        </div>

        <ThinkCard
          title="3.2.1 动动脑（心脏收缩与高压）"
          items={[
            {
              id: 't3',
              question: '为什么心脏收缩时会产生高压？（提示：联系初二“压强与体积的关系”）',
              answer:
                '当心肌强力收缩时，心室内的容积急剧缩小，挤压内部几乎不可压缩的血液，使血液对心室壁和血管壁产生极大的压强，从而形成高压并将血液泵入动脉。',
            },
          ]}
        />
      </StepReveal>

      {/* STEP 4: Interactive Heart Structure (High-res Illustration + SVG Overlay) */}
      <StepReveal step={4} accentColor="#E11D48">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          4. 心脏的结构（图 3-9 交互解剖）
        </h2>
        <p className="text-[18px] text-slate-600 mb-2">
          记住口诀：<strong>“房连静，室连动；左充氧，右缺氧”</strong>。点击心脏各区域或下方标签高亮对应结构：
        </p>
        <div className="mb-5 flex flex-wrap gap-3 text-sm font-semibold text-slate-700">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 text-[#E11D48] border border-rose-200">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E11D48]" /> 血管红＝动脉（离心） / 左心腔＝充氧血
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-[#2563EB] border border-blue-200">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" /> 血管蓝＝静脉（回心） / 右心腔＝缺氧血
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7">
            <div className="relative aspect-square w-full max-w-[560px] mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src="./images/heart-anatomy.png"
                alt="心脏正面纵切面解剖图"
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                <defs>
                  <filter id="heartGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Hotspot Regions matching heart-anatomy.png */}
                {/* Superior Vena Cava */}
                <rect
                  x="275"
                  y="120"
                  width="92"
                  height="235"
                  rx="16"
                  fill={selectedHeartPart === 'sup-vena-cava' ? '#2563EB' : 'transparent'}
                  fillOpacity={0.18}
                  stroke={selectedHeartPart === 'sup-vena-cava' ? '#2563EB' : 'transparent'}
                  strokeWidth="5"
                  onClick={() => setSelectedHeartPart('sup-vena-cava')}
                  className="cursor-pointer"
                />

                {/* Inferior Vena Cava */}
                <rect
                  x="274"
                  y="725"
                  width="94"
                  height="168"
                  rx="16"
                  fill={selectedHeartPart === 'inf-vena-cava' ? '#2563EB' : 'transparent'}
                  fillOpacity={0.18}
                  stroke={selectedHeartPart === 'inf-vena-cava' ? '#2563EB' : 'transparent'}
                  strokeWidth="5"
                  onClick={() => setSelectedHeartPart('inf-vena-cava')}
                  className="cursor-pointer"
                />

                {/* Aorta */}
                <path
                  d="M 425 225 Q 520 80 650 180"
                  fill="none"
                  stroke={selectedHeartPart === 'aorta' ? '#E11D48' : 'transparent'}
                  strokeWidth="75"
                  strokeOpacity="0.22"
                  strokeLinecap="round"
                  onClick={() => setSelectedHeartPart('aorta')}
                  className="cursor-pointer"
                />

                {/* Pulmonary Artery (Arterial Red) */}
                <path
                  d="M 465 405 Q 530 275 735 275"
                  fill="none"
                  stroke={selectedHeartPart === 'pulm-art' ? '#E11D48' : 'transparent'}
                  strokeWidth="62"
                  strokeOpacity="0.24"
                  strokeLinecap="round"
                  onClick={() => setSelectedHeartPart('pulm-art')}
                  className="cursor-pointer"
                />

                {/* Pulmonary Veins (Venous Blue, both right and left stubs) */}
                <g onClick={() => setSelectedHeartPart('pulm-vein')} className="cursor-pointer">
                  <rect
                    x="695"
                    y="328"
                    width="112"
                    height="128"
                    rx="16"
                    fill={selectedHeartPart === 'pulm-vein' ? '#2563EB' : 'transparent'}
                    fillOpacity={0.22}
                    stroke={selectedHeartPart === 'pulm-vein' ? '#2563EB' : 'transparent'}
                    strokeWidth="4"
                  />
                  <rect
                    x="198"
                    y="375"
                    width="84"
                    height="115"
                    rx="16"
                    fill={selectedHeartPart === 'pulm-vein' ? '#2563EB' : 'transparent'}
                    fillOpacity={0.22}
                    stroke={selectedHeartPart === 'pulm-vein' ? '#2563EB' : 'transparent'}
                    strokeWidth="4"
                  />
                </g>

                {/* Right Atrium */}
                <ellipse
                  cx="340"
                  cy="500"
                  rx="82"
                  ry="98"
                  fill={selectedHeartPart === 'ra' ? '#2563EB' : 'transparent'}
                  fillOpacity={0.22}
                  stroke={selectedHeartPart === 'ra' ? '#1D4ED8' : 'transparent'}
                  strokeWidth="5"
                  className={selectedHeartPart === 'ra' ? 'animate-organ-glow cursor-pointer' : 'cursor-pointer'}
                  style={{ color: '#2563EB' }}
                  onClick={() => setSelectedHeartPart('ra')}
                />

                {/* Right Ventricle */}
                <ellipse
                  cx="442"
                  cy="685"
                  rx="95"
                  ry="95"
                  fill={selectedHeartPart === 'rv' ? '#2563EB' : 'transparent'}
                  fillOpacity={0.22}
                  stroke={selectedHeartPart === 'rv' ? '#1D4ED8' : 'transparent'}
                  strokeWidth="5"
                  className={selectedHeartPart === 'rv' ? 'animate-organ-glow cursor-pointer' : 'cursor-pointer'}
                  style={{ color: '#2563EB' }}
                  onClick={() => setSelectedHeartPart('rv')}
                />

                {/* Left Atrium */}
                <ellipse
                  cx="645"
                  cy="442"
                  rx="86"
                  ry="82"
                  fill={selectedHeartPart === 'la' ? '#E11D48' : 'transparent'}
                  fillOpacity={0.22}
                  stroke={selectedHeartPart === 'la' ? '#BE123C' : 'transparent'}
                  strokeWidth="5"
                  className={selectedHeartPart === 'la' ? 'animate-organ-glow cursor-pointer' : 'cursor-pointer'}
                  style={{ color: '#E11D48' }}
                  onClick={() => setSelectedHeartPart('la')}
                />

                {/* Left Ventricle */}
                <ellipse
                  cx="660"
                  cy="648"
                  rx="92"
                  ry="118"
                  fill={selectedHeartPart === 'lv' ? '#E11D48' : 'transparent'}
                  fillOpacity={0.22}
                  stroke={selectedHeartPart === 'lv' ? '#BE123C' : 'transparent'}
                  strokeWidth="5"
                  className={selectedHeartPart === 'lv' ? 'animate-organ-glow cursor-pointer' : 'cursor-pointer'}
                  style={{ color: '#E11D48' }}
                  onClick={() => setSelectedHeartPart('lv')}
                />

                {/* Septum */}
                <path
                  d="M 505 535 L 625 815"
                  stroke={selectedHeartPart === 'septum' ? '#FACC15' : 'transparent'}
                  strokeWidth="36"
                  strokeOpacity="0.45"
                  strokeLinecap="round"
                  onClick={() => setSelectedHeartPart('septum')}
                  className="cursor-pointer"
                />

                {/* AV Valves */}
                <g onClick={() => setSelectedHeartPart('av-valve')} className="cursor-pointer">
                  <circle
                    cx="365"
                    cy="595"
                    r="34"
                    fill={selectedHeartPart === 'av-valve' ? '#D97706' : 'transparent'}
                    fillOpacity={0.28}
                    stroke={selectedHeartPart === 'av-valve' ? '#D97706' : 'transparent'}
                    strokeWidth="5"
                  />
                  <circle
                    cx="638"
                    cy="530"
                    r="34"
                    fill={selectedHeartPart === 'av-valve' ? '#D97706' : 'transparent'}
                    fillOpacity={0.28}
                    stroke={selectedHeartPart === 'av-valve' ? '#D97706' : 'transparent'}
                    strokeWidth="5"
                  />
                </g>

                {/* Arterial Semilunar Valves (directly on the white pulmonary & aortic semilunar cusps) */}
                <g onClick={() => setSelectedHeartPart('art-valve')} className="cursor-pointer">
                  <circle
                    cx="448"
                    cy="524"
                    r="34"
                    fill={selectedHeartPart === 'art-valve' ? '#D97706' : 'transparent'}
                    fillOpacity={0.3}
                    stroke={selectedHeartPart === 'art-valve' ? '#D97706' : 'transparent'}
                    strokeWidth="5"
                  />
                  <circle
                    cx="536"
                    cy="520"
                    r="30"
                    fill={selectedHeartPart === 'art-valve' ? '#D97706' : 'transparent'}
                    fillOpacity={0.3}
                    stroke={selectedHeartPart === 'art-valve' ? '#D97706' : 'transparent'}
                    strokeWidth="5"
                  />
                </g>

                {/* Dynamic Clickable Chinese Labels (12 structures - enlarged text) */}
                {[
                  { id: 'sup-vena-cava' as HeartPartId, label: '上腔静脉', x: 8, y: 120, lx: 308, ly: 195, bg: '#2563EB' },
                  { id: 'art-valve' as HeartPartId, label: '动脉瓣', x: 8, y: 268, lx: 448, ly: 524, bg: '#D97706', lx2: 536, ly2: 520 },
                  { id: 'ra' as HeartPartId, label: '右心房', x: 8, y: 432, lx: 295, ly: 492, bg: '#2563EB' },
                  { id: 'av-valve' as HeartPartId, label: '房室瓣', x: 8, y: 556, lx: 358, ly: 600, bg: '#D97706' },
                  { id: 'rv' as HeartPartId, label: '右心室', x: 8, y: 682, lx: 405, ly: 705, bg: '#2563EB' },
                  { id: 'inf-vena-cava' as HeartPartId, label: '下腔静脉', x: 8, y: 816, lx: 315, ly: 840, bg: '#2563EB' },
                  { id: 'aorta' as HeartPartId, label: '主动脉', x: 718, y: 42, lx: 585, ly: 145, bg: '#E11D48' },
                  { id: 'pulm-art' as HeartPartId, label: '肺动脉', x: 822, y: 196, lx: 715, ly: 275, bg: '#E11D48' },
                  { id: 'pulm-vein' as HeartPartId, label: '肺静脉', x: 822, y: 326, lx: 765, ly: 368, bg: '#2563EB' },
                  { id: 'la' as HeartPartId, label: '左心房', x: 822, y: 458, lx: 678, ly: 445, bg: '#E11D48' },
                  { id: 'lv' as HeartPartId, label: '左心室', x: 822, y: 636, lx: 678, ly: 660, bg: '#E11D48' },
                  { id: 'septum' as HeartPartId, label: '心肌间隔', x: 505, y: 924, lx: 562, ly: 760, bg: '#9F1239' },
                ].map((lbl) => {
                  const isActive = selectedHeartPart === lbl.id;
                  const boxW = lbl.label.length >= 4 ? 172 : 158;
                  const startX = lbl.y > 880 ? lbl.x + boxW / 2 : lbl.x > 600 ? lbl.x : lbl.x + boxW;
                  const startY = lbl.y > 880 ? lbl.y : lbl.y + 26;
                  return (
                    <g
                      key={lbl.id}
                      onClick={() => setSelectedHeartPart(lbl.id)}
                      className="cursor-pointer"
                    >
                      <line
                        x1={startX}
                        y1={startY}
                        x2={lbl.lx}
                        y2={lbl.ly}
                        stroke={lbl.bg}
                        strokeWidth={isActive ? '4.5' : '2.4'}
                        strokeDasharray={isActive ? undefined : '5 4'}
                      />
                      {lbl.lx2 !== undefined && lbl.ly2 !== undefined && (
                        <>
                          <line
                            x1={startX}
                            y1={startY}
                            x2={lbl.lx2}
                            y2={lbl.ly2}
                            stroke={lbl.bg}
                            strokeWidth={isActive ? '4' : '2.2'}
                            strokeDasharray={isActive ? undefined : '5 4'}
                          />
                          <circle
                            cx={lbl.lx2}
                            cy={lbl.ly2}
                            r="6.5"
                            fill={lbl.bg}
                            stroke="#FFFFFF"
                            strokeWidth="2.5"
                          />
                        </>
                      )}
                      <circle
                        cx={lbl.lx}
                        cy={lbl.ly}
                        r="6.5"
                        fill={lbl.bg}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                      <rect
                        x={lbl.x}
                        y={lbl.y}
                        width={boxW}
                        height="52"
                        rx="12"
                        fill={isActive ? lbl.bg : '#FFFFFF'}
                        stroke={lbl.bg}
                        strokeWidth={isActive ? '3.5' : '2.5'}
                      />
                      <text
                        x={lbl.x + boxW / 2}
                        y={lbl.y + 35}
                        textAnchor="middle"
                        fill={isActive ? '#FFFFFF' : '#0F172A'}
                        fontSize="27"
                        fontWeight="bold"
                      >
                        {lbl.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div
              className="rounded-2xl border-2 p-5 bg-white shadow-xs"
              style={{ borderColor: HEART_PART_INFO[selectedHeartPart].color }}
            >
              <div
                className="text-2xl font-extrabold mb-2"
                style={{ color: HEART_PART_INFO[selectedHeartPart].color }}
              >
                {HEART_PART_INFO[selectedHeartPart].name}
              </div>
              <p className="text-[18px] text-slate-700 leading-relaxed">
                {HEART_PART_INFO[selectedHeartPart].desc}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['ra', '右心房'],
                  ['rv', '右心室'],
                  ['la', '左心房'],
                  ['lv', '左心室'],
                  ['av-valve', '房室瓣'],
                  ['art-valve', '动脉瓣'],
                  ['septum', '心肌间隔'],
                  ['aorta', '主动脉'],
                  ['pulm-art', '肺动脉'],
                  ['pulm-vein', '肺静脉'],
                  ['sup-vena-cava', '上腔静脉'],
                  ['inf-vena-cava', '下腔静脉'],
                ] as [HeartPartId, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedHeartPart(id)}
                  className={`rounded-xl px-2.5 py-2.5 text-base font-bold border transition ${
                    selectedHeartPart === id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </StepReveal>

      {/* STEP 5: Double Circulation & Coronary Circulation (Preserved Heart Flow + Dedicated Loop Views) */}
      <StepReveal step={5} accentColor="#E11D48">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            5. 双循环路径与冠状循环
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCircViewMode('heart')}
              className={`rounded-xl px-3.5 py-2 text-base font-bold border transition ${
                circViewMode === 'heart'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              心脏血流总览
            </button>
            <button
              type="button"
              onClick={() => setCircViewMode('pulmonary')}
              className={`rounded-xl px-3.5 py-2 text-base font-bold border transition ${
                circViewMode === 'pulmonary'
                  ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-blue-50'
              }`}
            >
              肺循环
            </button>
            <button
              type="button"
              onClick={() => setCircViewMode('systemic')}
              className={`rounded-xl px-3.5 py-2 text-base font-bold border transition ${
                circViewMode === 'systemic'
                  ? 'bg-[#E11D48] text-white border-[#E11D48] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-rose-50'
              }`}
            >
              体循环
            </button>
            <button
              type="button"
              onClick={() => setCircViewMode('coronary')}
              className={`rounded-xl px-3.5 py-2 text-base font-bold border transition ${
                circViewMode === 'coronary'
                  ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
              }`}
            >
              冠状循环
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-square w-full max-w-[460px] mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src={
                  circViewMode === 'pulmonary'
                    ? './images/double-circ-pulmonary.png'
                    : circViewMode === 'systemic'
                    ? './images/double-circ-systemic.png'
                    : circViewMode === 'coronary'
                    ? './images/coronary-heart.png'
                    : './images/heart-anatomy.png'
                }
                alt={
                  circViewMode === 'pulmonary'
                    ? '肺循环高亮双循环示意图'
                    : circViewMode === 'systemic'
                    ? '体循环高亮双循环示意图'
                    : circViewMode === 'coronary'
                    ? '心脏冠状动脉分布底图'
                    : '心脏双循环与冠状循环路线底图'
                }
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                <defs>
                  <filter id="circParticleGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="7" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter id="coronaryOrbGlow" x="-80%" y="-80%" width="260%" height="260%">
                    <feGaussianBlur stdDeviation="9" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <marker id="circArrowBlue" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#2563EB" />
                  </marker>
                  <marker id="circArrowRed" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#E11D48" />
                  </marker>
                  <marker id="circArrowAmber" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#D97706" />
                  </marker>
                </defs>

                {/* MODE 1: PRESERVED ORIGINAL HEART & BLOOD FLOW SVG */}
                {circViewMode === 'heart' && (
                  <g>
                    {showPulmonary && (
                      <g>
                        <path
                          id="path-pulm-out"
                          d="M 340 500 Q 375 605 435 670 Q 455 545 462 440 Q 525 305 735 275"
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="9"
                          strokeOpacity="0.5"
                          strokeDasharray="16 12"
                          markerEnd="url(#circArrowBlue)"
                          className="animate-flow"
                        />
                        <path
                          id="path-pulm-in"
                          d="M 790 360 L 655 435"
                          fill="none"
                          stroke="#E11D48"
                          strokeWidth="9"
                          strokeOpacity="0.6"
                          strokeDasharray="14 10"
                          markerEnd="url(#circArrowRed)"
                          className="animate-flow"
                        />
                        {[0, 0.85, 1.7].map((b, i) => (
                          <g key={`po-${i}`}>
                            <circle r="11" fill="#2563EB" filter="url(#circParticleGlow)">
                              <animateMotion dur="2.5s" begin={`${-b}s`} repeatCount="indefinite">
                                <mpath href="#path-pulm-out" />
                              </animateMotion>
                            </circle>
                            <circle r="10" fill="#E11D48" filter="url(#circParticleGlow)">
                              <animateMotion dur="1.4s" begin={`${-b}s`} repeatCount="indefinite">
                                <mpath href="#path-pulm-in" />
                              </animateMotion>
                            </circle>
                          </g>
                        ))}
                        <rect x="665" y="196" width="245" height="42" rx="10" fill="#2563EB" />
                        <text x="787" y="224" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="bold">
                          肺循环（往肺换气）
                        </text>
                      </g>
                    )}

                    {showSystemic && (
                      <g>
                        <path
                          id="path-sys-out"
                          d="M 645 450 Q 655 570 655 660 Q 600 540 538 460 Q 480 265 542 158 Q 575 110 608 62"
                          fill="none"
                          stroke="#E11D48"
                          strokeWidth="9"
                          strokeOpacity="0.55"
                          strokeDasharray="16 12"
                          markerEnd="url(#circArrowRed)"
                          className="animate-flow"
                        />
                        <path
                          id="path-sys-in-top"
                          d="M 320 130 L 322 360 L 340 485"
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="9"
                          strokeOpacity="0.55"
                          strokeDasharray="14 10"
                          markerEnd="url(#circArrowBlue)"
                          className="animate-flow"
                        />
                        <path
                          id="path-sys-in-bot"
                          d="M 320 870 L 322 650 L 340 520"
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="9"
                          strokeOpacity="0.55"
                          strokeDasharray="14 10"
                          markerEnd="url(#circArrowBlue)"
                          className="animate-flow"
                        />
                        {[0, 0.85, 1.7].map((b, i) => (
                          <g key={`so-${i}`}>
                            <circle r="11" fill="#E11D48" filter="url(#circParticleGlow)">
                              <animateMotion dur="2.6s" begin={`${-b}s`} repeatCount="indefinite">
                                <mpath href="#path-sys-out" />
                              </animateMotion>
                            </circle>
                            <circle r="10" fill="#2563EB" filter="url(#circParticleGlow)">
                              <animateMotion dur="1.8s" begin={`${-b}s`} repeatCount="indefinite">
                                <mpath href="#path-sys-in-top" />
                              </animateMotion>
                            </circle>
                            <circle r="10" fill="#2563EB" filter="url(#circParticleGlow)">
                              <animateMotion dur="1.8s" begin={`${-(b + 0.3)}s`} repeatCount="indefinite">
                                <mpath href="#path-sys-in-bot" />
                              </animateMotion>
                            </circle>
                          </g>
                        ))}
                        <rect x="44" y="88" width="235" height="42" rx="10" fill="#E11D48" />
                        <text x="161" y="116" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="bold">
                          体循环（往返全身）
                        </text>
                      </g>
                    )}

                    {showCoronary && (
                      <g>
                        <path
                          id="path-coronary"
                          d="M 540 482 Q 675 515 748 665 Q 690 860 498 818 Q 305 710 340 505"
                          fill="none"
                          stroke="#D97706"
                          strokeWidth="10"
                          strokeOpacity="0.7"
                          strokeDasharray="14 10"
                          markerEnd="url(#circArrowAmber)"
                          className="animate-flow"
                        />
                        {[0, 0.9, 1.8].map((b, i) => (
                          <circle key={`co-${i}`} r="11" fill="#F59E0B" filter="url(#circParticleGlow)">
                            <animateMotion dur="2.7s" begin={`${-b}s`} repeatCount="indefinite">
                              <mpath href="#path-coronary" />
                            </animateMotion>
                          </circle>
                        ))}
                        <rect x="335" y="895" width="350" height="44" rx="10" fill="#B45309" />
                        <text x="510" y="924" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="bold">
                          冠状循环（滋养心脏自身心肌）
                        </text>
                      </g>
                    )}
                  </g>
                )}

                {/* MODE 2: PULMONARY CIRCULATION (Double Circulation Highlight) */}
                {circViewMode === 'pulmonary' && (
                  <g>
                    <rect x="170" y="14" width="660" height="46" rx="12" fill="#2563EB" />
                    <text x="500" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                      肺循环路径：右心室 → 肺部换气 → 左心房
                    </text>

                    {/* Highlighted blood flow along Pulmonary Artery -> Lungs -> Pulmonary Vein */}
                    <path
                      id="dc-pulm-art"
                      d="M 468 505 Q 472 392 425 338 Q 345 320 305 315 Q 268 265 275 225 L 348 170"
                      fill="none"
                      stroke="#93C5FD"
                      strokeWidth="6"
                      strokeDasharray="12 10"
                      markerEnd="url(#circArrowBlue)"
                    />
                    <path
                      id="dc-pulm-cap"
                      d="M 355 170 Q 500 172 652 170"
                      fill="none"
                      stroke="#C084FC"
                      strokeWidth="5"
                      strokeDasharray="10 8"
                    />
                    <path
                      id="dc-pulm-vein"
                      d="M 662 170 Q 722 195 728 310 Q 705 398 625 428 L 570 436"
                      fill="none"
                      stroke="#FDA4AF"
                      strokeWidth="6"
                      strokeDasharray="12 10"
                      markerEnd="url(#circArrowRed)"
                    />

                    {[0, 0.8, 1.6].map((b, i) => (
                      <g key={`dcp-${i}`}>
                        <circle r="12" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" filter="url(#circParticleGlow)">
                          <animateMotion dur="2.4s" begin={`${-b}s`} repeatCount="indefinite">
                            <mpath href="#dc-pulm-art" />
                          </animateMotion>
                        </circle>
                        <circle r="11" fill="#A855F7" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#circParticleGlow)">
                          <animateMotion dur="1.8s" begin={`${-(b + 0.2)}s`} repeatCount="indefinite">
                            <mpath href="#dc-pulm-cap" />
                          </animateMotion>
                        </circle>
                        <circle r="12" fill="#E11D48" stroke="#FFFFFF" strokeWidth="3" filter="url(#circParticleGlow)">
                          <animateMotion dur="2.2s" begin={`${-(b + 0.4)}s`} repeatCount="indefinite">
                            <mpath href="#dc-pulm-vein" />
                          </animateMotion>
                        </circle>
                      </g>
                    ))}

                    {/* Clean Chinese Callouts */}
                    <line x1="215" y1="220" x2="275" y2="232" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="275" cy="232" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="20" y="198" width="200" height="44" rx="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
                    <text x="120" y="227" textAnchor="middle" fill="#1E40AF" fontSize="20" fontWeight="bold">
                      肺动脉（流缺氧血）
                    </text>

                    <line x1="780" y1="220" x2="726" y2="245" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="726" cy="245" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="778" y="198" width="202" height="44" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
                    <text x="879" y="227" textAnchor="middle" fill="#9F1239" fontSize="20" fontWeight="bold">
                      肺静脉（流充氧血）
                    </text>

                    <rect x="412" y="274" width="176" height="36" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2" />
                    <text x="500" y="299" textAnchor="middle" fill="#9F1239" fontSize="19" fontWeight="bold">
                      肺部气体交换
                    </text>

                    <line x1="168" y1="490" x2="442" y2="528" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="442" cy="528" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="42" y="468" width="128" height="42" rx="10" fill="#2563EB" />
                    <text x="106" y="496" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="bold">
                      右心室
                    </text>

                    <line x1="825" y1="455" x2="572" y2="442" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="572" cy="442" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="824" y="434" width="128" height="42" rx="10" fill="#E11D48" />
                    <text x="888" y="462" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="bold">
                      左心房
                    </text>

                    <rect x="295" y="938" width="410" height="42" rx="10" fill="#64748B" fillOpacity="0.92" />
                    <text x="500" y="966" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="bold">
                      非肺循环区域（体循环）以灰色显示
                    </text>
                  </g>
                )}

                {/* MODE 3: SYSTEMIC CIRCULATION (Double Circulation Highlight) */}
                {circViewMode === 'systemic' && (
                  <g>
                    <rect x="145" y="14" width="710" height="46" rx="12" fill="#E11D48" />
                    <text x="500" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                      体循环路径：左心室 → 全身毛细血管 → 右心房
                    </text>

                    {/* Gray pulmonary note above lungs */}
                    <rect x="330" y="274" width="340" height="36" rx="10" fill="#64748B" fillOpacity="0.9" />
                    <text x="500" y="299" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="bold">
                      非体循环区域（肺循环）以灰色显示
                    </text>

                    {/* Systemic Flow Curves: Aorta (red) -> Lower Capillary Mesh -> Venae Cavae (blue) */}
                    <path
                      id="dc-sys-art"
                      d="M 552 518 Q 528 365 556 328 Q 615 304 755 345 Q 792 438 790 585 L 768 706"
                      fill="none"
                      stroke="#FDA4AF"
                      strokeWidth="6"
                      strokeDasharray="12 10"
                      markerEnd="url(#circArrowRed)"
                    />
                    <path
                      id="dc-sys-cap"
                      d="M 760 722 Q 620 770 500 778 Q 375 770 236 720"
                      fill="none"
                      stroke="#C084FC"
                      strokeWidth="5"
                      strokeDasharray="10 8"
                    />
                    <path
                      id="dc-sys-vein"
                      d="M 232 706 Q 208 605 208 495 Q 212 398 242 385 Q 315 375 418 448"
                      fill="none"
                      stroke="#93C5FD"
                      strokeWidth="6"
                      strokeDasharray="12 10"
                      markerEnd="url(#circArrowBlue)"
                    />

                    {[0, 0.9, 1.8].map((b, i) => (
                      <g key={`dcs-${i}`}>
                        <circle r="12" fill="#E11D48" stroke="#FFFFFF" strokeWidth="3" filter="url(#circParticleGlow)">
                          <animateMotion dur="2.7s" begin={`${-b}s`} repeatCount="indefinite">
                            <mpath href="#dc-sys-art" />
                          </animateMotion>
                        </circle>
                        <circle r="11" fill="#9333EA" stroke="#FFFFFF" strokeWidth="2.5" filter="url(#circParticleGlow)">
                          <animateMotion dur="2.3s" begin={`${-(b + 0.35)}s`} repeatCount="indefinite">
                            <mpath href="#dc-sys-cap" />
                          </animateMotion>
                        </circle>
                        <circle r="12" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" filter="url(#circParticleGlow)">
                          <animateMotion dur="2.6s" begin={`${-(b + 0.2)}s`} repeatCount="indefinite">
                            <mpath href="#dc-sys-vein" />
                          </animateMotion>
                        </circle>
                      </g>
                    ))}

                    {/* Clean Labels */}
                    <line x1="802" y1="535" x2="788" y2="535" stroke="#BE123C" strokeWidth="2.5" />
                    <circle cx="788" cy="535" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="802" y="512" width="182" height="44" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
                    <text x="893" y="541" textAnchor="middle" fill="#9F1239" fontSize="20" fontWeight="bold">
                      主动脉（充氧血）
                    </text>

                    <line x1="194" y1="535" x2="210" y2="535" stroke="#1D4ED8" strokeWidth="2.5" />
                    <circle cx="210" cy="535" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="14" y="512" width="182" height="44" rx="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
                    <text x="105" y="541" textAnchor="middle" fill="#1E40AF" fontSize="20" fontWeight="bold">
                      腔静脉（缺氧血）
                    </text>

                    <line x1="335" y1="322" x2="418" y2="442" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="418" cy="442" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="208" y="280" width="128" height="42" rx="10" fill="#2563EB" />
                    <text x="272" y="308" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="bold">
                      右心房
                    </text>

                    <line x1="652" y1="620" x2="562" y2="536" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="562" cy="536" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="645" y="612" width="128" height="42" rx="10" fill="#E11D48" />
                    <text x="709" y="640" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="bold">
                      左心室
                    </text>

                    <rect x="245" y="938" width="510" height="42" rx="10" fill="#0F172A" fillOpacity="0.9" />
                    <text x="500" y="966" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="bold">
                      全身毛细血管网（机体耗氧 · 物质交换）
                    </text>
                  </g>
                )}

                {/* MODE 4: CORONARY CIRCULATION (Pale Heart + Bright Coronary Arteries + Glowing SVG Orbs) */}
                {circViewMode === 'coronary' && (
                  <g>
                    <rect x="135" y="14" width="730" height="46" rx="12" fill="#B45309" />
                    <text x="500" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
                      冠状循环：鲜艳冠状动脉从主动脉根部分出滋养心肌
                    </text>

                    {/* Exact centerline traces along the vivid crimson coronary arteries */}
                    <path id="cor-rca" d="M 466 362 Q 375 428 344 520 Q 368 635 452 742" fill="none" stroke="none" />
                    <path id="cor-lad" d="M 526 366 Q 576 405 556 495 Q 538 602 550 722 L 582 815" fill="none" stroke="none" />
                    <path id="cor-lcx" d="M 526 366 Q 576 405 656 442 Q 710 515 722 610" fill="none" stroke="none" />
                    <path id="cor-diag" d="M 554 488 Q 618 545 675 628" fill="none" stroke="none" />

                    {/* Glowing Golden-White SVG Light Orbs flowing along every coronary branch */}
                    {[0, 0.75, 1.5].map((b, i) => (
                      <g key={`cor-orb-${i}`}>
                        <g filter="url(#coronaryOrbGlow)">
                          <circle r="13" fill="#FDE047" fillOpacity="0.88" />
                          <circle r="6.5" fill="#FFFFFF" />
                          <animateMotion dur="2.2s" begin={`${-b}s`} repeatCount="indefinite">
                            <mpath href="#cor-rca" />
                          </animateMotion>
                        </g>
                        <g filter="url(#coronaryOrbGlow)">
                          <circle r="13" fill="#FDE047" fillOpacity="0.88" />
                          <circle r="6.5" fill="#FFFFFF" />
                          <animateMotion dur="2.3s" begin={`${-(b + 0.25)}s`} repeatCount="indefinite">
                            <mpath href="#cor-lad" />
                          </animateMotion>
                        </g>
                        <g filter="url(#coronaryOrbGlow)">
                          <circle r="11" fill="#FDE047" fillOpacity="0.85" />
                          <circle r="5.5" fill="#FFFFFF" />
                          <animateMotion dur="2.0s" begin={`${-(b + 0.45)}s`} repeatCount="indefinite">
                            <mpath href="#cor-lcx" />
                          </animateMotion>
                        </g>
                        <g filter="url(#coronaryOrbGlow)">
                          <circle r="9.5" fill="#FDE047" fillOpacity="0.85" />
                          <circle r="4.5" fill="#FFFFFF" />
                          <animateMotion dur="1.7s" begin={`${-(b + 0.15)}s`} repeatCount="indefinite">
                            <mpath href="#cor-diag" />
                          </animateMotion>
                        </g>
                      </g>
                    ))}

                    {/* Clean Callouts */}
                    <line x1="205" y1="465" x2="355" y2="488" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="355" cy="488" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="22" y="444" width="184" height="42" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
                    <text x="114" y="472" textAnchor="middle" fill="#9F1239" fontSize="20" fontWeight="bold">
                      右冠状动脉
                    </text>

                    <line x1="762" y1="406" x2="665" y2="446" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="665" cy="446" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="762" y="384" width="218" height="42" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
                    <text x="871" y="412" textAnchor="middle" fill="#9F1239" fontSize="19" fontWeight="bold">
                      左冠状动脉（回旋支）
                    </text>

                    <line x1="762" y1="696" x2="548" y2="706" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="548" cy="706" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="762" y="674" width="218" height="42" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
                    <text x="871" y="702" textAnchor="middle" fill="#9F1239" fontSize="19" fontWeight="bold">
                      左冠状动脉（前降支）
                    </text>

                    <rect x="115" y="926" width="770" height="50" rx="12" fill="#0F172A" fillOpacity="0.9" />
                    <text x="500" y="959" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="bold">
                      光点循冠状动脉流动 → 营养心肌细胞 → 冠状静脉回流右心房
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Sub-toggles preserved exclusively for Original Heart Blood Flow Overview */}
            {circViewMode === 'heart' && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="text-sm font-semibold text-slate-500">叠加显示：</span>
                <button
                  type="button"
                  onClick={() => setShowPulmonary((v) => !v)}
                  className={`rounded-lg px-3 py-1 text-sm font-bold border transition ${
                    showPulmonary ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {showPulmonary ? '✓ 肺循环路线' : '肺循环路线'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSystemic((v) => !v)}
                  className={`rounded-lg px-3 py-1 text-sm font-bold border transition ${
                    showSystemic ? 'bg-[#E11D48] text-white border-[#E11D48]' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {showSystemic ? '✓ 体循环路线' : '体循环路线'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCoronary((v) => !v)}
                  className={`rounded-lg px-3 py-1 text-sm font-bold border transition ${
                    showCoronary ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {showCoronary ? '✓ 冠状循环路线' : '冠状循环路线'}
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-3 text-base sm:text-[17px]">
            <div
              onClick={() => setCircViewMode('pulmonary')}
              className={`cursor-pointer rounded-xl border-2 p-4 transition ${
                circViewMode === 'pulmonary'
                  ? 'border-[#2563EB] bg-blue-50 shadow-xs'
                  : 'border-blue-200 bg-blue-50/50 hover:bg-blue-50'
              }`}
            >
              <strong className="text-[#2563EB] text-lg">肺循环（Pulmonary Circulation）</strong>
              <p className="mt-1 text-slate-700">
                缺氧血：右心房 → 右心室 → 肺动脉 → 肺部（换气变充氧血）→ 肺静脉 → 左心房。
              </p>
            </div>
            <div
              onClick={() => setCircViewMode('systemic')}
              className={`cursor-pointer rounded-xl border-2 p-4 transition ${
                circViewMode === 'systemic'
                  ? 'border-[#E11D48] bg-rose-50 shadow-xs'
                  : 'border-rose-200 bg-rose-50/50 hover:bg-rose-50'
              }`}
            >
              <strong className="text-[#E11D48] text-lg">体循环（Systemic Circulation）</strong>
              <p className="mt-1 text-slate-700">
                充氧血：左心房 → 左心室 → 主动脉 → 全身毛细血管（变缺氧血）→ 上、下腔静脉 → 右心房。
              </p>
            </div>
            <div
              onClick={() => setCircViewMode('coronary')}
              className={`cursor-pointer rounded-xl border-2 p-4 transition ${
                circViewMode === 'coronary'
                  ? 'border-amber-500 bg-amber-50 shadow-xs'
                  : 'border-amber-200 bg-amber-50/50 hover:bg-amber-50'
              }`}
            >
              <strong className="text-[#D97706] text-lg">阅读 · 冠状循环（属于体循环一部分）</strong>
              <p className="mt-1 text-slate-700">
                专门为<strong>心脏自身</strong>供血：始于主动脉根部的<strong>冠状动脉</strong>，经心脏表面毛细血管与心肌细胞交换物质后，由<strong>冠状静脉</strong>回流至右心房。
              </p>
            </div>
            <p className="text-sm text-slate-500">
              💡 提示：点击上方按钮或右侧任意卡片，可切换「心脏血流总览」「肺循环」「体循环」「冠状循环」专属图解。
            </p>
          </div>
        </div>

        <div className="mt-5">
          <ThinkCard
            title="阅读 · 动动脑（心脏细胞物质交换）"
            items={[
              {
                id: 't4',
                question: '心脏细胞会直接在心房、心室处进行物质交换吗？为什么？',
                answer:
                  '不会。因为心房、心室壁非常厚（尤其是心室由多层厚实心肌构成），且心室内血液流速快，氧气和营养无法直接穿透厚壁送达深层心肌细胞。心脏细胞必须依靠专门的“冠状循环”（冠状动脉分支成的毛细血管网）来进行物质交换。',
              },
            ]}
          />
        </div>
      </StepReveal>

      {/* STEP 6: Blood Pressure, Heart Rate, Pulse & Abnormalities (3.2.2) */}
      <StepReveal step={6} accentColor="#E11D48">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            6. 血压、心率、脉搏与异常状态（3.2.2）
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1 text-base font-semibold text-slate-700">
            <Sliders className="h-4 w-4" />
            <span>生理指标模拟器</span>
          </span>
        </div>

        {/* Preset Switcher */}
        <div className="flex flex-wrap gap-2 mb-5">
          {(Object.keys(INDICATOR_PRESETS) as IndicatorPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPreset(key)}
              className={`rounded-xl px-3.5 py-2 text-base font-bold transition border ${
                preset === key
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {INDICATOR_PRESETS[key].label}
            </button>
          ))}
        </div>

        {/* Live Telemetry Cards */}
        <div className="grid gap-4 sm:grid-cols-3 mb-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm font-bold text-slate-500">血压（收缩压 / 舒张压）</div>
            <div className="mt-1 text-2xl font-extrabold text-[#E11D48]">{activePreset.bp}</div>
            <div className="mt-1 text-sm text-slate-600">理想范围：约 120/80 mmHg</div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm font-bold text-slate-500">心率（每分钟心跳次数）</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Heart
                className="h-6 w-6 text-[#E11D48] animate-heartbeat"
                style={{ animationDuration: `${(60 / activePreset.bpmNum).toFixed(2)}s` }}
              />
              <span>{activePreset.hr}</span>
            </div>
            <div className="mt-1 text-sm text-slate-600">成人安静：60–100 次/分（新生儿 120–160）</div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm font-bold text-slate-500">脉搏触摸表现（手腕 / 颈部）</div>
            <div className="mt-1 text-base font-bold text-slate-900">{activePreset.pulseDesc}</div>
            <span className={`mt-2 inline-block rounded-lg px-2.5 py-0.5 text-xs font-bold ${activePreset.badgeColor}`}>
              {activePreset.label}
            </span>
          </div>
        </div>

        {/* Live Animated Heart Rate Monitor */}
        <LiveHeartRateMonitor
          preset={preset}
          bpm={activePreset.bpmNum}
          label={activePreset.label}
        />

        <p className="text-[18px] text-slate-700 rounded-xl bg-slate-50 border border-slate-200 p-4 mb-5">
          <strong>解读：</strong>{activePreset.summary}
        </p>

        <QuizCard
          title="3.2 学习检测（4 题）"
          questions={[
            {
              id: 'q1',
              question: '血液需要在血管中流动的主要原因有哪些？',
              answer:
                '① 将消化吸收的营养物质和肺泡吸入的氧气运送到全身各组织细胞；② 将细胞代谢产生的二氧化碳、尿素等废物运送到肺、肾脏等排泄器官排出体外；③ 运输免疫细胞、血小板等参与防御和止血；④ 封闭式血管管道可减少血液与外界接触，降低病原体侵入风险。',
            },
            {
              id: 'q2',
              question: '试列表比较三种血管（动脉、静脉、毛细血管）的结构特点与功能的差异。',
              answer:
                '动脉：管壁厚、弹性大、无瓣膜、血压高、将血液从心脏送往全身；静脉：管壁较薄、弹性小、有单向瓣膜防倒流、血压低、将血液从全身送回心脏；毛细血管：管壁极薄仅一层上皮细胞、连通动脉与静脉、血流最慢，是气体与营养物质交换的主要场所。',
            },
            {
              id: 'q3',
              question: '描述心脏的结构，并写出它的主要功能与结构特点。',
              answer:
                '心脏由心肌构成，分为左心房、右心房、左心室、右心室四个腔室。心房连静脉、心室连动脉；房室之间有房室瓣，心室与动脉之间有动脉瓣，确保血液单向流动；左右心之间被厚实心肌隔开，使充氧血与缺氧血不混合。主要功能是通过周期性收缩与舒张为血液循环提供动力。',
            },
            {
              id: 'q4',
              question: '描述脉搏的特点。',
              answer:
                '脉搏是心脏跳动将血液推入动脉时，使动脉壁产生的节律性跳动；可在手腕或颈部浅表动脉处触摸到；正常情况下脉搏次数与心率相同，通过测量脉搏频率、节律和强弱可初步评估心脏与血液循环状况。',
            },
          ]}
        />
      </StepReveal>
    </div>
  );
};
