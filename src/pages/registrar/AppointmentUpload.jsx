import React, { useState, useRef, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import { UploadCloud, FileText, Send, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import Papa from 'papaparse';
import { mockAppointments } from '../../utils/mockData';
import { motion } from 'framer-motion';
import { useLanguage } from '../../i18n/LanguageContext';

export default function AppointmentUpload() {
  const { t } = useLanguage();
  const {
    register,
    setValue,
    clearErrors,
    setError,
    formState: { errors },
  } = useForm({
    mode: 'all',
    reValidateMode: 'onChange',
    defaultValues: { csvFile: null },
  });
  const [data, setData] = useState(mockAppointments);
  const [isSending, setIsSending] = useState(false);
  const [sendProgress, setSendProgress] = useState({ total: 0, sent: 0, failed: 0 });
  const [statuses, setStatuses] = useState({});
  const fileInputRef = useRef(null);
  const csvFileRegistration = register('csvFile', {
    validate: (file) => {
      if (!file) return t('appointmentUpload.errUploadRequired');
      if (!String(file.name || '').toLowerCase().endsWith('.csv')) return t('appointmentUpload.errUploadInvalid');
      return true;
    },
  });

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setValue('csvFile', file, { shouldValidate: true });
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('csvFile', { type: 'manual', message: t('appointmentUpload.errUploadInvalid') });
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = results.data.map((row, i) => ({
          id: `new-${i}`,
          patientName: row.Name || row.name || 'Unknown',
          phone: row.Phone || row.phone || '--',
          date: row.Date || row.date || '--',
          time: row.Time || row.time || '--',
        }));
        setData(parsed);
        setStatuses({});
        setSendProgress({ total: 0, sent: 0, failed: 0 });
        clearErrors('csvFile');
      },
    });
  };

  const handleSendReminders = () => {
    if (!data.length) {
      setError('csvFile', { type: 'manual', message: t('appointmentUpload.errUploadRequired') });
      return;
    }

    if (data.length === 0) return;
    setIsSending(true);
    setSendProgress({ total: data.length, sent: 0, failed: 0 });

    data.forEach((row, index) => {
      setTimeout(() => {
        const isSuccess = Math.random() > 0.1;
        setStatuses((prev) => ({
          ...prev,
          [row.id]: isSuccess ? 'sent' : 'failed',
        }));
        setSendProgress((prev) => ({
          ...prev,
          sent: isSuccess ? prev.sent + 1 : prev.sent,
          failed: !isSuccess ? prev.failed + 1 : prev.failed,
        }));

        if (index === data.length - 1) {
          setTimeout(() => setIsSending(false), 500);
        }
      }, index * 300);
    });
  };

  const columns = useMemo(
    () => [
      { accessorKey: 'patientName', header: t('appointmentUpload.colName'), cell: (info) => <span className="font-bold">{info.getValue()}</span> },
      { accessorKey: 'phone', header: t('appointmentUpload.colPhone'), cell: (info) => <span className="text-muted">{info.getValue()}</span> },
      { accessorKey: 'date', header: t('appointmentUpload.colDate'), cell: (info) => <span className="font-mono">{info.getValue()}</span> },
      { accessorKey: 'time', header: t('appointmentUpload.colTime'), cell: (info) => <span className="font-mono">{info.getValue()}</span> },
      {
        id: 'status',
        header: t('appointmentUpload.colStatus'),
        cell: ({ row }) => {
          const status = statuses[row.id];
          if (!status && !isSending) return <span className="text-muted text-xs uppercase font-bold tracking-wider">—</span>;
          if (!status && isSending)
            return (
              <div className="flex items-center gap-2 text-accent">
                <Loader2 size={16} className="animate-spin" />{' '}
                <span className="text-xs font-bold uppercase tracking-wider">{t('appointmentUpload.pending')}</span>
              </div>
            );
          if (status === 'sent')
            return (
              <div className="flex items-center gap-2 text-success">
                <CheckCircle size={16} /> <span className="text-xs font-bold uppercase tracking-wider">{t('appointmentUpload.sent')}</span>
              </div>
            );
          if (status === 'failed')
            return (
              <div className="flex items-center gap-2 text-red-500">
                <XCircle size={16} /> <span className="text-xs font-bold uppercase tracking-wider">{t('appointmentUpload.failed')}</span>
              </div>
            );
          return null;
        },
      },
    ],
    [t, statuses, isSending]
  );

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <div
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          className="border-2 border-dashed border-border rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-surface hover:border-primary transition-all group"
        >
          <input
            type="file"
            {...csvFileRegistration}
            ref={(el) => {
              csvFileRegistration.ref(el);
              fileInputRef.current = el;
            }}
            onChange={handleFileUpload}
            accept=".csv"
            className="hidden"
          />
          <div className="w-16 h-16 bg-surface group-hover:bg-primary/10 rounded-full flex items-center justify-center mb-4 transition-colors">
            <UploadCloud size={32} className="text-muted group-hover:text-primary transition-colors" />
          </div>
          <h3 className="text-xl font-bold text-text mb-1 relative after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-8 after:h-0.5 after:bg-primary after:rounded-full">
            {t('appointmentUpload.title')}
          </h3>
          <p className="text-muted text-sm max-w-sm mt-4">{t('appointmentUpload.hint')}</p>
        </div>
        {errors.csvFile && <p className="mt-3 text-sm text-red-500 font-medium">{errors.csvFile.message}</p>}
      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/10 rounded-lg text-accent">
              <FileText size={20} />
            </div>
            <h3 className="text-xl font-bold text-text">{t('appointmentUpload.previewList')}</h3>
          </div>
          <Button
            variant="accent"
            onClick={handleSendReminders}
            disabled={isSending || data.length === 0}
            className="flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            {isSending ? t('appointmentUpload.sending') : t('appointmentUpload.sendReminders')}
          </Button>
        </div>

        {isSending && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="w-full bg-surface rounded-full h-2 mb-2 overflow-hidden border border-border"
          >
            <motion.div
              className="bg-accent h-full"
              initial={{ width: 0 }}
              animate={{ width: `${((sendProgress.sent + sendProgress.failed) / sendProgress.total) * 100}%` }}
              transition={{ ease: 'linear', duration: 0.3 }}
            />
          </motion.div>
        )}

        <Table data={data} columns={columns} />

        {Object.keys(statuses).length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm font-bold text-text bg-surface p-4 rounded-xl border border-border">
            <span className="uppercase tracking-wider text-muted text-xs text-center sm:text-left">{t('appointmentUpload.summary')}</span>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
              <span className="text-success bg-success/10 px-3 py-1 rounded-full">
                {sendProgress.sent} {t('appointmentUpload.sent')}
              </span>
              <span className="text-red-500 bg-red-500/10 px-3 py-1 rounded-full">
                {sendProgress.failed} {t('appointmentUpload.failed')}
              </span>
              <span className="text-primary bg-primary/10 px-3 py-1 rounded-full">
                {sendProgress.total} {t('appointmentUpload.total')}
              </span>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
