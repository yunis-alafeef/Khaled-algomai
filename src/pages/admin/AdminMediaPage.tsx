import React, { useState } from 'react';
import { Copy, Film, Image as ImageIcon, Trash2, Upload, UserCheck } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';
import { SafeImage } from '../../components/common/SafeImage';

export const AdminMediaPage: React.FC = () => {
  const { db, draft, adminToken, setAdminDb, saveDraftSection } = useAdminDraft();
  const { notify } = useSite();
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [folderName, setFolderName] = useState('عام');
  const [uploading, setUploading] = useState(false);

  if (!db || !draft) return null;

  const items = db.mediaLibrary.filter((m) => (filter === 'all' ? true : m.type === filter));

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !adminToken) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('تعذر قراءة الملف'));
          reader.readAsDataURL(file);
        });
        const res = await api.uploadMedia(adminToken, {
          dataUrl,
          name: file.name.replace(/\.[^/.]+$/, ''),
          folder: folderName.trim() || 'عام',
        });
        setAdminDb(res.db);
      }
      notify('تم رفع الملفات إلى مكتبة الوسائط بنجاح.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'فشل رفع الملف.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!adminToken) return;
    try {
      const updated = await api.deleteMedia(adminToken, id);
      setAdminDb(updated);
      notify('تم حذف الملف من المكتبة.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'تعذر حذف الملف.', 'error');
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      notify('تم نسخ مسار الملف.');
    } catch {
      notify('تعذر النسخ.', 'error');
    }
  };

  const setAsPortrait = async (url: string) => {
    await saveDraftSection(
      { profile: { ...draft.profile, portraitUrl: url } },
      'تم تعيين الصورة كصورة شخصية رئيسية في المسودة.',
    );
  };

  const setAsCover = async (url: string) => {
    await saveDraftSection(
      { profile: { ...draft.profile, coverUrl: url } },
      'تم تعيين الصورة كغلاف رئيسي في المسودة.',
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">مكتبة الوسائط المركزية (Media Library)</h1>
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
            ارفع الصور والفيديوهات، نظّمها، وعيّن منها الصورة الشخصية أو صور الأغلفة مباشرة.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="اسم المجلد"
            className="w-32 rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-white dark:bg-[#141416] px-3 py-2 text-xs min-h-[42px]"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-white dark:text-[#141414] min-h-[42px]">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'جاري الرفع...' : 'رفع صور / فيديو'}</span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/svg+xml,video/mp4,video/webm"
              className="hidden"
              onChange={(e) => void handleUploadFiles(e.target.files)}
            />
          </label>
        </div>
      </div>

      <div className="flex items-center gap-1.5 rounded-xl bg-[#ECEAE4] dark:bg-[#171614] p-1 w-fit">
        {[
          { id: 'all', label: `الكل (${db.mediaLibrary.length})` },
          { id: 'image', label: 'الصور' },
          { id: 'video', label: 'الفيديو' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id as typeof filter)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg ${
              filter === f.id ? 'bg-white dark:bg-[#26241F] shadow-xs' : 'text-[#57534E]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-12 text-center text-sm text-[#78716C]">
          لا توجد ملفات في هذا التصنيف.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#FAF8F4] dark:bg-[#1C1B18]">
                {item.type === 'image' ? (
                  <SafeImage src={item.url} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <video src={item.url} controls className="h-full w-full object-cover bg-black" />
                )}
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#8B6508] dark:text-[#D4AF37]">
                    <span className="inline-flex items-center gap-1">
                      {item.type === 'image' ? <ImageIcon className="w-3 h-3" /> : <Film className="w-3 h-3" />}
                      {item.folder}
                    </span>
                    <span className="font-mono-num">{item.createdAt.slice(0, 10)}</span>
                  </div>
                  <p className="font-semibold text-sm truncate mt-1">{item.name}</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#F3EFE6] dark:border-[#22201C]">
                  {item.type === 'image' && (
                    <>
                      <button
                        type="button"
                        onClick={() => void setAsPortrait(item.url)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] px-2.5 py-1.5 text-[11px] font-medium hover:border-[#B8860B]"
                      >
                        <UserCheck className="w-3 h-3 text-[#B8860B]" />
                        <span>تعيين كصورة شخصية</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void setAsCover(item.url)}
                        className="rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22] px-2.5 py-1.5 text-[11px] font-medium hover:border-[#B8860B]"
                      >
                        تعيين كغلاف
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleCopyUrl(item.url)}
                    className="p-1.5 rounded-lg border border-[#E2DFD7] dark:border-[#2E2A22]"
                    title="نسخ الرابط"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item.id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    title="حذف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
