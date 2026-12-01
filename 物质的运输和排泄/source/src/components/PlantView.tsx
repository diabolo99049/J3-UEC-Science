import React, { useEffect, useState } from 'react';
import { Leaf, PanelLeftClose, PanelLeftOpen, Sprout, TreeDeciduous } from 'lucide-react';
import { PlantFocusPart, PlantSubView } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { PlantAnatomySVG } from './svg/PlantAnatomySVG';
import { PlantTransportModule } from './plant/PlantTransportModule';
import { PlantExcretionModule } from './plant/PlantExcretionModule';

interface PlantViewProps {
  subView: PlantSubView;
  onChangeSubView: (sub: PlantSubView) => void;
}

export const PlantView: React.FC<PlantViewProps> = ({ subView, onChangeSubView }) => {
  const { t } = useLanguage();
  const [focusPart, setFocusPart] = useState<PlantFocusPart>('all');
  const [clickedHint, setClickedHint] = useState<string | null>(null);
  const [isPlantCollapsed, setIsPlantCollapsed] = useState(false);

  useEffect(() => {
    setFocusPart('all');
    setClickedHint(null);
  }, [subView]);

  const handlePartClick = (part: 'leaf' | 'stem' | 'root', label: string) => {
    setClickedHint(label);
    if (subView === 'transport') {
      setFocusPart(part);
    } else {
      setFocusPart(part === 'leaf' ? 'vacuole-shed' : part === 'stem' ? 'secretion' : 'secretion');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        {/* Left Docked Plant Anatomy Panel */}
        {!isPlantCollapsed && (
          <aside className="md:sticky md:top-24 md:w-[38%] shrink-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Sprout className="h-5 w-5 text-[#16A34A]" />
                <span>{t('整株植物透视交互图', 'Whole-Plant Interactive Diagram')}</span>
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-xl px-3 py-1 text-sm font-bold ${
                    subView === 'transport'
                      ? 'bg-sky-50 text-[#0284C7]'
                      : 'bg-green-50 text-[#16A34A]'
                  }`}
                >
                  {subView === 'transport'
                    ? t('木质部 + 韧皮部', 'Xylem + Phloem')
                    : t('无专门排泄系统', 'No Specialised Excretory System')}
                </span>
                <button
                  type="button"
                  onClick={() => setIsPlantCollapsed(true)}
                  title={t('收起植物透视图，放大右侧知识区', 'Collapse plant diagram to widen content')}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
                >
                  <PanelLeftClose className="h-4 w-4" />
                  <span>{t('收起', 'Hide')}</span>
                </button>
              </div>
            </div>

            <PlantAnatomySVG
              mode={subView}
              focusPart={focusPart}
              onPartClick={handlePartClick}
            />

            <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700">
              {clickedHint
                ? `${t('已点击：', 'Selected: ')}${clickedHint}`
                : t(
                    '点击植物叶、茎、根或跟随右侧教学步骤自动联动演示',
                    'Click the leaf, stem, or root—or follow the steps on the right'
                  )}
            </div>
          </aside>
        )}

        {/* Right Teaching Panel */}
        <main className="flex-1 min-w-0 space-y-6">
          {/* Sub-navigation Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              {isPlantCollapsed && (
                <button
                  type="button"
                  onClick={() => setIsPlantCollapsed(false)}
                  title={t('展开左侧整株植物透视交互图', 'Expand whole-plant interactive diagram')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base font-bold text-slate-800 hover:bg-slate-200 transition shadow-2xs"
                >
                  <PanelLeftOpen className="h-5 w-5 text-[#16A34A]" />
                  <span>{t('展开透视图', 'Show Diagram')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onChangeSubView('transport')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-lg font-bold transition ${
                  subView === 'transport'
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <TreeDeciduous className="h-5 w-5" />
                <span>{t('植物的运输（3.4）', 'Transport in Plants (3.4)')}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeSubView('excretion')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-lg font-bold transition ${
                  subView === 'excretion'
                    ? 'bg-[#16A34A] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Leaf className="h-5 w-5" />
                <span>{t('植物的排泄方式（3.5.2）', 'Excretion in Plants (3.5.2)')}</span>
              </button>
            </div>
          </div>

          {subView === 'transport' ? (
            <PlantTransportModule onFocusChange={setFocusPart} />
          ) : (
            <PlantExcretionModule onFocusChange={setFocusPart} />
          )}
        </main>
      </div>
    </div>
  );
};
