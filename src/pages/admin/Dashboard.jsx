import React, { useState, useEffect, useMemo } from 'react';
import Card from '../../components/ui/Card';
import { Users, UserCheck, Focus, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useLanguage } from '../../i18n/LanguageContext';
import { listPatients } from '../../api/patients';
import { listVisits } from '../../api/visits';
import { getMessageLogs } from '../../api/messaging';
import { getVisitFrequency, getReportLogs } from '../../api/reports';

const ATTENDANCE_COLORS = {
  confirmed: '#97B134',
  cancelled: '#EF9224',
  noResponse: '#94a3b8',
};

function startOfTodayIso() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.toISOString();
}

function sevenDaysAgoIso() {
  const now = new Date();
  now.setDate(now.getDate() - 7);
  return now.toISOString();
}

function dayLabelFromDate(dateText, t) {
  const date = new Date(`${dateText}T00:00:00`);
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const key = labels[date.getDay()] || 'Mon';
  return t(`adminDashboard.days.${key}`);
}

export default function Dashboard() {
  const { t } = useLanguage();
  const [metrics, setMetrics] = useState({ patients: 0, daily: 0, rate: 0, messages: 0 });
  const [visitTrendsData, setVisitTrendsData] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        const todayStart = startOfTodayIso();
        const weekStart = sevenDaysAgoIso();
        const [
          patientsResponse,
          dailyVisitsResponse,
          visitFrequencyResponse,
          reportLogsResponse,
          messageLogsResponse,
        ] = await Promise.all([
          listPatients({ page: 1, page_size: 1 }),
          listVisits({ page: 1, page_size: 1, since: todayStart }),
          getVisitFrequency(7),
          getReportLogs({ page: 1, page_size: 200 }),
          getMessageLogs({ page: 1, page_size: 200 }),
        ]);

        if (!isMounted) return;

        const frequencyPoints = (visitFrequencyResponse?.points || []).map((point) => ({
          name: dayLabelFromDate(point.date, t),
          visits: point.count,
        }));

        const visitLogs = (reportLogsResponse?.items || []).filter((row) => {
          const ts = new Date(row.timestamp).getTime();
          return Number.isFinite(ts) && ts >= new Date(weekStart).getTime();
        });

        const recognized = visitLogs.filter((row) => Number(row.confidence_score) > 0).length;
        const recognitionRate = visitLogs.length ? Math.round((recognized / visitLogs.length) * 100) : 0;

        const logsByStatus = { delivered: 0, failed: 0, no_response: 0 };
        (messageLogsResponse?.items || []).forEach((log) => {
          const sentAt = log?.sent_at ? new Date(log.sent_at).getTime() : Number.NaN;
          if (!Number.isFinite(sentAt) || sentAt < new Date(weekStart).getTime()) return;
          const status = String(log.status || '').toLowerCase();
          if (status in logsByStatus) logsByStatus[status] += 1;
        });

        const nextAttendance = [
          {
            name: t('adminDashboard.confirmed'),
            value: logsByStatus.delivered,
            color: ATTENDANCE_COLORS.confirmed,
          },
          {
            name: t('adminDashboard.cancelled'),
            value: logsByStatus.failed,
            color: ATTENDANCE_COLORS.cancelled,
          },
          {
            name: t('adminDashboard.noResponse'),
            value: logsByStatus.no_response,
            color: ATTENDANCE_COLORS.noResponse,
          },
        ];

        setMetrics({
          patients: patientsResponse?.total || 0,
          daily: dailyVisitsResponse?.total || 0,
          rate: recognitionRate,
          messages: logsByStatus.delivered + logsByStatus.failed + logsByStatus.no_response,
        });
        setVisitTrendsData(frequencyPoints);
        setAttendanceData(nextAttendance);
      } catch (error) {
        if (!isMounted) return;
        setMetrics({ patients: 0, daily: 0, rate: 0, messages: 0 });
        setVisitTrendsData([]);
        setAttendanceData([
          { name: t('adminDashboard.confirmed'), value: 0, color: ATTENDANCE_COLORS.confirmed },
          { name: t('adminDashboard.cancelled'), value: 0, color: ATTENDANCE_COLORS.cancelled },
          { name: t('adminDashboard.noResponse'), value: 0, color: ATTENDANCE_COLORS.noResponse },
        ]);
      }
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [t]);

  const attendancePercent = useMemo(() => {
    const total = attendanceData.reduce((sum, item) => sum + item.value, 0);
    const delivered = attendanceData.find((item) => item.name === t('adminDashboard.confirmed'))?.value || 0;
    if (!total) return 0;
    return Math.round((delivered / total) * 100);
  }, [attendanceData, t]);

  const hasAttendanceData = useMemo(
    () => attendanceData.some((item) => item.value > 0),
    [attendanceData]
  );

  const chartAttendanceData = useMemo(() => {
    if (hasAttendanceData) return attendanceData;
    return [{ name: t('adminDashboard.noResponse'), value: 1, color: '#e2e8f0' }];
  }, [attendanceData, hasAttendanceData, t]);

  const cardData = useMemo(
    () => [
      {
        key: 'patients',
        title: t('adminDashboard.totalEnrolled'),
        value: metrics.patients,
        icon: Users,
        accentColor: '#2974B7',
        iconClassName: 'p-3 bg-primary/10 rounded-xl text-primary',
      },
      {
        key: 'daily',
        title: t('adminDashboard.dailyVisits'),
        value: metrics.daily,
        icon: UserCheck,
        accentColor: '#97B134',
        iconClassName: 'p-3 bg-success/10 rounded-xl text-success',
      },
      {
        key: 'rate',
        title: t('adminDashboard.recognitionRate'),
        value: `${metrics.rate}%`,
        icon: Focus,
        accentColor: '#EF9224',
        iconClassName: 'p-3 bg-accent/10 rounded-xl text-accent',
      },
      {
        key: 'messages',
        title: t('adminDashboard.messagesWeek'),
        value: metrics.messages,
        icon: MessageSquare,
        accentColor: '#64748B',
        iconClassName: 'p-3 bg-muted/10 rounded-xl text-muted',
      },
    ],
    [metrics, t]
  );

  return (
    <div className="flex flex-col gap-6">
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6"
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: { opacity: 1, transition: { staggerChildren: 0.1 } },
        }}
      >
        {cardData.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.key} animate accentColor={item.accentColor}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-muted text-sm font-bold uppercase tracking-wider">{item.title}</p>
                  <h3 className="text-4xl font-bold text-primary mt-2">{item.value}</h3>
                </div>
                <div className={item.iconClassName}>
                  <Icon size={24} />
                </div>
              </div>
            </Card>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
        <Card animate className="flex flex-col h-[400px]">
          <h3 className="text-lg font-bold text-text mb-6">{t('adminDashboard.visitTrends')}</h3>
          <div className="flex-1 min-h-[50px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={visitTrendsData} margin={{ top: 5, right: 30, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <RechartsTooltip
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line
                  type="monotone"
                  dataKey="visits"
                  stroke="#2974B7"
                  strokeWidth={3}
                  dot={{ fill: 'white', stroke: '#EF9224', strokeWidth: 2, r: 6 }}
                  activeDot={{ r: 8, fill: '#EF9224', stroke: 'white' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card animate className="flex flex-col h-[400px]">
          <h3 className="text-lg font-bold text-text mb-2">{t('adminDashboard.attendanceRate')}</h3>
          <div className="flex-1 min-h-[50px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartAttendanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {chartAttendanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8 text-center">
              <span className="text-3xl font-bold text-text">{attendancePercent}%</span>
              <span className="text-[10px] text-muted font-bold uppercase tracking-wider">{t('adminDashboard.confirmed')}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
