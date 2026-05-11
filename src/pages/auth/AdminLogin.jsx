import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/useAuthStore';
import { DEMO_ADMIN } from '../../config/demoAuth';
import { useLanguage } from '../../i18n/LanguageContext';
import LanguageSelect from '../../i18n/LanguageSelect';

export default function AdminLogin() {
  const MotionDiv = motion.div;
  const navigate = useNavigate();
  const { login, token, role, isLoading } = useAuthStore();
  const { t } = useLanguage();
  const meshRef = useRef(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: 'all',
    reValidateMode: 'onChange',
    defaultValues: {
      email: DEMO_ADMIN.email,
      password: DEMO_ADMIN.password,
    },
  });

  useEffect(() => {
    if (!token) return;
    if (role === 'Admin') navigate('/admin/dashboard', { replace: true });
    if (role === 'Registrar') navigate('/registrar/dashboard', { replace: true });
  }, [token, role, navigate]);

  useEffect(() => {
    if (meshRef.current) {
      gsap.to(meshRef.current, {
        backgroundPosition: '100% 100%',
        ease: 'none',
        duration: 20,
        repeat: -1,
        yoyo: true,
      });
    }
  }, []);

  const onSubmit = async (data) => {
    try {
      const resolvedRole = await login(data.email.trim(), data.password, 'Admin');
      if (resolvedRole !== 'Admin') throw new Error('Invalid credentials');
      navigate('/admin/dashboard', { replace: true });
    } catch (error) {
      toast.error(error?.message || t('adminLogin.signIn'));
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-surface relative">
      <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">
        <LanguageSelect />
      </div>

      <div className="hidden lg:flex flex-col relative lg:w-[55%] overflow-hidden bg-gradient-to-br from-[#1a4f8a] to-[#0f2d52] text-white p-12 justify-center items-center">
        <div
          ref={meshRef}
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 8%), radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 8%)',
            backgroundSize: '40px 40px',
            backgroundPosition: '0 0, 20px 20px',
          }}
        />
        <div className="z-10 flex flex-col items-center max-w-md text-center">
          <div className="mb-12">
            <img src="/logo-white.png" alt={t('sidebar.logoAlt')} className="h-24 w-auto drop-shadow-lg" />
          </div>
          <h1 className="text-4xl font-bold mb-4">{t('adminLogin.heroTitle')}</h1>
          <p className="text-xl text-white/80">{t('adminLogin.heroSubtitle')}</p>
        </div>
      </div>

      <div className="flex flex-1 lg:w-[45%] bg-white items-center justify-center p-6 sm:p-8 lg:p-12 relative shadow-[-20px_0_40px_rgba(0,0,0,0.05)] z-10 w-full overflow-y-auto">
        <div className="w-full max-w-md flex flex-col min-h-[400px]">
          <MotionDiv initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="mb-8 sm:mb-10 lg:mb-12">
              <div className="lg:hidden mb-8 self-center">
                <img src="/logo-branding.png" alt={t('adminLogin.logoAlt')} className="h-20 w-auto" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-primary mb-2 hidden lg:block border-b-2 border-primary/20 pb-2 w-fit">
                {t('adminLogin.title')}
              </h2>
              <p className="text-muted text-sm sm:text-base">{t('adminLogin.subtitle')}</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-text">{t('adminLogin.email')}</label>
                <input
                  type="email"
                  autoComplete="email"
                  {...register('email', {
                    required: t('adminLogin.errEmailRequired'),
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: t('adminLogin.errEmailInvalid'),
                    },
                  })}
                  placeholder="e.g. admin@example.com"
                  className={`w-full px-4 py-3 rounded-xl border bg-surface focus:outline-none focus:ring-2 transition-all duration-200 text-text placeholder-muted ${
                    errors.email
                      ? 'border-red-500 focus:ring-red-500/40 focus:border-red-500'
                      : 'border-border focus:ring-primary/50 focus:border-primary'
                  }`}
                />
                {errors.email && <span className="text-xs text-red-500 font-medium mt-0.5">{errors.email.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-text">{t('adminLogin.password')}</label>
                <input
                  type="password"
                  autoComplete="current-password"
                  {...register('password', {
                    required: t('adminLogin.errPasswordRequired'),
                    minLength: { value: 8, message: t('adminLogin.errPasswordLength') },
                    validate: (value) =>
                      /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value) || t('adminLogin.errPasswordComplexity'),
                  })}
                  placeholder="••••••••"
                  className={`w-full px-4 py-3 rounded-xl border bg-surface focus:outline-none focus:ring-2 transition-all duration-200 text-text placeholder-muted ${
                    errors.password
                      ? 'border-red-500 focus:ring-red-500/40 focus:border-red-500'
                      : 'border-border focus:ring-primary/50 focus:border-primary'
                  }`}
                />
                {errors.password && (
                  <span className="text-xs text-red-500 font-medium mt-0.5">{errors.password.message}</span>
                )}
                <div className="flex justify-end mt-1">
                  <Link to="/admin/forgot-password" className="text-sm text-primary hover:text-primary/80 transition-colors font-medium">
                    {t('login.forgot')}
                  </Link>
                </div>
              </div>

              <motion.button
                whileHover={{ y: -2, boxShadow: '0 10px 25px -5px rgba(41, 116, 183, 0.4)' }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary text-white font-bold py-3.5 rounded-xl shadow-sm transition-all mt-4 hover:bg-[#20639B]"
              >
                {isLoading ? 'Signing in...' : t('adminLogin.signIn')}
              </motion.button>
            </form>

            <p className="mt-8 text-center text-sm text-muted">
              {t('adminLogin.registrarPrompt')}{' '}
              <Link to="/login" className="font-semibold text-primary hover:text-primary/80">
                {t('adminLogin.registrarLink')}
              </Link>
            </p>
          </MotionDiv>

          <div className="mt-auto pt-16 text-center">
            <p className="text-xs text-muted font-medium">{t('adminLogin.footer')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
