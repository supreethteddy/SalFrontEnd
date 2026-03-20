import React, { useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { UserPlus, Users } from 'lucide-react';
import { mockUsers } from '../../utils/mockData';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const [users, setUsers] = useState(mockUsers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', role: 'Registrar', password: '' });

  const columns = [
    { accessorKey: 'name', header: 'Name', cell: info => <span className="font-bold">{info.getValue()}</span> },
    { accessorKey: 'email', header: 'Email', cell: info => <span className="text-muted">{info.getValue()}</span> },
    { accessorKey: 'role', header: 'Role', cell: info => <span className="font-medium bg-surface px-2 py-1 rounded-md border border-border">{info.getValue()}</span> },
    { 
      accessorKey: 'status', 
      header: 'Status', 
      cell: info => <Badge variant={info.getValue() === 'Active' ? 'success' : 'default'} className="uppercase tracking-wider px-3">{info.getValue()}</Badge> 
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: () => (
        <div className="flex gap-3">
          <button className="text-primary font-bold text-xs hover:underline uppercase tracking-wider">Edit</button>
          <span className="text-muted/50">•</span>
          <button className="text-muted font-bold text-xs hover:underline uppercase tracking-wider hover:text-red-500 transition-colors">Disable</button>
        </div>
      )
    }
  ];

  const handleCreate = (e) => {
    e.preventDefault();
    setUsers([...users, { id: Date.now(), ...formData, status: 'Active' }]);
    setIsModalOpen(false);
    toast.success('User added successfully');
    setFormData({ name: '', email: '', role: 'Registrar', password: '' });
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      <Card className="!p-0 overflow-hidden flex flex-col h-full">
        <div className="p-4 sm:p-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl text-primary"><Users size={24} /></div>
            <h2 className="text-xl sm:text-2xl font-bold text-text">System Users</h2>
          </div>
          <Button className="flex items-center justify-center gap-2 w-full sm:w-auto" onClick={() => setIsModalOpen(true)}>
            <UserPlus size={18} />
            <span>Add New User</span>
          </Button>
        </div>
        <div className="p-4 border-b border-border bg-surface/50">
          <p className="text-sm font-semibold text-muted">Manage system administrators and registrars access.</p>
        </div>
        <Table data={users} columns={columns} className="border-none shadow-none rounded-none w-full" />
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New User">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input label="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required placeholder="e.g. Maria Rodriguez" />
          <Input label="Email Address" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required placeholder="user@saludtemuco.cl" />
          <Select
            label="System Role"
            value={formData.role}
            onChange={(val) => setFormData({...formData, role: val})}
            options={[
              { value: 'Registrar', label: 'Registrar' },
              { value: 'Admin', label: 'Admin' },
            ]}
          />
          <Input label="Temporary Password" type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required placeholder="••••••••" />
          
          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-border">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Create User</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
