import React, { useState, useMemo } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Select from '../../components/ui/Select';
import { Download, Calendar } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { mockVisits } from '../../utils/mockData';
import { useLanguage } from '../../i18n/LanguageContext';

export default function Reports() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('frequency');
  const [timeframe, setTimeframe] = useState('30');

  const visitFreqData = useMemo(
    () => [
      { name: t('reports.days.Mon'), count: 45 },
      { name: t('reports.days.Tue'), count: 52 },
      { name: t('reports.days.Wed'), count: 38 },
      { name: t('reports.days.Thu'), count: 65 },
      { name: t('reports.days.Fri'), count: 48 },
      { name: t('reports.days.Sat'), count: 25 },
      { name: t('reports.days.Sun'), count: 12 },
    ],
    [t]
  );

  const attendanceData = useMemo(
    () => [
      { name: 'Week 1', Confirmed: 120, Cancelled: 15, NoResponse: 45 },
      { name: 'Week 2', Confirmed: 132, Cancelled: 10, NoResponse: 38 },
      { name: 'Week 3', Confirmed: 101, Cancelled: 22, NoResponse: 55 },
      { name: 'Week 4', Confirmed: 145, Cancelled: 8, NoResponse: 20 },
    ],
    []
  );

  const legendFormatter = (value) => {
    if (value === 'Confirmed') return t('reports.legendConfirmed');
    if (value === 'Cancelled') return t('reports.legendCancelled');
    if (value === 'NoResponse') return t('reports.legendNoResponse');
    return value;
  };

  const handleExport = () => {
    const blob = new Blob(['Mock CSV Data'], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${activeTab}.csv`;
    a.click();
  };

  const columns = useMemo(
    () => [
      { accessorKey: 'timestamp', header: t('reports.colTimestamp'), cell: (info) => <span className="font-mono">{info.getValue()}</span> },
      { accessorKey: 'camera', header: t('reports.colCamera'), cell: (info) => <span className="text-muted">{info.getValue()}</span> },
      { accessorKey: 'patientName', header: t('reports.colPerson'), cell: (info) => <span className="font-bold">{info.getValue()}</span> },
      {
        accessorKey: 'status',
        header: t('reports.colStatus'),
        cell: (info) => <span className="text-success font-bold bg-success/10 px-2 py-1 rounded">{info.getValue()}</span>,
      },
    ],
    [t]
  );

  const tabOptions = useMemo(
    () => [
      { value: 'frequency', label: t('reports.tabFrequency') },
      { value: 'attendance', label: t('reports.tabAttendance') },
      { value: 'logs', label: t('reports.tabLogs') },
    ],
    [t]
  );

  const timeframeOptions = useMemo(
    () => [
      { value: '7', label: t('reports.last7') },
      { value: '30', label: t('reports.last30') },
      { value: '90', label: t('reports.last90') },
      { value: '365', label: t('reports.last12Months') },
    ],
    [t]
  );

  return (
    <div className="flex flex-col gap-6 h-full">
      <Card className="!p-4 flex flex-col sm:flex-row items-center justify-between gap-4 overflow-visible">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="flex items-center gap-2 shrink-0 sm:w-48">
            <Calendar size={16} className="text-muted" />
            <Select value={timeframe} onChange={(val) => setTimeframe(val)} options={timeframeOptions} />
          </div>
          <div className="flex-1 sm:w-56">
            <Select value={activeTab} onChange={(val) => setActiveTab(val)} options={tabOptions} />
          </div>
        </div>
        <Button variant="success" onClick={handleExport} className="gap-2 w-full sm:w-auto">
          <Download size={16} /> {t('reports.exportCsv')}
        </Button>
      </Card>

      <div className="flex-1 bg-white rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
        {activeTab === 'frequency' && (
          <div className="p-6 flex flex-col h-[500px]">
            <h3 className="text-xl font-bold text-text mb-6">{t('reports.visitFrequency')}</h3>
            <div className="flex-1 min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={visitFreqData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} dy={10} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <RechartsTooltip cursor={{ fill: '#F5F7FA' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" fill="#2974B7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="p-6 flex flex-col h-[500px]">
            <h3 className="text-xl font-bold text-text mb-6">{t('reports.attendanceComparison')}</h3>
            <div className="flex-1 min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} dy={10} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <RechartsTooltip cursor={{ fill: '#F5F7FA' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend verticalAlign="top" height={36} iconType="circle" formatter={legendFormatter} />
                  <Bar dataKey="Confirmed" stackId="a" fill="#97B134" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Cancelled" stackId="a" fill="#EF9224" />
                  <Bar dataKey="NoResponse" stackId="a" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="flex flex-col h-full">
            <div className="p-6 border-b border-border bg-surface/30">
              <h3 className="text-xl font-bold text-text">{t('reports.rawLogs')}</h3>
            </div>
            <div className="flex-1 overflow-auto">
              <Table data={mockVisits} columns={columns} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
