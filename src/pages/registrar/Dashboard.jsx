import React, { useEffect, useState } from 'react';
import Card from '../../components/ui/Card';
import { Users, UserCheck, AlertCircle } from 'lucide-react';
import { mockPatients, mockVisits } from '../../utils/mockData';
import { motion } from 'framer-motion';
import { useLanguage } from '../../i18n/LanguageContext';

export default function Dashboard() {
  const { t } = useLanguage();
  const [counts, setCounts] = useState({ patients: 0, visits: 0, alerts: 0 });

  useEffect(() => {
    let interval = setInterval(() => {
      setCounts((prev) => {
        if (prev.patients >= mockPatients.length) {
          clearInterval(interval);
          return { patients: mockPatients.length, visits: mockVisits.length, alerts: 3 };
        }
        return {
          patients: prev.patients + 1,
          visits: Math.min(prev.visits + 3, mockVisits.length),
          alerts: 3,
        };
      });
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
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
              <p className="text-muted text-sm font-bold uppercase tracking-wider">{t('regDashboard.totalRegistered')}</p>
              <h3 className="text-4xl font-bold text-primary mt-2">{counts.patients}</h3>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl text-primary">
              <Users size={24} />
            </div>
          </div>
        </Card>

        <Card animate accentColor="#97B134">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted text-sm font-bold uppercase tracking-wider">{t('regDashboard.todayVisits')}</p>
              <h3 className="text-4xl font-bold text-primary mt-2">{counts.visits}</h3>
            </div>
            <div className="p-3 bg-success/10 rounded-xl text-success">
              <UserCheck size={24} />
            </div>
          </div>
        </Card>

        <Card animate accentColor="#EF9224">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted text-sm font-bold uppercase tracking-wider">{t('regDashboard.activeAlerts')}</p>
              <h3 className="text-4xl font-bold text-primary mt-2">{counts.alerts}</h3>
            </div>
            <div className="p-3 bg-accent/10 rounded-xl text-accent">
              <AlertCircle size={24} />
            </div>
          </div>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
        <Card animate className="flex flex-col">
          <h3 className="text-xl font-bold text-text mb-4">{t('regDashboard.newToday')}</h3>
          <div className="flex flex-col gap-2">
            {mockPatients.slice(0, 8).map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface transition-colors cursor-pointer border border-transparent hover:border-border"
              >
                <img src={p.photoUrl} alt="" className="w-10 h-10 rounded-full bg-border" />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-text">{p.name}</span>
                  <span className="text-xs text-muted font-mono mt-0.5">{p.rut}</span>
                </div>
                <div className="ml-auto text-xs text-muted font-mono">{p.lastVisit.split(' ')[1]}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card animate className="flex flex-col">
          <h3 className="text-xl font-bold text-text mb-4">{t('regDashboard.recognizedToday')}</h3>
          <div className="flex flex-col gap-2">
            {mockVisits.slice(0, 8).map((v) => (
              <div
                key={v.id}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface transition-colors cursor-pointer border border-transparent hover:border-border"
              >
                <div className="relative">
                  <img src={v.patientPhoto} alt="" className="w-10 h-10 rounded-full bg-border" />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-success border-2 border-white rounded-full"></span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-text">{v.patientName}</span>
                  <span className="text-xs text-muted font-mono mt-0.5">
                    {v.timestamp.split(' ')[1]} — {v.camera}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
