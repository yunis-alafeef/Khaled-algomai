import React, { useState } from 'react';
import { BookOpen, Compass, Film, Image as ImageIcon, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useAdminDraft } from '../../hooks/useAdminDraft';
import type { BlogPost, GalleryAlbum, GalleryPhoto, JourneyMilestone, VideoItem, WorldItem } from '../../types/site';
import { SafeImage } from '../../components/common/SafeImage';

type ContentTab = 'videos' | 'albums' | 'photos' | 'blog' | 'journey' | 'world';

export const AdminContentPage: React.FC = () => {
  const { draft, db, saving, saveDraftSection } = useAdminDraft();
  const [tab, setTab] = useState<ContentTab>('videos');

  // Modal editors
  const [editVideo, setEditVideo] = useState<VideoItem | null>(null);
  const [editAlbum, setEditAlbum] = useState<GalleryAlbum | null>(null);
  const [editPhoto, setEditPhoto] = useState<GalleryPhoto | null>(null);
  const [editPost, setEditPost] = useState<BlogPost | null>(null);
  const [editJourney, setEditJourney] = useState<JourneyMilestone | null>(null);
  const [editWorld, setEditWorld] = useState<WorldItem | null>(null);

  if (!draft || !db) return null;

  const mediaOptions = db.mediaLibrary.filter((m) => m.type === 'image');

  const tabs: { id: ContentTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'videos', label: `الفيديوهات (${draft.videos.length})`, icon: Film },
    { id: 'albums', label: `الألبومات (${draft.albums.length})`, icon: ImageIcon },
    { id: 'photos', label: `الصور (${draft.photos.length})`, icon: ImageIcon },
    { id: 'blog', label: `المدونة (${draft.blogPosts.length})`, icon: BookOpen },
    { id: 'journey', label: `الرحلة والإنجازات (${draft.journey.length})`, icon: Compass },
    { id: 'world', label: `عالمي (${draft.worldItems.length})`, icon: Sparkles },
  ];

  const renderMediaPicker = (currentUrl: string, onSelect: (url: string) => void) => (
    <div className="space-y-1.5">
      <label className="text-xs font-medium">رابط الصورة أو اختر من مكتبة الوسائط</label>
      <input
        type="text"
        value={currentUrl}
        onChange={(e) => onSelect(e.target.value)}
        placeholder="/src/assets/... أو /uploads/..."
        className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-xs font-mono-num"
        dir="ltr"
      />
      {mediaOptions.length > 0 && (
        <div className="flex gap-2 overflow-x-auto py-1">
          {mediaOptions.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelect(m.url)}
              className={`shrink-0 h-12 w-16 rounded-lg overflow-hidden border ${
                currentUrl === m.url ? 'border-[#B8860B] ring-2 ring-[#B8860B]/40' : 'border-[#E2DFD7]'
              }`}
              title={m.name}
            >
              <SafeImage src={m.url} alt={m.name} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">استوديو المحتوى (Content Studio)</h1>
        <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
          إدارة كاملة للفيديوهات، الألبومات، الصور، المقالات، الإنجازات، وعناصر عالمي.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#ECEAE4] dark:bg-[#171614] p-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap min-h-[38px] ${
                active
                  ? 'bg-white dark:bg-[#26241F] text-[#141414] dark:text-white shadow-xs'
                  : 'text-[#57534E] dark:text-[#A8A29E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-[#B8860B] dark:text-[#D4AF37]" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* VIDEOS TAB */}
      {tab === 'videos' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditVideo({
                  id: `vid-${Date.now()}`,
                  title: '',
                  description: '',
                  url: 'https://www.youtube.com/watch?v=',
                  coverUrl: mediaOptions[0]?.url || '',
                  category: 'أفلام قصيرة',
                  format: 'landscape',
                  platform: 'YouTube',
                  duration: '03:00',
                  publishedAt: new Date().toISOString().slice(0, 10),
                  featured: false,
                  embeddable: true,
                  order: draft.videos.length + 1,
                  views: 0,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-white dark:text-[#141414] min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة فيديو</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draft.videos.map((v) => (
              <div
                key={v.id}
                className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-4 flex gap-4"
              >
                <SafeImage src={v.coverUrl} alt={v.title} className="w-28 h-20 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <p className="text-xs text-[#8B6508] dark:text-[#D4AF37]">
                    {v.format === 'reel' ? 'Reel · 9:16' : 'فيديو أفقي'} · {v.platform || 'مصدر مرئي'} {v.featured ? '· مثبت' : ''}
                  </p>
                  <h3 className="font-bold text-sm truncate">{v.title}</h3>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditVideo(v)}
                      className="rounded-lg border border-[#E2DFD7] px-3 py-1 text-xs"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void saveDraftSection(
                          { videos: draft.videos.filter((x) => x.id !== v.id) },
                          'تم حذف الفيديو.',
                        )
                      }
                      className="p-1.5 text-rose-600"
                      aria-label="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ALBUMS TAB */}
      {tab === 'albums' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditAlbum({
                  id: `alb-${Date.now()}`,
                  title: '',
                  description: '',
                  coverUrl: mediaOptions[0]?.url || '',
                  order: draft.albums.length + 1,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-white dark:text-[#141414] min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة ألبوم</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {draft.albums.map((alb) => (
              <div
                key={alb.id}
                className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] overflow-hidden"
              >
                <SafeImage src={alb.coverUrl} alt={alb.title} className="h-32 w-full object-cover" />
                <div className="p-4 space-y-2">
                  <h3 className="font-bold text-sm">{alb.title}</h3>
                  <p className="text-xs text-[#78716C] line-clamp-2">{alb.description}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditAlbum(alb)}
                      className="rounded-lg border border-[#E2DFD7] px-3 py-1 text-xs"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void saveDraftSection(
                          { albums: draft.albums.filter((x) => x.id !== alb.id) },
                          'تم حذف الألبوم.',
                        )
                      }
                      className="p-1.5 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PHOTOS TAB */}
      {tab === 'photos' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditPhoto({
                  id: `pho-${Date.now()}`,
                  albumId: draft.albums[0]?.id || '',
                  title: '',
                  caption: '',
                  url: mediaOptions[0]?.url || '',
                  takenAt: new Date().toISOString().slice(0, 10),
                  cameraNote: '35mm · f/2.8',
                  featured: true,
                  order: draft.photos.length + 1,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-white dark:text-[#141414] min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة صورة للمعرض</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {draft.photos.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] overflow-hidden"
              >
                <SafeImage src={p.url} alt={p.title} className="h-40 w-full object-cover" />
                <div className="p-4 space-y-2">
                  <h3 className="font-bold text-sm">{p.title}</h3>
                  <p className="text-xs text-[#78716C] line-clamp-2">{p.caption}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditPhoto(p)}
                      className="rounded-lg border border-[#E2DFD7] px-3 py-1 text-xs"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void saveDraftSection(
                          { photos: draft.photos.filter((x) => x.id !== p.id) },
                          'تم حذف الصورة.',
                        )
                      }
                      className="p-1.5 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BLOG TAB */}
      {tab === 'blog' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditPost({
                  id: `post-${Date.now()}`,
                  slug: `article-${Date.now()}`,
                  title: '',
                  excerpt: '',
                  content: '',
                  coverUrl: mediaOptions[0]?.url || '',
                  category: 'فكر وهوية',
                  publishedAt: new Date().toISOString().slice(0, 10),
                  readTimeMinutes: 3,
                  featured: false,
                  published: true,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-white dark:text-[#141414] min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>كتابة مقال جديد</span>
            </button>
          </div>
          <div className="space-y-3">
            {draft.blogPosts.map((post) => (
              <div
                key={post.id}
                className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <SafeImage src={post.coverUrl} alt={post.title} className="w-16 h-16 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-[#8B6508] dark:text-[#D4AF37]">
                      {post.category} · {post.publishedAt} · {post.published ? 'منشور' : 'مسودة'}
                    </p>
                    <h3 className="font-bold text-sm truncate">{post.title}</h3>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditPost(post)}
                    className="rounded-lg border border-[#E2DFD7] px-3 py-1.5 text-xs"
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void saveDraftSection(
                        { blogPosts: draft.blogPosts.filter((x) => x.id !== post.id) },
                        'تم حذف المقال.',
                      )
                    }
                    className="p-2 text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* JOURNEY TAB */}
      {tab === 'journey' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditJourney({
                  id: `jrn-${Date.now()}`,
                  year: '٢٠٢٦',
                  title: '',
                  subtitle: '',
                  description: '',
                  highlightMetric: '',
                  order: draft.journey.length + 1,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-white dark:text-[#141414] min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة محطة / إنجاز</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draft.journey.map((j) => (
              <div
                key={j.id}
                className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-[#8B6508] dark:text-[#D4AF37]">
                  <span className="font-mono-num font-bold">{j.year}</span>
                  <span>{j.highlightMetric}</span>
                </div>
                <h3 className="font-bold text-sm">{j.title}</h3>
                <p className="text-xs text-[#78716C] line-clamp-2">{j.description}</p>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditJourney(j)}
                    className="rounded-lg border border-[#E2DFD7] px-3 py-1 text-xs"
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void saveDraftSection(
                        { journey: draft.journey.filter((x) => x.id !== j.id) },
                        'تم حذف المحطة.',
                      )
                    }
                    className="p-1.5 text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WORLD TAB */}
      {tab === 'world' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditWorld({
                  id: `wld-${Date.now()}`,
                  title: '',
                  category: 'ذائقة يومية',
                  description: '',
                  imageUrl: mediaOptions[0]?.url || '',
                  order: draft.worldItems.length + 1,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#141414] dark:bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-white dark:text-[#141414] min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة عنصر لعالمي</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draft.worldItems.map((w) => (
              <div
                key={w.id}
                className="rounded-xl border border-[#E2DFD7] dark:border-[#242320] bg-white dark:bg-[#141416] p-4 flex gap-4"
              >
                {w.imageUrl && (
                  <SafeImage src={w.imageUrl} alt={w.title} className="w-24 h-20 rounded-lg object-cover shrink-0" />
                )}
                <div className="flex-1 space-y-1">
                  <p className="text-xs text-[#8B6508] dark:text-[#D4AF37]">{w.category}</p>
                  <h3 className="font-bold text-sm">{w.title}</h3>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditWorld(w)}
                      className="rounded-lg border border-[#E2DFD7] px-3 py-1 text-xs"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void saveDraftSection(
                          { worldItems: draft.worldItems.filter((x) => x.id !== w.id) },
                          'تم الحذف.',
                        )
                      }
                      className="p-1.5 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: VIDEO */}
      {editVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const exists = draft.videos.some((x) => x.id === editVideo.id);
              const next = exists
                ? draft.videos.map((x) => (x.id === editVideo.id ? editVideo : x))
                : [editVideo, ...draft.videos];
              setEditVideo(null);
              void saveDraftSection({ videos: next }, 'تم حفظ الفيديو.');
            }}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#141416] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">بيانات الفيديو</h3>
              <button type="button" onClick={() => setEditVideo(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={editVideo.title}
              onChange={(e) => setEditVideo({ ...editVideo, title: e.target.value })}
              placeholder="عنوان الفيديو"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={editVideo.url}
              onChange={(e) => setEditVideo({ ...editVideo, url: e.target.value })}
              placeholder="رابط YouTube / Vimeo / MP4"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
              dir="ltr"
            />
            {renderMediaPicker(editVideo.coverUrl, (url) => setEditVideo({ ...editVideo, coverUrl: url }))}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="block font-medium">تنسيق العرض</span>
                <select
                  value={editVideo.format || 'landscape'}
                  onChange={(e) => setEditVideo({ ...editVideo, format: e.target.value as VideoItem['format'] })}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
                >
                  <option value="landscape">فيديو أفقي</option>
                  <option value="reel">Reel عمودي 9:16</option>
                </select>
              </label>
              <label className="space-y-1 text-xs">
                <span className="block font-medium">المنصة الأصلية</span>
                <input
                  type="text"
                  value={editVideo.platform || ''}
                  onChange={(e) => setEditVideo({ ...editVideo, platform: e.target.value })}
                  placeholder="YouTube، Instagram، TikTok..."
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={editVideo.category}
                onChange={(e) => setEditVideo({ ...editVideo, category: e.target.value })}
                placeholder="التصنيف"
                className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={editVideo.duration}
                onChange={(e) => setEditVideo({ ...editVideo, duration: e.target.value })}
                placeholder="المدة 04:30"
                className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={3}
              value={editVideo.description}
              onChange={(e) => setEditVideo({ ...editVideo, description: e.target.value })}
              placeholder="وصف الفيديو"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <div className="flex gap-4 text-xs">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editVideo.featured}
                  onChange={(e) => setEditVideo({ ...editVideo, featured: e.target.checked })}
                />
                <span>تثبيت كمميز</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editVideo.embeddable}
                  onChange={(e) => setEditVideo({ ...editVideo, embeddable: e.target.checked })}
                />
                <span>تضمين التشغيل داخل الموقع</span>
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#141414] dark:bg-[#D4AF37] py-2.5 text-sm font-semibold text-white dark:text-[#141414]"
            >
              حفظ الفيديو
            </button>
          </form>
        </div>
      )}

      {/* MODAL: ALBUM */}
      {editAlbum && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const exists = draft.albums.some((x) => x.id === editAlbum.id);
              const next = exists
                ? draft.albums.map((x) => (x.id === editAlbum.id ? editAlbum : x))
                : [...draft.albums, editAlbum];
              setEditAlbum(null);
              void saveDraftSection({ albums: next }, 'تم حفظ الألبوم.');
            }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#141416] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">بيانات الألبوم</h3>
              <button type="button" onClick={() => setEditAlbum(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={editAlbum.title}
              onChange={(e) => setEditAlbum({ ...editAlbum, title: e.target.value })}
              placeholder="اسم الألبوم"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={editAlbum.description}
              onChange={(e) => setEditAlbum({ ...editAlbum, description: e.target.value })}
              placeholder="وصف الألبوم"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            {renderMediaPicker(editAlbum.coverUrl, (url) => setEditAlbum({ ...editAlbum, coverUrl: url }))}
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#141414] dark:bg-[#D4AF37] py-2.5 text-sm font-semibold text-white dark:text-[#141414]"
            >
              حفظ الألبوم
            </button>
          </form>
        </div>
      )}

      {/* MODAL: PHOTO */}
      {editPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const exists = draft.photos.some((x) => x.id === editPhoto.id);
              const next = exists
                ? draft.photos.map((x) => (x.id === editPhoto.id ? editPhoto : x))
                : [editPhoto, ...draft.photos];
              setEditPhoto(null);
              void saveDraftSection({ photos: next }, 'تم حفظ الصورة في المعرض.');
            }}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#141416] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">بيانات الصورة</h3>
              <button type="button" onClick={() => setEditPhoto(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={editPhoto.title}
              onChange={(e) => setEditPhoto({ ...editPhoto, title: e.target.value })}
              placeholder="عنوان الصورة"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <select
              value={editPhoto.albumId}
              onChange={(e) => setEditPhoto({ ...editPhoto, albumId: e.target.value })}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            >
              {draft.albums.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
            {renderMediaPicker(editPhoto.url, (url) => setEditPhoto({ ...editPhoto, url }))}
            <input
              type="text"
              value={editPhoto.cameraNote || ''}
              onChange={(e) => setEditPhoto({ ...editPhoto, cameraNote: e.target.value })}
              placeholder="ملاحظة الكاميرا (مثال: 35mm · f/2.8)"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-xs"
              dir="ltr"
            />
            <textarea
              rows={2}
              value={editPhoto.caption}
              onChange={(e) => setEditPhoto({ ...editPhoto, caption: e.target.value })}
              placeholder="وصف الصورة"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#141414] dark:bg-[#D4AF37] py-2.5 text-sm font-semibold text-white dark:text-[#141414]"
            >
              حفظ الصورة
            </button>
          </form>
        </div>
      )}

      {/* MODAL: BLOG POST */}
      {editPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const exists = draft.blogPosts.some((x) => x.id === editPost.id);
              const next = exists
                ? draft.blogPosts.map((x) => (x.id === editPost.id ? editPost : x))
                : [editPost, ...draft.blogPosts];
              setEditPost(null);
              void saveDraftSection({ blogPosts: next }, 'تم حفظ المقال.');
            }}
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#141416] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">تحرير المقال</h3>
              <button type="button" onClick={() => setEditPost(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={editPost.title}
              onChange={(e) => setEditPost({ ...editPost, title: e.target.value })}
              placeholder="عنوان المقال"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={editPost.slug}
                onChange={(e) => setEditPost({ ...editPost, slug: e.target.value })}
                placeholder="slug-url"
                className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-xs font-mono-num"
                dir="ltr"
              />
              <input
                type="text"
                value={editPost.category}
                onChange={(e) => setEditPost({ ...editPost, category: e.target.value })}
                placeholder="التصنيف"
                className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={1}
                value={editPost.readTimeMinutes}
                onChange={(e) => setEditPost({ ...editPost, readTimeMinutes: Number(e.target.value) || 1 })}
                placeholder="دقائق القراءة"
                className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
              />
            </div>
            {renderMediaPicker(editPost.coverUrl, (url) => setEditPost({ ...editPost, coverUrl: url }))}
            <textarea
              rows={2}
              value={editPost.excerpt}
              onChange={(e) => setEditPost({ ...editPost, excerpt: e.target.value })}
              placeholder="مقتطف مختصر"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <textarea
              rows={6}
              required
              value={editPost.content}
              onChange={(e) => setEditPost({ ...editPost, content: e.target.value })}
              placeholder="محتوى المقال الكامل..."
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <div className="flex gap-4 text-xs">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editPost.published}
                  onChange={(e) => setEditPost({ ...editPost, published: e.target.checked })}
                />
                <span>منشور</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editPost.featured}
                  onChange={(e) => setEditPost({ ...editPost, featured: e.target.checked })}
                />
                <span>تثبيت في الرئيسية</span>
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#141414] dark:bg-[#D4AF37] py-2.5 text-sm font-semibold text-white dark:text-[#141414]"
            >
              حفظ المقال
            </button>
          </form>
        </div>
      )}

      {/* MODAL: JOURNEY */}
      {editJourney && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const exists = draft.journey.some((x) => x.id === editJourney.id);
              const next = exists
                ? draft.journey.map((x) => (x.id === editJourney.id ? editJourney : x))
                : [editJourney, ...draft.journey];
              setEditJourney(null);
              void saveDraftSection({ journey: next }, 'تم حفظ المحطة الزمنية.');
            }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#141416] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">محطة / إنجاز</h3>
              <button type="button" onClick={() => setEditJourney(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={editJourney.year}
                onChange={(e) => setEditJourney({ ...editJourney, year: e.target.value })}
                placeholder="السنة"
                className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={editJourney.highlightMetric || ''}
                onChange={(e) => setEditJourney({ ...editJourney, highlightMetric: e.target.value })}
                placeholder="مؤشر الإنجاز"
                className="rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              required
              value={editJourney.title}
              onChange={(e) => setEditJourney({ ...editJourney, title: e.target.value })}
              placeholder="العنوان"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={editJourney.subtitle}
              onChange={(e) => setEditJourney({ ...editJourney, subtitle: e.target.value })}
              placeholder="العنوان الفرعي"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              value={editJourney.description}
              onChange={(e) => setEditJourney({ ...editJourney, description: e.target.value })}
              placeholder="التفاصيل"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#141414] dark:bg-[#D4AF37] py-2.5 text-sm font-semibold text-white dark:text-[#141414]"
            >
              حفظ المحطة
            </button>
          </form>
        </div>
      )}

      {/* MODAL: WORLD */}
      {editWorld && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const exists = draft.worldItems.some((x) => x.id === editWorld.id);
              const next = exists
                ? draft.worldItems.map((x) => (x.id === editWorld.id ? editWorld : x))
                : [editWorld, ...draft.worldItems];
              setEditWorld(null);
              void saveDraftSection({ worldItems: next }, 'تم حفظ العنصر.');
            }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#141416] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">عنصر من عالمي</h3>
              <button type="button" onClick={() => setEditWorld(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={editWorld.title}
              onChange={(e) => setEditWorld({ ...editWorld, title: e.target.value })}
              placeholder="العنوان"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={editWorld.category}
              onChange={(e) => setEditWorld({ ...editWorld, category: e.target.value })}
              placeholder="التصنيف"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            {renderMediaPicker(editWorld.imageUrl || '', (url) => setEditWorld({ ...editWorld, imageUrl: url }))}
            <textarea
              rows={3}
              value={editWorld.description}
              onChange={(e) => setEditWorld({ ...editWorld, description: e.target.value })}
              placeholder="الوصف"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#141414] dark:bg-[#D4AF37] py-2.5 text-sm font-semibold text-white dark:text-[#141414]"
            >
              حفظ العنصر
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
