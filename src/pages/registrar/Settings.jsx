import React from 'react';
import ChangePasswordCard from '../../components/settings/ChangePasswordCard';
import { useLanguage } from '../../i18n/LanguageContext';

export default function RegistrarSettings() {
  const { t } = useLanguage();

  return (
    <div className="max-w-xl space-y-6 pb-12">
      <div>
        <h1 className="text-xl font-bold text-text">{t('registrarSettings.title')}</h1>
        <p className="text-sm text-muted font-medium mt-1">{t('registrarSettings.subtitle')}</p>
      </div>
      <ChangePasswordCard />
    </div>
  );
}
