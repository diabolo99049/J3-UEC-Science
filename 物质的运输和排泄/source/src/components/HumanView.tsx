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
import { HumanAnatomySVG } from './svg/HumanAnatomySVG';
import { BloodCirculationModule } from './human/BloodCirculationModule';
import { LymphaticModule } from './human/LymphaticModule';
import { ExcretionModule } from './human/ExcretionModule';

interface HumanViewProps {
  subView: HumanSubView;
  onChangeSubView: (sub: HumanSubView) => void;
}

export const HumanView: React.FC<HumanViewProps> = ({ subView, onChangeSubView }) => {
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
              人体系统的运输与排泄 · 全景透视
            </h1>
            <p className="mt-1 text-[18px] text-slate-600">
              勾选下方系统图层查看人体内部结构叠加效果，或点击「进入学习」/ 直接点击高亮器官进入教学。
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Center-Left Anatomy Display */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-lg font-bold text-slate-800">半透明人体解剖轮廓</span>
              <div className="flex flex-wrap gap-3 text-sm font-semibold">
                {showTransportLayer && (
                  <>
                    <span className="inline-flex items-center gap-1.5 text-[#E11D48]">
                      <span className="h-3 w-3 rounded-full bg-[#E11D48]" /> 充氧血/动脉
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#2563EB]">
                      <span className="h-3 w-3 rounded-full bg-[#2563EB]" /> 缺氧血/静脉
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#0D9488]">
                      <span className="h-3 w-3 rounded-full bg-[#0D9488]" /> 淋巴系统
                    </span>
                  </>
                )}
                {showExcretionLayer && (
                  <span className="inline-flex items-center gap-1.5 text-[#D97706]">
                    <span className="h-3 w-3 rounded-full bg-[#D97706]" /> 排泄系统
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
                请至少勾选右侧一个系统图层，以显示内部器官结构。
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
                    <div className="text-2xl font-extrabold text-slate-900">运输系统</div>
                    <p className="mt-1 text-base text-slate-600">
                      包含<strong>血液循环系统</strong>（心脏、全身动静脉）与<strong>淋巴系统</strong>（淋巴管、胸导管、脾脏、扁桃体）。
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
                  <span>进入学习（血液循环）</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSubView('lymph')}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#0D9488] bg-teal-50 px-4 py-3 text-lg font-bold text-[#0D9488] hover:bg-teal-100 transition"
                >
                  <ShieldCheck className="h-5 w-5" />
                  <span>淋巴系统</span>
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
                    <div className="text-2xl font-extrabold text-slate-900">排泄系统</div>
                    <p className="mt-1 text-base text-slate-600">
                      包含<strong>皮肤汗腺</strong>、<strong>肺部</strong>、<strong>肝脏与胆囊</strong>（处理胆红素），以及<strong>泌尿系统</strong>（肾脏、输尿管、膀胱、尿道）。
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
                  <span>进入学习（排泄系统）</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-100/80 p-4 text-base text-slate-700">
              💡 <strong>课堂交互提示：</strong>在左侧人体轮廓上直接点击任意高亮器官，也可快速跳转到对应系统开始教学。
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
                <span>返回全景透视</span>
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
                    ? '仅显示：心脏与血管'
                    : subView === 'lymph'
                    ? '仅显示：淋巴管与器官'
                    : '仅显示：排泄相关器官'}
                </span>
                <button
                  type="button"
                  onClick={() => setIsAnatomyCollapsed(true)}
                  title="收起全景透视图，放大右侧知识区"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
                >
                  <PanelLeftClose className="h-4 w-4" />
                  <span>收起</span>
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
                <span>{clickedHint ? `已点击：${clickedHint}` : '右侧步骤将自动联动高亮左侧对应器官'}</span>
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
                    title="展开左侧人体全景透视图"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base font-bold text-slate-800 hover:bg-slate-200 transition shadow-2xs"
                  >
                    <PanelLeftOpen className="h-5 w-5 text-[#E11D48]" />
                    <span>展开透视图</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSubView('overview')}
                    title="返回全景透视总览"
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2.5 text-base font-semibold text-slate-700 hover:bg-slate-200 transition"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>返回全景</span>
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
                    <span>血液循环系统 (3.1–3.2)</span>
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
                    <span>淋巴系统 (3.3)</span>
                  </button>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2 text-lg font-bold text-[#D97706]">
                  <Droplets className="h-5 w-5" />
                  <span>人体排泄系统 (3.5.1)</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onChangeSubView(isTransportMode ? 'excretion' : 'blood')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-base font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              {isTransportMode ? '切换至：排泄系统 →' : '切换至：运输系统 →'}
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
