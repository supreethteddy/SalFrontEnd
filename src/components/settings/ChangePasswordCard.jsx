import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import toast from 'react-hot-toast';
import { useLanguage } from '../../i18n/LanguageContext';

export default function ChangePasswordCard() {
  const { t } = useLanguage();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!currentPassword.trim()) next.currentPassword = t('password.errCurrent');
    if (!newPassword) next.newPassword = t('password.errNew');
    else if (newPassword.length < 8) next.newPassword = t('password.errLength');
    if (newPassword !== confirmPassword) next.confirmPassword = t('password.errMatch');
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});
    toast.success(t('password.success'));
    resetForm();
  };

  return (
    <Card className="flex flex-col gap-4">
      <div className="border-b border-border pb-3">
        <h3 className="text-lg font-bold text-text">{t('password.title')}</h3>
        <p className="text-sm text-muted font-medium mt-1">{t('password.subtitle')}</p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label={t('password.current')}
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={errors.currentPassword}
        />
        <Input
          label={t('password.new')}
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          error={errors.newPassword}
        />
        <Input
          label={t('password.confirm')}
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
        />
        <div className="flex justify-end pt-2">
          <Button type="submit">{t('password.submit')}</Button>
        </div>
      </form>
    </Card>
  );
}
