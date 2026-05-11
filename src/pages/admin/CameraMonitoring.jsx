import React, { useState, useEffect, useMemo } from 'react';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Camera, CheckCircle, Video } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { listCameras } from '../../api/cameras';
import { listVisits } from '../../api/visits';

export default function CameraMonitoring() {
  const { t } = useLanguage();
  const [logs, setLogs] = useState([]);
  const [cameras, setCameras] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [cameraItems, visitResponse] = await Promise.all([
          listCameras(),
          listVisits({ page: 1, page_size: 20 }),
        ]);
        if (!active) return;
        setCameras(cameraItems || []);
        const mappedLogs = (visitResponse.items || []).map((v) => ({
          id: v.id,
          timestamp: new Date(v.timestamp).toLocaleString(),
          camera: `#${v.camera_id}`,
          patientName: v.user_id ? `User ${String(v.user_id).slice(0, 8)}` : 'Unknown',
          patientPhoto: `https://ui-avatars.com/api/?name=${encodeURIComponent(v.user_id ? 'Known User' : 'Unknown')}&background=2974B7&color=fff`,
          confidence: v.confidence_score != null ? `${Math.round(v.confidence_score * 100)}%` : 'N/A',
          confidenceValue: v.confidence_score != null ? Number(v.confidence_score) : 0,
        }));
        setLogs(mappedLogs);
      } catch (error) {
        toast.error(error?.message || 'Failed to load monitoring data');
      }
    };
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'timestamp',
        header: t('cameras.colTime'),
        cell: (info) => <span className="font-mono text-sm">{info.getValue().split(' ')[1]}</span>,
      },
      {
        accessorKey: 'camera',
        header: t('cameras.colCamera'),
        cell: (info) => <span className="font-medium text-sm text-muted">{info.getValue()}</span>,
      },
      {
        id: 'person',
        header: t('cameras.colPerson'),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <img src={row.original.patientPhoto} alt="" className="w-8 h-8 rounded-full border border-border" />
            <span className="font-bold">{row.original.patientName}</span>
          </div>
        ),
      },
      {
        accessorKey: 'confidence',
        header: t('cameras.colMatchConfidence'),
        cell: (info) => (
          <span className="text-success font-bold font-mono bg-success/10 px-2.5 py-1 rounded-md border border-success/20">
            {info.getValue()}
          </span>
        ),
      },
    ],
    [t]
  );

  const labels = useMemo(() => {
    if (!cameras.length) {
      return [
        { num: 1, place: t('cameras.mainEntrance') },
        { num: 2, place: t('cameras.secondary') },
      ];
    }
    return cameras.slice(0, 2).map((c, idx) => ({
      num: c.id ?? idx + 1,
      place: c.location_zone || c.camera_name || `Camera ${idx + 1}`,
    }));
  }, [t, cameras]);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {labels.map(({ num, place }) => (
          <Card key={num} className="flex flex-col gap-4 overflow-hidden relative">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Video size={18} className="text-muted" />
                <h3 className="font-bold text-text">
                  {t('cameras.camera')} {num} — {place}
                </h3>
              </div>
              <Badge variant="success" className="animate-pulse gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-success"></span> {t('cameras.active')}
              </Badge>
            </div>

            <div className="aspect-video bg-[#1A2333] rounded-xl relative overflow-hidden flex items-center justify-center border border-[#1A2333]">
              <Camera size={48} className="text-white/10" />
              <motion.div
                className="absolute left-0 right-0 h-1 bg-success/50 shadow-[0_0_15px_rgba(151,177,52,0.8)] z-10"
                animate={{ top: ['0%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear', repeatType: 'reverse' }}
              />
              <div className="absolute top-4 left-4 flex flex-col gap-1">
                <Badge className="bg-black/50 border-white/10 text-white backdrop-blur-md">{t('cameras.liveRec')}</Badge>
                <span className="text-white/70 font-mono text-[10px] uppercase font-bold tracking-wider mt-1 px-1">
                  {t('cameras.fps')}
                </span>
              </div>
            </div>

            <div className="bg-surface rounded-xl p-4 flex items-center gap-4 border border-border">
              <CheckCircle size={28} className="text-success shrink-0" />
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-sm font-bold truncate">{t('cameras.lastDetection')}</span>
                <span className="text-xs text-muted font-medium truncate mt-0.5">
                  {logs[0]?.patientName} —{' '}
                  <span className="font-mono">{logs[0]?.timestamp?.split?.(' ')?.[1] ?? '——'}</span>
                </span>
              </div>
              <div className="w-[100px] shrink-0 flex flex-col gap-1.5 border-l border-border pl-4">
                <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider text-muted">
                  <span>{t('cameras.confidence')}</span>
                  <span className="text-success font-mono">{logs[0]?.confidence || 'N/A'}</span>
                </div>
                <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                  <motion.div
                    key={logs[0]?.id}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, Math.max(0, (logs[0]?.confidenceValue || 0) * 100))}%` }}
                    className="h-full bg-success"
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="!p-0 overflow-hidden">
        <div className="p-5 border-b border-border bg-surface flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-accent animate-pulse"></div>
          <h3 className="text-lg font-bold text-text">{t('cameras.realtimeLog')}</h3>
        </div>
        <Table data={logs} columns={columns} className="border-none shadow-none rounded-none w-full" />
      </Card>
    </div>
  );
}
