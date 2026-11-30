import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  Home,
  MonitorPlay,
  RotateCcw,
} from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';
import { HumanSubView, PageView, PlantSubView } from '../types';

interface TopBarProps {
  page: PageView;
  humanSub: HumanSubView;
  plantSub: PlantSubView;
  onNavigateHome: () => void;
  onNavigateHuman: (sub: HumanSubView) => void;
  onNavigatePlant: (sub: PlantSubView) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  page,
  humanSub,
  plantSub,
  onNavigateHome,
  onNavigateHuman,
  onNavigatePlant,
}) => {
  const {
    presentationMode,
    setPresentationMode,
    currentStep,
    totalSteps,
    nextStep,
    prevStep,
    expandAll,
    resetSteps,
  } = usePresentation();

  const isAllExpanded = currentStep >= totalSteps;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Home & Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-base sm:text-lg font-semibold text-slate-700">
          <button
            type="button"
            onClick={onNavigateHome}
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 transition ${
              page === 'home'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            <Home className="h-5 w-5" />
            <span>首页</span>
          </button>

          {page === 'human' && (
            <>
              <span className="text-slate-400">/</span>
              <button
                type="button"
                onClick={() => onNavigateHuman('overview')}
                className={`rounded-xl px-3 py-1.5 transition ${
                  humanSub === 'overview'
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                人类系统透视
              </button>
              {humanSub !== 'overview' && (
                <>
                  <span className="text-slate-400">/</span>
                  <span
                    className={`rounded-xl px-3 py-1.5 ${
                      humanSub === 'blood'
                        ? 'bg-rose-50 text-[#E11D48] ring-1 ring-rose-200'
                        : humanSub === 'lymph'
                        ? 'bg-teal-50 text-[#0D9488] ring-1 ring-teal-200'
                        : 'bg-amber-50 text-[#D97706] ring-1 ring-amber-200'
                    }`}
                  >
                    {humanSub === 'blood'
                      ? '血液循环系统 (3.1–3.2)'
                      : humanSub === 'lymph'
                      ? '淋巴系统 (3.3)'
                      : '排泄系统 (3.5.1)'}
                  </span>
                </>
              )}
            </>
          )}

          {page === 'plant' && (
            <>
              <span className="text-slate-400">/</span>
              <button
                type="button"
                onClick={() => onNavigatePlant('transport')}
                className="rounded-xl px-3 py-1.5 text-slate-700 hover:bg-slate-100 transition"
              >
                植物结构与功能
              </button>
              <span className="text-slate-400">/</span>
              <span
                className={`rounded-xl px-3 py-1.5 ${
                  plantSub === 'transport'
                    ? 'bg-sky-50 text-[#0284C7] ring-1 ring-sky-200'
                    : 'bg-green-50 text-[#16A34A] ring-1 ring-green-200'
                }`}
              >
                {plantSub === 'transport' ? '植物的运输 (3.4)' : '植物的排泄方式 (3.5.2)'}
              </span>
            </>
          )}
        </nav>

        {/* Right: Presentation Mode & Step Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPresentationMode(!presentationMode)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-base font-semibold transition border ${
              presentationMode
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700 shadow-xs'
                : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            title="开启后支持逐点揭露知识点与键盘 → / 空格翻页"
          >
            <MonitorPlay className="h-5 w-5" />
            <span>演示模式：{presentationMode ? '开启' : '关闭'}</span>
          </button>

          {presentationMode && totalSteps > 1 && (
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep <= 1}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-base font-medium text-slate-700 hover:bg-white hover:shadow-xs disabled:opacity-40 disabled:pointer-events-none transition"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>上一步</span>
              </button>

              <span className="px-2.5 text-base font-bold tabular-nums text-slate-800">
                {currentStep} / {totalSteps}
              </span>

              <button
                type="button"
                onClick={nextStep}
                disabled={isAllExpanded}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-base font-semibold text-white hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition"
              >
                <span>下一步</span>
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={isAllExpanded ? resetSteps : expandAll}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-base font-medium text-slate-700 hover:bg-slate-100 transition"
                title={isAllExpanded ? '收起回第1步' : '展开本节全部内容'}
              >
                {isAllExpanded ? (
                  <>
                    <RotateCcw className="h-4 w-4" />
                    <span>收起重置</span>
                  </>
                ) : (
                  <>
                    <ChevronsDown className="h-4 w-4" />
                    <span>全部展开</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
