import React, { useRef, useState, useMemo, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { Upload, Send, TestTube } from 'lucide-react';
import { mockMessageLogs } from '../../utils/mockData';
import toast from 'react-hot-toast';
import { useLanguage } from '../../i18n/LanguageContext';
import { cn } from '../../utils/cn';

const mockCapturedReplies = [
  { id: 'r-1', recipient: 'Alejandro Silva', reply: '1', channel: 'SMS', capturedAt: '2025-03-25 09:14' },
  { id: 'r-2', recipient: 'Camila Miranda', reply: '1', channel: 'WhatsApp', capturedAt: '2025-03-25 09:18' },
  { id: 'r-3', recipient: 'Diego Reyes', reply: '2', channel: 'SMS', capturedAt: '2025-03-25 09:22' },
  { id: 'r-4', recipient: 'Valentina Castro', reply: '1', channel: 'WhatsApp', capturedAt: '2025-03-25 09:31' },
];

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
  const csvFileRegistration = register('csvFile', {
    validate: (file) => {
      if (!file) return t('messaging.errCsvRequired');
      if (!String(file.name || '').toLowerCase().endsWith('.csv')) return t('messaging.errCsvInvalid');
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
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('csvFile', { type: 'manual', message: t('messaging.errCsvInvalid') });
      return;
    }
    clearErrors('csvFile');
    setCsvMeta({ name: file.name, rows: 120 });
    toast.success(`${t('messaging.toastCsvLoaded')} ${file.name}`);
  };

  const handleTest = () => {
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
    toast.success(t('messaging.toastTestSent'));
  };

  const handleBulk = () => {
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
    clearErrors('csvFile');
    toast.success(t('messaging.toastBulk', { n: csvMeta.rows }));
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
            accept=".csv,text/csv"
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
              className="h-11 min-h-[44px] w-full touch-manipulation gap-2 sm:h-auto sm:min-h-0 sm:w-auto sm:flex-1 md:flex-initial"
            >
              <TestTube className="h-[18px] w-[18px] shrink-0" aria-hidden /> {t('messaging.sendTest')}
            </Button>
            <Button
              variant="accent"
              onClick={handleBulk}
              className="h-11 min-h-[44px] w-full touch-manipulation gap-2 sm:h-auto sm:min-h-0 sm:w-auto sm:flex-1 md:flex-initial"
            >
              <Send className="h-[18px] w-[18px] shrink-0" aria-hidden /> {t('messaging.sendBulk')}
            </Button>
          </div>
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
              <Table data={mockCapturedReplies} columns={captureColumns} className="border-none shadow-none rounded-none w-full" />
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
              <Table data={mockMessageLogs} columns={logColumns} className="border-none shadow-none rounded-none w-full" />
            </TableScrollRegion>
          </Card>
        </div>
      </div>
    </div>
  );
}
