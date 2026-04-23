import React, { useState, useMemo } from 'react';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Drawer from '../../components/ui/Drawer';
import Badge from '../../components/ui/Badge';
import { Search } from 'lucide-react';
import { mockPatients } from '../../utils/mockData';
import { useLanguage } from '../../i18n/LanguageContext';

export default function SearchPatient() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const filteredPatients = useMemo(() => {
    if (!debouncedTerm) return mockPatients;
    const lower = debouncedTerm.toLowerCase();
    const normalizedQueryPhone = debouncedTerm.replace(/\D/g, '');

    return mockPatients.filter((p) => {
      const nameMatch = p.name.toLowerCase().includes(lower);
      const rutMatch = p.rut.includes(lower);
      const rawPhoneMatch = p.phone.includes(lower);
      const normalizedPhoneMatch = normalizedQueryPhone
        ? p.phone.replace(/\D/g, '').includes(normalizedQueryPhone)
        : false;

      return nameMatch || rutMatch || rawPhoneMatch || normalizedPhoneMatch;
    });
  }, [debouncedTerm]);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: t('searchPatient.colName'),
        cell: (info) => <span className="font-bold">{info.getValue()}</span>,
      },
      {
        accessorKey: 'rut',
        header: t('searchPatient.colRut'),
        cell: (info) => <span className="font-mono text-muted text-sm">{info.getValue()}</span>,
      },
      {
        accessorKey: 'phone',
        header: t('searchPatient.colPhone'),
        cell: (info) => <span className="text-muted text-sm">{info.getValue()}</span>,
      },
      {
        accessorKey: 'lastVisit',
        header: t('searchPatient.colLastVisit'),
        cell: (info) => <span className="font-mono text-sm">{info.getValue().split(' ')[0]}</span>,
      },
      {
        id: 'actions',
        header: t('searchPatient.colActions'),
        cell: () => (
          <span className="text-primary font-bold text-xs uppercase tracking-wider hover:underline">{t('searchPatient.viewDetails')}</span>
        ),
      },
    ],
    [t]
  );

  const consentLabel = (status) => {
    if (status === 'Signed') return t('searchPatient.signed');
    if (status === 'Pending') return t('searchPatient.pending');
    return status;
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <Card className="!p-4 sm:!p-6 flex items-center gap-4 sticky top-0 z-10">
        <div className="bg-surface p-3 rounded-xl text-primary">
          <Search size={20} />
        </div>
        <div className="flex-1">
          <input
            autoFocus
            type="text"
            placeholder={t('searchPatient.placeholder')}
            className="w-full bg-transparent border-none focus:outline-none text-xl lg:text-2xl font-bold text-text placeholder-muted placeholder:font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </Card>

      <div className="flex-1">
        <Table data={filteredPatients} columns={columns} onRowClick={(row) => setSelectedPatient(row)} />
      </div>

      <Drawer isOpen={selectedPatient !== null} onClose={() => setSelectedPatient(null)} title={t('searchPatient.drawerTitle')}>
        {selectedPatient && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col items-center justify-center bg-surface p-6 rounded-2xl border border-border">
              <img src={selectedPatient.photoUrl} alt="" className="w-32 h-32 rounded-full border-4 border-white shadow-sm mb-4" />
              <Badge variant={selectedPatient.consentStatus === 'Signed' ? 'success' : 'warning'}>
                {t('searchPatient.consent')}: {consentLabel(selectedPatient.consentStatus)}
              </Badge>
              <h2 className="text-2xl font-bold mt-4 text-center">{selectedPatient.name}</h2>
              <p className="font-mono text-muted">{selectedPatient.rut}</p>
            </div>

            <div className="flex flex-col gap-4">
              <h3 className="text-lg font-bold border-b border-border pb-2">{t('searchPatient.personalInfo')}</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-muted uppercase">{t('searchPatient.phoneNumber')}</span>
                  <span className="font-medium">{selectedPatient.phone}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-muted uppercase">{t('searchPatient.colLastVisit')}</span>
                  <span className="font-medium font-mono">{selectedPatient.lastVisit}</span>
                </div>
                <div className="flex flex-col gap-1 col-span-2">
                  <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.address')}</span>
                  <span className="font-medium">{selectedPatient.address}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4 mt-2">
              <h3 className="text-lg font-bold border-b border-border pb-2">{t('searchPatient.visitHistory')}</h3>
              <div className="flex flex-col gap-3 relative before:absolute before:inset-y-0 before:left-2.5 before:w-px before:bg-border">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex gap-4 relative">
                    <div className="w-5 h-5 rounded-full bg-primary border-4 border-white shadow-sm z-10 shrink-0"></div>
                    <div className="flex flex-col bg-surface p-3 rounded-xl flex-1 border border-border">
                      <span className="font-bold text-sm">
                        {t('searchPatient.routine')} {i % 2 + 1}
                      </span>
                      <span className="text-xs font-mono text-muted mt-1">
                        2026-03-{20 - i} 10:{40 - i}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
