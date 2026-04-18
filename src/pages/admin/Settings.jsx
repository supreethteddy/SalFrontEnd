import React from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import ChangePasswordCard from '../../components/settings/ChangePasswordCard';
import toast from 'react-hot-toast';
import { useLanguage } from '../../i18n/LanguageContext';

export default function Settings() {
  const { t } = useLanguage();
  const [faceThreshold, setFaceThreshold] = React.useState(0.5);
  const [fps, setFps] = React.useState(3);
  const [timezone, setTimezone] = React.useState('America/Santiago');

  const handleSave = (toastKey) => {
    toast.success(t(`settings.${toastKey}`));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-12">
      <div className="lg:col-span-2">
        <ChangePasswordCard />
      </div>

      <Card title={t('settings.faceTitle')} className="flex flex-col gap-6">
        <div className="border-b border-border pb-3">
          <h3 className="text-lg font-bold text-text">{t('settings.faceTitle')}</h3>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between">
            <label className="text-sm font-semibold text-text">{t('settings.faceThreshold')}</label>
            <span className="text-sm font-mono font-bold text-primary">{faceThreshold.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.3"
            max="0.9"
            step="0.01"
            value={faceThreshold}
            onChange={(e) => setFaceThreshold(Number(e.target.value))}
            className="w-full accent-primary h-2 bg-surface rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-muted font-medium mt-1">{t('settings.faceHint')}</span>
        </div>

        <Input label={t('settings.cameraFps')} type="number" min="1" max="30" value={fps} onChange={(e) => setFps(Number(e.target.value))} />

        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('toastFace')}>{t('settings.save')}</Button>
        </div>
      </Card>

      <Card title={t('settings.smsTitle')} className="flex flex-col gap-4">
        <div className="border-b border-border pb-3">
          <h3 className="text-lg font-bold text-text">{t('settings.smsTitle')}</h3>
        </div>
        <Input label={t('settings.providerName')} defaultValue="Twilio" />
        <Input label={t('settings.apiKey')} type="password" defaultValue="sk_test_1234567890abcdef" />
        <Input label={t('settings.senderId')} defaultValue="Salud360" />
        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('toastSms')}>{t('settings.save')}</Button>
        </div>
      </Card>

      <Card title={t('settings.waTitle')} className="flex flex-col gap-4">
        <div className="border-b border-border pb-3">
          <h3 className="text-lg font-bold text-text">{t('settings.waTitle')}</h3>
        </div>
        <Input label={t('settings.waPhone')} defaultValue="+56912345678" />
        <Input label={t('settings.waToken')} type="password" defaultValue="EAAJXxYz..." />
        <Input label={t('settings.webhookUrl')} defaultValue="https://api.saludtemuco.cl/webhook/whatsapp" />
        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('toastWa')}>{t('settings.save')}</Button>
        </div>
      </Card>

      <Card title={t('settings.systemTitle')} className="flex flex-col gap-4 overflow-visible">
        <div className="border-b border-border pb-3">
          <h3 className="text-lg font-bold text-text">{t('settings.systemTitle')}</h3>
        </div>
        <Input label={t('settings.systemName')} defaultValue="Salud360" readOnly className="bg-surface/50 text-muted" />
        <Input label={t('settings.institutionName')} defaultValue="CESFAM Milano — Temuco" />
        <Select
          label={t('settings.timezone')}
          value={timezone}
          onChange={(val) => setTimezone(val)}
          options={[
            { value: 'America/Santiago', label: 'America/Santiago' },
            { value: 'America/Punta_Arenas', label: 'America/Punta_Arenas' },
            { value: 'Pacific/Easter', label: 'Pacific/Easter' },
          ]}
        />
        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('toastSystem')}>{t('settings.save')}</Button>
        </div>
      </Card>
    </div>
  );
}
