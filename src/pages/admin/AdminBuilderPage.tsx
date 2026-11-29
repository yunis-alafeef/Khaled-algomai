import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, RotateCcw, Save } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import type { HeroLayoutStyle, HomeSectionConfig, WebsiteBuilderConfig } from '../../types/site';
import { PortraitFrame } from '../../components/common/PortraitFrame';

export const AdminBuilderPage: React.FC = () => {
  const { draft, saving, saveDraftSection, publishNow, discardDraft } = useAdminDraft();
  const [builder, setBuilder] = useState<WebsiteBuilderConfig | null>(null);
  const [heroStyle, setHeroStyle] = useState<HeroLayoutStyle>('split');
  const [welcomePhrase, setWelcomePhrase] = useState('');
  const [shortBio, setShortBio] = useState('');
  const [goldAccent, setGoldAccent] = useState('#B8860B');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState(true);

  useEffect(() => {
    if (!draft) return;
    setBuilder({
      ...draft.builder,
      sections: [...draft.builder.sections].sort((a, b) => a.order - b.order),
    });
    setHeroStyle(draft.appearance.heroStyle);
    setWelcomePhrase(draft.profile.welcomePhrase);
    setShortBio(draft.profile.shortBio);
    setGoldAccent(draft.appearance.goldAccent);
  }, [draft]);

  if (!draft || !builder) return null;

  const moveSection = (from: number, to: number) => {
    if (to < 0 || to >= builder.sections.length) return;
    const next = [...builder.sections];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const reindexed = next.map((sec, idx) => ({ ...sec, order: idx + 1 }));
    setBuilder({ ...builder, sections: reindexed });
  };

  const updateSection = (id: string, patch: Partial<HomeSectionConfig>) => {
    setBuilder({
      ...builder,
      sections: builder.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const handleSaveDraft = async () => {
    await saveDraftSection({
      builder,
      profile: {
        ...draft.profile,
        welcomePhrase,
        shortBio,
      },
      appearance: {
        ...draft.appearance,
        heroStyle,
        goldAccent,
      },
    });
  };

  const handlePublish = async () => {
    const ok = await saveDraftSection(
      {
        builder,
        profile: {
          ...draft.profile,
          welcomePhrase,
          shortBio,
        },
        appearance: {
          ...draft.appearance,
          heroStyle,
          goldAccent,
        },
      },
      'تم حفظ المسودة وجاري النشر...',
    );
    if (ok) {
      await publishNow();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">محرر الموقع المرئي (Website Builder)</h1>
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
            رتّب أقسام الصفحة الرئيسية بالسحب والإفلات، عدّل النصوص والخلفيات والألوان، ثم احفظ كمسودة أو انشر مباشرة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DFD7] dark:border-[#2A2823] bg-white dark:bg-[#141416] px-3.5 py-2 text-xs font-medium min-h-[40px]"
          >
            <Eye className="w-3.5 h-3.5 text-[#B8860B]" />
            <span>{showPreview ? 'إخفاء المعاينة' : 'إظهار المعاينة'}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void discardDraft()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DFD7] dark:border-[#2A2823] bg-white dark:bg-[#141416] px-3.5 py-2 text-xs font-medium min-h-[40px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة المنشور</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveDraft()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#B8860B] bg-white dark:bg-[#141416] px-4 py-2 text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37] min-h-[40px]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>حفظ كمسودة</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handlePublish()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-white dark:text-[#141414] min-h-[40px]"
          >
            <span>نشر التغييرات</span>
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${showPreview ? 'xl:grid-cols-12' : ''} gap-6 items-start`}>
        {/* Editor Controls */}
        <div className={`${showPreview ? 'xl:col-span-7' : ''} space-y-6`}>
          {/* Hero & Quick Text Controls */}
          <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
            <h2 className="text-base font-bold">إعدادات الواجهة الرئيسية (Hero) والألوان</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#57534E]">تصميم الواجهة الرئيسية</label>
                <select
                  value={heroStyle}
                  onChange={(e) => setHeroStyle(e.target.value as HeroLayoutStyle)}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm min-h-[42px]"
                >
                  <option value="split">Portrait Layout · صورة ونص متوازنان</option>
                  <option value="cinematic">Cinematic Layout · غلاف سينمائي</option>
                  <option value="editorial">Editorial Layout · صورة تحريرية</option>
                  <option value="minimal">Minimal Luxury · فخامة بسيطة</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#57534E]">درجة اللون الذهبي الرئيسي</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={goldAccent}
                    onChange={(e) => setGoldAccent(e.target.value)}
                    className="h-10 w-14 rounded-lg border border-[#E2DFD7] cursor-pointer"
                  />
                  <input
                    type="text"
                    value={goldAccent}
                    onChange={(e) => setGoldAccent(e.target.value)}
                    className="flex-1 rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-xs font-mono-num min-h-[42px]"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#57534E]">العبارة الترحيبية</label>
              <input
                type="text"
                value={welcomePhrase}
                onChange={(e) => setWelcomePhrase(e.target.value)}
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm min-h-[42px]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#57534E]">النبذة التعريفية المختصرة</label>
              <textarea
                rows={2}
                value={shortBio}
                onChange={(e) => setShortBio(e.target.value)}
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#57534E]">نص الزر الأول</label>
                <input
                  type="text"
                  value={builder.heroPrimaryCtaLabel}
                  onChange={(e) => setBuilder({ ...builder, heroPrimaryCtaLabel: e.target.value })}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm min-h-[42px]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#57534E]">نص الزر الثاني</label>
                <input
                  type="text"
                  value={builder.heroSecondaryCtaLabel}
                  onChange={(e) => setBuilder({ ...builder, heroSecondaryCtaLabel: e.target.value })}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm min-h-[42px]"
                />
              </div>
            </div>
          </div>

          {/* Drag-and-Drop Sections Order */}
          <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">ترتيب أقسام الصفحة الرئيسية وإظهارها</h2>
              <span className="text-xs text-[#78716C]">اسحب وأفلت أو استخدم الأسهم</span>
            </div>

            <div className="space-y-3">
              {builder.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      moveSection(dragIndex, idx);
                    }
                    setDragIndex(null);
                  }}
                  className="rounded-xl border border-[#E2DFD7] dark:border-[#2A2823] bg-[#FAF8F4] dark:bg-[#1A1916] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <GripVertical className="w-4 h-4 text-[#78716C] cursor-grab" />
                      <span className="font-mono-num text-xs text-[#8B6508] dark:text-[#D4AF37]">0{idx + 1}</span>
                      <strong className="text-sm">{sec.title}</strong>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, idx - 1)}
                        disabled={idx === 0}
                        aria-label="تحريك للأعلى"
                        className="p-2 rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] bg-white dark:bg-[#141416] disabled:opacity-35"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, idx + 1)}
                        disabled={idx === builder.sections.length - 1}
                        aria-label="تحريك للأسفل"
                        className="p-2 rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] bg-white dark:bg-[#141416] disabled:opacity-35"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSection(sec.id, { visible: !sec.visible })}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium border ${
                          sec.visible
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300'
                            : 'border-[#E2DFD7] bg-white text-[#78716C] dark:border-[#2E2A22] dark:bg-[#141416]'
                        }`}
                      >
                        {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{sec.visible ? 'ظاهر' : 'مخفي'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) => updateSection(sec.id, { title: e.target.value })}
                      placeholder="عنوان القسم"
                      className="rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] bg-white dark:bg-[#141416] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={sec.subtitle}
                      onChange={(e) => updateSection(sec.id, { subtitle: e.target.value })}
                      placeholder="وصف مختصر"
                      className="rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] bg-white dark:bg-[#141416] px-3 py-2 text-xs"
                    />
                    <select
                      value={sec.backgroundTone}
                      onChange={(e) =>
                        updateSection(sec.id, {
                          backgroundTone: e.target.value as HomeSectionConfig['backgroundTone'],
                        })
                      }
                      className="rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] bg-white dark:bg-[#141416] px-3 py-2 text-xs"
                    >
                      <option value="default">خلفية عاجية أساسية</option>
                      <option value="ivory">خلفية بيضاء نقية</option>
                      <option value="gold-tint">خلفية بمسحة ذهبية</option>
                      <option value="dark">خلفية داكنة فاخرة</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Miniature Preview */}
        {showPreview && (
          <div className="xl:col-span-5 sticky top-20 rounded-2xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] overflow-hidden shadow-sm">
            <div className="border-b border-[#EFE9DA] dark:border-[#25221B] px-4 py-3 flex items-center justify-between text-xs">
              <span className="font-semibold">معاينة حية للترتيب والتصميم</span>
              <span className="text-[#8B6508] dark:text-[#D4AF37]">{heroStyle}</span>
            </div>

            <div className="max-h-[72vh] overflow-y-auto p-4 space-y-3 bg-[#FAF8F4] dark:bg-[#0B0B0C]">
              {builder.sections
                .filter((s) => s.visible)
                .map((sec) => {
                  if (sec.id === 'hero') {
                    return (
                      <div
                        key={sec.id}
                        className="rounded-xl border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="space-y-1 flex-1">
                            <p className="text-[11px]" style={{ color: goldAccent }}>
                              {welcomePhrase}
                            </p>
                            <p className="text-base font-bold">{draft.profile.nameAr}</p>
                            <p className="text-[11px] text-[#78716C] line-clamp-2">{shortBio}</p>
                            <div className="flex gap-2 pt-1">
                              <span
                                className="rounded px-2.5 py-1 text-[10px] font-semibold text-white"
                                style={{ backgroundColor: goldAccent }}
                              >
                                {builder.heroPrimaryCtaLabel}
                              </span>
                              <span className="rounded border border-[#E2DFD7] px-2.5 py-1 text-[10px]">
                                {builder.heroSecondaryCtaLabel}
                              </span>
                            </div>
                          </div>
                          <div className="w-20 shrink-0">
                            <PortraitFrame
                              src={draft.profile.portraitUrl}
                              nameAr={draft.profile.nameAr}
                              nameEn={draft.profile.nameEn}
                              aspectClass="aspect-[3/4]"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={sec.id}
                      className={`rounded-xl border border-[#E5DEC9] dark:border-[#2A261E] p-3.5 ${
                        sec.backgroundTone === 'dark'
                          ? 'bg-[#141414] text-white'
                          : sec.backgroundTone === 'gold-tint'
                            ? 'bg-[#F5EEDB] dark:bg-[#1D1911]'
                            : sec.backgroundTone === 'ivory'
                              ? 'bg-white dark:bg-[#141416]'
                              : 'bg-[#FAF8F4] dark:bg-[#171614]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold">{sec.title}</p>
                          <p className="text-[11px] opacity-70">{sec.subtitle}</p>
                        </div>
                        <span className="text-[10px] font-mono-num" style={{ color: goldAccent }}>
                          #{sec.order}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
