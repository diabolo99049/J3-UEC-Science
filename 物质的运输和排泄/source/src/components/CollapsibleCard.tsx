import React, { useState } from 'react';
import {
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Eye,
  Microscope,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface QuizQuestionItem {
  id: string;
  question: React.ReactNode;
  options?: { key: string; label: string }[];
  correctOption?: string;
  answer: React.ReactNode;
}

interface DiscoveryCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const DiscoveryCard: React.FC<DiscoveryCardProps> = ({ title, subtitle, children }) => {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <div className="rounded-2xl border border-amber-200 bg-white shadow-xs overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 bg-amber-50/80 px-6 py-4 text-left hover:bg-amber-100/70 transition"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
            <Microscope className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900">{title}</div>
            {subtitle && <div className="text-base text-slate-600">{subtitle}</div>}
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-base font-semibold text-amber-700 border border-amber-200 shrink-0">
          <span>{open ? t('收起内容', 'Collapse') : t('点击展开', 'Expand')}</span>
          {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </span>
      </button>
      {open && <div className="p-6 text-[18px] leading-relaxed text-slate-800">{children}</div>}
    </div>
  );
};

interface ThinkCardProps {
  title?: string;
  items: {
    id: string;
    question: React.ReactNode;
    visual?: React.ReactNode;
    answer: React.ReactNode;
  }[];
}

export const ThinkCard: React.FC<ThinkCardProps> = ({ title, items }) => {
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const { t } = useLanguage();
  const displayTitle = title ?? t('动动脑', 'Think & Discuss');

  const toggleAnswer = (id: string) => {
    setRevealed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="rounded-2xl border border-orange-200 bg-white shadow-xs overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 bg-orange-50/90 px-6 py-4 text-left hover:bg-orange-100/80 transition"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
            <Brain className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900">{displayTitle}</div>
            <div className="text-base text-slate-600">
              {t(
                `共 ${items.length} 道课堂思考题（先显示题目 → 点击查看参考解析）`,
                `${items.length} discussion question${items.length > 1 ? 's' : ''} (Think first → Click to reveal suggested answer)`
              )}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-base font-semibold text-orange-700 border border-orange-200 shrink-0">
          <span>{open ? t('收起', 'Hide') : t('展开思考题', 'Show Questions')}</span>
          {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </span>
      </button>

      {open && (
        <div className="divide-y divide-orange-100 p-6 space-y-5">
          {items.map((item, idx) => {
            const isShown = !!revealed[item.id];
            return (
              <div key={item.id} className={idx > 0 ? 'pt-5' : ''}>
                <div className="text-[19px] font-semibold text-slate-900 leading-relaxed">
                  {items.length > 1 ? `${idx + 1}. ` : ''}
                  {item.question}
                </div>
                {item.visual && <div className="my-4">{item.visual}</div>}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => toggleAnswer(item.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-orange-300 bg-orange-50 px-4 py-2 text-base font-semibold text-orange-800 hover:bg-orange-100 transition"
                  >
                    <Eye className="h-4 w-4" />
                    <span>{isShown ? t('隐藏参考解析', 'Hide Suggested Answer') : t('点击查看参考解析', 'View Suggested Answer')}</span>
                  </button>
                </div>
                {isShown && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-[18px] text-slate-800 leading-relaxed animate-step-in">
                    <span className="font-bold text-emerald-800">{t('参考解析：', 'Suggested Answer: ')}</span>
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface QuizCardProps {
  title: string;
  questions: QuizQuestionItem[];
}

export const QuizCard: React.FC<QuizCardProps> = ({ title, questions }) => {
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Record<string, string>>({});
  const { t } = useLanguage();

  const toggleAnswer = (id: string) => {
    setRevealed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="rounded-2xl border border-indigo-200 bg-white shadow-xs overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 bg-indigo-50/90 px-6 py-4 text-left hover:bg-indigo-100/80 transition"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900">{title}</div>
            <div className="text-base text-slate-600">
              {t(
                `共 ${questions.length} 题（先独立思考或作答 → 点击查看参考解析）`,
                `${questions.length} question${questions.length > 1 ? 's' : ''} (Attempt first → View explanation)`
              )}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-base font-semibold text-indigo-700 border border-indigo-200 shrink-0">
          <span>{open ? t('收起检测', 'Hide Quiz') : t('展开检测', 'Open Quiz')}</span>
          {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </span>
      </button>

      {open && (
        <div className="divide-y divide-slate-100 p-6 space-y-6">
          {questions.map((q, idx) => {
            const isShown = !!revealed[q.id];
            const picked = selected[q.id];
            return (
              <div key={q.id} className={idx > 0 ? 'pt-6' : ''}>
                <div className="text-[19px] font-semibold text-slate-900 leading-relaxed">
                  {questions.length > 1 ? `${idx + 1}. ` : ''}
                  {q.question}
                </div>

                {q.options && (
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const isPicked = picked === opt.key;
                      const isRight = q.correctOption === opt.key;
                      let btnStyle =
                        'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100';
                      if (picked) {
                        if (isRight) {
                          btnStyle =
                            'border-emerald-400 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-300';
                        } else if (isPicked && !isRight) {
                          btnStyle =
                            'border-rose-400 bg-rose-50 text-rose-900 ring-1 ring-rose-300';
                        }
                      }
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => {
                            setSelected((prev) => ({ ...prev, [q.id]: opt.key }));
                            setRevealed((prev) => ({ ...prev, [q.id]: true }));
                          }}
                          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-[18px] font-medium transition ${btnStyle}`}
                        >
                          <span className="font-bold">{opt.key})</span>
                          <span className="flex-1">{opt.label}</span>
                          {picked && isRight && (
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                          )}
                          {picked && isPicked && !isRight && (
                            <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => toggleAnswer(q.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-base font-semibold text-indigo-800 hover:bg-indigo-100 transition"
                  >
                    <Eye className="h-4 w-4" />
                    <span>{isShown ? t('隐藏参考解析', 'Hide Explanation') : t('查看参考解析', 'View Explanation')}</span>
                  </button>
                </div>

                {isShown && (
                  <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-[18px] text-slate-800 leading-relaxed animate-step-in">
                    <span className="font-bold text-sky-900">{t('参考解析：', 'Explanation: ')}</span>
                    {q.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
