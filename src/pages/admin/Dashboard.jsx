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

export default function Dashboard() {
  const { t } = useLanguage();
  const [metrics, setMetrics] = useState({ patients: 0, daily: 0, rate: 0, messages: 0 });

  const visitTrendsData = useMemo(
    () => [
      { name: t('adminDashboard.days.Mon'), visits: 40 },
      { name: t('adminDashboard.days.Tue'), visits: 30 },
      { name: t('adminDashboard.days.Wed'), visits: 45 },
      { name: t('adminDashboard.days.Thu'), visits: 50 },
      { name: t('adminDashboard.days.Fri'), visits: 60 },
      { name: t('adminDashboard.days.Sat'), visits: 20 },
      { name: t('adminDashboard.days.Sun'), visits: 10 },
    ],
    [t]
  );

  const attendanceData = useMemo(
    () => [
      { name: t('adminDashboard.confirmed'), value: 300, color: '#97B134' },
      { name: t('adminDashboard.cancelled'), value: 50, color: '#EF9224' },
      { name: t('adminDashboard.noResponse'), value: 100, color: '#94a3b8' },
    ],
    [t]
  );

  useEffect(() => {
    let interval = setInterval(() => {
      setMetrics((prev) => {
        if (prev.patients >= 1250) {
          clearInterval(interval);
          return { patients: 1250, daily: 45, rate: 88, messages: 430 };
        }
        return {
          patients: prev.patients + 25,
          daily: Math.min(prev.daily + 2, 45),
          rate: Math.min(prev.rate + 3, 88),
          messages: Math.min(prev.messages + 10, 430),
        };
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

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
        <Card animate accentColor="#2974B7">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted text-sm font-bold uppercase tracking-wider">{t('adminDashboard.totalEnrolled')}</p>
              <h3 className="text-4xl font-bold text-primary mt-2">{metrics.patients}</h3>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl text-primary">
              <Users size={24} />
            </div>
          </div>
        </Card>
        <Card animate accentColor="#97B134">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted text-sm font-bold uppercase tracking-wider">{t('adminDashboard.dailyVisits')}</p>
              <h3 className="text-4xl font-bold text-primary mt-2">{metrics.daily}</h3>
            </div>
            <div className="p-3 bg-success/10 rounded-xl text-success">
              <UserCheck size={24} />
            </div>
          </div>
        </Card>
        <Card animate accentColor="#EF9224">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted text-sm font-bold uppercase tracking-wider">{t('adminDashboard.recognitionRate')}</p>
              <h3 className="text-4xl font-bold text-primary mt-2">{metrics.rate}%</h3>
            </div>
            <div className="p-3 bg-accent/10 rounded-xl text-accent">
              <Focus size={24} />
            </div>
          </div>
        </Card>
        <Card animate accentColor="#64748B">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted text-sm font-bold uppercase tracking-wider">{t('adminDashboard.messagesWeek')}</p>
              <h3 className="text-4xl font-bold text-primary mt-2">{metrics.messages}</h3>
            </div>
            <div className="p-3 bg-muted/10 rounded-xl text-muted">
              <MessageSquare size={24} />
            </div>
          </div>
        </Card>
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
                  data={attendanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {attendanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8 text-center">
              <span className="text-3xl font-bold text-text">66%</span>
              <span className="text-[10px] text-muted font-bold uppercase tracking-wider">{t('adminDashboard.confirmed')}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
