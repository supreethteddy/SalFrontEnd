import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import SignatureCanvas from 'react-signature-canvas';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import toast from 'react-hot-toast';
import { Camera, CheckCircle, RefreshCcw } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function RegisterPatient() {
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    rut: '',
    phone: '',
    address: '',
  });
  const [photo, setPhoto] = useState(null);
  const [consent, setConsent] = useState(false);
  const [signature, setSignature] = useState(null);

  const webcamRef = useRef(null);
  const sigCanvasRef = useRef(null);

  const handleNext = () => setStep((s) => Math.min(s + 1, 4));
  const handleBack = () => setStep((s) => Math.max(s - 1, 1));

  const capturePhoto = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      setPhoto(imageSrc);
    }
  }, [webcamRef]);

  const clearSignature = () => {
    if (sigCanvasRef.current) {
      sigCanvasRef.current.clear();
      setSignature(null);
    }
  };

  const saveSignature = () => {
    if (sigCanvasRef.current && !sigCanvasRef.current.isEmpty()) {
      setSignature(sigCanvasRef.current.toDataURL());
    }
  };

  const handleSubmit = () => {
    toast.success(t('registerPatient.success'));
    setStep(1);
    setFormData({ name: '', rut: '', phone: '', address: '' });
    setPhoto(null);
    setConsent(false);
    setSignature(null);
  };

  const stepLabel = (num) => {
    if (num === 1) return t('registerPatient.step1');
    if (num === 2) return t('registerPatient.step2');
    if (num === 3) return t('registerPatient.step3');
    return t('registerPatient.step4');
  };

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
            <motion.div
              key="step1"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="flex-1 flex flex-col gap-5 p-2"
            >
              <h2 className="text-2xl font-bold text-text mb-4">{t('registerPatient.personalData')}</h2>
              <Input
                label={t('registerPatient.fullName')}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Carlos Reyes"
              />
              <Input
                label={t('registerPatient.rut')}
                value={formData.rut}
                onChange={(e) => setFormData({ ...formData, rut: e.target.value })}
                placeholder="12.345.678-9"
              />
              <Input
                label={t('registerPatient.phone')}
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+56 9 1234 5678"
              />
              <Input
                label={t('registerPatient.address')}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="e.g. 123 Oak Street, Temuco"
              />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="flex-1 flex flex-col gap-5 p-2 max-w-2xl mx-auto w-full"
            >
              <h2 className="text-2xl font-bold text-text mb-4">{t('registerPatient.photoCapture')}</h2>
              <div className="aspect-video bg-surface border border-border rounded-2xl overflow-hidden relative shadow-inner">
                {!photo ? (
                  <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" className="w-full h-full object-cover" disablePictureInPicture />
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
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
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
                  onChange={(e) => setConsent(e.target.checked)}
                  className="w-5 h-5 rounded text-primary focus:ring-primary border-border shrink-0"
                />
                <span className="font-semibold text-sm">{t('registerPatient.consentCheck')}</span>
              </label>
              <div className="flex flex-col gap-2 mt-2">
                <span className="text-xs font-bold text-muted uppercase tracking-wider border-t border-border pt-4">
                  {t('registerPatient.digitalSignature')}
                </span>
                <div className="border border-dashed border-border rounded-xl bg-surface" onMouseUp={saveSignature} onTouchEnd={saveSignature}>
                  <SignatureCanvas ref={sigCanvasRef} canvasProps={{ className: 'w-full h-40 rounded-xl' }} />
                </div>
                <button type="button" onClick={clearSignature} className="text-xs text-primary font-bold ml-auto hover:underline mt-1">
                  {t('registerPatient.clearSignature')}
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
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
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.name')}</p>
                      <p className="font-bold text-text">{formData.name || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">RUT</p>
                      <p className="font-bold font-mono text-text">{formData.rut || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.phone')}</p>
                      <p className="font-bold text-text">{formData.phone || '—'}</p>
                    </div>
                    <div className="col-span-2 shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.address')}</p>
                      <p className="font-bold text-text">{formData.address || '—'}</p>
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
                      <span className="text-sm font-bold flex items-center gap-2">
                        {t('registerPatient.signature')}:{' '}
                        {signature ? (
                          <span className="text-success border-b-2 border-accent leading-none inline-block">{t('registerPatient.captured')}</span>
                        ) : (
                          <span className="text-muted">{t('registerPatient.missing')}</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-between mt-auto pt-6 border-t border-border">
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
      </Card>
    </div>
  );
}
