# PROJECT ARCHITECTURE — خالد الجماعي | Khaled Al-Jumai

## 1. نظرة معمارية عامة

تم تصميم المشروع بفصل واضح بين:
- **طبقة العرض العامة (Public Frontend)**: واجهة تحريرية فاخرة Mobile-First تدعم RTL وPWA.
- **طبقة الإدارة المستقلة (Admin Workspace)**: مسارات معزولة تحت `/admin/login` و `/admin/*` مع مصادقة عبر خادم Express.
- **طبقة الخادم والبيانات (Backend & Repository Layer)**: خادم Express في `server.ts` يوفّر واجهات REST، ويستخدم `SiteDataRepository` مع PostgreSQL على Neon وDrizzle لحفظ بيانات الموقع ومصادقة الإدارة بشكل دائم.

---

## 2. هيكل الملفات

```
.
├── server.ts                       # نقطة تشغيل Express + Vite / الإنتاج على المنفذ 3000
├── server/
│   ├── auth.ts                     # مصادقة الإدارة (scrypt hashing + HMAC Bearer tokens)
│   ├── db.ts                       # اتصال Neon عبر pg وDrizzle
│   ├── schema.ts                   # مخطط بيانات الموقع ومصادقة الإدارة
│   ├── store.ts                    # مستودع PostgreSQL مع معاملات آمنة
│   └── defaultData.ts              # البذرة الأولية المهيكلة لبيانات الموقع
├── public/
│   ├── icon.svg                    # أيقونة العلامة التجارية SVG
│   ├── apple-touch-icon.png        # أيقونة iOS Safari (180x180)
│   ├── pwa-192x192.png             # أيقونة PWA
│   ├── pwa-512x512.png             # أيقونة PWA عالية الدقة
│   └── pwa-maskable-512x512.png    # أيقونة Maskable بهامش أمان 16%
├── src/
│   ├── types/site.ts               # جميع أنواع TypeScript المشتركة
│   ├── services/api.ts             # عميل واجهات API للعامة والإدارة
│   ├── context/SiteContext.tsx     # إدارة الحالة العامة، الثيم، والتوكن في الذاكرة
│   ├── hooks/
│   │   ├── useAdminDraft.ts        # حفظ المسودة، النشر، والتراجع
│   │   └── usePWAInstall.ts        # رصد التثبيت لمتصفحات Android/Desktop و iOS
│   ├── components/
│   │   ├── common/                 # PortraitFrame, QrCodeDisplay, SafeImage, VideoEmbed, Reveal, Toast
│   │   ├── pwa/                    # PWAInstallButton, OfflineIndicator
│   │   ├── public/                 # PublicLayout (شريط علوي، شريط سفلي للجوال، درج تنقل)
│   │   └── admin/                  # AdminLayout (الشريط الجانبي للإدارة والحماية)
│   └── pages/
│       ├── public/                 # Home, About, Social, Videos, Gallery, Blog, BlogPost, Journey, World, Guestbook, DigitalCard
│       └── admin/                  # Login, Dashboard, Builder, Profile, Social, Content, Media, Qr, Appearance, Messages, Analytics, Seo, Settings
├── vite.config.ts                  # إعداد Tailwind v4 و VitePWA
├── README.md
└── PROJECT_ARCHITECTURE.md
```

---

## 3. طبقة البيانات وفصل المسودة عن المنشور (Draft vs Published)

- يحتفظ الخادم بنسختين مستقلتين داخل `FullSiteDatabase`:
  - **`published`**: النسخة التي يراها زوار الموقع العام عبر `GET /api/site`.
  - **`draft`**: النسخة التي يعمل عليها خالد داخل لوحة التحكم والمحرر المرئي (`PUT /api/admin/draft`).
- عند الضغط على **"نشر التغييرات"** (`POST /api/admin/publish`) يتم اعتماد المسودة ونشرها فورياً، كما يمكن التراجع عبر `POST /api/admin/discard-draft`.
- تُحفظ حالة الموقع بالكامل في صف JSONB داخل جدول `site_state` في Neon، وتُنفذ التعديلات المتزامنة داخل معاملات مع قفل الصف.
- عند أول تشغيل، تُنقل بيانات `data/site-db.json` القديمة إن وُجدت؛ وإلا تُحمّل البذرة الافتراضية. بعد ذلك تصبح Neon المصدر الأساسي للبيانات.

---

## 4. الأمان وحماية لوحة التحكم

- يتم التحقق من الصلاحيات على الخادم عبر Middleware `requireAdmin` على جميع مسارات `/api/admin/*`.
- تُحفظ تجزئة كلمة مرور الإدارة في جدول `site_admin_auth` باستخدام `crypto.scryptSync` و`salt` عشوائي ومقارنة `crypto.timingSafeEqual`، مع ترحيل اعتماد الدخول القديم من `data/admin-auth.json` عند وجوده.
- عند عدم تعيين `ADMIN_PASSWORD` في متغيرات البيئة، تظهر واجهة إعداد كلمة المرور لمرة واحدة عند أول زيارة لـ `/admin/login` ثم تُقفل تلقائياً بعد الإعداد.
- يُحفظ مفتاح توقيع الجلسات في Neon لضمان استمرار الجلسات بين عمليات إعادة تشغيل الخادم؛ ويظل رمز الجلسة (`Authorization: Bearer`) في ذاكرة React فقط.
- مسار رفع الملفات (`POST /api/admin/upload`) يتحقق من صيغ MIME المسموحة ويقصر الحفظ داخل مجلد `uploads/` عبر التحقق من المسار المطلق `path.resolve`.
