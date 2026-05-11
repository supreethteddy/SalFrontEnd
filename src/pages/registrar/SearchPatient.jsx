import React, { useState, useMemo } from 'react';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Drawer from '../../components/ui/Drawer';
import Badge from '../../components/ui/Badge';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPatientPhotoUrl, listPatients } from '../../api/patients';

export default function SearchPatient() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patients, setPatients] = useState([]);
  const [rawPatients, setRawPatients] = useState([]);
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState(null);
  const [showMoreDetails, setShowMoreDetails] = useState(false);

  React.useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await listPatients({ page: 1, page_size: 100 });
        if (!active) return;
        const items = response.items || [];
        setRawPatients(items);
        const mapped = items.map((p) => ({
          id: p.id,
          clinicalId: p.clinical_id || '-',
          name: p.full_name,
          rut: p.rut || '-',
          phone: p.phone || '-',
          address: p.address || '-',
          consentStatus: p.consent_given ? 'Signed' : 'Pending',
          lastVisit: p.updated_at || p.created_at || '',
          photoUrl: null,
        }));
        setPatients(mapped);
      } catch (error) {
        toast.error(error?.message || 'Failed to load patients');
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  React.useEffect(() => {
    let active = true;
    let objectUrl = null;
    const loadPhoto = async () => {
      if (!selectedPatient?.id) {
        setSelectedPhotoUrl(null);
        return;
      }
      const url = await getPatientPhotoUrl(selectedPatient.id);
      if (!active) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      objectUrl = url;
      setSelectedPhotoUrl(url);
    };
    loadPhoto();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [selectedPatient?.id]);

  const filteredPatients = useMemo(() => {
    if (!debouncedTerm) return patients;
    const lower = debouncedTerm.toLowerCase();
    const normalizedQueryPhone = debouncedTerm.replace(/\D/g, '');

    return patients.filter((p) => {
      const nameMatch = p.name.toLowerCase().includes(lower);
      const clinicalIdMatch = p.clinicalId.toLowerCase().includes(lower);
      const rutMatch = p.rut.includes(lower);
      const rawPhoneMatch = p.phone.includes(lower);
      const normalizedPhoneMatch = normalizedQueryPhone
        ? p.phone.replace(/\D/g, '').includes(normalizedQueryPhone)
        : false;

      return nameMatch || clinicalIdMatch || rutMatch || rawPhoneMatch || normalizedPhoneMatch;
    });
  }, [debouncedTerm, patients]);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: t('searchPatient.colName'),
        cell: (info) => <span className="font-bold">{info.getValue()}</span>,
      },
      {
        accessorKey: 'clinicalId',
        header: 'Unique ID',
        cell: (info) => <span className="font-mono text-muted text-sm">{info.getValue()}</span>,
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
        <Table
          data={filteredPatients}
          columns={columns}
          onRowClick={(row) => {
            const full = rawPatients.find((p) => String(p.id) === String(row.id));
            setShowMoreDetails(false);
            setSelectedPatient(full || row);
          }}
        />
      </div>

      <Drawer
        isOpen={selectedPatient !== null}
        onClose={() => {
          setSelectedPatient(null);
          setShowMoreDetails(false);
          setSelectedPhotoUrl(null);
        }}
        title={t('searchPatient.drawerTitle')}
      >
        {selectedPatient && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col items-center justify-center bg-surface p-6 rounded-2xl border border-border">
              <img
                src={
                  selectedPhotoUrl ||
                  selectedPatient.photoUrl ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    selectedPatient.full_name || selectedPatient.name || 'Patient'
                  )}&background=2974B7&color=fff`
                }
                alt=""
                className="w-32 h-32 rounded-full border-4 border-white shadow-sm mb-4"
              />
              <Badge variant={selectedPatient.consent_given || selectedPatient.consentStatus === 'Signed' ? 'success' : 'warning'}>
                {t('searchPatient.consent')}:{' '}
                {consentLabel(
                  selectedPatient.consent_given ? 'Signed' : selectedPatient.consentStatus || 'Pending'
                )}
              </Badge>
              <h2 className="text-2xl font-bold mt-4 text-center">{selectedPatient.full_name || selectedPatient.name}</h2>
              <p className="font-mono text-muted">{selectedPatient.clinical_id || selectedPatient.clinicalId}</p>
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
                  <span className="font-medium font-mono">{selectedPatient.lastVisit || selectedPatient.updated_at}</span>
                </div>
                <div className="flex flex-col gap-1 col-span-2">
                  <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.address')}</span>
                  <span className="font-medium">{selectedPatient.address}</span>
                </div>
                {selectedPatient.birth_date && (
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldBirthDate')}</span>
                    <span className="font-medium">{String(selectedPatient.birth_date)}</span>
                  </div>
                )}
                {selectedPatient.social_name && (
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldSocialName')}</span>
                    <span className="font-medium">{selectedPatient.social_name}</span>
                  </div>
                )}
                {selectedPatient.domicilio && (
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldDomicilio')}</span>
                    <span className="font-medium">{selectedPatient.domicilio}</span>
                  </div>
                )}
                {selectedPatient.comuna && (
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldComuna')}</span>
                    <span className="font-medium">{selectedPatient.comuna}</span>
                  </div>
                )}
                {selectedPatient.health_prevision && (
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldHealthPrevision')}</span>
                    <span className="font-medium">{selectedPatient.health_prevision}</span>
                  </div>
                )}
                {selectedPatient.email && (
                  <div className="flex flex-col gap-1 col-span-2">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldEmail')}</span>
                    <span className="font-medium">{selectedPatient.email}</span>
                  </div>
                )}
              </div>
              <button
                type="button"
                className="mt-2 text-sm font-bold text-primary hover:underline self-start"
                onClick={() => setShowMoreDetails((prev) => !prev)}
              >
                {showMoreDetails ? t('searchPatient.viewLess') : t('searchPatient.viewMore')}
              </button>
              {showMoreDetails && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border pt-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldGender')}</span>
                    <span className="font-medium">{selectedPatient.gender || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldSocialName')}</span>
                    <span className="font-medium">{selectedPatient.social_name || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldFatherName')}</span>
                    <span className="font-medium">{selectedPatient.father_name || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldMotherName')}</span>
                    <span className="font-medium">{selectedPatient.mother_name || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldRepresentativeRun')}</span>
                    <span className="font-medium">{selectedPatient.representative_run || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldRepresentativeName')}</span>
                    <span className="font-medium">{selectedPatient.representative_name || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldCountryOfOrigin')}</span>
                    <span className="font-medium">{selectedPatient.country_of_origin || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldIndigenousDeclaration')}</span>
                    <span className="font-medium">{selectedPatient.indigenous_declaration || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldMaritalStatus')}</span>
                    <span className="font-medium">{selectedPatient.marital_status || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldSpouseName')}</span>
                    <span className="font-medium">{selectedPatient.spouse_name || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldHealthPrevision')}</span>
                    <span className="font-medium">{selectedPatient.health_prevision || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldPrais')}</span>
                    <span className="font-medium">{selectedPatient.prais || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldEducationLevel')}</span>
                    <span className="font-medium">{selectedPatient.education_level || '—'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-muted uppercase">{t('registerPatient.fieldOccupation')}</span>
                    <span className="font-medium">{selectedPatient.occupation || '—'}</span>
                  </div>
                </div>
              )}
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
