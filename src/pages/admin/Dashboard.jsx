import React, { useState, useEffect, useMemo } from 'react';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Drawer from '../../components/ui/Drawer';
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
import { getPatientPhotoUrl, listPatients } from '../../api/patients';
import { listVisits } from '../../api/visits';
import { listAppointments } from '../../api/appointments';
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
  const [patientRows, setPatientRows] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedPatientPhoto, setSelectedPatientPhoto] = useState(null);
  const [appointmentAnalytics, setAppointmentAnalytics] = useState({
    pending: 0,
    missed: 0,
    confirmations: 0,
    actualAttendance: 0,
    noShows: 0,
    statusBreakdown: { pending: 0, reminded: 0, confirmed: 0, cancelled: 0 },
  });

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        const todayStart = startOfTodayIso();
        const weekStart = sevenDaysAgoIso();
        const [
          patientsResponse,
          dailyVisitsResponse,
          appointmentsResponse,
          visitFrequencyResponse,
          reportLogsResponse,
          messageLogsResponse,
        ] = await Promise.all([
          listPatients({ page: 1, page_size: 100 }),
          listVisits({ page: 1, page_size: 1, since: todayStart }),
          listAppointments(),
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

        const now = new Date();
        const statusBreakdown = { pending: 0, reminded: 0, confirmed: 0, cancelled: 0 };
        let missed = 0;
        let noShows = 0;
        (appointmentsResponse || []).forEach((appointment) => {
          const status = String(appointment?.status || '').toLowerCase();
          if (status in statusBreakdown) statusBreakdown[status] += 1;
          const apptDate = appointment?.date || '';
          const apptTime = appointment?.time || '00:00:00';
          const dt = new Date(`${apptDate}T${String(apptTime).slice(0, 8)}`);
          const isPast = Number.isFinite(dt.getTime()) && dt < now;
          if (isPast && (status === 'pending' || status === 'reminded')) {
            missed += 1;
          }
          if (isPast && status === 'pending') {
            noShows += 1;
          }
        });

        setMetrics({
          patients: patientsResponse?.total || 0,
          daily: dailyVisitsResponse?.total || 0,
          rate: recognitionRate,
          messages: logsByStatus.delivered + logsByStatus.failed + logsByStatus.no_response,
        });
        setPatientRows(
          (patientsResponse?.items || []).map((p) => ({
            id: p.id,
            clinicalId: p.clinical_id || '-',
            fullName: p.full_name || '-',
            rut: p.rut || '-',
            phone: p.phone || '-',
            email: p.email || '-',
            gender: p.gender || '-',
            socialName: p.social_name || '-',
            birthDate: p.birth_date || '-',
            country: p.country_of_origin || '-',
            indigenous: p.indigenous_declaration || '-',
            maritalStatus: p.marital_status || '-',
            spouseName: p.spouse_name || '-',
            healthPrevision: p.health_prevision || '-',
            prais: p.prais || '-',
            educationLevel: p.education_level || '-',
            occupation: p.occupation || '-',
            fatherName: p.father_name || '-',
            motherName: p.mother_name || '-',
            representativeRun: p.representative_run || '-',
            representativeName: p.representative_name || '-',
            domicilio: p.domicilio || '-',
            comuna: p.comuna || '-',
          }))
        );
        setAppointmentAnalytics({
          pending: statusBreakdown.pending,
          missed,
          confirmations: statusBreakdown.confirmed,
          actualAttendance: dailyVisitsResponse?.total || 0,
          noShows,
          statusBreakdown,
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
        setPatientRows([]);
        setAppointmentAnalytics({
          pending: 0,
          missed: 0,
          confirmations: 0,
          actualAttendance: 0,
          noShows: 0,
          statusBreakdown: { pending: 0, reminded: 0, confirmed: 0, cancelled: 0 },
        });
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

  const patientColumns = useMemo(
    () => [
      {
        accessorKey: 'clinicalId',
        header: t('adminDashboard.colPatientId'),
        cell: (info) => <span className="font-mono text-muted text-xs">{info.getValue()}</span>,
      },
      {
        accessorKey: 'fullName',
        header: t('adminDashboard.colPatientName'),
        cell: (info) => <span className="font-bold">{info.getValue()}</span>,
      },
      {
        accessorKey: 'rut',
        header: t('adminDashboard.colPatientRut'),
        cell: (info) => <span className="font-mono text-muted text-sm">{info.getValue()}</span>,
      },
      {
        accessorKey: 'phone',
        header: t('adminDashboard.colPatientPhone'),
        cell: (info) => <span className="text-muted text-sm">{info.getValue()}</span>,
      },
      {
        accessorKey: 'email',
        header: t('adminDashboard.colPatientEmail'),
        cell: (info) => <span className="text-muted text-sm break-all">{info.getValue()}</span>,
      },
    ],
    [t]
  );

  useEffect(() => {
    let active = true;
    let objectUrl = null;
    const loadPhoto = async () => {
      if (!selectedPatient?.id) {
        setSelectedPatientPhoto(null);
        return;
      }
      const url = await getPatientPhotoUrl(selectedPatient.id);
      if (!active) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      objectUrl = url;
      setSelectedPatientPhoto(url);
    };
    loadPhoto();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [selectedPatient?.id]);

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

      <Card animate className="flex flex-col gap-4 mt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-text">{t('adminDashboard.registeredPatients')}</h3>
          <span className="text-xs uppercase tracking-wider font-bold text-muted">
            {patientRows.length} {t('adminDashboard.rows')}
          </span>
        </div>
        <Table data={patientRows} columns={patientColumns} onRowClick={(row) => setSelectedPatient(row)} />
      </Card>

      <Card animate className="flex flex-col gap-4 mt-2">
        <h3 className="text-lg font-bold text-text">{t('adminDashboard.appointmentAnalytics')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{t('adminDashboard.pendingAppointments')}</p>
            <p className="text-2xl font-bold text-text mt-1">{appointmentAnalytics.pending}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{t('adminDashboard.missedAppointments')}</p>
            <p className="text-2xl font-bold text-text mt-1">{appointmentAnalytics.missed}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{t('adminDashboard.confirmations')}</p>
            <p className="text-2xl font-bold text-text mt-1">{appointmentAnalytics.confirmations}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{t('adminDashboard.actualAttendance')}</p>
            <p className="text-2xl font-bold text-text mt-1">{appointmentAnalytics.actualAttendance}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{t('adminDashboard.noShows')}</p>
            <p className="text-2xl font-bold text-text mt-1">{appointmentAnalytics.noShows}</p>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4">
          <h4 className="text-sm font-bold text-text mb-3">{t('adminDashboard.appointmentStatus')}</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
            <div className="rounded-lg bg-surface px-3 py-2">
              <span className="text-muted text-xs uppercase font-bold tracking-wider">{t('adminDashboard.statusPending')}</span>
              <p className="font-bold text-text">{appointmentAnalytics.statusBreakdown.pending}</p>
            </div>
            <div className="rounded-lg bg-surface px-3 py-2">
              <span className="text-muted text-xs uppercase font-bold tracking-wider">{t('adminDashboard.statusReminded')}</span>
              <p className="font-bold text-text">{appointmentAnalytics.statusBreakdown.reminded}</p>
            </div>
            <div className="rounded-lg bg-surface px-3 py-2">
              <span className="text-muted text-xs uppercase font-bold tracking-wider">{t('adminDashboard.statusConfirmed')}</span>
              <p className="font-bold text-text">{appointmentAnalytics.statusBreakdown.confirmed}</p>
            </div>
            <div className="rounded-lg bg-surface px-3 py-2">
              <span className="text-muted text-xs uppercase font-bold tracking-wider">{t('adminDashboard.statusCancelled')}</span>
              <p className="font-bold text-text">{appointmentAnalytics.statusBreakdown.cancelled}</p>
            </div>
          </div>
        </div>
      </Card>

      <Drawer isOpen={selectedPatient !== null} onClose={() => setSelectedPatient(null)} title={t('searchPatient.drawerTitle')}>
        {selectedPatient && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4">
              <img
                src={
                  selectedPatientPhoto ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedPatient.fullName || 'Patient')}&background=2974B7&color=fff`
                }
                alt=""
                className="h-20 w-20 rounded-full border-2 border-white object-cover shadow-sm"
              />
              <div>
                <p className="text-lg font-bold text-text">{selectedPatient.fullName}</p>
                <p className="font-mono text-sm text-muted">{selectedPatient.clinicalId}</p>
                <p className="font-mono text-sm text-muted">{selectedPatient.rut}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                [t('adminDashboard.colPatientPhone'), selectedPatient.phone],
                [t('adminDashboard.colPatientEmail'), selectedPatient.email],
                [t('registerPatient.fieldGender'), selectedPatient.gender],
                [t('registerPatient.fieldSocialName'), selectedPatient.socialName],
                [t('registerPatient.fieldBirthDate'), selectedPatient.birthDate],
                [t('registerPatient.fieldCountryOfOrigin'), selectedPatient.country],
                [t('registerPatient.fieldIndigenousDeclaration'), selectedPatient.indigenous],
                [t('registerPatient.fieldMaritalStatus'), selectedPatient.maritalStatus],
                [t('registerPatient.fieldSpouseName'), selectedPatient.spouseName],
                [t('registerPatient.fieldHealthPrevision'), selectedPatient.healthPrevision],
                [t('registerPatient.fieldPrais'), selectedPatient.prais],
                [t('registerPatient.fieldEducationLevel'), selectedPatient.educationLevel],
                [t('registerPatient.fieldOccupation'), selectedPatient.occupation],
                [t('registerPatient.fieldFatherName'), selectedPatient.fatherName],
                [t('registerPatient.fieldMotherName'), selectedPatient.motherName],
                [t('registerPatient.fieldRepresentativeRun'), selectedPatient.representativeRun],
                [t('registerPatient.fieldRepresentativeName'), selectedPatient.representativeName],
                [t('registerPatient.fieldDomicilio'), selectedPatient.domicilio],
                [t('registerPatient.fieldComuna'), selectedPatient.comuna],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-lg border border-border bg-white p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{label}</p>
                  <p className="text-sm font-semibold text-text break-all">{value || '-'}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
