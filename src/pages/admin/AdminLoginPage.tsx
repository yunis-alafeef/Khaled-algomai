import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/api';

export const AdminLoginPage: React.FC = () => {
  const { adminToken, setAdminToken, setAdminDb, notify } = useSite();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [requiresSetup, setRequiresSetup] = useState(false);
  const [hasEnvPassword, setHasEnvPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (adminToken) {
      navigate('/admin', { replace: true });
      return;
    }
    let mounted = true;
    api
      .getAuthStatus(null)
      .then((status) => {
        if (!mounted) return;
        setRequiresSetup(status.requiresSetup);
        setHasEnvPassword(status.hasEnvPassword);
      })
      .catch(() => {
        if (mounted) setErrorMsg('تعذر التحقق من حالة الخادم.');
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });
    return () => {
      mounted = false;
    };
  }, [adminToken, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (requiresSetup) {
      if (password.trim().length < 6) {
        setErrorMsg('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('كلمتا المرور غير متطابقتين.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = requiresSetup ? await api.setupAdminPassword(password) : await api.loginAdmin(password);
      setAdminToken(res.token);
      const db = await api.fetchAdminDb(res.token);
      setAdminDb(db);
      notify(requiresSetup ? 'تم إعداد كلمة المرور وتسجيل الدخول.' : 'تم تسجيل الدخول بنجاح.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'فشل التحقق.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F4F3F0] dark:bg-[#0B0B0C] px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] dark:text-[#A8A29E] hover:text-[#141414] dark:hover:text-white"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للموقع العام</span>
          </Link>
          <span className="text-xs font-medium text-[#8B6508] dark:text-[#D4AF37]">بوابة الإدارة المستقلة</span>
        </div>

        <div className="rounded-2xl border border-[#E2DFD7] dark:border-[#26241F] bg-white dark:bg-[#141416] p-7 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#C59B27]/40 bg-[#FAF8F4] dark:bg-[#1C1B18] text-[#B8860B] dark:text-[#D4AF37]">
              {requiresSetup ? <KeyRound className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <h1 className="text-2xl font-bold text-[#141414] dark:text-[#F5F2EB]">
              {requiresSetup ? 'إعداد كلمة مرور الإدارة' : 'تسجيل دخول لوحة التحكم'}
            </h1>
            <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
              {requiresSetup
                ? 'أهلاً خالد. هذه هي المرة الأولى لتشغيل لوحة التحكم؛ أنشئ كلمة مرور قوية لحماية بيانات موقعك.'
                : 'أدخل كلمة مرور الإدارة للوصول إلى إدارة المحتوى والهوية الرقمية لخالد الجماعي.'}
            </p>
          </div>

          {checking ? (
            <div className="py-8 text-center text-xs text-[#78716C]">جاري التحقق من الجلسة...</div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="admin-pass" className="block text-xs font-medium text-[#44403C] dark:text-[#D6D3CD]">
                  {requiresSetup ? 'كلمة المرور الجديدة' : 'كلمة المرور'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#78716C] absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-pass"
                    type="password"
                    required
                    autoComplete={requiresSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] pr-10 pl-4 py-2.5 text-sm outline-none focus:border-[#B8860B] min-h-[46px]"
                  />
                </div>
              </div>

              {requiresSetup && (
                <div className="space-y-1.5">
                  <label htmlFor="admin-pass-confirm" className="block text-xs font-medium text-[#44403C] dark:text-[#D6D3CD]">
                    تأكيد كلمة المرور
                  </label>
                  <input
                    id="admin-pass-confirm"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#2E2A22] bg-[#FAF8F4] dark:bg-[#1A1916] px-4 py-2.5 text-sm outline-none focus:border-[#B8860B] min-h-[46px]"
                  />
                </div>
              )}

              {errorMsg && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#141414] dark:bg-[#D4AF37] py-3 text-sm font-semibold text-white dark:text-[#141414] hover:bg-[#292524] dark:hover:bg-[#E5C158] transition-colors disabled:opacity-60 min-h-[46px]"
              >
                {submitting ? 'جاري التحقق...' : requiresSetup ? 'حفظ والدخول للوحة التحكم' : 'دخول'}
              </button>

              {hasEnvPassword && (
                <p className="text-[11px] text-center text-[#78716C] dark:text-[#A8A29E]">
                  المصادقة مرتبطة بمتغير البيئة ADMIN_PASSWORD على الخادم.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
