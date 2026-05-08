import React, { useEffect, useState } from 'react';
import Card from '../../components/ui/Card';
import { Users, UserCheck, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../i18n/LanguageContext';
import toast from 'react-hot-toast';
import { listPatients } from '../../api/patients';
import { listVisits } from '../../api/visits';

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const formatTime = (value) => {
  if (!value) return '--:--';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const isToday = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return date >= startOfToday();
};

export default function Dashboard() {
  const { t } = useLanguage();
  const [counts, setCounts] = useState({ patients: 0, visits: 0, alerts: 0 });
  const [newPatients, setNewPatients] = useState([]);
  const [recognizedToday, setRecognizedToday] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [patientsResp, visitsResp] = await Promise.all([
          listPatients({ page: 1, page_size: 100 }),
          listVisits({ page: 1, page_size: 200, since: startOfToday().toISOString() }),
        ]);

        if (!active) return;

        const patients = patientsResp?.items || [];
        const visits = visitsResp?.items || [];

        const patientById = new Map(patients.map((p) => [String(p.id), p]));
        const createdToday = patients
          .filter((p) => isToday(p.created_at))
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 8)
          .map((p) => ({
            id: p.id,
            name: p.full_name,
            rut: p.rut || '-',
            time: formatTime(p.created_at),
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(p.full_name)}&background=2974B7&color=fff`,
          }));

        const recognized = visits
          .filter((v) => v.user_id)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          .slice(0, 8)
          .map((v) => {
            const patient = patientById.get(String(v.user_id));
            const name = patient?.full_name || `Patient ${String(v.user_id).slice(0, 8)}`;
            return {
              id: v.id,
              name,
              camera: `Camera ${v.camera_id}`,
              time: formatTime(v.timestamp),
              avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0ea5e9&color=fff`,
            };
          });

        setCounts({
          patients: patientsResp?.total || patients.length,
          visits: visitsResp?.total || visits.length,
          alerts: patients.filter((p) => !p.consent_given).length,
        });
        setNewPatients(createdToday);
        setRecognizedToday(recognized);
      } catch (error) {
        if (!active) return;
        setCounts({ patients: 0, visits: 0, alerts: 0 });
        setNewPatients([]);
        setRecognizedToday([]);
        toast.error(error?.message || 'Failed to load registrar dashboard');
      }
    };

    load();
    return () => {
      active = false;
    };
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
            {newPatients.length === 0 && <div className="text-sm text-muted p-3">No records yet.</div>}
            {newPatients.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface transition-colors border border-transparent hover:border-border"
              >
                <img src={p.avatar} alt="" className="w-10 h-10 rounded-full bg-border" />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-text">{p.name}</span>
                  <span className="text-xs text-muted font-mono mt-0.5">{p.rut}</span>
                </div>
                <div className="ml-auto text-xs text-muted font-mono">{p.time}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card animate className="flex flex-col">
          <h3 className="text-xl font-bold text-text mb-4">{t('regDashboard.recognizedToday')}</h3>
          <div className="flex flex-col gap-2">
            {recognizedToday.length === 0 && <div className="text-sm text-muted p-3">No records yet.</div>}
            {recognizedToday.map((v) => (
              <div
                key={v.id}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface transition-colors border border-transparent hover:border-border"
              >
                <div className="relative">
                  <img src={v.avatar} alt="" className="w-10 h-10 rounded-full bg-border" />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-success border-2 border-white rounded-full"></span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-text">{v.name}</span>
                  <span className="text-xs text-muted font-mono mt-0.5">
                    {v.time} — {v.camera}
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
