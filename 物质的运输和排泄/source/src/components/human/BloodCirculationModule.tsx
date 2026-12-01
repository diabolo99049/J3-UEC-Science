import React, { useEffect, useState } from 'react';
import {
  Activity,
  FlaskConical,
  Heart,
  Sliders,
} from 'lucide-react';
import { usePresentation } from '../../context/PresentationContext';
import { useLanguage, BiText } from '../../context/LanguageContext';
import { HumanFocusPart } from '../../types';
import { StepReveal } from '../StepReveal';
import { Kw, QuizCard, ThinkCard } from '../CollapsibleCard';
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
  { name: BiText; color: string; desc: BiText }
> = {
  ra: {
    name: { zh: '右心房', en: 'Right Atrium' },
    color: '#2563EB',
    desc: {
      zh: '连接上、下腔静脉，负责接收全身回流的缺氧血（心腔内标为蓝色），并将其送入右心室。',
      en: 'Connected to the superior and inferior vena cava; receives deoxygenated blood returning from the whole body (shown in blue) and pumps it into the right ventricle.',
    },
  },
  rv: {
    name: { zh: '右心室', en: 'Right Ventricle' },
    color: '#2563EB',
    desc: {
      zh: '连接肺动脉，收缩时将缺氧血（心腔内标为蓝色）泵向肺部进行气体交换。',
      en: 'Connected to the pulmonary artery; contracts to pump deoxygenated blood (shown in blue) to the lungs for gas exchange.',
    },
  },
  la: {
    name: { zh: '左心房', en: 'Left Atrium' },
    color: '#E11D48',
    desc: {
      zh: '连接肺静脉，负责接收来自肺部的充氧血（心腔内标为红色），并将其送入左心室。',
      en: 'Connected to the pulmonary veins; receives oxygenated blood from the lungs (shown in red) and pumps it into the left ventricle.',
    },
  },
  lv: {
    name: { zh: '左心室', en: 'Left Ventricle' },
    color: '#E11D48',
    desc: {
      zh: '连接主动脉，心室壁最厚，收缩时产生强大压力将充氧血（心腔内标为红色）泵往全身。',
      en: 'Connected to the aorta; has the thickest muscular wall to generate high pressure when contracting, pumping oxygenated blood (shown in red) to the entire body.',
    },
  },
  'av-valve': {
    name: { zh: '房室瓣', en: 'Atrioventricular Valves' },
    color: '#D97706',
    desc: {
      zh: '位于心房与心室之间（右侧三尖瓣、左侧二尖瓣），确保血液只能从心房流向心室，防止血液倒流。',
      en: 'Located between the atria and ventricles (tricuspid valve on the right, bicuspid valve on the left); ensures blood flows only from atria to ventricles and prevents backflow.',
    },
  },
  'art-valve': {
    name: { zh: '动脉瓣（半月瓣）', en: 'Semilunar Valves' },
    color: '#D97706',
    desc: {
      zh: '位于心室与动脉出口交界处（肺动脉瓣与主动脉瓣），呈半月形白色瓣膜，确保血液只能从心室泵入动脉、防止倒流回心室。',
      en: 'Located at the exits of the ventricles into the pulmonary artery and aorta; crescent-shaped valves that ensure blood flows only from ventricles into arteries and prevent backflow.',
    },
  },
  septum: {
    name: { zh: '心肌间隔', en: 'Septum' },
    color: '#9F1239',
    desc: {
      zh: '厚实的心肌将左、右心结构彼此完全隔开，避免充氧血与缺氧血混合。',
      en: 'A thick muscular wall that completely separates the left and right sides of the heart, preventing oxygenated and deoxygenated blood from mixing.',
    },
  },
  aorta: {
    name: { zh: '主动脉', en: 'Aorta' },
    color: '#E11D48',
    desc: {
      zh: '与左心室相连的体循环主干动脉，将充氧血送离心脏输往全身各组织（含冠状动脉分支）。',
      en: 'The main systemic artery connected to the left ventricle; carries oxygenated blood away from the heart to all body tissues (including coronary artery branches).',
    },
  },
  'pulm-art': {
    name: { zh: '肺动脉', en: 'Pulmonary Artery' },
    color: '#E11D48',
    desc: {
      zh: '动脉定义：将血液送离心脏的血管（故图中管壁标为红色）。注意特例：肺动脉虽属动脉，但内部流的是来自右心室的缺氧血（送往肺部换气）。',
      en: 'By definition, an artery carries blood away from the heart (vessel wall shown in red). Exception: the pulmonary artery carries deoxygenated blood from the right ventricle to the lungs for gas exchange.',
    },
  },
  'pulm-vein': {
    name: { zh: '肺静脉', en: 'Pulmonary Vein' },
    color: '#2563EB',
    desc: {
      zh: '静脉定义：将血液送回心脏的血管（故图中管壁标为蓝色）。注意特例：肺静脉虽属静脉，但内部流的是经肺部换气后的充氧血。',
      en: 'By definition, a vein carries blood back to the heart (vessel wall shown in blue). Exception: the pulmonary vein carries oxygenated blood from the lungs back to the left atrium.',
    },
  },
  'sup-vena-cava': {
    name: { zh: '上腔静脉', en: 'Superior Vena Cava' },
    color: '#2563EB',
    desc: {
      zh: '汇集头部、颈部及上肢回流的缺氧血，从心脏上方注入右心房。',
      en: 'Collects deoxygenated blood from the head, neck and upper limbs, emptying into the right atrium from above.',
    },
  },
  'inf-vena-cava': {
    name: { zh: '下腔静脉', en: 'Inferior Vena Cava' },
    color: '#2563EB',
    desc: {
      zh: '汇集躯干下部与下肢回流的缺氧血，从心脏下方注入右心房。',
      en: 'Collects deoxygenated blood from the lower trunk and lower limbs, emptying into the right atrium from below.',
    },
  },
};

const INDICATOR_PRESETS: Record<
  IndicatorPreset,
  {
    label: BiText;
    bp: string;
    sys: number;
    dia: number;
    hr: BiText;
    bpmNum: number;
    pulseDesc: BiText;
    badgeColor: string;
    summary: BiText;
  }
> = {
  rest: {
    label: { zh: '安静正常状态', en: 'Normal Resting' },
    bp: '120 / 80 mmHg',
    sys: 120,
    dia: 80,
    hr: { zh: '72 次/分', en: '72 bpm' },
    bpmNum: 72,
    pulseDesc: {
      zh: '节律规整有力，脉搏次数 = 心率（72 次/分）',
      en: 'Regular and strong rhythm; pulse rate = heart rate (72 bpm)',
    },
    badgeColor: 'bg-emerald-100 text-emerald-800',
    summary: {
      zh: '成人安静正常心率 60–100 次/分，理想血压约为 120/80 mmHg，确保各器官稳定供氧。',
      en: 'Normal adult resting heart rate is 60–100 bpm with ideal blood pressure around 120/80 mmHg, ensuring steady oxygen supply to organs.',
    },
  },
  athlete: {
    label: { zh: '经常运动者静息', en: 'Trained Athlete (Rest)' },
    bp: '112 / 72 mmHg',
    sys: 112,
    dia: 72,
    hr: { zh: '50 次/分', en: '50 bpm' },
    bpmNum: 50,
    pulseDesc: {
      zh: '搏动沉稳有力，每搏输出量大，脉搏 = 心率',
      en: 'Steady and strong beat with high stroke volume; pulse = heart rate',
    },
    badgeColor: 'bg-sky-100 text-sky-800',
    summary: {
      zh: '经常运动的人心肌强健、泵血效率高，静息心率可低至 40–60 次/分。',
      en: 'Regular athletes have stronger cardiac muscles and higher pumping efficiency, allowing resting heart rates as low as 40–60 bpm.',
    },
  },
  exercise: {
    label: { zh: '跑步运动中', en: 'During Running' },
    bp: '152 / 84 mmHg',
    sys: 152,
    dia: 84,
    hr: { zh: '138 次/分', en: '138 bpm' },
    bpmNum: 138,
    pulseDesc: {
      zh: '跳动明显加快且有力，满足肌肉大量需氧需求',
      en: 'Markedly faster and stronger pulse to meet high muscular oxygen demand',
    },
    badgeColor: 'bg-amber-100 text-amber-800',
    summary: {
      zh: '运动时心率与收缩压上升，加快血液循环以向肌肉细胞运送更多氧气和葡萄糖。',
      en: 'During exercise, heart rate and systolic pressure rise to speed up blood circulation, delivering more oxygen and glucose to muscle cells.',
    },
  },
  hypertension: {
    label: { zh: '高血压异常', en: 'Hypertension (High BP)' },
    bp: '162 / 102 mmHg',
    sys: 162,
    dia: 102,
    hr: { zh: '86 次/分', en: '86 bpm' },
    bpmNum: 86,
    pulseDesc: {
      zh: '血管壁承受过高压力，长期导致动脉壁变厚变硬',
      en: 'Excessive pressure on arterial walls, causing arteries to thicken and harden over time',
    },
    badgeColor: 'bg-rose-100 text-rose-800',
    summary: {
      zh: '收缩压长期偏高会加重心脏负担、引发脑中风或心脏病；舒张压偏高常与小动脉硬化有关。',
      en: 'Persistently high systolic pressure strains the heart and raises stroke or heart disease risk; high diastolic pressure is often linked to arteriosclerosis.',
    },
  },
  hypotension: {
    label: { zh: '低血压异常', en: 'Hypotension (Low BP)' },
    bp: '84 / 52 mmHg',
    sys: 84,
    dia: 52,
    hr: { zh: '95 次/分', en: '95 bpm' },
    bpmNum: 95,
    pulseDesc: {
      zh: '脉搏偏弱，舒张压过低可能提示血管弹性下降',
      en: 'Weak pulse; overly low diastolic pressure may indicate reduced vessel elasticity',
    },
    badgeColor: 'bg-indigo-100 text-indigo-800',
    summary: {
      zh: '收缩压过低会导致器官供血不足，引起头晕、乏力甚至晕厥。',
      en: 'Overly low systolic pressure reduces blood supply to organs, causing dizziness, fatigue or even fainting.',
    },
  },
  arrhythmia: {
    label: { zh: '心律不齐', en: 'Arrhythmia' },
    bp: '116 / 76 mmHg',
    sys: 116,
    dia: 76,
    hr: { zh: '不规则 (约 88 次/分)', en: 'Irregular (~88 bpm)' },
    bpmNum: 88,
    pulseDesc: {
      zh: '快慢不一、强弱不一，脉搏次数可能少于实际心跳次数！',
      en: 'Uneven speed and strength; palpable pulse rate may be lower than actual heart rate!',
    },
    badgeColor: 'bg-purple-100 text-purple-800',
    summary: {
      zh: '部分微弱心跳收缩力不足，未能有效推动血液形成脉搏，通常需借助心电图（ECG）检测。',
      en: 'Some weak premature beats lack sufficient force to generate a wrist pulse; usually diagnosed using an electrocardiogram (ECG).',
    },
  },
};

type BloodCompId = 'rbc' | 'wbc' | 'platelet' | 'plasma';

const BLOOD_SAMPLE_CLUES: {
  id: number;
  label: BiText;
  top: string;
  bot: string;
  note: BiText;
  detail: BiText;
}[] = [
  {
    id: 1,
    label: { zh: '① 新鲜血液', en: '① Fresh Blood' },
    top: '#991B1B',
    bot: '#991B1B',
    note: { zh: '均匀暗红', en: 'Uniform Dark Red' },
    detail: {
      zh: '未加抗凝剂且未静置/离心，血细胞均匀悬浮于血浆中，整体呈暗红色黏稠液体。',
      en: 'No anticoagulant added and not centrifuged; blood cells remain evenly suspended in blood plasma, appearing as a uniform dark-red viscous liquid.',
    },
  },
  {
    id: 2,
    label: { zh: '② 正常分层', en: '② Normal Layers' },
    top: '#FDE68A',
    bot: '#7F1D1D',
    note: { zh: '上清淡黄', en: 'Pale Yellow Plasma' },
    detail: {
      zh: '加抗凝剂静置分层后的正常血液：上层淡黄色透明血浆（55%），下层暗红色血细胞（45%）。',
      en: 'Normal blood separated with anticoagulant: pale-yellow clear blood plasma on top (55%) and dark-red blood cells at the bottom (45%).',
    },
  },
  {
    id: 3,
    label: { zh: '③ 红血球破裂', en: '③ Haemolysed' },
    top: '#F87171',
    bot: '#7F1D1D',
    note: { zh: '血清泛红', en: 'Reddish Serum' },
    detail: {
      zh: '红细胞破裂（溶血）后，内部的红色血红蛋白释放到上层液体中，使血清呈现明显红色。',
      en: 'When erythrocytes (red blood cells) burst (haemolysis), red haemoglobin is released into the upper liquid, turning the serum distinctly red.',
    },
  },
  {
    id: 4,
    label: { zh: '④ 高脂质混浊', en: '④ High Lipids' },
    top: '#F4F3EC',
    bot: '#7F1D1D',
    note: { zh: '混浊乳白', en: 'Cloudy Milky' },
    detail: {
      zh: '血液中脂质含量较高（如刚进食高脂食物），导致上层血清不再透明，而呈浅乳白色混浊模糊状。',
      en: 'High lipid content in blood (e.g. chylomicrons / lipid droplets after a fatty meal) makes the upper serum cloudy and milky-white instead of clear.',
    },
  },
];

const FourBloodTubesInteractive: React.FC = () => {
  const { lang, t } = useLanguage();
  const [activeTube, setActiveTube] = useState<number>(2);
  const current = BLOOD_SAMPLE_CLUES.find((item) => item.id === activeTube) ?? BLOOD_SAMPLE_CLUES[1];

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-slate-700">
          {t('点击试管 ①–④ 观察样本外观特征：', 'Click tubes ①–④ to inspect sample appearance:')}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {BLOOD_SAMPLE_CLUES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTube(item.id)}
              className={`rounded-lg px-2.5 py-1 text-sm font-bold border transition ${
                activeTube === item.id
                  ? 'bg-[#E11D48] text-white border-[#E11D48]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {item.label[lang]}
            </button>
          ))}
        </div>
      </div>

      <div className="relative aspect-square w-full max-w-[360px] mx-auto overflow-hidden rounded-xl border border-slate-200 bg-white">
        <img
          src="./images/blood-samples-4tubes.png"
          alt={t('图 3-5：四支不同的血液样本对比图', 'Fig 3-5: Comparison of four different blood samples')}
          className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
        />
        <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
          {BLOOD_SAMPLE_CLUES.map((item, i) => {
            const centerX = 148 + i * 234;
            const isPicked = activeTube === item.id;
            return (
              <g
                key={item.id}
                onClick={() => setActiveTube(item.id)}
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
                  x={centerX - 102}
                  y="22"
                  width="204"
                  height="50"
                  rx="12"
                  fill={isPicked ? '#E11D48' : '#FFFFFF'}
                  stroke="#E11D48"
                  strokeWidth="3"
                />
                <text
                  x={centerX}
                  y={lang === 'zh' ? '56' : '54'}
                  textAnchor="middle"
                  fill={isPicked ? '#FFFFFF' : '#9F1239'}
                  fontSize={lang === 'zh' ? '26' : '21'}
                  fontWeight="bold"
                >
                  {item.label[lang]}
                </text>
                <rect
                  x={centerX - 102}
                  y="938"
                  width="204"
                  height="44"
                  rx="10"
                  fill={isPicked ? '#0F172A' : '#F1F5F9'}
                />
                <text
                  x={centerX}
                  y={lang === 'zh' ? '968' : '966'}
                  textAnchor="middle"
                  fill={isPicked ? '#FFFFFF' : '#475569'}
                  fontSize={lang === 'zh' ? '24' : '18'}
                  fontWeight="bold"
                >
                  {item.note[lang]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-base text-slate-700">
        <strong className="text-[#E11D48]">
          {t(`${current.label.zh} 观察提示：`, `${current.label.en} Observation: `)}
        </strong>
        {current.detail[lang]}
      </div>
    </div>
  );
};

export const BloodCirculationModule: React.FC<BloodCirculationModuleProps> = ({
  onFocusChange,
}) => {
  const { setTotalSteps, currentStep, presentationMode } = usePresentation();
  const { lang, t } = useLanguage();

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
            {t('1. 血液的成分与运输方式（3.1）', '1. Composition of Blood & Transport Modes (3.1)')}
          </h2>
          <span className="rounded-xl bg-rose-50 px-3 py-1 text-base font-bold text-[#E11D48]">
            {t('体重的 7%–8%', '7%–8% of Body Mass')}
          </span>
        </div>

        <p className="text-[19px] text-slate-700 leading-relaxed mb-5">
          {lang === 'zh' ? (
            <>
              人体内运输营养物质、氧气和代谢废物的主要媒介是<strong>血液</strong>。成年人的血液总量约为体重的 7~8%。
            </>
          ) : (
            <>
              <strong>Blood</strong> is the primary medium for transporting nutrients, oxygen and metabolic waste in the human body. In adults, total blood volume makes up about 7–8% of body mass.
            </>
          )}
        </p>

        {/* Interactive Test Tube + Hemoglobin */}
        <div className="grid gap-5 lg:grid-cols-2 mb-6">
          {/* Interactive Anticoagulant Settling Test Tube */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="font-bold text-lg text-slate-900 flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-[#E11D48]" />
                <span>{t('图 3-2：血液分层实验', 'Fig 3-2: Blood Separation Experiment')}</span>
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
                {tubeSettled
                  ? t('重置为新鲜血液', 'Reset to Fresh Blood')
                  : t('加抗凝剂（柠檬酸钠）并静置', 'Add Anticoagulant (Sodium Citrate) & Settle')}
              </button>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div className="relative aspect-square w-full max-w-[300px] overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img
                  src="./images/blood-centrifuge.png"
                  alt={t('新鲜血液与抗凝剂静置分层试管对比图', 'Comparison of fresh blood and anticoagulated separated blood in test tubes')}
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
                      <rect x="175" y="932" width="350" height="52" rx="12" fill="#991B1B" />
                      <text x="350" y="966" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '28' : '22'} fontWeight="bold">
                        {t('新鲜血液（未分层）', 'Fresh Blood (Unseparated)')}
                      </text>
                    </>
                  ) : (
                    <>
                      <rect x="782" y="390" width="204" height="54" rx="12" fill="#D97706" />
                      <text x="884" y="425" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '26' : '22'} fontWeight="bold">
                        {t('血浆 55%', 'Plasma 55%')}
                      </text>
                      <line x1="740" y1="417" x2="782" y2="417" stroke="#D97706" strokeWidth="4" />

                      <rect x="782" y="750" width="204" height="54" rx="12" fill="#991B1B" />
                      <text x="884" y="785" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '26' : '20'} fontWeight="bold">
                        {t('血细胞 45%', 'Blood Cells 45%')}
                      </text>
                      <line x1="740" y1="777" x2="782" y2="777" stroke="#991B1B" strokeWidth="4" />

                      <rect x="500" y="932" width="300" height="52" rx="12" fill="#0F172A" />
                      <text x="650" y="966" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '26' : '22'} fontWeight="bold">
                        {t('静置分层后样本', 'Separated Sample')}
                      </text>
                    </>
                  )}
                </svg>
              </div>

              <div className="w-full space-y-2.5 text-base sm:text-[17px] text-slate-700 leading-relaxed">
                {!tubeSettled ? (
                  <p>
                    {lang === 'zh' ? (
                      <>
                        点击按钮加入<strong>抗凝剂（如柠檬酸钠）</strong>防止血液凝固并静置离心，观察血液的分层现象。
                      </>
                    ) : (
                      <>
                        Click the button to add an <strong>anticoagulant (e.g. sodium citrate)</strong> to prevent blood clotting, then let it settle or centrifuge to observe blood separation.
                      </>
                    )}
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
                      <strong className="text-amber-900">
                        {t('上层：血浆（约 55%）', 'Upper Layer: Blood Plasma (~55%)')}
                      </strong>
                      <div className="text-sm text-slate-700 mt-0.5">
                        {lang === 'zh' ? (
                          <>
                            透明淡黄色液体；<strong>90% 以上是水</strong>，其余 10% 为蛋白质、葡萄糖、矿物盐等溶质。
                          </>
                        ) : (
                          <>
                            Clear pale-yellow liquid; <strong>over 90% water</strong>, with the remaining ~10% consisting of dissolved plasma proteins, glucose, mineral salts and waste.
                          </>
                        )}
                      </div>
                    </div>
                    <div className="rounded-xl bg-rose-50 border border-rose-200 p-3">
                      <strong className="text-rose-900">
                        {t('下层：血细胞（约 45%）', 'Lower Layer: Blood Cells (~45%)')}
                      </strong>
                      <div className="text-sm text-slate-700 mt-0.5">
                        {t(
                          '呈暗红色，包含红细胞、白细胞和血小板。',
                          'Dark red in colour; consists of erythrocytes (red blood cells), leucocytes (white blood cells) and platelets.'
                        )}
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
                {t('图 3-4：肺泡与组织细胞的物质交换', 'Fig 3-4: Gas & Material Exchange in Alveoli & Tissues')}
              </div>
              <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 text-sm font-bold gap-1">
                <button
                  type="button"
                  onClick={() => setGasExchangeTab('alveolus')}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    gasExchangeTab === 'alveolus' ? 'bg-[#E11D48] text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t('肺泡气体交换', 'Alveolar Gas Exchange')}
                </button>
                <button
                  type="button"
                  onClick={() => setGasExchangeTab('tissue')}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    gasExchangeTab === 'tissue' ? 'bg-[#2563EB] text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t('组织细胞交换', 'Tissue Cell Exchange')}
                </button>
                <button
                  type="button"
                  onClick={() => setGasExchangeTab('hemoglobin')}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    gasExchangeTab === 'hemoglobin' ? 'bg-[#D97706] text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t('血红蛋白载氧', 'Haemoglobin & O₂')}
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
                    {t('肺泡高氧区（结合 4 O₂）', 'Alveoli: High O₂ (Binds 4 O₂)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHbHighO2(false)}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      !hbHighO2 ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    {t('组织细胞低氧区（释放 O₂）', 'Tissue Cells: Low O₂ (Releases O₂)')}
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
                    ? t('肺泡与毛细血管气体交换底图', 'Diagram of gas exchange between alveolus and blood capillary')
                    : gasExchangeTab === 'tissue'
                    ? t('毛细血管与组织细胞气体、营养及代谢废物交换底图', 'Diagram of gas, nutrient and metabolic waste exchange between blood capillary and tissue cells')
                    : t('红细胞内血红蛋白四亚基与血红素铁离子结合位点图', 'Diagram of haemoglobin subunits binding oxygen molecules inside an erythrocyte')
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
                    <rect x={lang === 'zh' ? '115' : '45'} y="14" width={lang === 'zh' ? '770' : '910'} height="52" rx="14" fill="#E11D48" />
                    <text x="500" y="48" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '26' : '21'} fontWeight="bold">
                      {t('肺泡高氧区：O₂ 扩散入血 · CO₂ 扩散排出肺泡', 'Alveolus (High O₂): O₂ Diffuses In · CO₂ Diffuses Out')}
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
                    <rect x={lang === 'zh' ? '18' : '10'} y="152" width={lang === 'zh' ? '154' : '188'} height="40" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '95' : '104'} y="179" textAnchor="middle" fill="#1D4ED8" fontSize={lang === 'zh' ? '22' : '18'} fontWeight="bold">
                      {t('缺氧血流入', 'Deoxygenated In')}
                    </text>

                    <path
                      d="M 906 292 L 932 212"
                      fill="none"
                      stroke="#E11D48"
                      strokeWidth="7"
                      strokeLinecap="round"
                      markerEnd="url(#exArrowRed)"
                    />
                    <rect x={lang === 'zh' ? '828' : '802'} y="152" width={lang === 'zh' ? '154' : '188'} height="40" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '905' : '896'} y="179" textAnchor="middle" fill="#BE123C" fontSize={lang === 'zh' ? '22' : '18'} fontWeight="bold">
                      {t('充氧血流出', 'Oxygenated Out')}
                    </text>

                    {/* Alveolus Cavity Label */}
                    <rect x={lang === 'zh' ? '385' : '355'} y="318" width={lang === 'zh' ? '230' : '290'} height="44" rx="12" fill="#FFFFFF" fillOpacity="0.92" stroke="#BE123C" strokeWidth="2.5" />
                    <text x="500" y="348" textAnchor="middle" fill="#9F1239" fontSize={lang === 'zh' ? '23' : '20'} fontWeight="bold">
                      {t('肺泡腔（高氧）', 'Alveolus (High O₂)')}
                    </text>

                    {/* Capillary Label */}
                    <line x1="225" y1="848" x2="310" y2="718" stroke="#1E293B" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="310" cy="718" r="5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '35' : '20'} y="836" width={lang === 'zh' ? '205' : '240'} height="42" rx="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '137' : '140'} y="864" textAnchor="middle" fill="#0F172A" fontSize={lang === 'zh' ? '22' : '18'} fontWeight="bold">
                      {t('肺泡毛细血管', 'Pulmonary Capillary')}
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

                    <rect x={lang === 'zh' ? '85' : '30'} y="926" width={lang === 'zh' ? '830' : '940'} height="52" rx="12" fill="#0F172A" fillOpacity="0.88" />
                    <text x="500" y="960" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '24' : '19'} fontWeight="bold">
                      {t('肺泡与毛细血管壁极薄 · O₂ 入血与血红蛋白结合成充氧血', 'Thin walls · O₂ diffuses into blood & binds haemoglobin → oxyhaemoglobin')}
                    </text>
                  </g>
                )}

                {gasExchangeTab === 'tissue' && (
                  <g>
                    {/* Top Banner */}
                    <rect x={lang === 'zh' ? '70' : '25'} y="12" width={lang === 'zh' ? '860' : '950'} height="50" rx="14" fill="#2563EB" />
                    <text x="500" y="45" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '24' : '19'} fontWeight="bold">
                      {t('组织细胞低氧区：释放 O₂ 与养分 · 带走 CO₂ 与代谢废物', 'Tissue Cells (Low O₂): Release O₂ & Nutrients · Remove CO₂ & Waste')}
                    </text>

                    {/* Compact Molecule Legend Row inside top open white band (y=74..114) */}
                    <rect x="30" y="74" width="215" height="38" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                    <text x="137" y="100" textAnchor="middle" fill="#92400E" fontSize={lang === 'zh' ? '20' : '17'} fontWeight="bold">
                      {t('● O₂ 氧气', '● O₂ Oxygen')}
                    </text>
                    <rect x="258" y="74" width="235" height="38" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
                    <text x="375" y="100" textAnchor="middle" fill="#166534" fontSize={lang === 'zh' ? '20' : '16'} fontWeight="bold">
                      {t('● 葡萄糖 / 养分', '● Glucose / Nutrients')}
                    </text>
                    <rect x="506" y="74" width="235" height="38" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                    <text x="623" y="100" textAnchor="middle" fill="#1E40AF" fontSize={lang === 'zh' ? '20' : '16'} fontWeight="bold">
                      {t('● CO₂ 二氧化碳', '● CO₂ Carbon Dioxide')}
                    </text>
                    <rect x="754" y="74" width="216" height="38" rx="10" fill="#F3E8FF" stroke="#7C3AED" strokeWidth="2" />
                    <text x="862" y="100" textAnchor="middle" fill="#5B21B6" fontSize={lang === 'zh' ? '20' : '16'} fontWeight="bold">
                      {t('● 代谢废物', '● Metabolic Waste')}
                    </text>

                    {/* Clean Anatomical Callouts in open white spaces */}
                    <line x1="120" y1="392" x2="175" y2="305" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="175" cy="305" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '20' : '12'} y="388" width={lang === 'zh' ? '128' : '156'} height="42" rx="10" fill="#FFFFFF" stroke="#BE123C" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '84' : '90'} y="416" textAnchor="middle" fill="#9F1239" fontSize={lang === 'zh' ? '22' : '18'} fontWeight="bold">
                      {t('红细胞', 'Erythrocyte')}
                    </text>

                    <line x1="168" y1="675" x2="295" y2="625" stroke="#1E293B" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="295" cy="625" r="5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '20' : '12'} y="655" width={lang === 'zh' ? '152' : '184'} height="42" rx="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '96' : '104'} y="683" textAnchor="middle" fill="#0F172A" fontSize={lang === 'zh' ? '22' : '18'} fontWeight="bold">
                      {t('毛细血管', 'Blood Capillary')}
                    </text>

                    <line x1="820" y1="365" x2="735" y2="415" stroke="#B45309" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="735" cy="415" r="5" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '818' : '810'} y="340" width={lang === 'zh' ? '154' : '174'} height="44" rx="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '895' : '897'} y="369" textAnchor="middle" fill="#92400E" fontSize={lang === 'zh' ? '22' : '18'} fontWeight="bold">
                      {t('组织细胞', 'Tissue Cells')}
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
                          <rect x={lang === 'zh' ? '-26' : '-32'} y="-16" width={lang === 'zh' ? '52' : '64'} height="32" rx="14" fill="#16A34A" stroke="#FFFFFF" strokeWidth="3" />
                          <text y="6" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '17' : '14'} fontWeight="bold">
                            {t('养分', 'Nutr.')}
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
                          <rect x={lang === 'zh' ? '-26' : '-32'} y="-16" width={lang === 'zh' ? '52' : '64'} height="32" rx="14" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="3" />
                          <text y="6" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '17' : '14'} fontWeight="bold">
                            {t('废物', 'Waste')}
                          </text>
                          <animateMotion dur="2.1s" begin={`${-(b + 0.65)}s`} repeatCount="indefinite">
                            <mpath href="#tis-waste" />
                          </animateMotion>
                        </g>
                      </g>
                    ))}

                    <rect x={lang === 'zh' ? '75' : '30'} y="926" width={lang === 'zh' ? '850' : '940'} height="52" rx="12" fill="#0F172A" fillOpacity="0.88" />
                    <text x="500" y="960" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '23' : '19'} fontWeight="bold">
                      {t('血红蛋白释放 O₂ 与养分供细胞利用 · 回收 CO₂ 与尿素等废物', 'Haemoglobin releases O₂ & nutrients · Blood removes CO₂ & urea')}
                    </text>
                  </g>
                )}

                {gasExchangeTab === 'hemoglobin' && (
                  <g>
                    {/* Top State Pill */}
                    <rect
                      x={lang === 'zh' ? '190' : '135'}
                      y="24"
                      width={lang === 'zh' ? '620' : '730'}
                      height="58"
                      rx="16"
                      fill={hbHighO2 ? '#E11D48' : '#2563EB'}
                    />
                    <text x="500" y="61" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '28' : '24'} fontWeight="bold">
                      {hbHighO2
                        ? t('氧合血红蛋白（结合 4 个 O₂）', 'Oxyhaemoglobin (Binds 4 O₂)')
                        : t('血红蛋白（低氧释放 O₂）', 'Haemoglobin (Releases O₂)')}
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

                    <rect x={lang === 'zh' ? '275' : '165'} y="922" width={lang === 'zh' ? '450' : '670'} height="52" rx="12" fill="#0F172A" fillOpacity="0.88" />
                    <text x="500" y="956" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '26' : '22'} fontWeight="bold">
                      {hbHighO2
                        ? t('肺泡高氧区 · 紧密结合氧气', 'High O₂ (Alveoli) · Binds Oxygen Tightly')
                        : t('组织细胞区 · 释放氧气供呼吸', 'Low O₂ (Tissues) · Releases O₂ for Respiration')}
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed">
              {gasExchangeTab === 'alveolus' ? (
                lang === 'zh' ? (
                  <>
                    <strong>肺泡气体交换（高氧区）：</strong>肺泡内氧气浓度高、二氧化碳浓度低。氧气穿过肺泡壁和毛细血管壁进入血液，与红细胞内<strong>血红蛋白</strong>结合（1 个血红蛋白最多结合 4 个 O₂），使缺氧血转为充氧血；同时血液中的二氧化碳扩散进入肺泡排出体外。
                  </>
                ) : (
                  <>
                    <strong>Alveolar Gas Exchange (High O₂):</strong> Oxygen concentration is high and carbon dioxide is low in the alveoli. Oxygen diffuses across the thin alveolar and capillary walls into the blood, binding to <strong>haemoglobin</strong> inside erythrocytes (1 haemoglobin binds up to 4 O₂) to form oxygenated blood; meanwhile, carbon dioxide diffuses from the blood into the alveoli to be exhaled.
                  </>
                )
              ) : gasExchangeTab === 'tissue' ? (
                lang === 'zh' ? (
                  <>
                    <strong>组织细胞物质交换（低氧区）：</strong>组织细胞因不断进行呼吸作用消耗氧气并产生二氧化碳，血液中的氧合血红蛋白在此释放氧气，连同血浆中的葡萄糖等<strong>养分</strong>一起穿过毛细血管壁进入组织细胞；细胞产生的<strong>二氧化碳和尿素等代谢废物</strong>则扩散进入毛细血管随血液运走。
                  </>
                ) : (
                  <>
                    <strong>Tissue Cell Exchange (Low O₂):</strong> Tissue cells continuously consume oxygen and produce carbon dioxide during cellular respiration. Oxyhaemoglobin releases oxygen, which diffuses along with <strong>nutrients</strong> (such as glucose and amino acids) from blood plasma into the tissue cells, while <strong>carbon dioxide and metabolic waste (such as urea)</strong> diffuse into the blood capillaries to be transported away.
                  </>
                )
              ) : hbHighO2 ? (
                lang === 'zh' ? (
                  <>
                    <strong>血红蛋白特性（高氧环境）：</strong>血红蛋白（占红细胞干重 97%）在氧浓度高的肺泡处与氧结合能力强，1 个血红蛋白最多可结合 <strong>4 个氧气分子</strong>形成鲜红色的氧合血红蛋白。
                  </>
                ) : (
                  <>
                    <strong>Haemoglobin Property (High O₂):</strong> Haemoglobin (making up 97% of erythrocyte dry mass) has high affinity for oxygen in the oxygen-rich alveoli. Each haemoglobin molecule binds up to <strong>4 oxygen molecules</strong> to form bright-red oxyhaemoglobin.
                  </>
                )
              ) : lang === 'zh' ? (
                <>
                  <strong>血红蛋白特性（低氧环境）：</strong>到达氧浓度低的组织细胞处时，血红蛋白与氧的结合能力减弱，氧气脱离并扩散进入细胞供呼吸作用使用。
                </>
              ) : (
                <>
                  <strong>Haemoglobin Property (Low O₂):</strong> Upon reaching oxygen-poor tissue cells, oxyhaemoglobin dissociates readily, releasing oxygen to diffuse into cells for cellular respiration.
                </>
              )}
            </p>
          </div>
        </div>

        {/* Interactive Blood Cells Microscopy Panel (Fig 3-3) */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="font-bold text-lg text-slate-900">
              {t(
                '图 3-3：血液成分交互观察（点击细胞或下方表格行联动高亮）',
                'Fig 3-3: Interactive Blood Components (Click a cell or table row to highlight)'
              )}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['rbc', t('红细胞', 'Erythrocytes'), '#E11D48'],
                  ['wbc', t('白细胞', 'Leucocytes'), '#4338CA'],
                  ['platelet', t('血小板', 'Platelets'), '#B45309'],
                  ['plasma', t('血浆环境', 'Blood Plasma'), '#D97706'],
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
                  alt={t(
                    '人类血液中的三种血细胞（红细胞、白细胞、血小板）显微对比图',
                    'Microscopic comparison of the three types of human blood cells (erythrocytes, leucocytes and platelets)'
                  )}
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
                      x={lang === 'zh' ? '185' : '155'}
                      y="468"
                      width={lang === 'zh' ? '240' : '270'}
                      height="54"
                      rx="12"
                      fill={selectedBloodComp === 'rbc' ? '#E11D48' : '#FFFFFF'}
                      stroke="#E11D48"
                      strokeWidth="3"
                    />
                    <text
                      x={lang === 'zh' ? '305' : '290'}
                      y="503"
                      textAnchor="middle"
                      fill={selectedBloodComp === 'rbc' ? '#FFFFFF' : '#9F1239'}
                      fontSize={lang === 'zh' ? '26' : '19'}
                      fontWeight="bold"
                    >
                      {t('红细胞（双凹无核）', 'Erythrocytes (No nucleus)')}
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
                      x={lang === 'zh' ? '432' : '432'}
                      y="468"
                      width={lang === 'zh' ? '216' : '226'}
                      height="54"
                      rx="12"
                      fill={selectedBloodComp === 'wbc' ? '#4338CA' : '#FFFFFF'}
                      stroke="#4338CA"
                      strokeWidth="3"
                    />
                    <text
                      x={lang === 'zh' ? '540' : '545'}
                      y="503"
                      textAnchor="middle"
                      fill={selectedBloodComp === 'wbc' ? '#FFFFFF' : '#3730A3'}
                      fontSize={lang === 'zh' ? '26' : '19'}
                      fontWeight="bold"
                    >
                      {t('白细胞（有核）', 'Leucocytes (Nucleated)')}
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
                      x={lang === 'zh' ? '656' : '666'}
                      y="468"
                      width={lang === 'zh' ? '216' : '218'}
                      height="54"
                      rx="12"
                      fill={selectedBloodComp === 'platelet' ? '#D97706' : '#FFFFFF'}
                      stroke="#D97706"
                      strokeWidth="3"
                    />
                    <text
                      x={lang === 'zh' ? '764' : '775'}
                      y="503"
                      textAnchor="middle"
                      fill={selectedBloodComp === 'platelet' ? '#FFFFFF' : '#92400E'}
                      fontSize={lang === 'zh' ? '26' : '19'}
                      fontWeight="bold"
                    >
                      {t('血小板（碎片）', 'Platelets (Fragments)')}
                    </text>
                  </g>
                </svg>
              </div>
            </div>
            <div className="sm:col-span-5 rounded-xl bg-white border border-slate-200 p-3.5 text-base text-slate-700">
              {selectedBloodComp === 'rbc' &&
                (lang === 'zh' ? (
                  <>
                    <strong className="text-[#E11D48]">红细胞（450万–600万/μL）：</strong>
                    数量最多，成熟时无细胞核，表面特定物质决定人类血型，依赖血红蛋白运输氧气。
                  </>
                ) : (
                  <>
                    <strong className="text-[#E11D48]">Erythrocytes / Red Blood Cells (4.5–6.0 million/μL): </strong>
                    Most numerous, biconcave disc-shaped with no nucleus when mature; surface antigens determine human blood groups, and haemoglobin transports oxygen.
                  </>
                ))}
              {selectedBloodComp === 'wbc' &&
                (lang === 'zh' ? (
                  <>
                    <strong className="text-indigo-700">白细胞（4000–11000/μL）：</strong>
                    体积最大、有细胞核，可变形穿过毛细血管壁进入组织间隙吞噬病原体。
                  </>
                ) : (
                  <>
                    <strong className="text-indigo-700">Leucocytes / White Blood Cells (4,000–11,000/μL): </strong>
                    Largest and nucleated; able to change shape to squeeze through capillary walls into tissue spaces to destroy pathogens via phagocytosis and antibodies.
                  </>
                ))}
              {selectedBloodComp === 'platelet' &&
                (lang === 'zh' ? (
                  <>
                    <strong className="text-amber-700">血小板（15万–45万/μL）：</strong>
                    体积最小、无核细胞碎片，在伤口处聚集形成临时栓塞并释放物质促进血液凝固。
                  </>
                ) : (
                  <>
                    <strong className="text-amber-700">Platelets (150,000–450,000/μL): </strong>
                    Smallest, non-nucleated cell fragments; clump at wounds and trigger blood clotting (converting fibrinogen into insoluble fibrin mesh).
                  </>
                ))}
              {selectedBloodComp === 'plasma' &&
                (lang === 'zh' ? (
                  <>
                    <strong className="text-amber-600">血浆（占全血约 55%）：</strong>
                    液态基质（90%+水），运送血细胞并溶解营养物质和废物，部分渗出形成组织液。
                  </>
                ) : (
                  <>
                    <strong className="text-amber-600">Blood Plasma (~55% of whole blood): </strong>
                    Liquid medium (over 90% water) that carries blood cells and dissolved nutrients, hormones and waste; part of it filters out of capillaries to form interstitial fluid.
                  </>
                ))}
            </div>
          </div>
        </div>

        {/* Blood Cells & Plasma Comparison Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-base sm:text-[17px]">
            <thead>
              <tr className="bg-slate-100 text-slate-900">
                <th className="p-3.5 font-bold border-b border-slate-200 w-40">{t('成分', 'Component')}</th>
                <th className="p-3.5 font-bold border-b border-slate-200">{t('形态与数量特点', 'Structure & Count')}</th>
                <th className="p-3.5 font-bold border-b border-slate-200">{t('主要功能', 'Main Function')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              <tr
                onClick={() => setSelectedBloodComp('rbc')}
                className={`cursor-pointer transition ${selectedBloodComp === 'rbc' ? 'bg-rose-50/80' : 'hover:bg-slate-50'}`}
              >
                <td className="p-3.5 font-bold text-[#E11D48]">{t('红细胞', 'Erythrocytes (RBCs)')}</td>
                <td className="p-3.5 text-slate-700">
                  {lang === 'zh' ? (
                    <>
                      双凹圆盘型、数量最多（450万–600万个/微升）、<strong>成熟时无细胞核</strong>、寿命约120天；细胞膜表面特定物质是判定血型依据。
                    </>
                  ) : (
                    <>
                      Biconcave disc-shaped, most numerous (4.5–6.0 million/μL), <strong>no nucleus when mature</strong>, lifespan ~120 days; membrane surface antigens determine blood group.
                    </>
                  )}
                </td>
                <td className="p-3.5 font-medium text-slate-800">
                  {t('主要运输氧气（依靠血红蛋白）。', 'Transports oxygen (via haemoglobin as oxyhaemoglobin).')}
                </td>
              </tr>
              <tr
                onClick={() => setSelectedBloodComp('wbc')}
                className={`cursor-pointer transition ${selectedBloodComp === 'wbc' ? 'bg-indigo-50/80' : 'hover:bg-slate-50'}`}
              >
                <td className="p-3.5 font-bold text-indigo-700">{t('白细胞', 'Leucocytes (WBCs)')}</td>
                <td className="p-3.5 text-slate-700">
                  {lang === 'zh' ? (
                    <>
                      通常球型，可变形穿过血管壁；数量最少（4000–11000个/微升）；种类多且<strong>有细胞核</strong>。
                    </>
                  ) : (
                    <>
                      Generally spherical, able to change shape and squeeze through capillary walls; fewest (4,000–11,000/μL); several types and <strong>possess a nucleus</strong>.
                    </>
                  )}
                </td>
                <td className="p-3.5 font-medium text-slate-800">
                  {t('负责免疫功能，识别并消灭入侵的病原体。', 'Provides immunity by engulfing pathogens (phagocytosis) and producing antibodies.')}
                </td>
              </tr>
              <tr
                onClick={() => setSelectedBloodComp('platelet')}
                className={`cursor-pointer transition ${selectedBloodComp === 'platelet' ? 'bg-amber-50/80' : 'hover:bg-slate-50'}`}
              >
                <td className="p-3.5 font-bold text-amber-700">{t('血小板', 'Platelets')}</td>
                <td className="p-3.5 text-slate-700">
                  {lang === 'zh' ? (
                    <>
                      小而不规则的细胞碎片，体积最小；数量中等（15万–45万个/微升）；<strong>无细胞核</strong>，寿命7–10天。
                    </>
                  ) : (
                    <>
                      Small, irregular cell fragments (smallest in size); moderate count (150,000–450,000/μL); <strong>no nucleus</strong>, lifespan 7–10 days.
                    </>
                  )}
                </td>
                <td className="p-3.5 font-medium text-slate-800">
                  {t('止血与凝血关键：伤口处聚集形成临时栓塞并促凝血。', 'Essential for blood clotting: clumps at wounds and initiates fibrin formation to stop bleeding.')}
                </td>
              </tr>
              <tr
                onClick={() => setSelectedBloodComp('plasma')}
                className={`cursor-pointer transition ${selectedBloodComp === 'plasma' ? 'bg-yellow-50/80' : 'hover:bg-slate-50'}`}
              >
                <td className="p-3.5 font-bold text-amber-600">{t('血浆', 'Blood Plasma')}</td>
                <td className="p-3.5 text-slate-700">
                  {t(
                    '血液中的液态成分，无细胞结构（含90%以上水及蛋白质、葡萄糖、矿物盐等）。',
                    'Liquid matrix of blood with no cellular structure (>90% water, plus plasma proteins, glucose, amino acids and mineral salts).'
                  )}
                </td>
                <td className="p-3.5 font-medium text-slate-800">
                  {t(
                    '运送血细胞；部分渗出毛细血管形成组织液进行物质交换。',
                    'Transports blood cells and dissolved substances; filters out of capillaries to form tissue fluid for exchange.'
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Two Transport Modes */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-base">
            {lang === 'zh' ? (
              <>
                <strong className="text-amber-900">方式 ① 溶解运输：</strong>
                营养物质（葡萄糖、氨基酸、矿物盐等）溶解在<strong>血浆</strong>中进行运输。
              </>
            ) : (
              <>
                <strong className="text-amber-900">Mode ① Dissolved Transport: </strong>
                Nutrients (glucose, amino acids, mineral salts) and metabolic waste dissolve directly in <strong>blood plasma</strong> for transport.
              </>
            )}
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-base">
            {lang === 'zh' ? (
              <>
                <strong className="text-rose-900">方式 ② 结合运输：</strong>
                氧气透过<strong>红细胞中的血红蛋白</strong>结合后进行运输。
              </>
            ) : (
              <>
                <strong className="text-rose-900">Mode ② Bound Transport: </strong>
                Oxygen binds reversibly to <strong>haemoglobin inside erythrocytes</strong> (forming oxyhaemoglobin) for transport.
              </>
            )}
          </div>
        </div>

        <div className="mt-5">
          <ThinkCard
            title={t('3.1 动动脑（红细胞结构与图 3-5 血液样本）', '3.1 Think About It (Erythrocyte Shape & Fig 3-5 Blood Samples)')}
            items={[
              {
                id: 't1',
                question: t(
                  '红细胞两面凹陷的圆盘型结构为什么有利于物质运输？',
                  'Why is the biconcave disc shape of erythrocytes advantageous for transporting oxygen?'
                ),
                structuredAnswer: {
                  framework: 'concept',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            红细胞呈<Kw>双凹圆盘型</Kw>结构，且成熟时<Kw>无细胞核</Kw>。
                          </>
                        ) : (
                          <>
                            Mature erythrocytes have a <Kw>biconcave disc shape</Kw> and <Kw>no nucleus</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            双凹形态能大大增加<Kw>表面积与体积比</Kw>，而无核结构可腾出更多空间容纳<Kw>血红蛋白</Kw>。
                          </>
                        ) : (
                          <>
                            The biconcave shape greatly increases the <Kw>surface area-to-volume ratio</Kw>, while lacking a nucleus provides more internal space to pack <Kw>haemoglobin</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            因此，这种结构有利于氧气更快速地<Kw>扩散</Kw>进出，且柔软易变形以顺利通过狭窄的<Kw>毛细血管</Kw>，显著提升输氧效率。
                          </>
                        ) : (
                          <>
                            As a result, oxygen can <Kw>diffuse</Kw> in and out much faster, and the flexible disc can squeeze easily through narrow <Kw>blood capillaries</Kw> for efficient oxygen transport.
                          </>
                        ),
                    },
                  ],
                },
              },
              {
                id: 't2',
                question: t(
                  '图 3-5 的四管血液中：①为新鲜血液，②为分层后的正常血液，③为红血球破裂后形成的血清，④为因血液中脂质含量较高而呈现混浊的血清。将 ③ 和 ④ 的血液与 ② 相比较，可以发现有什么不同？',
                  'In Fig 3-5: ① is fresh blood, ② is normal separated blood, ③ is serum after erythrocytes rupture, and ④ is cloudy serum due to high lipid content. How do tubes ③ and ④ differ from tube ②?'
                ),
                visual: <FourBloodTubesInteractive />,
                structuredAnswer: {
                  framework: 'claim',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            与正常分层的 ② 相比，③ 和 ④ 的<Kw>上层血清颜色与透明度</Kw>均发生了明显变化。
                          </>
                        ) : (
                          <>
                            Compared with normal separated blood in tube ②, tubes ③ and ④ show distinct changes in the <Kw>colour and clarity of the upper serum layer</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            ② 的上层<Kw>血浆</Kw>呈<Kw>透明淡黄色</Kw>；③ 的上层液体呈<Kw>红色</Kw>（且可能含血凝块）；④ 的上层血清呈<Kw>浅乳白色混浊状</Kw>而不透明。
                          </>
                        ) : (
                          <>
                            Tube ② has <Kw>clear pale-yellow</Kw> <Kw>blood plasma</Kw> on top, whereas tube ③ has a <Kw>reddish</Kw> upper layer (and may contain a blood clot), and tube ④ has a <Kw>cloudy, milky-white</Kw> opaque serum.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            这是因为 ③ 中红细胞破裂（<Kw>溶血</Kw>）使内部的<Kw>血红蛋白</Kw>释放到血清中；而 ④ 则是由于血液中<Kw>脂质含量过高</Kw>，悬浮的脂滴使血清混浊不清。
                          </>
                        ) : (
                          <>
                            This occurs because ruptured erythrocytes (<Kw>haemolysis</Kw>) in tube ③ release red <Kw>haemoglobin</Kw> into the serum, while <Kw>high lipid levels</Kw> in tube ④ scatter light and make the serum cloudy.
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

      {/* STEP 2: Blood Vessels Comparison (3.2) */}
      <StepReveal step={2} accentColor="#2563EB">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('2. 血管的构造与种类差异（3.2）', '2. Structure & Types of Blood Vessels (3.2)')}
          </h2>
          <span className="rounded-xl bg-blue-50 px-3 py-1 text-base font-bold text-[#2563EB]">
            {t('封闭式循环系统', 'Closed Circulatory System')}
          </span>
        </div>

        <p className="text-[19px] text-slate-700 mb-4">
          {lang === 'zh' ? (
            <>
              血管与心脏构成<strong>封闭式循环系统</strong>，减少血液与外界接触、降低病原体入侵风险。点击下方切换查看三种血管的结构特点：
            </>
          ) : (
            <>
              Blood vessels and the heart form a <strong>closed circulatory system</strong>, minimising exposure to the external environment and reducing the risk of pathogen entry. Select a vessel below to compare its structure:
            </>
          )}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { id: 'artery' as const, label: t('动脉（Artery）', 'Artery'), color: '#E11D48' },
            { id: 'vein' as const, label: t('静脉（Vein）', 'Vein'), color: '#2563EB' },
            { id: 'capillary' as const, label: t('毛细血管（Capillary）', 'Blood Capillary'), color: '#D97706' },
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
                    ? t('动脉纵切面构造图', 'Longitudinal section diagram of an artery')
                    : selectedVessel === 'vein'
                    ? t('静脉纵切面与单向瓣膜图', 'Longitudinal section diagram of a vein with one-way valves')
                    : t('毛细血管单层上皮细胞图', 'Diagram of a one-cell-thick blood capillary')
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
                    <rect x={lang === 'zh' ? '120' : '45'} y="20" width={lang === 'zh' ? '760' : '910'} height="58" rx="14" fill="#BE123C" />
                    <text x="500" y="57" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '28' : '22'} fontWeight="bold">
                      {t('动脉：管壁厚、弹性纤维与平滑肌发达', 'Artery: Thick Wall, Rich in Elastic Fibres & Smooth Muscle')}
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
                    <rect x={lang === 'zh' ? '145' : '45'} y="100" width={lang === 'zh' ? '235' : '380'} height="46" rx="10" fill="#FFFFFF" stroke="#BE123C" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '262' : '235'} y="130" textAnchor="middle" fill="#9F1239" fontSize={lang === 'zh' ? '22' : '18'} fontWeight="bold">
                      {t('结缔组织与弹性纤维', 'Connective Tissue & Elastic Fibres')}
                    </text>
                    <line x1="262" y1="146" x2="262" y2="215" stroke="#BE123C" strokeWidth="3" />

                    <rect x={lang === 'zh' ? '615' : '565'} y="100" width={lang === 'zh' ? '245' : '390'} height="46" rx="10" fill="#FFFFFF" stroke="#BE123C" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '737' : '760'} y="130" textAnchor="middle" fill="#9F1239" fontSize={lang === 'zh' ? '22' : '18'} fontWeight="bold">
                      {t('厚平滑肌（抗高压）', 'Thick Smooth Muscle (High BP)')}
                    </text>
                    <line x1="737" y1="146" x2="737" y2="265" stroke="#BE123C" strokeWidth="3" />

                    <rect x={lang === 'zh' ? '200' : '70'} y="666" width={lang === 'zh' ? '600' : '860'} height="52" rx="12" fill="#0F172A" fillOpacity="0.88" />
                    <text x="500" y="700" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '25' : '21'} fontWeight="bold">
                      {t('血压高 · 承受强血流冲击 · 离心方向输送', 'High Blood Pressure · Narrow Lumen · Carries Blood Away')}
                    </text>
                  </g>
                )}

                {selectedVessel === 'vein' && (
                  <g>
                    <rect x={lang === 'zh' ? '130' : '65'} y="20" width={lang === 'zh' ? '740' : '870'} height="58" rx="14" fill="#1D4ED8" />
                    <text x="500" y="57" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '28' : '22'} fontWeight="bold">
                      {t('静脉：管壁较薄、内有单向瓣膜防倒流', 'Vein: Thinner Wall, Wide Lumen & One-way Valves')}
                    </text>

                    {/* Skeletal muscle squeeze indicators */}
                    {muscleSqueeze && (
                      <g>
                        <rect x={lang === 'zh' ? '230' : '140'} y="95" width={lang === 'zh' ? '540' : '720'} height="46" rx="12" fill="#D97706" />
                        <text x="500" y="126" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '24' : '20'} fontWeight="bold">
                          {t('↓ 骨骼肌收缩挤压管壁，推动血液回流 ↓', '↓ Skeletal muscle contracts, squeezing vein walls ↓')}
                        </text>
                        <rect x={lang === 'zh' ? '230' : '140'} y="608" width={lang === 'zh' ? '540' : '720'} height="46" rx="12" fill="#D97706" />
                        <text x="500" y="639" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '24' : '20'} fontWeight="bold">
                          {t('↑ 骨骼肌收缩挤压管壁，瓣膜开放 ↑', '↑ Skeletal muscle squeezes vein, valves open ↑')}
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
                    <rect x={lang === 'zh' ? '345' : '190'} y="672" width={lang === 'zh' ? '310' : '620'} height="50" rx="12" fill="#0F172A" fillOpacity="0.9" />
                    <text x="500" y="704" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '24' : '20'} fontWeight="bold">
                      {muscleSqueeze
                        ? t('挤压加速回流 · 瓣膜单向开放', 'Squeezing speeds return · One-way valves open')
                        : t('单向半月形瓣膜（防倒流）', 'One-way Semilunar Valves (Prevent Backflow)')}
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

                    <rect x={lang === 'zh' ? '130' : '45'} y="12" width={lang === 'zh' ? '740' : '910'} height="50" rx="12" fill="#B45309" />
                    <text x="500" y="45" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '26' : '21'} fontWeight="bold">
                      {t('毛细血管：单层上皮细胞壁 · 与周围组织细胞交换物质', 'Blood Capillary: One-Cell-Thick Wall · Substance Exchange')}
                    </text>

                    {/* Top Legend Pills above top tissue cells (y < 135) */}
                    <rect x={lang === 'zh' ? '128' : '55'} y="72" width={lang === 'zh' ? '356' : '430'} height="40" rx="10" fill="#16A34A" />
                    <text x={lang === 'zh' ? '306' : '270'} y="99" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '21' : '17'} fontWeight="bold">
                      {t('O₂ / 养分 → 渗出进入组织细胞', 'O₂ / Nutrients → Diffuse to Tissue Cells')}
                    </text>

                    <rect x={lang === 'zh' ? '516' : '515'} y="72" width={lang === 'zh' ? '356' : '430'} height="40" rx="10" fill="#2563EB" />
                    <text x={lang === 'zh' ? '694' : '730'} y="99" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '21' : '17'} fontWeight="bold">
                      {t('CO₂ / 废物 ← 从组织细胞回渗', 'CO₂ / Waste ← Diffuse from Tissue Cells')}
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
                    <rect x={lang === 'zh' ? '270' : '150'} y="620" width={lang === 'zh' ? '460' : '700'} height="36" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                    <text x="500" y="645" textAnchor="middle" fill="#92400E" fontSize={lang === 'zh' ? '20' : '18'} fontWeight="bold">
                      {t('上下两侧为周围组织细胞 · 经组织液完成双向交换', 'Surrounding Tissue Cells · Two-way Diffusion via Tissue Fluid')}
                    </text>

                    <rect x={lang === 'zh' ? '175' : '90'} y="668" width={lang === 'zh' ? '650' : '820'} height="50" rx="12" fill="#0F172A" fillOpacity="0.88" />
                    <text x="500" y="700" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '24' : '20'} fontWeight="bold">
                      {t('管壁极薄 · 红细胞单行通过 · 物质交换主要场所', 'One-cell-thick Wall · Single-file RBCs · Main Exchange Site')}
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
                <div className="font-bold text-xl text-[#E11D48]">
                  {t('动脉（离心运输）', 'Artery (Carries Blood Away from Heart)')}
                </div>
                <p>
                  {lang === 'zh' ? (
                    <>
                      将血液从心脏输送至全身，<strong>血压高，管壁厚且具弹性</strong>（平滑肌与弹性纤维丰富），可承受强血流冲击。
                    </>
                  ) : (
                    <>
                      Carries blood away from the heart to the body. Has <strong>high blood pressure, a narrow lumen, and thick, muscular, elastic walls</strong> (rich in smooth muscle and elastic fibres) to withstand high pressure.
                    </>
                  )}
                </p>
                <p className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-base">
                  {lang === 'zh' ? (
                    <>
                      ⚠️ <strong>注意特例：</strong>除了<strong>肺动脉</strong>（流缺氧血）外，一般动脉流的是富含氧气的充氧血。
                    </>
                  ) : (
                    <>
                      ⚠️ <strong>Exception:</strong> All arteries carry oxygenated blood <em>except</em> the <strong>pulmonary artery</strong>, which carries deoxygenated blood to the lungs.
                    </>
                  )}
                </p>
              </>
            )}
            {selectedVessel === 'vein' && (
              <>
                <div className="font-bold text-xl text-[#2563EB]">
                  {t('静脉（回心运输）', 'Vein (Returns Blood to Heart)')}
                </div>
                <p>
                  {lang === 'zh' ? (
                    <>
                      将血液从身体各部回流心脏，<strong>血压低，管壁较薄且弹性小</strong>，内有<strong>单向瓣膜</strong>防止血液倒流。
                    </>
                  ) : (
                    <>
                      Returns blood from body tissues back to the heart. Has <strong>low blood pressure, a wide lumen, thinner walls</strong> with less elastic tissue, and <strong>one-way valves</strong> to prevent backflow.
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setMuscleSqueeze((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-base font-bold text-white hover:bg-blue-700 transition"
                >
                  <Activity className="h-4 w-4" />
                  <span>
                    {muscleSqueeze
                      ? t('停止骨骼肌挤压', 'Stop Skeletal Muscle Squeeze')
                      : t('模拟骨骼肌收缩挤压回流', 'Simulate Skeletal Muscle Squeeze')}
                  </span>
                </button>
                <p className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-base">
                  {lang === 'zh' ? (
                    <>
                      ⚠️ <strong>注意特例：</strong>除了<strong>肺静脉</strong>（流充氧血）外，一般静脉流的是富含二氧化碳的缺氧血。
                    </>
                  ) : (
                    <>
                      ⚠️ <strong>Exception:</strong> All veins carry deoxygenated blood <em>except</em> the <strong>pulmonary vein</strong>, which carries oxygenated blood from the lungs.
                    </>
                  )}
                </p>
              </>
            )}
            {selectedVessel === 'capillary' && (
              <>
                <div className="font-bold text-xl text-[#D97706]">
                  {t('毛细血管（物质交换站）', 'Blood Capillary (Site of Substance Exchange)')}
                </div>
                <p>
                  {lang === 'zh' ? (
                    <>
                      连接小动脉与小静脉，<strong>管壁极薄，仅由一层上皮细胞构成</strong>，血流速度最慢，只允许红细胞单行通过，是气体与营养物质交换的主要场所。
                    </>
                  ) : (
                    <>
                      Connects arterioles and venules. Its <strong>wall is only one-cell-thick</strong>, blood flows very slowly so erythrocytes pass in single file, maximising time for diffusion of gases, nutrients and metabolic waste.
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setCapillaryExchange((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-4 py-2 text-base font-bold text-white hover:bg-amber-700 transition"
                >
                  <Activity className="h-4 w-4" />
                  <span>
                    {capillaryExchange
                      ? t('暂停物质交换演示', 'Pause Exchange Animation')
                      : t('演示物质交换动画', 'Play Exchange Animation')}
                  </span>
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
            {t('3. 血液流动的动力来源（3.2.1）', '3. Pumping Action of the Heart (3.2.1)')}
          </h2>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-sm font-bold">
            {[
              { id: 'auto' as const, label: t('周期自动跳动', 'Cardiac Cycle (Auto)') },
              { id: 'diastole' as const, label: t('心脏舒张（回流）', 'Diastole (Filling)') },
              { id: 'systole' as const, label: t('心脏收缩（泵出）', 'Systole (Pumping)') },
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
          {lang === 'zh' ? (
            <>
              血液流动的动力来源是<strong>心脏</strong>。心脏通过<strong>周期性的收缩与舒张</strong>产生压力，配合三种血管推动血液持续循环。
            </>
          ) : (
            <>
              The <strong>heart</strong> provides the pumping force for blood circulation. Through rhythmic <strong>contraction (systole) and relaxation (diastole)</strong>—initiated by the sinoatrial node (SA node / pacemaker)—it generates pressure to drive blood continuously through the vessels.
            </>
          )}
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
                alt={t('图 3-8：心脏收缩泵出与舒张回流动画图', 'Fig 3-8: Animation of cardiac systole (pumping) and diastole (filling)')}
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply select-none pointer-events-none"
              />
              <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full select-none">
                <rect
                  x={lang === 'zh' ? '130' : '55'}
                  y="14"
                  width={lang === 'zh' ? '740' : '890'}
                  height="48"
                  rx="12"
                  fill={pumpPhase === 'diastole' ? '#2563EB' : pumpPhase === 'systole' ? '#E11D48' : '#0F172A'}
                  fillOpacity="0.92"
                />
                <text x="500" y="45" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '24' : '20'} fontWeight="bold">
                  {pumpPhase === 'diastole'
                    ? t('心脏舒张：心腔扩大，血液顺压回流心腔', 'Diastole: Chambers Expand & Fill with Returning Blood')
                    : pumpPhase === 'systole'
                    ? t('心脏收缩：心室加压，血液强势泵出动脉', 'Systole: Ventricles Contract & Pump Blood into Arteries')
                    : t('图 3-8：心脏周期性收缩（泵出）与舒张（回流）', 'Fig 3-8: Cardiac Cycle — Systole (Pump) & Diastole (Fill)')}
                </text>

                <rect x={lang === 'zh' ? '115' : '45'} y="932" width={lang === 'zh' ? '365' : '435'} height="44" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.5" />
                <text x={lang === 'zh' ? '297' : '262'} y="961" textAnchor="middle" fill="#BE123C" fontSize={lang === 'zh' ? '20' : '18'} fontWeight="bold">
                  {t('● 红色荧光＝充氧血及流向', '● Red Glow = Oxygenated Blood Flow')}
                </text>

                <rect x={lang === 'zh' ? '520' : '510'} y="932" width={lang === 'zh' ? '365' : '445'} height="44" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
                <text x={lang === 'zh' ? '702' : '732'} y="961" textAnchor="middle" fill="#1D4ED8" fontSize={lang === 'zh' ? '20' : '18'} fontWeight="bold">
                  {t('● 蓝色荧光＝缺氧血及流向', '● Blue Glow = Deoxygenated Blood Flow')}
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
              <div className="text-xl font-bold text-[#2563EB] mb-2">
                {t('心脏舒张阶段（回流充盈）', 'Diastole Phase (Relaxation & Filling)')}
              </div>
              <p className="text-base sm:text-[17px] text-slate-700">
                {lang === 'zh' ? (
                  <>
                    心腔体积扩大、内部压强降低，静脉中的血液顺着压力差<strong>回流进入心房</strong>并充盈心室（缺氧血入右心、充氧血入左心）。
                  </>
                ) : (
                  <>
                    The heart chambers expand and internal pressure drops, allowing blood from the veins to <strong>flow back into the atria</strong> and fill the ventricles (deoxygenated blood into the right side, oxygenated blood into the left).
                  </>
                )}
              </p>
            </div>
            <div
              onClick={() => setPumpPhase('systole')}
              className={`cursor-pointer rounded-2xl border-2 p-5 transition ${
                pumpPhase === 'systole' ? 'border-[#E11D48] bg-rose-50/70 shadow-xs' : 'border-slate-200 bg-slate-50 hover:bg-rose-50/30'
              }`}
            >
              <div className="text-xl font-bold text-[#E11D48] mb-2">
                {t('心脏收缩阶段（高压泵出）', 'Systole Phase (Contraction & Pumping)')}
              </div>
              <p className="text-base sm:text-[17px] text-slate-700">
                {lang === 'zh' ? (
                  <>
                    心肌强力收缩使心室体积急剧减小、内部产生<strong>高压</strong>，推开动脉瓣将血液<strong>泵入动脉</strong>流向肺部与全身。
                  </>
                ) : (
                  <>
                    Cardiac muscle contracts forcefully, sharply reducing ventricular volume and generating <strong>high pressure</strong> that pushes open the semilunar valves to <strong>pump blood into the arteries</strong> towards the lungs and body.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        <ThinkCard
          title={t('3.2.1 动动脑（心脏收缩与高压）', '3.2.1 Think About It (Cardiac Contraction & High Pressure)')}
          items={[
            {
              id: 't3',
              question: t(
                '为什么心脏收缩时会产生高压？（提示：联系初二“压强与体积的关系”）',
                'Why does the heart generate high pressure when it contracts? (Hint: relate volume and pressure)'
              ),
              structuredAnswer: {
                framework: 'cause',
                steps: [
                  {
                    role: 'step1',
                    text:
                      lang === 'zh' ? (
                        <>
                          心脏收缩（<Kw>收缩期</Kw>）时，厚实的<Kw>心肌</Kw>产生强力收缩。
                        </>
                      ) : (
                        <>
                          During <Kw>systole</Kw> (heart contraction), the thick <Kw>cardiac muscle</Kw> contracts forcefully.
                        </>
                      ),
                  },
                  {
                    role: 'step2',
                    text:
                      lang === 'zh' ? (
                        <>
                          这使得<Kw>心室容积急剧缩小</Kw>，强烈挤压腔内几乎不可压缩的血液。
                        </>
                      ) : (
                        <>
                          This sharply <Kw>decreases the ventricular volume</Kw> and compresses the nearly incompressible blood inside the chambers.
                        </>
                      ),
                  },
                  {
                    role: 'step3',
                    text:
                      lang === 'zh' ? (
                        <>
                          因此，血液对心室壁和血管壁产生极大的<Kw>压强</Kw>（<Kw>高压</Kw>），从而推开<Kw>动脉瓣</Kw>并将血液强势泵入<Kw>动脉</Kw>。
                        </>
                      ) : (
                        <>
                          Consequently, <Kw>high hydrostatic pressure</Kw> is generated against the ventricular walls, forcing open the <Kw>semilunar valves</Kw> and pumping blood into the <Kw>arteries</Kw>.
                        </>
                      ),
                  },
                ],
              },
            },
          ]}
        />
      </StepReveal>

      {/* STEP 4: Interactive Heart Structure (High-res Illustration + SVG Overlay) */}
      <StepReveal step={4} accentColor="#E11D48">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          {t('4. 心脏的结构（图 3-9 交互解剖）', '4. Structure of the Human Heart (Fig 3-9 Interactive Anatomy)')}
        </h2>
        <p className="text-[18px] text-slate-600 mb-2">
          {lang === 'zh' ? (
            <>
              记住口诀：<strong>“房连静，室连动；左充氧，右缺氧”</strong>。点击心脏各区域或下方标签高亮对应结构：
            </>
          ) : (
            <>
              Remember: <strong>“Atria connect to veins, ventricles to arteries; Left = oxygenated, Right = deoxygenated.”</strong> Click any heart region or label below to highlight it:
            </>
          )}
        </p>
        <div className="mb-5 flex flex-wrap gap-3 text-sm font-semibold text-slate-700">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 text-[#E11D48] border border-rose-200">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E11D48]" />{' '}
            {t('血管红＝动脉（离心） / 左心腔＝充氧血', 'Red Vessels = Arteries (Away) / Left Chambers = Oxygenated')}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-[#2563EB] border border-blue-200">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />{' '}
            {t('血管蓝＝静脉（回心） / 右心腔＝缺氧血', 'Blue Vessels = Veins (Return) / Right Chambers = Deoxygenated')}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7">
            <div className="relative aspect-square w-full max-w-[560px] mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src="./images/heart-anatomy.png"
                alt={t('心脏正面纵切面解剖图', 'Longitudinal section anatomy diagram of the human heart')}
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

                {/* Dynamic Clickable Bilingual Labels (12 structures) */}
                {[
                  { id: 'sup-vena-cava' as HeartPartId, label: t('上腔静脉', 'Superior Vena Cava'), x: 8, y: 120, lx: 308, ly: 195, bg: '#2563EB', enW: 222 },
                  { id: 'art-valve' as HeartPartId, label: t('动脉瓣', 'Semilunar Valves'), x: 8, y: 268, lx: 448, ly: 524, bg: '#D97706', lx2: 536, ly2: 520, enW: 204 },
                  { id: 'ra' as HeartPartId, label: t('右心房', 'Right Atrium'), x: 8, y: 432, lx: 295, ly: 492, bg: '#2563EB', enW: 174 },
                  { id: 'av-valve' as HeartPartId, label: t('房室瓣', 'AV Valves'), x: 8, y: 556, lx: 358, ly: 600, bg: '#D97706', enW: 158 },
                  { id: 'rv' as HeartPartId, label: t('右心室', 'Right Ventricle'), x: 8, y: 682, lx: 405, ly: 705, bg: '#2563EB', enW: 190 },
                  { id: 'inf-vena-cava' as HeartPartId, label: t('下腔静脉', 'Inferior Vena Cava'), x: 8, y: 816, lx: 315, ly: 840, bg: '#2563EB', enW: 218 },
                  { id: 'aorta' as HeartPartId, label: t('主动脉', 'Aorta'), x: 718, y: 42, lx: 585, ly: 145, bg: '#E11D48', enW: 158 },
                  { id: 'pulm-art' as HeartPartId, label: t('肺动脉', 'Pulmonary Artery'), x: lang === 'zh' ? 822 : 776, y: 196, lx: 715, ly: 275, bg: '#E11D48', enW: 216 },
                  { id: 'pulm-vein' as HeartPartId, label: t('肺静脉', 'Pulmonary Vein'), x: lang === 'zh' ? 822 : 792, y: 326, lx: 765, ly: 368, bg: '#2563EB', enW: 200 },
                  { id: 'la' as HeartPartId, label: t('左心房', 'Left Atrium'), x: lang === 'zh' ? 822 : 816, y: 458, lx: 678, ly: 445, bg: '#E11D48', enW: 176 },
                  { id: 'lv' as HeartPartId, label: t('左心室', 'Left Ventricle'), x: lang === 'zh' ? 822 : 802, y: 636, lx: 678, ly: 660, bg: '#E11D48', enW: 190 },
                  { id: 'septum' as HeartPartId, label: t('心肌间隔', 'Septum'), x: 505, y: 924, lx: 562, ly: 760, bg: '#9F1239', enW: 162 },
                ].map((lbl) => {
                  const isActive = selectedHeartPart === lbl.id;
                  const boxW = lang === 'zh' ? (lbl.label.length >= 4 ? 172 : 158) : lbl.enW;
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
                        y={lang === 'zh' ? lbl.y + 35 : lbl.y + 33}
                        textAnchor="middle"
                        fill={isActive ? '#FFFFFF' : '#0F172A'}
                        fontSize={lang === 'zh' ? '27' : '19'}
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
                {HEART_PART_INFO[selectedHeartPart].name[lang]}
              </div>
              <p className="text-[18px] text-slate-700 leading-relaxed">
                {HEART_PART_INFO[selectedHeartPart].desc[lang]}
              </p>
            </div>

            <div className={`grid ${lang === 'zh' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'} gap-2`}>
              {(
                [
                  ['ra', t('右心房', 'Right Atrium')],
                  ['rv', t('右心室', 'Right Ventricle')],
                  ['la', t('左心房', 'Left Atrium')],
                  ['lv', t('左心室', 'Left Ventricle')],
                  ['av-valve', t('房室瓣', 'AV Valves')],
                  ['art-valve', t('动脉瓣', 'Semilunar Valves')],
                  ['septum', t('心肌间隔', 'Septum')],
                  ['aorta', t('主动脉', 'Aorta')],
                  ['pulm-art', t('肺动脉', 'Pulmonary Artery')],
                  ['pulm-vein', t('肺静脉', 'Pulmonary Vein')],
                  ['sup-vena-cava', t('上腔静脉', 'Superior Vena Cava')],
                  ['inf-vena-cava', t('下腔静脉', 'Inferior Vena Cava')],
                ] as [HeartPartId, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedHeartPart(id)}
                  className={`rounded-xl px-2.5 py-2.5 ${lang === 'zh' ? 'text-sm sm:text-base' : 'text-sm leading-snug'} font-bold border transition ${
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
            {t('5. 双循环路径与冠状循环', '5. Double Circulatory System & Coronary Circulation')}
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
              {t('心脏血流总览', 'Heart Flow Overview')}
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
              {t('肺循环', 'Pulmonary Circulation')}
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
              {t('体循环', 'Systemic Circulation')}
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
              {t('冠状循环', 'Coronary Circulation')}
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
                    ? t('肺循环高亮双循环示意图', 'Double circulation diagram highlighting pulmonary circulation')
                    : circViewMode === 'systemic'
                    ? t('体循环高亮双循环示意图', 'Double circulation diagram highlighting systemic circulation')
                    : circViewMode === 'coronary'
                    ? t('心脏冠状动脉分布底图', 'Diagram showing coronary arteries on the surface of the heart')
                    : t('心脏双循环与冠状循环路线底图', 'Diagram of blood flow routes through the heart')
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
                        <rect x={lang === 'zh' ? '665' : '645'} y="196" width={lang === 'zh' ? '245' : '320'} height="42" rx="10" fill="#2563EB" />
                        <text x={lang === 'zh' ? '787' : '805'} y="224" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '21' : '19'} fontWeight="bold">
                          {t('肺循环（往肺换气）', 'Pulmonary (To Lungs)')}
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
                        <rect x={lang === 'zh' ? '44' : '30'} y="88" width={lang === 'zh' ? '235' : '270'} height="42" rx="10" fill="#E11D48" />
                        <text x={lang === 'zh' ? '161' : '165'} y="116" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '21' : '19'} fontWeight="bold">
                          {t('体循环（往返全身）', 'Systemic (To Body)')}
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
                        <rect x={lang === 'zh' ? '335' : '260'} y="895" width={lang === 'zh' ? '350' : '480'} height="44" rx="10" fill="#B45309" />
                        <text x={lang === 'zh' ? '510' : '500'} y="924" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '21' : '19'} fontWeight="bold">
                          {t('冠状循环（滋养心脏自身心肌）', 'Coronary (Nourishes Heart Muscle)')}
                        </text>
                      </g>
                    )}
                  </g>
                )}

                {/* MODE 2: PULMONARY CIRCULATION (Double Circulation Highlight) */}
                {circViewMode === 'pulmonary' && (
                  <g>
                    <rect x={lang === 'zh' ? '170' : '45'} y="14" width={lang === 'zh' ? '660' : '910'} height="46" rx="12" fill="#2563EB" />
                    <text x="500" y="44" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '24' : '20'} fontWeight="bold">
                      {t('肺循环路径：右心室 → 肺部换气 → 左心房', 'Pulmonary Circulation: Right Ventricle → Lungs → Left Atrium')}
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

                    {/* Clean Callouts */}
                    <line x1="215" y1="220" x2="275" y2="232" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="275" cy="232" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '20' : '10'} y="198" width={lang === 'zh' ? '200' : '248'} height="44" rx="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '120' : '134'} y="227" textAnchor="middle" fill="#1E40AF" fontSize={lang === 'zh' ? '20' : '17'} fontWeight="bold">
                      {t('肺动脉（流缺氧血）', 'Pulmonary Artery (Deox.)')}
                    </text>

                    <line x1="780" y1="220" x2="726" y2="245" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="726" cy="245" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '778' : '746'} y="198" width={lang === 'zh' ? '202' : '244'} height="44" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '879' : '868'} y="227" textAnchor="middle" fill="#9F1239" fontSize={lang === 'zh' ? '20' : '17'} fontWeight="bold">
                      {t('肺静脉（流充氧血）', 'Pulmonary Vein (Ox.)')}
                    </text>

                    <rect x={lang === 'zh' ? '412' : '360'} y="274" width={lang === 'zh' ? '176' : '280'} height="36" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2" />
                    <text x="500" y="299" textAnchor="middle" fill="#9F1239" fontSize={lang === 'zh' ? '19' : '18'} fontWeight="bold">
                      {t('肺部气体交换', 'Gas Exchange in Lungs')}
                    </text>

                    <line x1="168" y1="490" x2="442" y2="528" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="442" cy="528" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '42' : '16'} y="468" width={lang === 'zh' ? '128' : '186'} height="42" rx="10" fill="#2563EB" />
                    <text x={lang === 'zh' ? '106' : '109'} y="496" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '21' : '19'} fontWeight="bold">
                      {t('右心室', 'Right Ventricle')}
                    </text>

                    <line x1="825" y1="455" x2="572" y2="442" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="572" cy="442" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '824' : '806'} y="434" width={lang === 'zh' ? '128' : '172'} height="42" rx="10" fill="#E11D48" />
                    <text x={lang === 'zh' ? '888' : '892'} y="462" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '21' : '19'} fontWeight="bold">
                      {t('左心房', 'Left Atrium')}
                    </text>

                    <rect x={lang === 'zh' ? '295' : '190'} y="938" width={lang === 'zh' ? '410' : '620'} height="42" rx="10" fill="#64748B" fillOpacity="0.92" />
                    <text x="500" y="966" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '20' : '19'} fontWeight="bold">
                      {t('非肺循环区域（体循环）以灰色显示', 'Non-pulmonary loop (Systemic) shown in grey')}
                    </text>
                  </g>
                )}

                {/* MODE 3: SYSTEMIC CIRCULATION (Double Circulation Highlight) */}
                {circViewMode === 'systemic' && (
                  <g>
                    <rect x={lang === 'zh' ? '145' : '30'} y="14" width={lang === 'zh' ? '710' : '940'} height="46" rx="12" fill="#E11D48" />
                    <text x="500" y="44" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '24' : '19'} fontWeight="bold">
                      {t('体循环路径：左心室 → 全身毛细血管 → 右心房', 'Systemic Circulation: Left Ventricle → Body Capillaries → Right Atrium')}
                    </text>

                    {/* Gray pulmonary note above lungs */}
                    <rect x={lang === 'zh' ? '330' : '210'} y="274" width={lang === 'zh' ? '340' : '580'} height="36" rx="10" fill="#64748B" fillOpacity="0.9" />
                    <text x="500" y="299" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '19' : '18'} fontWeight="bold">
                      {t('非体循环区域（肺循环）以灰色显示', 'Non-systemic loop (Pulmonary) shown in grey')}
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
                    <rect x={lang === 'zh' ? '802' : '796'} y="512" width={lang === 'zh' ? '182' : '196'} height="44" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '893' : '894'} y="541" textAnchor="middle" fill="#9F1239" fontSize={lang === 'zh' ? '20' : '17'} fontWeight="bold">
                      {t('主动脉（充氧血）', 'Aorta (Oxygenated)')}
                    </text>

                    <line x1="194" y1="535" x2="210" y2="535" stroke="#1D4ED8" strokeWidth="2.5" />
                    <circle cx="210" cy="535" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '14' : '10'} y="512" width={lang === 'zh' ? '182' : '192'} height="44" rx="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '105' : '106'} y="541" textAnchor="middle" fill="#1E40AF" fontSize={lang === 'zh' ? '20' : '17'} fontWeight="bold">
                      {t('腔静脉（缺氧血）', 'Vena Cava (Deox.)')}
                    </text>

                    <line x1="335" y1="322" x2="418" y2="442" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="418" cy="442" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '208' : '180'} y="280" width={lang === 'zh' ? '128' : '174'} height="42" rx="10" fill="#2563EB" />
                    <text x={lang === 'zh' ? '272' : '267'} y="308" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '21' : '19'} fontWeight="bold">
                      {t('右心房', 'Right Atrium')}
                    </text>

                    <line x1="652" y1="620" x2="562" y2="536" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="562" cy="536" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '645' : '640'} y="612" width={lang === 'zh' ? '128' : '182'} height="42" rx="10" fill="#E11D48" />
                    <text x={lang === 'zh' ? '709' : '731'} y="640" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '21' : '19'} fontWeight="bold">
                      {t('左心室', 'Left Ventricle')}
                    </text>

                    <rect x={lang === 'zh' ? '245' : '165'} y="938" width={lang === 'zh' ? '510' : '670'} height="42" rx="10" fill="#0F172A" fillOpacity="0.9" />
                    <text x="500" y="966" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '20' : '19'} fontWeight="bold">
                      {t('全身毛细血管网（机体耗氧 · 物质交换）', 'Systemic Capillary Network (O₂ Delivery & Exchange)')}
                    </text>
                  </g>
                )}

                {/* MODE 4: CORONARY CIRCULATION (Pale Heart + Bright Coronary Arteries + Glowing SVG Orbs) */}
                {circViewMode === 'coronary' && (
                  <g>
                    <rect x={lang === 'zh' ? '135' : '30'} y="14" width={lang === 'zh' ? '730' : '940'} height="46" rx="12" fill="#B45309" />
                    <text x="500" y="44" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '24' : '19'} fontWeight="bold">
                      {t('冠状循环：鲜艳冠状动脉从主动脉根部分出滋养心肌', 'Coronary Circulation: Arteries Branch from Aorta to Heart Muscle')}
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
                    <rect x={lang === 'zh' ? '22' : '10'} y="444" width={lang === 'zh' ? '184' : '234'} height="42" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '114' : '127'} y="472" textAnchor="middle" fill="#9F1239" fontSize={lang === 'zh' ? '20' : '17'} fontWeight="bold">
                      {t('右冠状动脉', 'Right Coronary Artery')}
                    </text>

                    <line x1="762" y1="406" x2="665" y2="446" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="665" cy="446" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '762' : '730'} y="384" width={lang === 'zh' ? '218' : '260'} height="42" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '871' : '860'} y="412" textAnchor="middle" fill="#9F1239" fontSize={lang === 'zh' ? '19' : '17'} fontWeight="bold">
                      {t('左冠状动脉（回旋支）', 'Left Coronary (Circumflex)')}
                    </text>

                    <line x1="762" y1="696" x2="548" y2="706" stroke="#BE123C" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="548" cy="706" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={lang === 'zh' ? '762' : '742'} y="674" width={lang === 'zh' ? '218' : '248'} height="42" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
                    <text x={lang === 'zh' ? '871' : '866'} y="702" textAnchor="middle" fill="#9F1239" fontSize={lang === 'zh' ? '19' : '17'} fontWeight="bold">
                      {t('左冠状动脉（前降支）', 'Left Coronary (LAD)')}
                    </text>

                    <rect x={lang === 'zh' ? '115' : '35'} y="926" width={lang === 'zh' ? '770' : '930'} height="50" rx="12" fill="#0F172A" fillOpacity="0.9" />
                    <text x="500" y="958" textAnchor="middle" fill="#FFFFFF" fontSize={lang === 'zh' ? '21' : '18'} fontWeight="bold">
                      {t('光点循冠状动脉流动 → 营养心肌细胞 → 冠状静脉回流右心房', 'Coronary Arteries → Nourish Cardiac Muscle → Coronary Veins → Right Atrium')}
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Sub-toggles preserved exclusively for Original Heart Blood Flow Overview */}
            {circViewMode === 'heart' && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="text-sm font-semibold text-slate-500">
                  {t('叠加显示：', 'Overlay Loops:')}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPulmonary((v) => !v)}
                  className={`rounded-lg px-3 py-1 text-sm font-bold border transition ${
                    showPulmonary ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {showPulmonary ? t('✓ 肺循环路线', '✓ Pulmonary Loop') : t('肺循环路线', 'Pulmonary Loop')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSystemic((v) => !v)}
                  className={`rounded-lg px-3 py-1 text-sm font-bold border transition ${
                    showSystemic ? 'bg-[#E11D48] text-white border-[#E11D48]' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {showSystemic ? t('✓ 体循环路线', '✓ Systemic Loop') : t('体循环路线', 'Systemic Loop')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCoronary((v) => !v)}
                  className={`rounded-lg px-3 py-1 text-sm font-bold border transition ${
                    showCoronary ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {showCoronary ? t('✓ 冠状循环路线', '✓ Coronary Loop') : t('冠状循环路线', 'Coronary Loop')}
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
              <strong className="text-[#2563EB] text-lg">
                {t('肺循环（Pulmonary Circulation）', 'Pulmonary Circulation')}
              </strong>
              <p className="mt-1 text-slate-700">
                {t(
                  '缺氧血：右心房 → 右心室 → 肺动脉 → 肺部（换气变充氧血）→ 肺静脉 → 左心房。',
                  'Deoxygenated blood: Right atrium → Right ventricle → Pulmonary artery → Lungs (gas exchange → oxygenated) → Pulmonary vein → Left atrium.'
                )}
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
              <strong className="text-[#E11D48] text-lg">
                {t('体循环（Systemic Circulation）', 'Systemic Circulation')}
              </strong>
              <p className="mt-1 text-slate-700">
                {t(
                  '充氧血：左心房 → 左心室 → 主动脉 → 全身毛细血管（变缺氧血）→ 上、下腔静脉 → 右心房。',
                  'Oxygenated blood: Left atrium → Left ventricle → Aorta → Systemic capillaries (becomes deoxygenated) → Superior & inferior vena cava → Right atrium.'
                )}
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
              <strong className="text-[#D97706] text-lg">
                {t('阅读 · 冠状循环（属于体循环一部分）', 'Reading · Coronary Circulation (Part of Systemic Circulation)')}
              </strong>
              <p className="mt-1 text-slate-700">
                {lang === 'zh' ? (
                  <>
                    专门为<strong>心脏自身</strong>供血：始于主动脉根部的<strong>冠状动脉</strong>，经心脏表面毛细血管与心肌细胞交换物质后，由<strong>冠状静脉</strong>回流至右心房。
                  </>
                ) : (
                  <>
                    Supplies blood specifically to the <strong>heart muscle itself</strong>: starts from the <strong>coronary arteries</strong> at the base of the aorta, passes through capillaries on the heart wall to nourish cardiac cells, and returns via <strong>coronary veins</strong> to the right atrium.
                  </>
                )}
              </p>
            </div>
            <p className="text-sm text-slate-500">
              {t(
                '💡 提示：点击上方按钮或右侧任意卡片，可切换「心脏血流总览」「肺循环」「体循环」「冠状循环」专属图解。',
                '💡 Tip: Click the top buttons or any card above to switch between Heart Flow Overview, Pulmonary, Systemic, and Coronary Circulation diagrams.'
              )}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <ThinkCard
            title={t('阅读 · 动动脑（心脏细胞物质交换）', 'Reading · Think About It (Cardiac Muscle Exchange)')}
            items={[
              {
                id: 't4',
                question: t(
                  '心脏细胞会直接在心房、心室处进行物质交换吗？为什么？',
                  'Do cardiac muscle cells exchange oxygen and nutrients directly with blood inside the atria and ventricles? Why?'
                ),
                structuredAnswer: {
                  framework: 'claim',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            <Kw>不会</Kw>，心脏细胞不能直接与心房、心室腔内的血液进行物质交换。
                          </>
                        ) : (
                          <>
                            <Kw>No</Kw>, cardiac muscle cells do not exchange substances directly with the blood inside the atria and ventricles.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            因为心房和心室壁<Kw>非常厚</Kw>（尤其是心室由多层厚实心肌构成），且心腔内<Kw>血液流速极快</Kw>。
                          </>
                        ) : (
                          <>
                            This is because the atrial and ventricular walls are <Kw>very thick</Kw> (especially the muscular ventricular walls), and blood flows <Kw>too rapidly</Kw> through the heart chambers.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            氧气和营养物质无法直接<Kw>扩散</Kw>穿透厚壁送达深层心肌，因此心脏必须依靠专门的<Kw>冠状循环</Kw>（由<Kw>冠状动脉</Kw>分支形成的<Kw>毛细血管网</Kw>）来滋养心肌细胞。
                          </>
                        ) : (
                          <>
                            Oxygen and nutrients cannot <Kw>diffuse</Kw> directly through the thick walls to reach deep muscle layers, so cardiac cells rely on the dedicated <Kw>coronary circulation</Kw> (a <Kw>capillary network</Kw> branching from the <Kw>coronary arteries</Kw>).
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

      {/* STEP 6: Blood Pressure, Heart Rate, Pulse & Abnormalities (3.2.2) */}
      <StepReveal step={6} accentColor="#E11D48">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('6. 血压、心率、脉搏与异常状态（3.2.2）', '6. Blood Pressure, Heart Rate, Pulse & Conditions (3.2.2)')}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1 text-base font-semibold text-slate-700">
            <Sliders className="h-4 w-4" />
            <span>{t('生理指标模拟器', 'Physiological Monitor')}</span>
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
              {INDICATOR_PRESETS[key].label[lang]}
            </button>
          ))}
        </div>

        {/* Live Telemetry Cards */}
        <div className="grid gap-4 sm:grid-cols-3 mb-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm font-bold text-slate-500">
              {t('血压（收缩压 / 舒张压）', 'Blood Pressure (Systolic / Diastolic)')}
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#E11D48]">{activePreset.bp}</div>
            <div className="mt-1 text-sm text-slate-600">
              {t('理想范围：约 120/80 mmHg', 'Ideal range: ~120/80 mmHg (measured by sphygmomanometer)')}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm font-bold text-slate-500">
              {t('心率（每分钟心跳次数）', 'Heart Rate (beats per minute)')}
            </div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Heart
                className="h-6 w-6 text-[#E11D48] animate-heartbeat"
                style={{ animationDuration: `${(60 / activePreset.bpmNum).toFixed(2)}s` }}
              />
              <span>{activePreset.hr[lang]}</span>
            </div>
            <div className="mt-1 text-sm text-slate-600">
              {t('成人安静：60–100 次/分（新生儿 120–160）', 'Adult resting: 60–100 bpm (newborns: 120–160 bpm)')}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm font-bold text-slate-500">
              {t('脉搏触摸表现（手腕 / 颈部）', 'Palpable Pulse (Wrist / Neck)')}
            </div>
            <div className="mt-1 text-base font-bold text-slate-900">{activePreset.pulseDesc[lang]}</div>
            <span className={`mt-2 inline-block rounded-lg px-2.5 py-0.5 text-xs font-bold ${activePreset.badgeColor}`}>
              {activePreset.label[lang]}
            </span>
          </div>
        </div>

        {/* Live Animated Heart Rate Monitor */}
        <LiveHeartRateMonitor
          preset={preset}
          bpm={activePreset.bpmNum}
          label={activePreset.label[lang]}
        />

        <p className="text-[18px] text-slate-700 rounded-xl bg-slate-50 border border-slate-200 p-4 mb-5">
          <strong>{t('解读：', 'Clinical Note: ')}</strong>
          {activePreset.summary[lang]}
        </p>

        <QuizCard
          title={t('3.2 学习检测（4 题）', '3.2 Mastery Check (4 Questions)')}
          questions={[
            {
              id: 'q1',
              question: t(
                '血液需要在血管中流动的主要原因有哪些？',
                'What are the main reasons blood must circulate continuously within blood vessels?'
              ),
              structuredAnswer: {
                framework: 'concept',
                steps: [
                  {
                    role: 'step1',
                    text:
                      lang === 'zh' ? (
                        <>
                          人体属于<Kw>封闭式循环系统</Kw>，血液必须在血管中持续流动以维持生命活动。
                        </>
                      ) : (
                        <>
                          Humans have a <Kw>closed circulatory system</Kw> in which blood must circulate continuously to sustain life.
                        </>
                      ),
                  },
                  {
                    role: 'step2',
                    text:
                      lang === 'zh' ? (
                        <>
                          流动的血液一方面将消化吸收的<Kw>营养物质</Kw>和肺部吸入的<Kw>氧气</Kw>运送到全身组织细胞，另一方面将代谢产生的<Kw>二氧化碳</Kw>、<Kw>尿素</Kw>等废物运往肺和肾脏排出体外。
                        </>
                      ) : (
                        <>
                          Circulating blood delivers digested <Kw>nutrients</Kw> and <Kw>oxygen</Kw> from the alveoli to all body tissue cells, while carrying metabolic waste such as <Kw>carbon dioxide</Kw> and <Kw>urea</Kw> to the lungs and kidneys for excretion.
                        </>
                      ),
                  },
                  {
                    role: 'step3',
                    text:
                      lang === 'zh' ? (
                        <>
                          此外，血液还能运输<Kw>白细胞</Kw>和<Kw>血小板</Kw>参与免疫防御与凝血止血，而封闭的血管管道可减少血液与外界接触，降低<Kw>病原体侵入</Kw>的风险。
                        </>
                      ) : (
                        <>
                          In addition, it transports <Kw>leucocytes</Kw> and <Kw>platelets</Kw> for immunity and blood clotting, while the closed vessels limit external exposure and reduce the risk of <Kw>pathogen entry</Kw>.
                        </>
                      ),
                  },
                ],
              },
            },
            {
              id: 'q2',
              question: t(
                '试列表比较三种血管（动脉、静脉、毛细血管）的结构特点与功能的差异。',
                'Compare the structural features and functions of arteries, veins and blood capillaries.'
              ),
              structuredAnswer: {
                framework: 'concept',
                steps: [
                  {
                    role: 'step1',
                    text:
                      lang === 'zh' ? (
                        <>
                          三种血管均体现“结构与功能相适应”的原则：<Kw>动脉</Kw>离心输血、<Kw>静脉</Kw>回心输血、<Kw>毛细血管</Kw>连通二者进行交换。
                        </>
                      ) : (
                        <>
                          All three blood vessels show structure adapted to function: <Kw>arteries</Kw> carry blood away from the heart, <Kw>veins</Kw> return blood to the heart, and <Kw>blood capillaries</Kw> link them for exchange.
                        </>
                      ),
                  },
                  {
                    role: 'step2',
                    text:
                      lang === 'zh' ? (
                        <>
                          结构上，动脉<Kw>管壁厚、弹性大、血压高</Kw>且无瓣膜；静脉<Kw>管壁较薄、弹性小、血压低</Kw>且具<Kw>单向瓣膜</Kw>；毛细血管<Kw>管壁仅一层上皮细胞</Kw>且<Kw>血流最慢</Kw>。
                        </>
                      ) : (
                        <>
                          Structurally, arteries have <Kw>thick muscular and elastic walls</Kw>, a <Kw>narrow lumen</Kw> and <Kw>high blood pressure</Kw> with no valves; veins have <Kw>thinner walls</Kw>, a <Kw>wide lumen</Kw>, <Kw>low blood pressure</Kw> and <Kw>one-way valves</Kw>; capillaries have a <Kw>one-cell-thick wall</Kw> and the <Kw>slowest blood flow</Kw>.
                        </>
                      ),
                  },
                  {
                    role: 'step3',
                    text:
                      lang === 'zh' ? (
                        <>
                          因此，动脉能承受高压冲击，静脉瓣膜可<Kw>防止血液倒流</Kw>，而毛细血管极薄的管壁与缓慢流速最有利于气体和营养物质的<Kw>扩散交换</Kw>。
                        </>
                      ) : (
                        <>
                          Thus, arteries withstand high pressure, venous valves <Kw>prevent backflow</Kw>, and the thin wall and slow flow in capillaries maximise time and efficiency for <Kw>diffusion</Kw> of gases, nutrients and waste.
                        </>
                      ),
                  },
                ],
              },
            },
            {
              id: 'q3',
              question: t(
                '描述心脏的结构，并写出它的主要功能与结构特点。',
                'Describe the structure of the human heart, its main function and key structural adaptations.'
              ),
              structuredAnswer: {
                framework: 'concept',
                steps: [
                  {
                    role: 'step1',
                    text:
                      lang === 'zh' ? (
                        <>
                          心脏由<Kw>心肌</Kw>构成，分为<Kw>左心房、右心房、左心室、右心室</Kw>四个腔室，遵循“房连静脉、室连动脉”的规律。
                        </>
                      ) : (
                        <>
                          The heart is made of <Kw>cardiac muscle</Kw> and divided into four chambers—<Kw>right atrium, right ventricle, left atrium and left ventricle</Kw>—with atria connected to veins and ventricles to arteries.
                        </>
                      ),
                  },
                  {
                    role: 'step2',
                    text:
                      lang === 'zh' ? (
                        <>
                          心房与心室间有<Kw>房室瓣</Kw>，心室与动脉间有<Kw>动脉瓣（半月瓣）</Kw>，左右心之间由厚实的<Kw>心肌间隔</Kw>完全隔开。
                        </>
                      ) : (
                        <>
                          <Kw>Atrioventricular valves</Kw> (tricuspid and bicuspid) lie between the atria and ventricles, <Kw>semilunar valves</Kw> guard the artery exits, and a thick muscular <Kw>septum</Kw> completely separates the left and right sides.
                        </>
                      ),
                  },
                  {
                    role: 'step3',
                    text:
                      lang === 'zh' ? (
                        <>
                          这些瓣膜确保血液<Kw>单向流动</Kw>不倒流，间隔防止<Kw>充氧血与缺氧血混合</Kw>，而心脏通过周期性的<Kw>收缩与舒张</Kw>为全身血液循环提供动力。
                        </>
                      ) : (
                        <>
                          These valves ensure <Kw>one-way blood flow</Kw>, the septum prevents <Kw>oxygenated and deoxygenated blood from mixing</Kw>, and rhythmic <Kw>systole and diastole</Kw> provide the pumping force for continuous circulation.
                        </>
                      ),
                  },
                ],
              },
            },
            {
              id: 'q4',
              question: t('描述脉搏的特点。', 'Describe the characteristics of a pulse.'),
              structuredAnswer: {
                framework: 'cause',
                steps: [
                  {
                    role: 'step1',
                    text:
                      lang === 'zh' ? (
                        <>
                          心脏每次收缩将血液强势泵入<Kw>动脉</Kw>时，会引起动脉内血压周期性升高。
                        </>
                      ) : (
                        <>
                          Each time the heart contracts and pumps blood into the <Kw>arteries</Kw>, arterial pressure rises rhythmically.
                        </>
                      ),
                  },
                  {
                    role: 'step2',
                    text:
                      lang === 'zh' ? (
                        <>
                          这使富有弹性的<Kw>动脉壁</Kw>产生节律性的扩张与回弹，即<Kw>脉搏</Kw>，可在手腕或颈部的<Kw>浅表动脉</Kw>处触摸到。
                        </>
                      ) : (
                        <>
                          This causes the elastic <Kw>arterial wall</Kw> to expand and recoil rhythmically as a <Kw>pulse</Kw>, which can be felt at <Kw>superficial arteries</Kw> in the wrist or neck.
                        </>
                      ),
                  },
                  {
                    role: 'step3',
                    text:
                      lang === 'zh' ? (
                        <>
                          正常情况下<Kw>脉搏次数等于心率</Kw>，因此测量脉搏的频率、节律和强弱可初步评估心脏与血液循环的健康状况。
                        </>
                      ) : (
                        <>
                          Normally, <Kw>pulse rate equals heart rate</Kw>, so measuring pulse rate, rhythm and strength helps assess cardiovascular health.
                        </>
                      ),
                  },
                ],
              },
            },
          ]}
        />
      </StepReveal>
    </div>
  );
};
