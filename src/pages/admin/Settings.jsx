import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import ChangePasswordCard from '../../components/settings/ChangePasswordCard';
import toast from 'react-hot-toast';
import { useLanguage } from '../../i18n/LanguageContext';

export default function Settings() {
  const { t } = useLanguage();
  const {
    register,
    control,
    trigger,
    formState: { errors },
  } = useForm({
    mode: 'all',
    reValidateMode: 'onChange',
    defaultValues: {
      faceThreshold: 0.5,
      fps: 3,
      providerName: 'Twilio',
      apiKey: 'sk_test_1234567890abcdef',
      senderId: 'Salud360',
      waPhone: '+56912345678',
      waToken: 'EAAJXxYz...',
      webhookUrl: 'https://api.saludtemuco.cl/webhook/whatsapp',
      systemName: 'Salud360',
      institutionName: 'CESFAM Milano — Temuco',
      timezone: 'America/Santiago',
    },
  });
  const [faceThresholdLabel, setFaceThresholdLabel] = React.useState(0.5);

  const sectionFields = {
    face: ['faceThreshold', 'fps'],
    sms: ['providerName', 'apiKey', 'senderId'],
    wa: ['waPhone', 'waToken', 'webhookUrl'],
    system: ['institutionName', 'timezone'],
  };

  const handleSave = async (section, toastKey) => {
    const isValid = await trigger(sectionFields[section]);
    if (!isValid) return;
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
            <span className="text-sm font-mono font-bold text-primary">{faceThresholdLabel.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.3"
            max="0.9"
            step="0.01"
            {...register('faceThreshold', {
              valueAsNumber: true,
              min: { value: 0.3, message: t('settings.errFaceThresholdRange') },
              max: { value: 0.9, message: t('settings.errFaceThresholdRange') },
              onChange: (e) => setFaceThresholdLabel(Number(e.target.value)),
            })}
            className="w-full accent-primary h-2 bg-surface rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-muted font-medium mt-1">{t('settings.faceHint')}</span>
          {errors.faceThreshold && <span className="text-xs text-red-500 font-medium">{errors.faceThreshold.message}</span>}
        </div>

        <Input
          label={t('settings.cameraFps')}
          type="number"
          min="1"
          max="30"
          {...register('fps', {
            required: t('settings.errFpsRequired'),
            valueAsNumber: true,
            min: { value: 1, message: t('settings.errFpsRange') },
            max: { value: 30, message: t('settings.errFpsRange') },
          })}
          error={errors.fps?.message}
        />

        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('face', 'toastFace')}>{t('settings.save')}</Button>
        </div>
      </Card>

      <Card title={t('settings.smsTitle')} className="flex flex-col gap-4">
        <div className="border-b border-border pb-3">
          <h3 className="text-lg font-bold text-text">{t('settings.smsTitle')}</h3>
        </div>
        <Input
          label={t('settings.providerName')}
          {...register('providerName', { required: t('settings.errProviderRequired') })}
          error={errors.providerName?.message}
        />
        <Input
          label={t('settings.apiKey')}
          type="password"
          {...register('apiKey', { required: t('settings.errApiKeyRequired') })}
          error={errors.apiKey?.message}
        />
        <Input
          label={t('settings.senderId')}
          {...register('senderId', { required: t('settings.errSenderRequired') })}
          error={errors.senderId?.message}
        />
        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('sms', 'toastSms')}>{t('settings.save')}</Button>
        </div>
      </Card>

      <Card title={t('settings.waTitle')} className="flex flex-col gap-4">
        <div className="border-b border-border pb-3">
          <h3 className="text-lg font-bold text-text">{t('settings.waTitle')}</h3>
        </div>
        <Input
          label={t('settings.waPhone')}
          {...register('waPhone', {
            required: t('settings.errWaPhoneRequired'),
            pattern: { value: /^\+?\d{8,15}$/, message: t('settings.errWaPhoneInvalid') },
          })}
          error={errors.waPhone?.message}
        />
        <Input
          label={t('settings.waToken')}
          type="password"
          {...register('waToken', { required: t('settings.errWaTokenRequired') })}
          error={errors.waToken?.message}
        />
        <Input
          label={t('settings.webhookUrl')}
          {...register('webhookUrl', {
            required: t('settings.errWebhookRequired'),
            validate: (value) => {
              try {
                new URL(value);
                return true;
              } catch {
                return t('settings.errWebhookInvalid');
              }
            },
          })}
          error={errors.webhookUrl?.message}
        />
        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('wa', 'toastWa')}>{t('settings.save')}</Button>
        </div>
      </Card>

      <Card title={t('settings.systemTitle')} className="flex flex-col gap-4 overflow-visible">
        <div className="border-b border-border pb-3">
          <h3 className="text-lg font-bold text-text">{t('settings.systemTitle')}</h3>
        </div>
        <Input label={t('settings.systemName')} {...register('systemName')} readOnly className="bg-surface/50 text-muted" />
        <Input
          label={t('settings.institutionName')}
          {...register('institutionName', { required: t('settings.errInstitutionRequired') })}
          error={errors.institutionName?.message}
        />
        <Controller
          name="timezone"
          control={control}
          rules={{ required: t('settings.errTimezoneRequired') }}
          render={({ field }) => (
            <Select
              label={t('settings.timezone')}
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: 'America/Santiago', label: 'America/Santiago' },
                { value: 'America/Punta_Arenas', label: 'America/Punta_Arenas' },
                { value: 'Pacific/Easter', label: 'Pacific/Easter' },
              ]}
            />
          )}
        />
        {errors.timezone && <span className="-mt-2 text-xs text-red-500 font-medium">{errors.timezone.message}</span>}
        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('system', 'toastSystem')}>{t('settings.save')}</Button>
        </div>
      </Card>
    </div>
  );
}
