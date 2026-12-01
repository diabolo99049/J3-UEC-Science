import React, { useEffect, useState } from 'react';
import { AlertCircle, Droplet, Leaf, Scale, Wind } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { usePresentation } from '../../context/PresentationContext';
import { PlantFocusPart } from '../../types';
import { StepReveal } from '../StepReveal';
import { Kw, QuizCard } from '../CollapsibleCard';

interface PlantExcretionModuleProps {
  onFocusChange: (part: PlantFocusPart) => void;
}

export const PlantExcretionModule: React.FC<PlantExcretionModuleProps> = ({ onFocusChange }) => {
  const { lang, t } = useLanguage();
  const { setTotalSteps, currentStep, presentationMode } = usePresentation();
  const [selectedWay, setSelectedWay] = useState<'direct' | 'store' | 'secrete'>('direct');

  useEffect(() => {
    setTotalSteps(2);
  }, [setTotalSteps]);

  const applyWayFocus = (way: 'direct' | 'store' | 'secrete') => {
    setSelectedWay(way);
    if (way === 'direct') onFocusChange('stomata');
    else if (way === 'store') onFocusChange('vacuole-shed');
    else onFocusChange('secretion');
  };

  useEffect(() => {
    const active = presentationMode ? currentStep : 2;
    if (active === 1) {
      if (selectedWay === 'direct') onFocusChange('stomata');
      else if (selectedWay === 'store') onFocusChange('vacuole-shed');
      else onFocusChange('secretion');
    } else {
      onFocusChange('all');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, presentationMode, onFocusChange]);

  return (
    <div className="space-y-6">
      {/* STEP 1: No Excretory System + Three Plant Excretion Ways (3.5.2) */}
      <StepReveal step={1} accentColor="#16A34A">
        <div className="mb-4 rounded-2xl border-2 border-amber-300 bg-amber-50/80 p-4 flex items-start gap-3">
          <AlertCircle className="h-6 w-6 text-[#D97706] shrink-0 mt-0.5" />
          <div className="text-[18px] text-slate-900">
            {lang === 'zh' ? (
              <>
                <strong>重要概念：</strong>
                植物<strong>没有专门的排泄系统</strong>，而是通过不同组织与细胞结构完成代谢废物的排泄。
              </>
            ) : (
              <>
                <strong>Key Concept:</strong> Plants have <strong>no specialised excretory system</strong>; instead, they eliminate metabolic waste products through various tissues and cellular structures.
              </>
            )}
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-4">
          {t('1. 植物进行排泄的三种主要方式（3.5.2）', '1. Three Main Methods of Excretion in Plants (3.5.2)')}
        </h2>

        <p className="text-[18px] text-slate-600 mb-4">
          {t(
            '点击下方三种排泄方式卡片，观察左侧植物整株透视图上的联动变化：',
            'Click the three excretion method cards below to highlight the corresponding pathways on the plant diagram:'
          )}
        </p>

        <div className="space-y-4">
          {/* Way 1 */}
          <button
            type="button"
            onClick={() => applyWayFocus('direct')}
            className={`w-full text-left rounded-2xl border-2 p-5 transition ${
              selectedWay === 'direct'
                ? 'border-[#0284C7] bg-sky-50/70 shadow-xs'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xl font-bold text-[#0284C7] mb-2">
              <Wind className="h-6 w-6" />
              <span>{t('方式 ①：运输到特定部位后直接排到外界', 'Method ①: Direct Release to the Environment')}</span>
            </div>
            <p className="text-[18px] text-slate-700 leading-relaxed">
              {lang === 'zh' ? (
                <>
                  植物光合作用产生的<strong>氧气（O₂）</strong>，以及呼吸作用释放的<strong>二氧化碳（CO₂）</strong>，都会通过<strong>气孔或皮孔</strong>直接扩散到外界；多余水分则通过<strong>蒸腾作用</strong>直接从叶片排出。
                </>
              ) : (
                <>
                  <strong>Oxygen (O₂)</strong> from photosynthesis and <strong>carbon dioxide (CO₂)</strong> from cellular respiration diffuse directly out through <strong>stomata</strong> or <strong>lenticels</strong>; excess water is released as water vapour via <strong>transpiration</strong> (or liquid droplets via guttation through hydathodes).
                </>
              )}
            </p>
          </button>

          {/* Way 2 */}
          <button
            type="button"
            onClick={() => applyWayFocus('store')}
            className={`w-full text-left rounded-2xl border-2 p-5 transition ${
              selectedWay === 'store'
                ? 'border-[#D97706] bg-amber-50/70 shadow-xs'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xl font-bold text-[#D97706] mb-2">
              <Leaf className="h-6 w-6" />
              <span>{t('方式 ②：储存起来，等到组织脱落时排出', 'Method ②: Storage & Elimination via Shedding of Parts')}</span>
            </div>
            <p className="text-[18px] text-slate-700 leading-relaxed">
              {lang === 'zh' ? (
                <>
                  对于无法直接排出的有害代谢废物（如<strong>草酸盐</strong>等），植物会将其储存在细胞的<strong>液泡</strong>中，或以<strong>结晶形式</strong>沉积在叶片、树皮、茎等容易脱落的部位。当叶片枯萎或树皮脱落时，代谢废物随之排出体外。
                </>
              ) : (
                <>
                  Harmful metabolic waste products that cannot be released directly (such as <strong>calcium oxalate crystals</strong>) are stored inside cell <strong>vacuoles</strong> or deposited in parts destined to be shed—such as old leaves, bark, or fruits. When these parts fall off, the wastes are eliminated from the plant.
                </>
              )}
            </p>
          </button>

          {/* Way 3 */}
          <button
            type="button"
            onClick={() => applyWayFocus('secrete')}
            className={`w-full text-left rounded-2xl border-2 p-5 transition ${
              selectedWay === 'secrete'
                ? 'border-[#16A34A] bg-green-50/70 shadow-xs'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xl font-bold text-[#16A34A] mb-2">
              <Droplet className="h-6 w-6" />
              <span>{t('方式 ③：形成分泌物排出（兼顾生态防御功能）', 'Method ③: Secretion as Useful By-Products (with Ecological Defence)')}</span>
            </div>
            <p className="text-[18px] text-slate-700 leading-relaxed mb-3">
              {lang === 'zh' ? (
                <>
                  有些代谢废物被植物转化为特定分泌物排出，例如通过<strong>根部分泌排到土壤中</strong>，或转化为<strong>树脂（如桃胶）</strong>、<strong>乳汁（如橡胶树乳胶）</strong>、<strong>单宁、咖啡因</strong>等。
                </>
              ) : (
                <>
                  Some metabolic waste products are converted into secretions—released into the soil via <strong>root exudation</strong>, or secreted as <strong>resins</strong> (e.g. peach gum), <strong>latex</strong> (e.g. rubber tree latex), <strong>tannins</strong>, and <strong>caffeine</strong>.
                </>
              )}
            </p>
            <div className="rounded-xl bg-white border border-green-200 p-3 text-base text-slate-700">
              {lang === 'zh' ? (
                <>
                  🌿 <strong>生态功能：</strong>这些分泌物不仅是排除代谢废物的副产物，还能帮助植物<strong>防御昆虫、抵抗病原菌，或抑制周围其他植物的生长</strong>。
                </>
              ) : (
                <>
                  🌿 <strong>Ecological role:</strong> Beyond removing metabolic wastes, these secretions help plants <strong>deter insects, resist pathogens, or inhibit the growth of neighbouring competing plants</strong>.
                </>
              )}
            </div>
          </button>
        </div>
      </StepReveal>

      {/* STEP 2: Human vs Plant Excretion Comparison */}
      <StepReveal step={2} accentColor="#16A34A">
        <div className="flex items-center gap-2.5 mb-4">
          <Scale className="h-6 w-6 text-[#16A34A]" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('2. 人类 vs 植物排泄方式对比', '2. Comparison: Human vs Plant Excretion')}
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-base sm:text-[17px]">
            <thead>
              <tr className="bg-slate-100 text-slate-900">
                <th className="p-3.5 font-bold border-b border-slate-200 w-36">{t('比较维度', 'Aspect')}</th>
                <th className="p-3.5 font-bold border-b border-slate-200 text-[#D97706]">{t('人类排泄', 'Human Excretion')}</th>
                <th className="p-3.5 font-bold border-b border-slate-200 text-[#16A34A]">{t('植物排泄', 'Plant Excretion')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              <tr>
                <td className="p-3.5 font-bold">{t('共同规律', 'Common Strategies')}</td>
                <td colSpan={2} className="p-3.5 text-slate-800">
                  {lang === 'zh' ? (
                    <>
                      都能将代谢废物通过<strong>① 直接排出、② 储存后适时排出、③ 形成分泌物排出</strong>三种基本策略处理，避免体内积累中毒。
                    </>
                  ) : (
                    <>
                      Both handle metabolic waste products using three core strategies—<strong>① direct release, ② temporary storage before elimination, and ③ secretion</strong>—to prevent toxic accumulation.
                    </>
                  )}
                </td>
              </tr>
              <tr>
                <td className="p-3.5 font-bold">{t('专门系统', 'Specialised System')}</td>
                <td className="p-3.5">
                  {lang === 'zh' ? (
                    <>有专门高效的<strong>排泄器官与系统</strong>（肾脏泌尿系统、肺、皮肤汗腺、肝胆）。</>
                  ) : (
                    <>Possesses dedicated, highly efficient <strong>excretory organs and systems</strong> (kidneys/urinary system, lungs, sweat glands in skin, liver).</>
                  )}
                </td>
                <td className="p-3.5">
                  {lang === 'zh' ? (
                    <><strong>没有专门的排泄系统</strong>，依靠气孔、皮孔、液泡、落叶与根部分泌等组织完成。</>
                  ) : (
                    <><strong>No specialised excretory system</strong>; relies on stomata, lenticels, vacuoles, shedding of leaves/bark, and root secretions.</>
                  )}
                </td>
              </tr>
              <tr>
                <td className="p-3.5 font-bold">{t('排泄速率与废物', 'Rate & Waste Types')}</td>
                <td className="p-3.5">
                  {lang === 'zh' ? (
                    <>代谢旺盛、排出快，会产生大量含氮废物（如<strong>尿素</strong>）。</>
                  ) : (
                    <>High metabolic rate with rapid excretion; produces abundant nitrogenous waste (e.g. <strong>urea</strong>).</>
                  )}
                </td>
                <td className="p-3.5">
                  {lang === 'zh' ? (
                    <>代谢较慢、含氮废物常可再利用；多余气体（O₂/CO₂）直接扩散，难溶物存液泡随落叶脱落。</>
                  ) : (
                    <>Slower metabolic rate; nitrogenous wastes are often recycled; excess gases (O₂/CO₂) diffuse out directly, and insoluble wastes are stored in vacuoles and shed with leaves.</>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-5">
          <QuizCard
            title={t('3.5.2 学习检测', '3.5.2 Mastery Check')}
            questions={[
              {
                id: 'pex-q1',
                question: t(
                  '简述人类与植物在代谢废物排泄方面的相同之处和不同之处。',
                  'Briefly describe the similarities and differences between humans and plants in excreting metabolic waste products.'
                ),
                structuredAnswer: {
                  framework: 'concept',
                  steps: [
                    {
                      role: 'step1',
                      text:
                        lang === 'zh' ? (
                          <>
                            相同之处在于，人类与植物都需要排出细胞代谢产生的<Kw>代谢废物</Kw>（如二氧化碳和多余水分）以维持生命活动，且排泄策略均可归纳为
                            <Kw>直接排出</Kw>、<Kw>储存后排出</Kw>与<Kw>转化为分泌物排出</Kw>三种方式。
                          </>
                        ) : (
                          <>
                            In terms of similarities, both humans and plants must eliminate{' '}
                            <Kw>metabolic waste products</Kw> (such as carbon dioxide and excess water) to
                            maintain life processes, using three main strategies: <Kw>direct release</Kw>,{' '}
                            <Kw>temporary storage before elimination</Kw>, and <Kw>secretion</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step2',
                      text:
                        lang === 'zh' ? (
                          <>
                            不同之处在于，人类拥有复杂且专门的<Kw>排泄系统与器官</Kw>（如肾脏为主的泌尿系统、肺、汗腺和肝脏），代谢旺盛、排泄效率高，并会产生大量
                            <Kw>尿素</Kw>等含氮废物。
                          </>
                        ) : (
                          <>
                            In contrast, humans possess complex, <Kw>specialised excretory organs and systems</Kw>{' '}
                            (kidneys/urinary system, lungs, sweat glands, and liver) with rapid excretion and
                            abundant nitrogenous waste such as <Kw>urea</Kw>.
                          </>
                        ),
                    },
                    {
                      role: 'step3',
                      text:
                        lang === 'zh' ? (
                          <>
                            而植物<Kw>没有专门的排泄系统</Kw>，主要依赖<Kw>气孔</Kw>与<Kw>皮孔</Kw>扩散气体、
                            <Kw>蒸腾作用</Kw>排水，将草酸盐等存入<Kw>液泡</Kw>随落叶或树皮脱落排出，或转化为树脂、乳汁、单宁等兼具防御功能的分泌物排出。
                          </>
                        ) : (
                          <>
                            Plants, however, have <Kw>no specialised excretory system</Kw>; instead, they release
                            gases via <Kw>stomata</Kw> and <Kw>lenticels</Kw>, lose excess water through{' '}
                            <Kw>transpiration</Kw>, store insoluble wastes like calcium oxalate in{' '}
                            <Kw>vacuoles</Kw> to be shed with leaves or bark, or convert them into defensive
                            secretions such as resins, latex, and tannins.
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
