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

function computeRutVerifier(bodyDigits) {
  let sum = 0;
  let multiplier = 2;
  for (let i = bodyDigits.length - 1; i >= 0; i -= 1) {
    sum += Number(bodyDigits[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  return remainder === 11 ? '0' : remainder === 10 ? 'K' : String(remainder);
}

function generateRandomRut() {
  const length = Math.random() < 0.5 ? 7 : 8;
  let body = '';
  for (let i = 0; i < length; i += 1) {
    const min = i === 0 ? 1 : 0;
    body += String(Math.floor(Math.random() * (10 - min)) + min);
  }
  const verifier = computeRutVerifier(body);
  return formatRutInput(`${body}${verifier}`);
}

function composeName(values) {
  const parts = [values.first_names, values.paternal_last_name, values.maternal_last_name]
    .map((x) => String(x || '').trim())
    .filter(Boolean);
  return parts.join(' ').trim();
}

export default function RegisterPatient() {
  const { t } = useLanguage();
  const MotionDiv = motion.div;
  const PHOTO_SLOTS = ['front', 'left', 'right'];
  const [step, setStep] = useState(1);
  const [photos, setPhotos] = useState({ front: null, left: null, right: null });
  const [activeCapture, setActiveCapture] = useState('front');
  const [consent, setConsent] = useState(false);
  const [flowError, setFlowError] = useState('');
  const [clinicalIdPreview, setClinicalIdPreview] = useState('');
  const {
    register,
    trigger,
    getValues,
    watch,
    setValue,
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
      first_names: '',
      paternal_last_name: '',
      maternal_last_name: '',
      social_name: '',
      birth_date: '',
      gender: '',
      father_name: '',
      mother_name: '',
      representative_run: '',
      representative_name: '',
      country_of_origin: '',
      indigenous_declaration: '',
      marital_status: '',
      spouse_name: '',
      health_prevision: '',
      prais: '',
      education_level: '',
      occupation: '',
      belongs_to_sename_red: '',
      belongs_to_mejor_ninez_red: '',
      domicilio: '',
      comuna: '',
    },
  });

  const webcamRef = useRef(null);
  const formValues = watch();
  const isMarried = String(formValues.marital_status || '').toLowerCase() === 'married';

  const handleNext = async () => {
    if (step === 1) {
      const isValid = await trigger([
        'name',
        'rut',
        'phone',
        'email',
        'address',
        'first_names',
        'paternal_last_name',
        'maternal_last_name',
        'social_name',
        'birth_date',
        'gender',
        'father_name',
        'mother_name',
        'representative_run',
        'representative_name',
        'country_of_origin',
        'indigenous_declaration',
        'marital_status',
        'spouse_name',
        'health_prevision',
        'prais',
        'education_level',
        'occupation',
        'domicilio',
        'comuna',
      ]);
      if (!isValid) return;
      setFlowError('');
    }
    if (step === 2) {
      const hasAllAngles = PHOTO_SLOTS.every((k) => photos[k]);
      if (!hasAllAngles) {
        setFlowError(t('registerPatient.errPhoto3Required'));
        return;
      }
      setFlowError('');
    }
    if (step === 3) {
      setFlowError('');
    }
    setStep((s) => Math.min(s + 1, 4));
  };

  const handleBack = () => setStep((s) => Math.max(s - 1, 1));

  const capturePhoto = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      setPhotos((prev) => ({ ...prev, [activeCapture]: imageSrc }));
      setFlowError('');
    }
  }, [webcamRef, activeCapture]);

  const parseBoolSelect = (v) => {
    if (v === 'yes') return true;
    if (v === 'no') return false;
    return undefined;
  };

  const handleSubmit = async () => {
    try {
      const values = getValues();
      const derivedFullName = composeName(values);
      const photoFrontFile = photos.front ? dataUrlToFile(photos.front, 'photo-front.jpg') : undefined;
      const photoLeftFile = photos.left ? dataUrlToFile(photos.left, 'photo-left-profile.jpg') : undefined;
      const photoRightFile = photos.right ? dataUrlToFile(photos.right, 'photo-right-profile.jpg') : undefined;
      await createPatient({
        full_name: values.name || derivedFullName,
        rut: values.rut,
        phone: values.phone,
        email: values.email,
        address: values.address,
        consent_given: consent,
        photo: photoFrontFile,
        photo_front: photoFrontFile,
        photo_left_profile: photoLeftFile,
        photo_right_profile: photoRightFile,
        first_names: values.first_names,
        paternal_last_name: values.paternal_last_name,
        maternal_last_name: values.maternal_last_name,
        social_name: values.social_name,
        birth_date: values.birth_date,
        gender: values.gender,
        father_name: values.father_name,
        mother_name: values.mother_name,
        representative_run: values.representative_run,
        representative_name: values.representative_name,
        country_of_origin: values.country_of_origin,
        indigenous_declaration: values.indigenous_declaration,
        marital_status: values.marital_status,
        spouse_name: values.spouse_name,
        health_prevision: values.health_prevision,
        prais: values.prais,
        education_level: values.education_level,
        occupation: values.occupation,
        belongs_to_sename_red: parseBoolSelect(values.belongs_to_sename_red),
        belongs_to_mejor_ninez_red: parseBoolSelect(values.belongs_to_mejor_ninez_red),
        domicilio: values.domicilio,
        comuna: values.comuna,
      });
      toast.success(t('registerPatient.success'));
      setStep(1);
      reset();
      setPhotos({ front: null, left: null, right: null });
      setActiveCapture('front');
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
              <h2 className="text-2xl font-bold text-text mb-1">{t('registerPatient.personalData')}</h2>
              <p className="text-sm text-muted mb-4">{t('registerPatient.optionalFieldsHint')}</p>

              <div className="max-h-[min(70vh,32rem)] overflow-y-auto pr-1 space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted border-b border-border pb-2">
                    {t('registerPatient.sectionIdentity')}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label={t('registerPatient.fieldRun')}
                      {...register('rut', {
                        validate: (value) => {
                          const clean = String(value || '').replace(/[^0-9kK]/g, '');
                          if (!clean) return true;
                          if (!/^([0-9]{1,2}\.?[0-9]{3}\.?[0-9]{3}-[0-9kK]|[0-9]{7,8}[0-9kK])$/i.test(String(value || '')))
                            return t('registerPatient.errRutInvalid');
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
                    <div className="-mt-2 md:col-span-2">
                      <button
                        type="button"
                        onClick={() => setValue('rut', generateRandomRut(), { shouldValidate: true })}
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        {t('registerPatient.generateRut')}
                      </button>
                    </div>
                    <Input
                      label={t('registerPatient.fieldFirstNames')}
                      {...register('first_names', { maxLength: 500 })}
                      error={errors.first_names?.message}
                    />
                    <Input
                      label={t('registerPatient.fieldPaternalLastName')}
                      {...register('paternal_last_name', { maxLength: 255 })}
                      error={errors.paternal_last_name?.message}
                    />
                    <Input
                      label={t('registerPatient.fieldMaternalLastName')}
                      {...register('maternal_last_name', { maxLength: 255 })}
                      error={errors.maternal_last_name?.message}
                    />
                    <Input
                      label={t('registerPatient.fullName')}
                      {...register('name', {
                        validate: (value) =>
                          !value?.trim() ||
                          /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,80}$/.test(value.trim()) ||
                          t('registerPatient.errNameInvalid'),
                      })}
                      error={errors.name?.message}
                      placeholder="e.g. Carlos Reyes"
                    />
                    <p className="text-xs text-muted md:col-span-2 -mt-2">
                      {t('registerPatient.fullName')} = {composeName(formValues) || '—'}
                    </p>
                    <Input
                      label={t('registerPatient.fieldSocialName')}
                      {...register('social_name', { maxLength: 500 })}
                      error={errors.social_name?.message}
                    />
                    <Input
                      label={t('registerPatient.fieldBirthDate')}
                      {...register('birth_date', {
                        validate: (value) => {
                          const s = String(value || '').trim();
                          if (!s) return true;
                          return /^(\d{2}\/\d{2}\/\d{2,4}|\d{4}-\d{2}-\d{2})$/.test(s) || t('registerPatient.errBirthDateInvalid');
                        },
                      })}
                      error={errors.birth_date?.message}
                      placeholder="dd/mm/yyyy"
                    />
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-text">{t('registerPatient.fieldGender')}</label>
                      <select
                        {...register('gender', { maxLength: 128 })}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <option value="">{t('registerPatient.selectNotSpecified')}</option>
                        <option value="male">{t('registerPatient.genderMale')}</option>
                        <option value="female">{t('registerPatient.genderFemale')}</option>
                        <option value="other">{t('registerPatient.genderOther')}</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted border-b border-border pb-2">
                    {t('registerPatient.sectionFamily')}
                  </h3>
                  <p className="text-xs text-muted">{t('registerPatient.hintMinors')}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label={t('registerPatient.fieldFatherName')} {...register('father_name', { maxLength: 500 })} />
                    <Input label={t('registerPatient.fieldMotherName')} {...register('mother_name', { maxLength: 500 })} />
                    <Input
                      label={t('registerPatient.fieldRepresentativeRun')}
                      {...register('representative_run', {
                        validate: (value) => {
                          const clean = String(value || '').replace(/[^0-9kK]/g, '');
                          if (!clean) return true;
                          if (!/^([0-9]{1,2}\.?[0-9]{3}\.?[0-9]{3}-[0-9kK]|[0-9]{7,8}[0-9kK])$/i.test(String(value || '')))
                            return t('registerPatient.errRutInvalid');
                          if (clean.length < 8) return true;
                          return isRutChecksumValid(value) || t('registerPatient.errRutInvalid');
                        },
                        onChange: (e) => {
                          e.target.value = formatRutInput(e.target.value);
                        },
                      })}
                      error={errors.representative_run?.message}
                    />
                    <Input label={t('registerPatient.fieldRepresentativeName')} {...register('representative_name', { maxLength: 500 })} />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted border-b border-border pb-2">
                    {t('registerPatient.sectionOriginCivil')}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label={t('registerPatient.fieldCountryOfOrigin')} {...register('country_of_origin', { maxLength: 255 })} />
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-text">
                        {t('registerPatient.fieldIndigenousDeclaration')}
                      </label>
                      <select
                        {...register('indigenous_declaration', { maxLength: 500 })}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <option value="">{t('registerPatient.selectNotSpecified')}</option>
                        <option value="Mapuche">{t('registerPatient.indigenousMapuche')}</option>
                        <option value="Aymara">{t('registerPatient.indigenousAymara')}</option>
                        <option value="Rapa Nui">{t('registerPatient.indigenousRapaNui')}</option>
                        <option value="Quechua">{t('registerPatient.indigenousQuechua')}</option>
                        <option value="Atacameño (Likan Antai)">{t('registerPatient.indigenousAtacameno')}</option>
                        <option value="Colla">{t('registerPatient.indigenousColla')}</option>
                        <option value="Diaguita">{t('registerPatient.indigenousDiaguita')}</option>
                        <option value="Kawésqar">{t('registerPatient.indigenousKawesqar')}</option>
                        <option value="Yagán">{t('registerPatient.indigenousYagan')}</option>
                        <option value="None">{t('registerPatient.indigenousNone')}</option>
                        <option value="Prefer not to say">{t('registerPatient.eduPreferNotToSay')}</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-text">
                        {t('registerPatient.fieldMaritalStatus')}
                      </label>
                      <select
                        {...register('marital_status', { maxLength: 128 })}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <option value="">{t('registerPatient.selectNotSpecified')}</option>
                        <option value="married">{t('registerPatient.maritalMarried')}</option>
                        <option value="unmarried">{t('registerPatient.maritalUnmarried')}</option>
                        <option value="divorce">{t('registerPatient.maritalDivorce')}</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <Input
                        label={t('registerPatient.fieldSpouseName')}
                        {...register('spouse_name', { maxLength: 500 })}
                        disabled={!isMarried}
                      />
                      <p className="text-xs text-muted mt-1">{t('registerPatient.hintMarried')}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted border-b border-border pb-2">
                    {t('registerPatient.sectionHealthSocial')}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label={t('registerPatient.fieldHealthPrevision')} {...register('health_prevision', { maxLength: 255 })} />
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-text">{t('registerPatient.fieldPrais')}</label>
                      <select
                        {...register('prais', { maxLength: 255 })}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <option value="">{t('registerPatient.selectNotSpecified')}</option>
                        <option value="yes">{t('registerPatient.yes')}</option>
                        <option value="no">{t('registerPatient.no')}</option>
                        <option value="unknown">{t('registerPatient.unknown')}</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-text">
                        {t('registerPatient.fieldEducationLevel')}
                      </label>
                      <select
                        {...register('education_level', { maxLength: 255 })}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <option value="">{t('registerPatient.selectNotSpecified')}</option>
                        <option value="No Formal Education">{t('registerPatient.eduNoFormal')}</option>
                        <option value="Preschool / Kindergarten">{t('registerPatient.eduPreschool')}</option>
                        <option value="Primary Education Incomplete">{t('registerPatient.eduPrimaryIncomplete')}</option>
                        <option value="Primary Education Complete">{t('registerPatient.eduPrimaryComplete')}</option>
                        <option value="Secondary Education Incomplete">{t('registerPatient.eduSecondaryIncomplete')}</option>
                        <option value="Secondary Education Complete">{t('registerPatient.eduSecondaryComplete')}</option>
                        <option value="Technical / Vocational Education">{t('registerPatient.eduTechnical')}</option>
                        <option value="Professional Institute">{t('registerPatient.eduProfessionalInstitute')}</option>
                        <option value="University Education Incomplete">{t('registerPatient.eduUniversityIncomplete')}</option>
                        <option value="University Education Complete">{t('registerPatient.eduUniversityComplete')}</option>
                        <option value="Postgraduate / Master’s Degree">{t('registerPatient.eduPostgraduate')}</option>
                        <option value="Doctorate / PhD">{t('registerPatient.eduDoctorate')}</option>
                        <option value="Prefer not to say">{t('registerPatient.indigenousPreferNotToSay')}</option>
                      </select>
                    </div>
                    <Input label={t('registerPatient.fieldOccupation')} {...register('occupation', { maxLength: 255 })} />
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-text">{t('registerPatient.fieldSenameRed')}</label>
                      <select
                        {...register('belongs_to_sename_red')}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <option value="">{t('registerPatient.selectNotSpecified')}</option>
                        <option value="yes">{t('registerPatient.yes')}</option>
                        <option value="no">{t('registerPatient.no')}</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-text">{t('registerPatient.fieldMejorNinezRed')}</label>
                      <select
                        {...register('belongs_to_mejor_ninez_red')}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <option value="">{t('registerPatient.selectNotSpecified')}</option>
                        <option value="yes">{t('registerPatient.yes')}</option>
                        <option value="no">{t('registerPatient.no')}</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted border-b border-border pb-2">
                    {t('registerPatient.sectionContact')}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label={t('registerPatient.fieldDomicilio')} {...register('domicilio')} error={errors.domicilio?.message} />
                    <Input label={t('registerPatient.fieldComuna')} {...register('comuna', { maxLength: 255 })} error={errors.comuna?.message} />
                    <Input
                      label={t('registerPatient.fieldEmail')}
                      inputMode="email"
                      {...register('email', {
                        validate: (value) =>
                          !value?.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) || t('registerPatient.errEmailInvalid'),
                      })}
                      error={errors.email?.message}
                    />
                    <Input
                      label={t('registerPatient.fieldPhone')}
                      inputMode="tel"
                      {...register('phone', {
                        validate: (value) =>
                          !value?.trim() ||
                          /^\+?\d{8,15}$/.test(value.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '')) ||
                          t('registerPatient.errPhoneInvalid'),
                        onChange: (e) => {
                          const sanitized = e.target.value.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
                          e.target.value = sanitized;
                        },
                      })}
                      error={errors.phone?.message}
                    />
                    <div className="md:col-span-2">
                      <Input
                        label={t('registerPatient.address')}
                        {...register('address', {
                          validate: (value) =>
                            !value?.trim() || value.trim().length >= 5 || t('registerPatient.errAddressInvalid'),
                        })}
                        error={errors.address?.message}
                      />
                    </div>
                  </div>
                </div>
              </div>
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
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${activeCapture === 'front' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-surface text-muted'}`}
                  onClick={() => setActiveCapture('front')}
                >
                  {t('registerPatient.photoFront')}
                </button>
                <button
                  type="button"
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${activeCapture === 'left' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-surface text-muted'}`}
                  onClick={() => setActiveCapture('left')}
                >
                  {t('registerPatient.photoLeft')}
                </button>
                <button
                  type="button"
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${activeCapture === 'right' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-surface text-muted'}`}
                  onClick={() => setActiveCapture('right')}
                >
                  {t('registerPatient.photoRight')}
                </button>
              </div>
              <div className="aspect-video bg-surface border border-border rounded-2xl overflow-hidden relative shadow-inner">
                {!photos[activeCapture] ? (
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-cover"
                    disablePictureInPicture
                  />
                ) : (
                  <img src={photos[activeCapture]} alt="" className="w-full h-full object-cover" />
                )}
              </div>
              {!photos[activeCapture] ? (
                <Button variant="accent" onClick={capturePhoto} className="gap-2 w-full sm:w-auto">
                  <Camera size={18} /> {t('registerPatient.capturePhotoFor')} {t(`registerPatient.photo${activeCapture === 'front' ? 'Front' : activeCapture === 'left' ? 'Left' : 'Right'}`)}
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => setPhotos((prev) => ({ ...prev, [activeCapture]: null }))}
                  className="gap-2 w-full sm:w-auto"
                >
                  <RefreshCcw size={18} /> {t('registerPatient.retake')}
                </Button>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PHOTO_SLOTS.map((slot) => (
                  <div key={slot} className="rounded-xl border border-border bg-surface p-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                      {slot === 'front'
                        ? t('registerPatient.photoFront')
                        : slot === 'left'
                          ? t('registerPatient.photoLeft')
                          : t('registerPatient.photoRight')}
                    </p>
                    {photos[slot] ? (
                      <img src={photos[slot]} alt="" className="h-20 w-full rounded-lg object-cover border border-border" />
                    ) : (
                      <div className="h-20 w-full rounded-lg border border-dashed border-border bg-white" />
                    )}
                  </div>
                ))}
              </div>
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
                      <p className="font-bold text-text">{formValues.name || composeName(formValues) || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldRun')}</p>
                      <p className="font-bold font-mono text-text">{formValues.rut || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldBirthDate')}</p>
                      <p className="font-bold text-text">{formValues.birth_date || '—'}</p>
                    </div>
                    <div className="col-span-2 shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">
                        {t('registerPatient.fieldFirstNames')} / {t('registerPatient.fieldPaternalLastName')} /{' '}
                        {t('registerPatient.fieldMaternalLastName')}
                      </p>
                      <p className="font-bold text-text">
                        {[formValues.first_names, formValues.paternal_last_name, formValues.maternal_last_name].filter(Boolean).join(' ') || '—'}
                      </p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldPhone')}</p>
                      <p className="font-bold text-text">{formValues.phone || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldEmail')}</p>
                      <p className="font-bold text-text break-all leading-snug">{formValues.email || '—'}</p>
                    </div>
                    <div className="col-span-2 shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">
                        {t('registerPatient.fieldDomicilio')} / {t('registerPatient.fieldComuna')}
                      </p>
                      <p className="font-bold text-text">
                        {[formValues.domicilio, formValues.comuna].filter(Boolean).join(', ') || formValues.address || '—'}
                      </p>
                    </div>
                    <div className="col-span-2 mt-1">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider mb-2">{t('registerPatient.sectionFamily')}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldFatherName')}</p>
                      <p className="font-bold text-text">{formValues.father_name || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldMotherName')}</p>
                      <p className="font-bold text-text">{formValues.mother_name || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldRepresentativeRun')}</p>
                      <p className="font-bold text-text">{formValues.representative_run || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldRepresentativeName')}</p>
                      <p className="font-bold text-text">{formValues.representative_name || '—'}</p>
                    </div>
                    <div className="col-span-2 mt-1">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider mb-2">{t('registerPatient.sectionOriginCivil')}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldCountryOfOrigin')}</p>
                      <p className="font-bold text-text">{formValues.country_of_origin || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldIndigenousDeclaration')}</p>
                      <p className="font-bold text-text">{formValues.indigenous_declaration || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldMaritalStatus')}</p>
                      <p className="font-bold text-text">
                        {formValues.marital_status
                          ? t(
                              formValues.marital_status === 'married'
                                ? 'registerPatient.maritalMarried'
                                : formValues.marital_status === 'unmarried'
                                  ? 'registerPatient.maritalUnmarried'
                                  : 'registerPatient.maritalDivorce'
                            )
                          : '—'}
                      </p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldSpouseName')}</p>
                      <p className="font-bold text-text">{formValues.spouse_name || '—'}</p>
                    </div>
                    <div className="col-span-2 mt-1">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider mb-2">{t('registerPatient.sectionHealthSocial')}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldHealthPrevision')}</p>
                      <p className="font-bold text-text">{formValues.health_prevision || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldPrais')}</p>
                      <p className="font-bold text-text">
                        {formValues.prais
                          ? t(
                              formValues.prais === 'yes'
                                ? 'registerPatient.yes'
                                : formValues.prais === 'no'
                                  ? 'registerPatient.no'
                                  : 'registerPatient.unknown'
                            )
                          : '—'}
                      </p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldEducationLevel')}</p>
                      <p className="font-bold text-text">{formValues.education_level || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldOccupation')}</p>
                      <p className="font-bold text-text">{formValues.occupation || '—'}</p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldSenameRed')}</p>
                      <p className="font-bold text-text">
                        {formValues.belongs_to_sename_red
                          ? t(formValues.belongs_to_sename_red === 'yes' ? 'registerPatient.yes' : 'registerPatient.no')
                          : '—'}
                      </p>
                    </div>
                    <div className="shadow-sm bg-white p-3 rounded-lg border border-border">
                      <p className="text-[10px] text-muted uppercase font-bold tracking-wider">{t('registerPatient.fieldMejorNinezRed')}</p>
                      <p className="font-bold text-text">
                        {formValues.belongs_to_mejor_ninez_red
                          ? t(formValues.belongs_to_mejor_ninez_red === 'yes' ? 'registerPatient.yes' : 'registerPatient.no')
                          : '—'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-4 bg-surface p-6 rounded-xl border border-border">
                  <h3 className="font-bold text-lg border-b border-border pb-2">{t('registerPatient.biometricsConsent')}</h3>
                  <div className="flex items-center gap-6 shadow-sm bg-white p-4 rounded-lg border border-border">
                    <div className="grid grid-cols-3 gap-2">
                      {PHOTO_SLOTS.map((slot) => (
                        <div key={slot} className="flex flex-col items-center gap-1">
                          {photos[slot] ? (
                            <img src={photos[slot]} alt="" className="w-16 h-16 rounded-xl object-cover border-2 border-primary shadow-sm" />
                          ) : (
                            <div className="w-16 h-16 rounded-xl bg-surface border border-border"></div>
                          )}
                          <span className="text-[10px] text-muted uppercase font-bold">
                            {slot === 'front'
                              ? t('registerPatient.photoFront')
                              : slot === 'left'
                                ? t('registerPatient.photoLeft')
                                : t('registerPatient.photoRight')}
                          </span>
                        </div>
                      ))}
                    </div>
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
