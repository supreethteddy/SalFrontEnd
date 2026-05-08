import React, { useState, useMemo, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Select from '../../components/ui/Select';
import { Download, Calendar } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';
import toast from 'react-hot-toast';
import { useLanguage } from '../../i18n/LanguageContext';
import { downloadReportCsv, getAttendance, getReportLogs, getVisitFrequency } from '../../api/reports';

export default function Reports() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('frequency');
  const [timeframe, setTimeframe] = useState('30');
  const [visitFreqData, setVisitFreqData] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [reportLogs, setReportLogs] = useState([]);

  useEffect(() => {
    const loadFrequency = async () => {
      try {
        const response = await getVisitFrequency(Number(timeframe));
        const mapped = (response.points || []).map((p) => ({
          name: p.date,
          count: p.count,
        }));
        setVisitFreqData(mapped);
      } catch (error) {
        toast.error(error?.message || 'Failed to load frequency report');
      }
    };
    loadFrequency();
  }, [timeframe]);

  useEffect(() => {
    const loadAttendance = async () => {
      try {
        const response = await getAttendance();
        const mapped = (response.items || []).map((x) => ({
          name: x.date,
          UniquePatients: x.unique_patients,
          TotalVisits: x.total_visits,
        }));
        setAttendanceData(mapped);
      } catch (error) {
        toast.error(error?.message || 'Failed to load attendance report');
      }
    };
    loadAttendance();
  }, []);

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const response = await getReportLogs({ page: 1, page_size: 100 });
        const mapped = (response.items || []).map((x) => ({
          timestamp: x.timestamp,
          camera: `#${x.camera_id}`,
          patientName: x.patient_id ? `User ${String(x.patient_id).slice(0, 8)}` : 'Unknown',
          status: x.confidence_score != null ? `${Math.round(x.confidence_score * 100)}%` : 'N/A',
        }));
        setReportLogs(mapped);
      } catch (error) {
        toast.error(error?.message || 'Failed to load report logs');
      }
    };
    loadLogs();
  }, []);

  const legendFormatter = (value) => {
    if (value === 'UniquePatients') return 'Unique Patients';
    if (value === 'TotalVisits') return 'Total Visits';
    return value;
  };

  const handleExport = async () => {
    try {
      const blob = await downloadReportCsv();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report_${activeTab}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error?.message || 'Export failed');
    }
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
                  <Bar dataKey="UniquePatients" fill="#97B134" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="TotalVisits" fill="#2974B7" radius={[6, 6, 0, 0]} />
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
              <Table data={reportLogs} columns={columns} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
