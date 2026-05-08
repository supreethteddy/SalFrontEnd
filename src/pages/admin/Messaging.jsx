import React, { useRef, useState, useMemo, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { Upload, Send, TestTube } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '../../i18n/LanguageContext';
import { cn } from '../../utils/cn';
import { bulkSend, getMessageLogs, getReplies, testSend, uploadRecipients } from '../../api/messaging';

function StepHeading({ step, title, description }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-primary/25 bg-primary/[0.06] text-sm font-bold text-primary sm:h-10 sm:w-10"
        aria-hidden
      >
        {step}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-bold leading-snug text-text sm:text-base">{title}</h2>
        {description && <p className="mt-1 text-sm leading-relaxed text-muted sm:text-sm">{description}</p>}
      </div>
    </div>
  );
}

const STATUS_MAP = {
  Delivered: 'messaging.statusDelivered',
  Failed: 'messaging.statusFailed',
  'No Response': 'messaging.statusNoResponse',
};

/** Responsive table region: horizontal scroll, tighter cells on small screens, viewport-based max height */
function TableScrollRegion({ children, className }) {
  return (
    <div
      className={cn(
        '-mx-1 min-h-0 touch-pan-x px-1 sm:mx-0 sm:px-0',
        'max-h-[min(52vh,18rem)] overflow-x-auto overflow-y-auto overscroll-x-contain sm:max-h-[min(50vh,22rem)] md:max-h-[min(55vh,26rem)] lg:max-h-[420px]',
        '[scrollbar-gutter:stable]',
        className
      )}
    >
      <div
        className={cn(
          'min-w-0 [&_table]:text-left',
          '[&_th]:px-3 [&_td]:px-3 [&_th]:py-2.5 [&_td]:py-2.5 [&_td]:align-middle',
          'sm:[&_th]:px-5 sm:[&_td]:px-5 sm:[&_th]:py-3.5 sm:[&_td]:py-3.5',
          '[&_thead]:text-[10px] sm:[&_thead]:text-[11px]',
          '[&_tbody_td]:text-xs sm:[&_tbody_td]:text-sm'
        )}
      >
        {children}
      </div>
    </div>
  );
}

export default function Messaging() {
  const { t } = useLanguage();
  const fileInputRef = useRef(null);
  const [csvMeta, setCsvMeta] = useState(null);
  const [recipientRows, setRecipientRows] = useState([]);
  const [messageLogs, setMessageLogs] = useState([]);
  const [capturedReplies, setCapturedReplies] = useState([]);
  const [isBulkSending, setIsBulkSending] = useState(false);
  const [bulkProgress, setBulkProgress] = useState(0);
  const [bulkProgressLabel, setBulkProgressLabel] = useState('');
  const {
    register,
    setValue,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: 'all',
    reValidateMode: 'onChange',
    defaultValues: {
      csvFile: null,
      template:
        'Hello {Name}, you have an appointment on {Date} at {Time} at CESFAM Milano. Reply 1 to confirm or 2 to cancel.',
    },
  });
  const template = watch('template') || '';
  const channel = 'email';
  const csvFileRegistration = register('csvFile', {
    validate: (file) => {
      if (!file) return t('messaging.errCsvRequired');
      const name = String(file.name || '').toLowerCase();
      if (!(name.endsWith('.csv') || name.endsWith('.xlsx'))) return t('messaging.errCsvInvalid');
      return true;
    },
  });

  const translateStatus = useCallback(
    (status) => {
      const key = STATUS_MAP[status];
      return key ? t(key) : status;
    },
    [t]
  );

  const handleCsvChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setValue('csvFile', file, { shouldValidate: true });
    const name = file.name.toLowerCase();
    if (!(name.endsWith('.csv') || name.endsWith('.xlsx'))) {
      setError('csvFile', { type: 'manual', message: t('messaging.errCsvInvalid') });
      return;
    }
    clearErrors('csvFile');
    uploadRecipients(file)
      .then((response) => {
        const rows = response.rows || [];
        setCsvMeta({ name: file.name, rows: rows.length });
        const recipients = rows
          .map((x) => ({
            phone: (x.email || x.phone || '').trim(),
            fields: x.fields || {},
          }))
          .filter((x) => x.phone.includes('@'));
        setRecipientRows(recipients);
        toast.success(`${t('messaging.toastCsvLoaded')} ${file.name}`);
      })
      .catch((error) => {
        setError('csvFile', { type: 'manual', message: error?.message || t('messaging.errCsvInvalid') });
      });
  };

  const handleTest = async () => {
    const message = (watch('template') || '').trim();
    if (!message) {
      setError('template', { type: 'manual', message: t('messaging.errTemplateRequired') });
      return;
    }
    if (message.length > 160) {
      setError('template', { type: 'manual', message: t('messaging.errTemplateMax') });
      return;
    }
    clearErrors('template');
    try {
      const email = recipientRows[0]?.phone;
      if (!email) {
        setError('csvFile', { type: 'manual', message: 'CSV must contain at least one valid email' });
        return;
      }
      await testSend({ phone: email, channel, body: message });
      toast.success(t('messaging.toastTestSent'));
    } catch (error) {
      toast.error(error?.message || t('messaging.toastTestSent'));
    }
  };

  const handleBulk = async () => {
    const message = (watch('template') || '').trim();
    if (!message) {
      setError('template', { type: 'manual', message: t('messaging.errTemplateRequired') });
      return;
    }
    if (message.length > 160) {
      setError('template', { type: 'manual', message: t('messaging.errTemplateMax') });
      return;
    }
    clearErrors('template');

    if (!csvMeta) {
      setError('csvFile', { type: 'manual', message: t('messaging.errCsvRequired') });
      return;
    }
    if (isBulkSending) return;
    clearErrors('csvFile');

    setIsBulkSending(true);
    setBulkProgress(8);
    setBulkProgressLabel('Preparing recipients...');

    let progress = 8;
    const timer = setInterval(() => {
      progress = Math.min(progress + 7, 92);
      setBulkProgress(progress);
      if (progress < 30) setBulkProgressLabel('Uploading batch...');
      else if (progress < 65) setBulkProgressLabel('Sending reminders...');
      else setBulkProgressLabel('Finalizing logs...');
    }, 450);

    try {
      await bulkSend({
        recipient_phones: recipientRows.map((x) => x.phone),
        recipients: recipientRows,
        channel,
        template_body: message,
      });
      clearInterval(timer);
      setBulkProgress(100);
      setBulkProgressLabel('Completed');
      toast.success(t('messaging.toastBulk', { n: csvMeta.rows }));
      const [logsResponse, repliesResponse] = await Promise.all([
        getMessageLogs({ page: 1, page_size: 50 }),
        getReplies({ page: 1, page_size: 50 }),
      ]);
      setMessageLogs(
        (logsResponse.items || []).map((x) => ({
          id: x.id,
          recipient: x.recipient_phone,
          channel: String(x.channel || '').toUpperCase(),
          timestamp: x.sent_at || '-',
          status: x.status || 'No Response',
        }))
      );
      setCapturedReplies(
        (repliesResponse.items || []).map((x) => ({
          id: x.id,
          recipient: x.sender_phone,
          reply: x.body || '',
          channel: String(x.channel || '').toUpperCase(),
          capturedAt: x.received_at,
        }))
      );
    } catch (error) {
      clearInterval(timer);
      toast.error(error?.message || t('messaging.toastBulk', { n: csvMeta.rows }));
    } finally {
      setTimeout(() => {
        setIsBulkSending(false);
        setBulkProgress(0);
        setBulkProgressLabel('');
      }, 700);
    }
  };

  const logColumns = useMemo(
    () => [
      {
        accessorKey: 'recipient',
        header: t('messaging.colRecipient'),
        cell: (info) => <span className="max-w-[10rem] truncate font-bold sm:max-w-[14rem] md:max-w-none">{info.getValue()}</span>,
      },
      {
        accessorKey: 'channel',
        header: t('messaging.colChannel'),
        cell: (info) => (
          <span className="inline-block rounded bg-surface px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted sm:text-xs">
            {info.getValue()}
          </span>
        ),
      },
      {
        accessorKey: 'timestamp',
        header: t('messaging.colTimestamp'),
        cell: (info) => <span className="whitespace-nowrap font-mono text-xs text-muted sm:text-sm">{info.getValue()}</span>,
      },
      {
        accessorKey: 'status',
        header: t('messaging.colStatus'),
        cell: (info) => {
          const status = info.getValue();
          let variant = 'default';
          if (status === 'Delivered') variant = 'success';
          if (status === 'Failed') variant = 'danger';
          if (status === 'No Response') variant = 'warning';
          return (
            <Badge variant={variant} className="max-w-full whitespace-normal text-[10px] sm:text-xs">
              {translateStatus(status)}
            </Badge>
          );
        },
      },
    ],
    [t, translateStatus]
  );

  const captureColumns = useMemo(
    () => [
      {
        accessorKey: 'recipient',
        header: t('messaging.colRecipient'),
        cell: (info) => <span className="max-w-[9rem] truncate font-bold sm:max-w-[12rem] md:max-w-none">{info.getValue()}</span>,
      },
      {
        accessorKey: 'reply',
        header: t('messaging.colReply'),
        cell: (info) => (
          <span className="font-mono text-sm font-semibold text-primary sm:text-sm">{info.getValue()}</span>
        ),
      },
      {
        accessorKey: 'channel',
        header: t('messaging.colChannel'),
        cell: (info) => (
          <span className="inline-block rounded bg-surface px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted sm:text-xs">
            {info.getValue()}
          </span>
        ),
      },
      {
        accessorKey: 'capturedAt',
        header: t('messaging.colCaptured'),
        cell: (info) => <span className="whitespace-nowrap font-mono text-xs text-muted sm:text-sm">{info.getValue()}</span>,
      },
    ],
    [t]
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-6 sm:space-y-8 sm:pb-8 xl:max-w-7xl">
      <header className="space-y-2">
        <h1 className="text-xl font-bold leading-tight text-text sm:text-2xl">{t('messaging.workflowTitle')}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">{t('messaging.workflowSubtitle')}</p>
      </header>

      <div className="flex flex-col gap-6 sm:gap-8 lg:gap-10">
        <Card className="flex flex-col gap-4 shadow-sm sm:gap-5">
          <StepHeading step={1} title={t('messaging.uploadTitle')} description={t('messaging.uploadDesc')} />
          <input
            {...csvFileRegistration}
            ref={(el) => {
              csvFileRegistration.ref(el);
              fileInputRef.current = el;
            }}
            type="file"
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="hidden"
            onChange={handleCsvChange}
          />
          <div className="flex flex-col gap-4 rounded-xl border border-dashed border-border bg-surface/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5">
            <div className="flex min-w-0 items-start gap-3 sm:items-center">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-muted sm:h-11 sm:w-11">
                <Upload className="h-5 w-5 sm:h-5 sm:w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-sm font-semibold text-text sm:text-base">{t('messaging.recipientList')}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted sm:text-sm">{t('messaging.recipientHint')}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="h-11 min-h-[44px] w-full shrink-0 touch-manipulation sm:h-auto sm:min-h-0 sm:w-auto"
              onClick={() => fileInputRef.current?.click()}
            >
              {t('messaging.chooseFile')}
            </Button>
          </div>
          {errors.csvFile && <p className="-mt-1 text-sm text-red-500 font-medium">{errors.csvFile.message}</p>}
          {csvMeta && (
            <div className="flex flex-col gap-2 rounded-lg border border-success/20 bg-success/10 px-3 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:py-2.5">
              <span className="min-w-0 text-sm text-text">
                <span className="font-bold text-success">{csvMeta.rows}</span> {t('messaging.rows')}
                <span className="text-muted"> · </span>
                <span className="break-all font-mono text-xs">{csvMeta.name}</span>
              </span>
              <Badge variant="success" className="w-fit shrink-0">
                {t('messaging.ready')}
              </Badge>
            </div>
          )}
        </Card>

        <Card className="flex flex-col gap-4 shadow-sm sm:gap-5">
          <StepHeading step={2} title={t('messaging.sendTitle')} description={t('messaging.sendDesc')} />
          <div className="space-y-3 sm:space-y-4">
            <label className="text-xs font-bold uppercase tracking-wider text-muted">{t('messaging.variables')}</label>
            <div className="flex flex-wrap gap-2">
              {['{Name}', '{Date}', '{Time}'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    const nextValue = `${template}${template ? ' ' : ''}${tag}`;
                    setValue('template', nextValue, { shouldValidate: true });
                    clearErrors('template');
                  }}
                  className="min-h-[44px] touch-manipulation rounded-lg border border-border bg-surface px-3 py-2.5 text-xs font-bold transition-colors hover:bg-white active:bg-white sm:min-h-0 sm:px-2.5 sm:py-1.5"
                >
                  {tag}
                </button>
              ))}
            </div>
            <textarea
              className={`min-h-[11rem] w-full resize-y rounded-xl border bg-surface p-3 text-base font-medium leading-relaxed text-text touch-manipulation focus:outline-none focus:ring-2 sm:min-h-[140px] sm:p-4 sm:text-sm ${
                errors.template
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500/40'
                  : 'border-border focus:border-primary focus:ring-primary/40'
              }`}
              value={template}
              {...register('template', {
                validate: (value) => {
                  if (!value?.trim()) return t('messaging.errTemplateRequired');
                  if (value.length > 160) return t('messaging.errTemplateMax');
                  return true;
                },
                onChange: () => clearErrors('template'),
              })}
              autoComplete="off"
              spellCheck="false"
            />
            {errors.template && <p className="-mt-1 text-sm text-red-500 font-medium">{errors.template.message}</p>}
            <div className="flex justify-end text-[10px] font-bold uppercase tracking-wider text-muted sm:text-[11px]">
              {template.length} / 160
            </div>
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:flex-wrap sm:gap-3 sm:pt-4">
            <Button
              variant="outline"
              onClick={handleTest}
              disabled={isBulkSending}
              className="h-11 min-h-[44px] w-full touch-manipulation gap-2 sm:h-auto sm:min-h-0 sm:w-auto sm:flex-1 md:flex-initial"
            >
              <TestTube className="h-[18px] w-[18px] shrink-0" aria-hidden /> {t('messaging.sendTest')}
            </Button>
            <Button
              variant="accent"
              onClick={handleBulk}
              disabled={isBulkSending}
              className="h-11 min-h-[44px] w-full touch-manipulation gap-2 sm:h-auto sm:min-h-0 sm:w-auto sm:flex-1 md:flex-initial disabled:opacity-70"
            >
              <Send className={`h-[18px] w-[18px] shrink-0 ${isBulkSending ? 'animate-pulse' : ''}`} aria-hidden />
              {isBulkSending ? 'Sending...' : t('messaging.sendBulk')}
            </Button>
          </div>
          {isBulkSending && (
            <div className="mt-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-3">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-primary">
                <span>{bulkProgressLabel || 'Sending...'}</span>
                <span>{bulkProgress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/70">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
                  style={{ width: `${bulkProgress}%` }}
                />
              </div>
            </div>
          )}
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2 lg:items-stretch lg:gap-6 xl:gap-8">
          <Card className="flex min-h-0 flex-col overflow-hidden !p-0 shadow-sm">
            <div className="flex flex-col gap-3 border-b border-border bg-surface/40 p-4 sm:flex-row sm:items-start sm:gap-4 sm:p-5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-primary/25 bg-white text-sm font-bold text-primary sm:h-10 sm:w-10"
                aria-hidden
              >
                3
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-bold leading-snug text-text sm:text-base">{t('messaging.captureTitle')}</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted sm:mt-0.5 sm:text-xs">{t('messaging.captureDesc')}</p>
              </div>
            </div>
            <TableScrollRegion>
              <Table data={capturedReplies} columns={captureColumns} className="border-none shadow-none rounded-none w-full" />
            </TableScrollRegion>
          </Card>

          <Card className="flex min-h-0 flex-col overflow-hidden !p-0 shadow-sm">
            <div className="flex flex-col gap-3 border-b border-border bg-surface/40 p-4 sm:flex-row sm:items-start sm:gap-4 sm:p-5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-primary/25 bg-white text-sm font-bold text-primary sm:h-10 sm:w-10"
                aria-hidden
              >
                4
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-bold leading-snug text-text sm:text-base">{t('messaging.storeTitle')}</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted sm:mt-0.5 sm:text-xs">{t('messaging.storeDesc')}</p>
              </div>
            </div>
            <TableScrollRegion>
              <Table data={messageLogs} columns={logColumns} className="border-none shadow-none rounded-none w-full" />
            </TableScrollRegion>
          </Card>
        </div>
      </div>
    </div>
  );
}
