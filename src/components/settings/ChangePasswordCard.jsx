import React from 'react';
import { useForm } from 'react-hook-form';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import toast from 'react-hot-toast';
import { useLanguage } from '../../i18n/LanguageContext';

export default function ChangePasswordCard() {
  const { t } = useLanguage();
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm({
    mode: 'all',
    reValidateMode: 'onChange',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = () => {
    toast.success(t('password.success'));
    reset();
  };

  return (
    <Card className="flex flex-col gap-4">
      <div className="border-b border-border pb-3">
        <h3 className="text-lg font-bold text-text">{t('password.title')}</h3>
        <p className="text-sm text-muted font-medium mt-1">{t('password.subtitle')}</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label={t('password.current')}
          type="password"
          autoComplete="current-password"
          {...register('currentPassword', {
            validate: (value) => (value?.trim() ? true : t('password.errCurrent')),
          })}
          error={errors.currentPassword?.message}
        />
        <Input
          label={t('password.new')}
          type="password"
          autoComplete="new-password"
          {...register('newPassword', {
            validate: (value) => {
              if (!value) return t('password.errNew');
              if (value.length < 8) return t('password.errLength');
              if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) return t('password.errComplexity');
              if (value.trim() === getValues('currentPassword')?.trim()) return t('password.errSameAsCurrent');
              return true;
            },
          })}
          error={errors.newPassword?.message}
        />
        <Input
          label={t('password.confirm')}
          type="password"
          autoComplete="new-password"
          {...register('confirmPassword', {
            validate: (value) => {
              if (!value) return t('password.errConfirm');
              if (value !== getValues('newPassword')) return t('password.errMatch');
              return true;
            },
          })}
          error={errors.confirmPassword?.message}
        />
        <div className="flex justify-end pt-2">
          <Button type="submit">{t('password.submit')}</Button>
        </div>
      </form>
    </Card>
  );
}
