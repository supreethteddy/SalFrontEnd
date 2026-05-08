import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import LanguageSelect from '../../i18n/LanguageSelect';
import { useLanguage } from '../../i18n/LanguageContext';
import { forgotPasswordRequest } from '../../api/auth';

export default function ForgotPassword({ admin = false }) {
  const { t } = useLanguage();
  const [submittedEmail, setSubmittedEmail] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: 'all',
    reValidateMode: 'onChange',
    defaultValues: { email: '' },
  });

  const loginPath = admin ? '/admin/login' : '/login';

  const onSubmit = async (data) => {
    try {
      await forgotPasswordRequest(data.email.trim());
      setSubmittedEmail(data.email.trim());
    } catch (error) {
      toast.error(error?.message || t('forgotPassword.sendLink'));
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface flex items-center justify-center p-6 sm:p-8 relative">
      <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">
        <LanguageSelect />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md bg-white border border-border rounded-2xl shadow-sm p-6 sm:p-8"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-primary">{t('forgotPassword.title')}</h1>
        <p className="text-sm text-muted mt-2">
          {admin ? t('forgotPassword.subtitleAdmin') : t('forgotPassword.subtitleRegistrar')}
        </p>

        {!submittedEmail ? (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-text">{t('forgotPassword.email')}</label>
              <input
                type="email"
                autoComplete="email"
                {...register('email', {
                  required: t('forgotPassword.errEmailRequired'),
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: t('forgotPassword.errEmailInvalid'),
                  },
                })}
                placeholder="e.g. user@example.com"
                className={`w-full px-4 py-3 rounded-xl border bg-surface focus:outline-none focus:ring-2 transition-all duration-200 text-text placeholder-muted ${
                  errors.email
                    ? 'border-red-500 focus:ring-red-500/40 focus:border-red-500'
                    : 'border-border focus:ring-primary/50 focus:border-primary'
                }`}
              />
              {errors.email && <span className="text-xs text-red-500 font-medium mt-0.5">{errors.email.message}</span>}
            </div>

            <button
              type="submit"
              className="w-full bg-primary text-white font-bold py-3.5 rounded-xl shadow-sm transition-all hover:bg-[#20639B]"
            >
              {t('forgotPassword.sendLink')}
            </button>
          </form>
        ) : (
          <div className="mt-6 flex flex-col gap-4">
            <div className="rounded-xl border border-success/20 bg-success/10 p-4">
              <p className="text-sm text-text font-semibold">{t('forgotPassword.successTitle')}</p>
              <p className="text-sm text-muted mt-1">{t('forgotPassword.successMessage', { email: submittedEmail })}</p>
            </div>
            <Link
              to={loginPath}
              className="w-full text-center bg-primary text-white font-bold py-3.5 rounded-xl shadow-sm transition-all hover:bg-[#20639B]"
            >
              {t('forgotPassword.backToLogin')}
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
