import React, { useEffect, useState } from 'react';
import { Disc3, Save, Trash2, Upload } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import type { ProfileData } from '../../types/site';
import { PortraitFrame } from '../../components/common/PortraitFrame';
import { SafeImage } from '../../components/common/SafeImage';

export const AdminProfilePage: React.FC = () => {
  const { draft, saving, saveDraftSection, adminToken, setAdminDb } = useAdminDraft();
  const { notify } = useSite();
  const [form, setForm] = useState<ProfileData | null>(null);
  const [interestsText, setInterestsText] = useState('');
  const [hobbiesText, setHobbiesText] = useState('');
  const [uploadingField, setUploadingField] = useState<'portrait' | 'cover' | null>(null);

  useEffect(() => {
    if (!draft) return;
    setForm(draft.profile);
    setInterestsText(draft.profile.interests.join('\n'));
    setHobbiesText(draft.profile.hobbies.join('\n'));
  }, [draft]);

  if (!form) return null;

  const handleFileUpload = (field: 'portrait' | 'cover', file: File | undefined) => {
    if (!file || !adminToken) return;
    setUploadingField(field);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        const res = await api.uploadMedia(adminToken, {
          dataUrl,
          name: field === 'portrait' ? 'الصورة الشخصية لخالد' : 'صورة الغلاف',
          folder: 'الهوية الشخصية',
        });
        setAdminDb(res.db);
        const nextUrl = res.asset.url;
        const nextProfile: ProfileData = {
          ...form,
          portraitUrl: field === 'portrait' ? nextUrl : form.portraitUrl,
          coverUrl: field === 'cover' ? nextUrl : form.coverUrl,
        };
        setForm(nextProfile);
        await saveDraftSection(
          { profile: nextProfile },
          field === 'portrait' ? 'تم رفع وتعيين الصورة الشخصية الجديدة.' : 'تم رفع وتعيين صورة الغلاف.',
        );
      } catch (err) {
        notify(err instanceof Error ? err.message : 'فشل رفع الصورة.', 'error');
      } finally {
        setUploadingField(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedProfile: ProfileData = {
      ...form,
      interests: interestsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      hobbies: hobbiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    await saveDraftSection({ profile: updatedProfile }, 'تم حفظ بيانات الملف الشخصي في المسودة.');
  };

  return (
    <form onSubmit={(e) => void handleSave(e)} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">إدارة الملف الشخصي (Profile Manager)</h1>
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
            تحكم في الاسم، النبذة، الصورة الشخصية الحقيقية، صورة الغلاف، والاهتمامات.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#141414] min-h-[44px]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}</span>
        </button>
      </div>

      {/* Portrait & Cover Upload Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">الصورة الشخصية الأساسية</h2>
            {form.portraitUrl && (
              <button
                type="button"
                onClick={() => setForm({ ...form, portraitUrl: '' })}
                className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>إزالة</span>
              </button>
            )}
          </div>

          <div className="max-w-[240px] mx-auto">
            <PortraitFrame
              src={form.portraitUrl}
              nameAr={form.nameAr}
              nameEn={form.nameEn}
              showSlotHint
            />
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C59B27] bg-[#FAF8F4] dark:bg-[#1A1916] px-4 py-3 text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37] hover:bg-[#F3ECDC] transition-colors">
            <Upload className="w-4 h-4" />
            <span>{uploadingField === 'portrait' ? 'جاري الرفع...' : 'رفع صورة شخصية جديدة (JPG / PNG / WebP)'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFileUpload('portrait', e.target.files?.[0])}
            />
          </label>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
          <h2 className="text-base font-bold">صورة الغلاف والخلفية</h2>
          <div className="aspect-[16/9] overflow-hidden rounded-xl border border-[#E5DEC9] dark:border-[#2E2A22]">
            <SafeImage src={form.coverUrl} alt="صورة الغلاف" className="h-full w-full object-cover" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C59B27] bg-[#FAF8F4] dark:bg-[#1A1916] px-4 py-2.5 text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">
              <Upload className="w-4 h-4" />
              <span>{uploadingField === 'cover' ? 'جاري الرفع...' : 'رفع صورة غلاف جديدة'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleFileUpload('cover', e.target.files?.[0])}
              />
            </label>
            <input
              type="text"
              value={form.coverUrl}
              onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
              placeholder="أو أدخل رابط صورة الغلاف"
              className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-xs font-mono-num"
              dir="ltr"
            />
          </div>
        </div>
      </div>

      {/* Identity & Bio Fields */}
      <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 sm:p-6 space-y-5">
        <h2 className="text-base font-bold">البيانات الأساسية والسيرة</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#57534E]">الاسم بالعربية</label>
            <input
              type="text"
              required
              value={form.nameAr}
              onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#57534E]">الاسم بالإنجليزية</label>
            <input
              type="text"
              required
              value={form.nameEn}
              onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
              dir="ltr"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#57534E]">العبارة الترحيبية</label>
            <input
              type="text"
              value={form.welcomePhrase}
              onChange={(e) => setForm({ ...form, welcomePhrase: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#57534E]">السطر التعريفي (Tagline)</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#57534E]">النبذة المختصرة (تظهر في الواجهة الرئيسية)</label>
          <textarea
            rows={2}
            value={form.shortBio}
            onChange={(e) => setForm({ ...form, shortBio: e.target.value })}
            className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#57534E]">التعريف الشخصي</label>
          <textarea
            rows={2}
            value={form.personalDefinition}
            onChange={(e) => setForm({ ...form, personalDefinition: e.target.value })}
            className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#57534E]">السيرة الشخصية الكاملة</label>
          <textarea
            rows={4}
            value={form.fullBio}
            onChange={(e) => setForm({ ...form, fullBio: e.target.value })}
            className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#57534E]">المقر / المدينة</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#57534E]">البريد الإلكتروني</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm"
              dir="ltr"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#57534E]">رقم التواصل</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm font-mono-num"
              dir="ltr"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#57534E]">الاهتمامات (سطر لكل عنصر)</label>
            <textarea
              rows={4}
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#57534E]">الهوايات (سطر لكل عنصر)</label>
            <textarea
              rows={4}
              value={hobbiesText}
              onChange={(e) => setHobbiesText(e.target.value)}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Now Playing / Current Status */}
      <div className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Disc3 className="w-4 h-4 text-[#B8860B]" />
            <h2 className="text-base font-bold">قسم الحالة الحالية (Now Playing)</h2>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={form.nowPlaying.enabled}
              onChange={(e) =>
                setForm({
                  ...form,
                  nowPlaying: { ...form.nowPlaying, enabled: e.target.checked },
                })
              }
              className="rounded"
            />
            <span>تفعيل في الموقع</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            value={form.nowPlaying.label}
            onChange={(e) =>
              setForm({ ...form, nowPlaying: { ...form.nowPlaying, label: e.target.value } })
            }
            placeholder="التسمية (مثال: الحالة الحالية)"
            className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={form.nowPlaying.title}
            onChange={(e) =>
              setForm({ ...form, nowPlaying: { ...form.nowPlaying, title: e.target.value } })
            }
            placeholder="العنوان الحالي"
            className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={form.nowPlaying.subtitle}
            onChange={(e) =>
              setForm({ ...form, nowPlaying: { ...form.nowPlaying, subtitle: e.target.value } })
            }
            placeholder="التفاصيل الفرعية"
            className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
          />
        </div>
      </div>
    </form>
  );
};
