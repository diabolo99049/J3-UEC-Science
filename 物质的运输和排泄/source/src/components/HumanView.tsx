import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  CheckSquare,
  Droplets,
  HeartPulse,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { HumanFocusPart, HumanSubView } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { HumanAnatomySVG } from './svg/HumanAnatomySVG';
import { BloodCirculationModule } from './human/BloodCirculationModule';
import { LymphaticModule } from './human/LymphaticModule';
import { ExcretionModule } from './human/ExcretionModule';

interface HumanViewProps {
  subView: HumanSubView;
  onChangeSubView: (sub: HumanSubView) => void;
}

export const HumanView: React.FC<HumanViewProps> = ({ subView, onChangeSubView }) => {
  const { t } = useLanguage();
  const [showTransportLayer, setShowTransportLayer] = useState(true);
  const [showExcretionLayer, setShowExcretionLayer] = useState(true);
  const [focusPart, setFocusPart] = useState<HumanFocusPart>(null);
  const [clickedHint, setClickedHint] = useState<string | null>(null);
  const [isAnatomyCollapsed, setIsAnatomyCollapsed] = useState(false);

  useEffect(() => {
    setFocusPart(null);
    setClickedHint(null);
  }, [subView]);

  const handleOrganClick = (system: 'blood' | 'lymph' | 'excretion', label: string) => {
    setClickedHint(label);
    if (subView === 'overview') {
      if (system === 'blood') onChangeSubView('blood');
      else if (system === 'lymph') onChangeSubView('lymph');
      else onChangeSubView('excretion');
    }
  };

  // STATE A: Full Overview Perspective Exploration
  if (subView === 'overview') {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              {t('人体系统的运输与排泄 · 全景透视', 'Human Transport & Excretion · Overview')}
            </h1>
            <p className="mt-1 text-[18px] text-slate-600">
              {t(
                '勾选下方系统图层查看人体内部结构叠加效果，或点击「进入学习」/ 直接点击高亮器官进入教学。',
                'Toggle the system layers below to inspect internal structures, or click "Start Learning" / any highlighted organ to explore.'
              )}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Center-Left Anatomy Display */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-lg font-bold text-slate-800">
                {t('半透明人体解剖轮廓', 'Translucent Human Anatomy Overlay')}
              </span>
              <div className="flex flex-wrap gap-3 text-sm font-semibold">
                {showTransportLayer && (
                  <>
                    <span className="inline-flex items-center gap-1.5 text-[#E11D48]">
                      <span className="h-3 w-3 rounded-full bg-[#E11D48]" />{' '}
                      {t('充氧血/动脉', 'Oxygenated / Arteries')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#2563EB]">
                      <span className="h-3 w-3 rounded-full bg-[#2563EB]" />{' '}
                      {t('缺氧血/静脉', 'Deoxygenated / Veins')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#0D9488]">
                      <span className="h-3 w-3 rounded-full bg-[#0D9488]" />{' '}
                      {t('淋巴系统', 'Lymphatic System')}
                    </span>
                  </>
                )}
                {showExcretionLayer && (
                  <span className="inline-flex items-center gap-1.5 text-[#D97706]">
                    <span className="h-3 w-3 rounded-full bg-[#D97706]" />{' '}
                    {t('排泄系统', 'Excretory System')}
                  </span>
                )}
              </div>
            </div>

            <HumanAnatomySVG
              showBlood={showTransportLayer}
              showLymph={showTransportLayer}
              showExcretion={showExcretionLayer}
              focusPart="all"
              onOrganClick={handleOrganClick}
            />

            {!showTransportLayer && !showExcretionLayer && (
              <div className="mt-2 rounded-xl bg-slate-100 px-4 py-3 text-center text-base text-slate-600">
                {t(
                  '请至少勾选右侧一个系统图层，以显示内部器官结构。',
                  'Please select at least one system layer on the right to display internal organs.'
                )}
              </div>
            )}
          </div>

          {/* Right Layer Controls & Entry Cards */}
          <div className="lg:col-span-5 space-y-5">
            {/* Transport System Checkbox Card */}
            <div
              className={`rounded-3xl border-2 bg-white p-6 shadow-sm transition ${
                showTransportLayer ? 'border-rose-300' : 'border-slate-200 opacity-85'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowTransportLayer((v) => !v)}
                  className="flex items-start gap-3 text-left"
                >
                  {showTransportLayer ? (
                    <CheckSquare className="mt-1 h-7 w-7 shrink-0 text-[#E11D48]" />
                  ) : (
                    <Square className="mt-1 h-7 w-7 shrink-0 text-slate-400" />
                  )}
                  <div>
                    <div className="text-2xl font-extrabold text-slate-900">
                      {t('运输系统', 'Transport System')}
                    </div>
                    <p className="mt-1 text-base text-slate-600">
                      {t(
                        '包含血液循环系统（心脏、全身动静脉）与淋巴系统（淋巴管、胸导管、脾脏、扁桃体）。',
                        'Includes the blood circulatory system (heart, arteries, veins) and the lymphatic system (lymphatic vessels, thoracic duct, spleen, tonsils).'
                      )}
                    </p>
                  </div>
                </button>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onChangeSubView('blood')}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E11D48] px-5 py-3 text-lg font-bold text-white hover:bg-rose-700 transition shadow-xs"
                >
                  <HeartPulse className="h-5 w-5" />
                  <span>{t('进入学习（血液循环）', 'Blood Circulation')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSubView('lymph')}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#0D9488] bg-teal-50 px-4 py-3 text-lg font-bold text-[#0D9488] hover:bg-teal-100 transition"
                >
                  <ShieldCheck className="h-5 w-5" />
                  <span>{t('淋巴系统', 'Lymphatic System')}</span>
                </button>
              </div>
            </div>

            {/* Excretion System Checkbox Card */}
            <div
              className={`rounded-3xl border-2 bg-white p-6 shadow-sm transition ${
                showExcretionLayer ? 'border-amber-300' : 'border-slate-200 opacity-85'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowExcretionLayer((v) => !v)}
                  className="flex items-start gap-3 text-left"
                >
                  {showExcretionLayer ? (
                    <CheckSquare className="mt-1 h-7 w-7 shrink-0 text-[#D97706]" />
                  ) : (
                    <Square className="mt-1 h-7 w-7 shrink-0 text-slate-400" />
                  )}
                  <div>
                    <div className="text-2xl font-extrabold text-slate-900">
                      {t('排泄系统', 'Excretory System')}
                    </div>
                    <p className="mt-1 text-base text-slate-600">
                      {t(
                        '包含皮肤汗腺、肺部、肝脏与胆囊（处理胆红素），以及泌尿系统（肾脏、输尿管、膀胱、尿道）。',
                        'Includes sweat glands in the skin, lungs, liver & gall bladder (bile pigments), and the urinary system (kidneys, ureters, urinary bladder, urethra).'
                      )}
                    </p>
                  </div>
                </button>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onChangeSubView('excretion')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#D97706] px-5 py-3 text-lg font-bold text-white hover:bg-amber-700 transition shadow-xs"
                >
                  <Droplets className="h-5 w-5" />
                  <span>{t('进入学习（排泄系统）', 'Start Excretory System')}</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-100/80 p-4 text-base text-slate-700">
              💡{' '}
              <strong>{t('课堂交互提示：', 'Interactive Tip: ')}</strong>
              {t(
                '在左侧人体轮廓上直接点击任意高亮器官，也可快速跳转到对应系统开始教学。',
                'Click any highlighted organ directly on the human diagram to jump straight into that system.'
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STATE B & C: Docked Left Anatomy (~38%) + Right Teaching Content (~62%)
  const isTransportMode = subView === 'blood' || subView === 'lymph';

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        {/* Left Docked Anatomy Panel (~38%) */}
        {!isAnatomyCollapsed && (
          <aside className="md:sticky md:top-24 md:w-[38%] shrink-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onChangeSubView('overview')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-base font-semibold text-slate-700 hover:bg-slate-200 transition"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t('返回全景透视', 'Back to Overview')}</span>
              </button>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-xl px-3 py-1 text-sm font-bold ${
                    subView === 'blood'
                      ? 'bg-rose-50 text-[#E11D48]'
                      : subView === 'lymph'
                      ? 'bg-teal-50 text-[#0D9488]'
                      : 'bg-amber-50 text-[#D97706]'
                  }`}
                >
                  {subView === 'blood'
                    ? t('仅显示：心脏与血管', 'Layer: Heart & Vessels')
                    : subView === 'lymph'
                    ? t('仅显示：淋巴管与器官', 'Layer: Lymphatic Organs')
                    : t('仅显示：排泄相关器官', 'Layer: Excretory Organs')}
                </span>
                <button
                  type="button"
                  onClick={() => setIsAnatomyCollapsed(true)}
                  title={t('收起全景透视图，放大右侧知识区', 'Collapse anatomy panel to widen content')}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
                >
                  <PanelLeftClose className="h-4 w-4" />
                  <span>{t('收起', 'Hide')}</span>
                </button>
              </div>
            </div>

            <HumanAnatomySVG
              showBlood={subView === 'blood'}
              showLymph={subView === 'lymph'}
              showExcretion={subView === 'excretion'}
              focusPart={focusPart}
              compact
              onOrganClick={(_, label) => setClickedHint(label)}
            />

            <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-slate-500" />
                <span>
                  {clickedHint
                    ? `${t('已点击：', 'Selected: ')}${clickedHint}`
                    : t('右侧步骤将自动联动高亮左侧对应器官', 'Steps on the right automatically highlight matching organs')}
                </span>
              </span>
            </div>
          </aside>
        )}

        {/* Right Teaching Panel (~62% or 100% when collapsed) */}
        <main className="flex-1 min-w-0 space-y-6">
          {/* Sub-navigation bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              {isAnatomyCollapsed && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsAnatomyCollapsed(false)}
                    title={t('展开左侧人体全景透视图', 'Expand human anatomy panel')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base font-bold text-slate-800 hover:bg-slate-200 transition shadow-2xs"
                  >
                    <PanelLeftOpen className="h-5 w-5 text-[#E11D48]" />
                    <span>{t('展开透视图', 'Show Diagram')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSubView('overview')}
                    title={t('返回全景透视总览', 'Return to full overview')}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2.5 text-base font-semibold text-slate-700 hover:bg-slate-200 transition"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>{t('返回全景', 'Overview')}</span>
                  </button>
                </>
              )}
              {isTransportMode ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeSubView('blood')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-lg font-bold transition ${
                      subView === 'blood'
                        ? 'bg-[#E11D48] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <HeartPulse className="h-5 w-5" />
                    <span>{t('血液循环系统 (3.1–3.2)', 'Blood Circulatory System (3.1–3.2)')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSubView('lymph')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-lg font-bold transition ${
                      subView === 'lymph'
                        ? 'bg-[#0D9488] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <ShieldCheck className="h-5 w-5" />
                    <span>{t('淋巴系统 (3.3)', 'Lymphatic System (3.3)')}</span>
                  </button>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2 text-lg font-bold text-[#D97706]">
                  <Droplets className="h-5 w-5" />
                  <span>{t('人体排泄系统 (3.5.1)', 'Human Excretory System (3.5.1)')}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onChangeSubView(isTransportMode ? 'excretion' : 'blood')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-base font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              {isTransportMode
                ? t('切换至：排泄系统 →', 'Switch to: Excretory System →')
                : t('切换至：运输系统 →', 'Switch to: Transport System →')}
            </button>
          </div>

          {subView === 'blood' && <BloodCirculationModule onFocusChange={setFocusPart} />}
          {subView === 'lymph' && <LymphaticModule onFocusChange={setFocusPart} />}
          {subView === 'excretion' && <ExcretionModule onFocusChange={setFocusPart} />}
        </main>
      </div>
    </div>
  );
};
