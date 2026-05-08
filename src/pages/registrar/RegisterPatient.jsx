import React, { useState, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import toast from 'react-hot-toast';
import { Camera, CheckCircle, RefreshCcw } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { createPatient, getNextClinicalId } from '../../api/patients';

function dataUrlToFile(dataUrl, filename) {
  const [meta, encoded] = dataUrl.split(',');
  const mimeMatch = meta.match(/data:(.*?);base64/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binary = atob(encoded);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mimeType });
}

function formatRutInput(value) {
  const clean = String(value || '')
    .replace(/[^0-9kK]/g, '')
    .toUpperCase();

  if (!clean) return '';
  if (clean.length === 1) return clean;

  const body = clean.slice(0, -1).slice(0, 8);
  const verifier = clean.slice(-1);
  const reversed = body.split('').reverse();
  const groups = [];
  for (let i = 0; i < reversed.length; i += 3) {
    groups.push(reversed.slice(i, i + 3).reverse().join(''));
  }
  const formattedBody = groups.reverse().join('.');
  return `${formattedBody}-${verifier}`;
}

function isRutChecksumValid(value) {
  const clean = String(value || '').replace(/[^0-9kK]/g, '').toUpperCase();
  if (clean.length < 2) return false;

  const verifier = clean.slice(-1);
  const body = clean.slice(0, -1);
  if (!/^\d+$/.test(body)) return false;

  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i -= 1) {
    sum += Number(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  const expected = remainder === 11 ? '0' : remainder === 10 ? 'K' : String(remainder);
  return verifier === expected;
}

export default function RegisterPatient() {
  const { t } = useLanguage();
  const MotionDiv = motion.div;
  const requiredLabel = (text) => (
    <>
      {text} <span className="text-red-500">*</span>
    </>
  );
  const [step, setStep] = useState(1);
  const [photo, setPhoto] = useState(null);
  const [consent, setConsent] = useState(false);
  const [flowError, setFlowError] = useState('');
  const [clinicalIdPreview, setClinicalIdPreview] = useState('');
  const {
    register,
    trigger,
    getValues,
    reset,
    formState: { errors },
  } = useForm({
    mode: 'all',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      rut: '',
      phone: '',
      email: '',
      address: '',
    },
  });

  const webcamRef = useRef(null);
  const formValues = getValues();

  const handleNext = async () => {
    if (step === 1) {
      const isValid = await trigger(['name', 'rut', 'phone', 'email', 'address']);
      if (!isValid) return;
      setFlowError('');
    }
    if (step === 2) {
      if (!photo) {
        setFlowError(t('registerPatient.errPhotoRequired'));
        return;
      }
      setFlowError('');
    }
    if (step === 3) {
      if (!consent) {
        setFlowError(t('registerPatient.errConsentRequired'));
        return;
      }
      setFlowError('');
    }
    setStep((s) => Math.min(s + 1, 4));
  };

  const handleBack = () => setStep((s) => Math.max(s - 1, 1));

  const capturePhoto = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      setPhoto(imageSrc);
      setFlowError('');
    }
  }, [webcamRef]);

  const handleSubmit = async () => {
    if (!photo) return setFlowError(t('registerPatient.errPhotoRequired'));
    if (!consent) return setFlowError(t('registerPatient.errConsentRequired'));
    try {
      const photoFile = dataUrlToFile(photo, 'photo.jpg');
      await createPatient({
        full_name: formValues.name,
        rut: formValues.rut,
        phone: formValues.phone,
        email: formValues.email,
        address: formValues.address,
        consent_given: consent,
        photo: photoFile,
      });
      toast.success(t('registerPatient.success'));
      setStep(1);
      reset();
      setPhoto(null);
      setConsent(false);
      setClinicalIdPreview('');
      setFlowError('');
    } catch (error) {
      setFlowError(error?.message || 'Failed to register patient');
      toast.error(error?.message || 'Failed to register patient');
    }
  };

  const stepLabel = (num) => {
    if (num === 1) return t('registerPatient.step1');
    if (num === 2) return t('registerPatient.step2');
    if (num === 3) return t('registerPatient.step3');
    return t('registerPatient.step4');
  };

  React.useEffect(() => {
    let active = true;
    const loadNextClinicalId = async () => {
      if (step !== 4) return;
      try {
        const response = await getNextClinicalId();
        if (!active) return;
        setClinicalIdPreview(response?.clinical_id || '');
      } catch {
        if (!active) return;
        setClinicalIdPreview('');
      }
    };
    loadNextClinicalId();
    return () => {
      active = false;
    };
  }, [step]);

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between p-4 !overflow-visible">
        {[1, 2, 3, 4].map((num) => (
          <div key={num} className="flex items-center justify-center flex-1 relative min-w-0">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm z-1 transition-colors shrink-0 ${step >= num ? 'bg-primary text-white shadow-md' : 'bg-surface text-muted border border-border'}`}
            >
              {num}
            </div>
            <span
              className={`absolute top-10 left-1/2 -translate-x-1/2 w-[95%] text-center font-bold text-[10px] sm:text-[11px] uppercase tracking-tight sm:tracking-wider ${step >= num ? 'text-text' : 'text-muted'}`}
            >
              {stepLabel(num)}
            </span>
            {num !== 4 && (
              <div className={`absolute top-4 left-1/2 w-full h-1 -z-10 transition-colors ${step > num ? 'bg-primary' : 'bg-surface'}`}></div>
            )}
          </div>
        ))}
        <div className="h-12 sm:h-10" aria-hidden />
      </div>

      <Card animate className="min-h-[500px] flex flex-col overflow-hidden relative mt-4">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <MotionDiv
              key="step1"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="flex-1 flex flex-col gap-5 p-2"
            >
              <h2 className="text-2xl font-bold text-text mb-4">{t('registerPatient.personalData')}</h2>
              <Input
                label={requiredLabel(t('registerPatient.fullName'))}
                {...register('name', {
                  required: t('registerPatient.errNameRequired'),
                  pattern: {
                    value: /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,80}$/,
                    message: t('registerPatient.errNameInvalid'),
                  },
                })}
                error={errors.name?.message}
                placeholder="e.g. Carlos Reyes"
              />
              <Input
                label={requiredLabel(t('registerPatient.rut'))}
                {...register('rut', {
                  required: t('registerPatient.errRutRequired'),
                  pattern: {
                    value: /^([0-9]{1,2}\.?[0-9]{3}\.?[0-9]{3}-[0-9kK]|[0-9]{7,8}[0-9kK])$/,
                    message: t('registerPatient.errRutInvalid'),
                  },
                  validate: (value) => {
                    const clean = String(value || '').replace(/[^0-9kK]/g, '');
                    if (!clean) return t('registerPatient.errRutRequired');
                    if (clean.length < 8) return true;
                    return isRutChecksumValid(value) || t('registerPatient.errRutInvalid');
                  },
                  onChange: (e) => {
                    e.target.value = formatRutInput(e.target.value);
                  },
                })}
                error={errors.rut?.message}
                placeholder="12.345.678-9"
              />
              <Input
                label={requiredLabel(t('registerPatient.phone'))}
                inputMode="tel"
                {...register('phone', {
                  required: t('registerPatient.errPhoneRequired'),
                  pattern: {
                    value: /^\+?\d{8,15}$/,
                    message: t('registerPatient.errPhoneInvalid'),
                  },
                  onChange: (e) => {
                    const sanitized = e.target.value.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
                    e.target.value = sanitized;
                  },
                })}
                error={errors.phone?.message}
                placeholder="+56 9 1234 5678"
              />
              <Input
                label={requiredLabel(t('registerPatient.email'))}
                inputMode="email"
                {...register('email', {
                  required: t('registerPatient.errEmailRequired'),
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: t('registerPatient.errEmailInvalid'),
                  },
                })}
                error={errors.email?.message}
                placeholder="patient@example.com"
              />
              <Input
                label={requiredLabel(t('registerPatient.address'))}
                {...register('address', {
                  required: t('registerPatient.errAddressRequired'),
                  minLength: { value: 5, message: t('registerPatient.errAddressInvalid') },
                })}
                error={errors.address?.message}
                placeholder="e.g. 123 Oak Street, Temuco"
              />
            </MotionDiv>
          )}

          {step === 2 && (
            <MotionDiv
              key="step2"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="flex-1 flex flex-col gap-5 p-2 max-w-2xl mx-auto w-full"
            >
              <h2 className="text-2xl font-bold text-text mb-4">{t('registerPatient.photoCapture')}</h2>
              <div className="aspect-video bg-surface border border-border rounded-2xl overflow-hidden relative shadow-inner">
                {!photo ? (
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-cover"
                    disablePictureInPicture
                  />
                ) : (
                  <img src={photo} alt="" className="w-full h-full object-cover" />
                )}
              </div>
              {!photo ? (
                <Button variant="accent" onClick={capturePhoto} className="gap-2 w-full sm:w-auto">
                  <Camera size={18} /> {t('registerPatient.capturePhoto')}
                </Button>
              ) : (
                <Button variant="outline" onClick={() => setPhoto(null)} className="gap-2 w-full sm:w-auto">
                  <RefreshCcw size={18} /> {t('registerPatient.retake')}
                </Button>
              )}
              {step === 2 && flowError && <p className="text-sm text-red-500 font-medium">{flowError}</p>}
            </MotionDiv>
          )}

          {step === 3 && (
            <MotionDiv
              key="step3"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="flex-1 flex flex-col gap-5 p-2"
            >
              <h2 className="text-2xl font-bold text-text mb-4">{t('registerPatient.consentTitle')}</h2>
              <div className="bg-surface p-4 rounded-xl text-sm text-text border border-border max-h-40 overflow-y-auto font-medium">
                {t('registerPatient.consentBody')}
              </div>
              <label className="flex items-center gap-3 cursor-pointer p-2 hover:bg-surface rounded-xl transition-colors">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (e.target.checked) setFlowError('');
                  }}
                  className="w-5 h-5 rounded text-primary focus:ring-primary border-border shrink-0"
                />
                <span className="font-semibold text-sm">{t('registerPatient.consentCheck')}</span>
                <span className="text-red-500 font-bold">*</span>
              </label>
              {step === 3 && flowError && <p className="text-sm text-red-500 font-medium">{flowError}</p>}
            </MotionDiv>
          )}

          {step === 4 && (
            <MotionDiv
              key="step4"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="flex-1 flex flex-col gap-6 p-2"
            >
              <div className="flex items-center justify-center p-6 bg-surface rounded-xl border border-border">
                <CheckCircle size={48} className="text-success mb-2" />
                <div className="ml-5">
                  <h2 className="text-2xl font-bold text-text">{t('registerPatient.readyTitle')}</h2>
                  <p className="text-muted font-medium mt-1">{t('registerPatient.readySubtitle')}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-4 bg-surface p-6 rounded-xl border border-border">
                  <h3 className="font-bold text-lg border-b border-border pb-2">{t('registerPatient.personalData')}</h3>
                  <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                    <div className="col-span-2 shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">Unique Patient ID</p>
                      <p className="font-bold text-text">{clinicalIdPreview || 'Auto-generated on confirm'}</p>
                    </div>
                    <div className="col-span-2 shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.name')}</p>
                      <p className="font-bold text-text">{formValues.name || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">RUT</p>
                      <p className="font-bold font-mono text-text">{formValues.rut || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.phone')}</p>
                      <p className="font-bold text-text">{formValues.phone || '—'}</p>
                    </div>
                    <div className="col-span-2 shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.email')}</p>
                      <p className="font-bold text-text">{formValues.email || '—'}</p>
                    </div>
                    <div className="col-span-2 shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.address')}</p>
                      <p className="font-bold text-text">{formValues.address || '—'}</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-4 bg-surface p-6 rounded-xl border border-border">
                  <h3 className="font-bold text-lg border-b border-border pb-2">{t('registerPatient.biometricsConsent')}</h3>
                  <div className="flex items-center gap-6 shadow-sm bg-white p-4 rounded-lg border border-border">
                    {photo ? (
                      <img src={photo} alt="" className="w-20 h-20 rounded-xl object-cover border-2 border-primary shadow-sm" />
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-surface border border-border"></div>
                    )}
                    <div className="flex flex-col gap-2">
                      <span className="text-sm font-bold flex items-center gap-2">
                        {t('registerPatient.consent')}:{' '}
                        {consent ? (
                          <span className="text-success flex items-center gap-1">
                            <CheckCircle size={14} /> {t('registerPatient.accepted')}
                          </span>
                        ) : (
                          <span className="text-muted">{t('registerPatient.pending')}</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </MotionDiv>
          )}
        </AnimatePresence>

        <div className="flex flex-col gap-3 mt-auto pt-6 border-t border-border">
          {step === 4 && flowError && <p className="text-sm text-red-500 font-medium">{flowError}</p>}
          <div className="flex justify-between">
          <Button variant="ghost" onClick={handleBack} disabled={step === 1}>
            {t('registerPatient.back')}
          </Button>
          {step < 4 ? (
            <Button onClick={handleNext}>{t('registerPatient.next')}</Button>
          ) : (
            <Button variant="primary" onClick={handleSubmit}>
              {t('registerPatient.confirm')}
            </Button>
          )}
          </div>
        </div>
      </Card>
    </div>
  );
}
