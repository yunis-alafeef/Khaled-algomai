import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Compass, Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { PortraitFrame } from '../../components/common/PortraitFrame';
import { SafeImage } from '../../components/common/SafeImage';
import { Reveal } from '../../components/common/Reveal';

export const AboutPage: React.FC = () => {
  const { content, loading } = useSite();

  if (loading || !content) {
    return <div className="mx-auto max-w-5xl px-5 py-16 text-center text-sm text-[#78716C]">جاري التحميل...</div>;
  }

  const { profile, journey } = content;
  const achievements = [...journey].sort((a, b) => a.order - b.order);

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-14">
        {/* Page Header + Cover */}
        <Reveal>
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#8B6508] dark:text-[#D4AF37]">من أنا · About Me</p>
              <h1 className="text-3xl sm:text-4xl font-bold text-[#141414] dark:text-[#F5F2EB]">
                {profile.nameAr}
              </h1>
              <p className="font-serif-en text-xl text-[#8B6508] dark:text-[#D4AF37]">{profile.nameEn}</p>
            </div>

            <div
              className="relative h-48 sm:h-64 lg:h-80 overflow-hidden border border-[#E5DEC9] dark:border-[#2E2A22]"
              style={{ borderRadius: 'var(--card-radius, 16px)' }}
            >
              <SafeImage src={profile.coverUrl} alt="غلاف خالد الجماعي" loading="eager" fetchPriority="high" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 right-5 text-white">
                <p className="text-xs text-[#E5C158]">{profile.location}</p>
                <p className="text-sm sm:text-base font-medium mt-0.5">{profile.tagline}</p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Portrait & Personal Definition */}
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4">
              <PortraitFrame
                src={profile.portraitUrl}
                nameAr={profile.nameAr}
                nameEn={profile.nameEn}
                className="w-full max-w-[340px] mx-auto"
              />
            </div>

            <div className="lg:col-span-8 space-y-6">
              <div className="space-y-3">
                <h2 className="text-xl sm:text-2xl font-bold">التعريف الشخصي</h2>
                <p className="text-base leading-relaxed text-[#44403C] dark:text-[#D6D3CD]">
                  {profile.personalDefinition}
                </p>
                <p className="text-base leading-relaxed text-[#44403C] dark:text-[#D6D3CD]">
                  {profile.fullBio}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#EFE9DA] dark:border-[#25221B]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">المقر</p>
                    <p className="text-sm font-medium mt-0.5">{profile.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37] mt-1 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">البريد الإلكتروني</p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-sm font-medium mt-0.5 block truncate hover:text-[#B8860B]"
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#B8860B] dark:text-[#D4AF37] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">التواصل</p>
                    <p className="text-sm font-mono-num font-medium mt-0.5" dir="ltr">
                      {profile.phone}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Interests & Hobbies */}
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              className="border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] p-6 space-y-4"
              style={{ borderRadius: 'var(--card-radius, 14px)' }}
            >
              <div className="flex items-center gap-2 text-[#8B6508] dark:text-[#D4AF37]">
                <Compass className="w-5 h-5" />
                <h2 className="text-lg font-bold text-[#141414] dark:text-[#F5F2EB]">الاهتمامات</h2>
              </div>
              <ul className="space-y-2.5">
                {profile.interests.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-3 text-sm text-[#44403C] dark:text-[#D6D3CD] border-b border-[#F3EFE6] dark:border-[#22201C] pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="font-mono-num text-xs text-[#B8860B] dark:text-[#D4AF37]">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] p-6 space-y-4"
              style={{ borderRadius: 'var(--card-radius, 14px)' }}
            >
              <div className="flex items-center gap-2 text-[#8B6508] dark:text-[#D4AF37]">
                <Sparkles className="w-5 h-5" />
                <h2 className="text-lg font-bold text-[#141414] dark:text-[#F5F2EB]">الهوايات</h2>
              </div>
              <ul className="space-y-2.5">
                {profile.hobbies.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-3 text-sm text-[#44403C] dark:text-[#D6D3CD] border-b border-[#F3EFE6] dark:border-[#22201C] pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="font-mono-num text-xs text-[#B8860B] dark:text-[#D4AF37]">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>

        {/* Achievements */}
        <Reveal>
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#B8860B] dark:text-[#D4AF37]" />
                <h2 className="text-2xl font-bold">أبرز الإنجازات والمحطات</h2>
              </div>
              <Link to="/journey" className="text-sm font-medium text-[#8B6508] dark:text-[#D4AF37] hover:underline">
                عرض الخط الزمني
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="border border-[#E5DEC9] dark:border-[#2A261E] bg-white dark:bg-[#141416] p-5 space-y-2"
                  style={{ borderRadius: 'var(--card-radius, 14px)' }}
                >
                  <div className="flex items-center justify-between text-xs text-[#8B6508] dark:text-[#D4AF37]">
                    <span className="font-mono-num font-semibold">{ach.year}</span>
                    {ach.highlightMetric && <span>{ach.highlightMetric}</span>}
                  </div>
                  <h3 className="text-base font-bold">{ach.title}</h3>
                  <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">{ach.description}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};
