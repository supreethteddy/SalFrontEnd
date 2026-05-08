import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Controller, useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { UserPlus, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '../../i18n/LanguageContext';
import { createUser, listUsers, setUserStatus, updateUser } from '../../api/users';

export default function UserManagement() {
  const { t } = useLanguage();
  const [users, setUsers] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: 'all',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      role: 'Registrar',
      password: '',
    },
  });

  const isEditMode = editingUserId !== null;

  const mapUser = useCallback(
    (u) => ({
      id: u.id,
      name: u.full_name,
      email: u.email,
      role: u.role,
      status: u.is_active ? 'Active' : 'Disabled',
    }),
    []
  );

  const loadUsers = useCallback(async () => {
    try {
      const response = await listUsers({ page: 1, page_size: 100 });
      setUsers((response.items || []).map(mapUser));
    } catch (error) {
      toast.error(error?.message || 'Failed to load users');
    }
  }, [mapUser]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const resetForm = () => {
    reset({ name: '', email: '', role: 'Registrar', password: '' });
    setEditingUserId(null);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = useCallback((user) => {
    reset({
      name: user.name,
      email: user.email,
      role: user.role,
      password: '',
    });
    setEditingUserId(user.id);
    setIsModalOpen(true);
  }, [reset]);

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleToggleStatus = useCallback(async (user) => {
    if (user.status === 'Active') {
      const shouldDisable = window.confirm(t('users.disableConfirm', { name: user.name }));
      if (!shouldDisable) return;
    }

    try {
      const shouldEnable = user.status !== 'Active';
      const updated = await setUserStatus(user.id, shouldEnable);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? mapUser(updated) : u)));
      toast.success(shouldEnable ? t('users.enabledSuccess') : t('users.disabledSuccess'));
    } catch (error) {
      toast.error(error?.message || t('users.cancel'));
    }
  }, [t, mapUser]);

  const columns = useMemo(
    () => [
      { accessorKey: 'name', header: t('users.colName'), cell: (info) => <span className="font-bold">{info.getValue()}</span> },
      { accessorKey: 'email', header: t('users.colEmail'), cell: (info) => <span className="text-muted">{info.getValue()}</span> },
      {
        accessorKey: 'role',
        header: t('users.colRole'),
        cell: (info) => (
          <span className="font-medium bg-surface px-2 py-1 rounded-md border border-border">{t(`roles.${info.getValue()}`)}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: t('users.colStatus'),
        cell: (info) => {
          const v = info.getValue();
          const label = v === 'Active' ? t('users.active') : v === 'Disabled' ? t('users.disabled') : v;
          return (
            <Badge variant={v === 'Active' ? 'success' : 'default'} className="uppercase tracking-wider px-3">
              {label}
            </Badge>
          );
        },
      },
      {
        id: 'actions',
        header: t('users.colActions'),
        cell: ({ row }) => (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => openEditModal(row.original)}
              className="text-primary font-bold text-xs hover:underline uppercase tracking-wider"
            >
              {t('users.edit')}
            </button>
            <span className="text-muted/50">•</span>
            <button
              type="button"
              onClick={() => handleToggleStatus(row.original)}
              className={`font-bold text-xs hover:underline uppercase tracking-wider transition-colors ${
                row.original.status === 'Active' ? 'text-muted hover:text-red-500' : 'text-success hover:text-success/80'
              }`}
            >
              {row.original.status === 'Active' ? t('users.disable') : t('users.enable')}
            </button>
          </div>
        ),
      },
    ],
    [t, openEditModal, handleToggleStatus]
  );

  const roleOptions = useMemo(
    () => [
      { value: 'Registrar', label: t('users.roleRegistrar') },
      { value: 'Admin', label: t('users.roleAdmin') },
    ],
    [t]
  );

  const onSubmit = async (formData) => {
    setIsBusy(true);
    if (isEditMode) {
      try {
        const payload = {
          full_name: formData.name,
          email: formData.email,
          role: formData.role,
        };
        const updated = await updateUser(editingUserId, payload);
        setUsers((prev) => prev.map((u) => (u.id === editingUserId ? mapUser(updated) : u)));
        toast.success(t('users.updatedSuccess'));
        closeModal();
      } catch (error) {
        toast.error(error?.message || t('users.updatedSuccess'));
      } finally {
        setIsBusy(false);
      }
      return;
    }

    try {
      const created = await createUser({
        full_name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });
      setUsers((prev) => [mapUser(created), ...prev]);
      toast.success(t('users.success'));
      closeModal();
    } catch (error) {
      toast.error(error?.message || t('users.success'));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      <Card className="!p-0 overflow-hidden flex flex-col h-full">
        <div className="p-4 sm:p-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl text-primary">
              <Users size={24} />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-text">{t('users.title')}</h2>
          </div>
          <Button className="flex items-center justify-center gap-2 w-full sm:w-auto" onClick={openCreateModal}>
            <UserPlus size={18} />
            <span>{t('users.addUser')}</span>
          </Button>
        </div>
        <div className="p-4 border-b border-border bg-surface/50">
          <p className="text-sm font-semibold text-muted">{t('users.subtitle')}</p>
        </div>
        <Table data={users} columns={columns} className="border-none shadow-none rounded-none w-full" />
      </Card>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={isEditMode ? t('users.modalTitleEdit') : t('users.modalTitle')}>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            label={t('users.fullName')}
            {...register('name', {
              required: t('users.errNameRequired'),
              pattern: { value: /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,80}$/, message: t('users.errNameInvalid') },
            })}
            error={errors.name?.message}
            placeholder="e.g. Maria Rodriguez"
          />
          <Input
            label={t('users.email')}
            type="email"
            {...register('email', {
              required: t('users.errEmailRequired'),
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: t('users.errEmailInvalid'),
              },
            })}
            error={errors.email?.message}
            placeholder="user@saludtemuco.cl"
          />
          <Controller
            name="role"
            control={control}
            rules={{ required: t('users.errRoleRequired') }}
            render={({ field }) => (
              <Select label={t('users.systemRole')} value={field.value} onChange={field.onChange} options={roleOptions} />
            )}
          />
          {errors.role && <span className="-mt-2 text-xs text-red-500 font-medium">{errors.role.message}</span>}
          {!isEditMode && (
            <Input
              label={t('users.tempPassword')}
              type="password"
              {...register('password', {
                required: t('users.errPasswordRequired'),
                minLength: { value: 8, message: t('users.errPasswordLength') },
                validate: (value) =>
                  /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value) || t('users.errPasswordComplexity'),
              })}
              error={errors.password?.message}
              placeholder="••••••••"
            />
          )}

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-border">
            <Button variant="ghost" type="button" onClick={closeModal} disabled={isBusy}>
              {t('users.cancel')}
            </Button>
            <Button variant="primary" type="submit" disabled={isBusy}>
              {isEditMode ? t('users.saveChanges') : t('users.createUser')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
