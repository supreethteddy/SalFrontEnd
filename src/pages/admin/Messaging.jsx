import React, { useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import { Send, TestTube } from 'lucide-react';
import { mockMessageLogs } from '../../utils/mockData';
import toast from 'react-hot-toast';

export default function Messaging() {
  const [template, setTemplate] = useState('Hello {Name}, you have an appointment on {Date} at {Time} at CESFAM Milano. Reply 1 to confirm or 2 to cancel.');

  const handleTest = () => {
    toast.success('Test message sent to your registered number!');
  };

  const handleBulk = () => {
    // We would normally open a confirmation modal here, but for brevity we'll just show a toast
    toast.success('Initiating bulk message queue for 120 patients.');
  };

  const columns = [
    { accessorKey: 'recipient', header: 'Recipient', cell: info => <span className="font-bold">{info.getValue()}</span> },
    { accessorKey: 'channel', header: 'Channel', cell: info => <span className="font-bold text-xs uppercase tracking-wider text-muted bg-surface px-2 py-1 rounded inline-block">{info.getValue()}</span> },
    { accessorKey: 'timestamp', header: 'Timestamp', cell: info => <span className="font-mono text-sm text-muted">{info.getValue()}</span> },
    { 
      accessorKey: 'status', 
      header: 'Status', 
      cell: info => {
        const status = info.getValue();
        let variant = 'default';
        if (status === 'Delivered') variant = 'success';
        if (status === 'Failed') variant = 'danger';
        if (status === 'No Response') variant = 'warning';
        return <Badge variant={variant}>{status}</Badge>;
      }
    }
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[45%,1fr] gap-6 h-full">
      <Card className="flex flex-col gap-4">
        <h2 className="text-xl font-bold text-text border-b border-border pb-4">Message Template Builder</h2>
        
        <div className="flex flex-col gap-2 flex-1">
          <label className="text-sm font-semibold text-text mb-2 block">Variables</label>
          <div className="flex flex-wrap gap-2 mb-4">
            {['{Name}', '{Date}', '{Time}'].map(tag => (
              <button 
                key={tag}
                onClick={() => setTemplate(prev => prev + ' ' + tag)}
                className="px-3 py-1 bg-surface border border-border rounded-lg text-xs font-bold hover:bg-white transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
          <textarea
            className="w-full flex-1 min-h-[200px] p-4 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none transition-all text-text font-medium leading-relaxed"
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
          />
          <div className="flex justify-end text-xs font-bold text-muted uppercase tracking-wider mt-1">
            {template.length} / 160 Characters
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-border mt-auto">
          <Button variant="outline" onClick={handleTest} className="gap-2"><TestTube size={18} /> Send Test</Button>
          <Button variant="accent" onClick={handleBulk} className="gap-2"><Send size={18} /> Send Bulk</Button>
        </div>
      </Card>

      <Card className="!p-0 flex flex-col overflow-hidden">
        <div className="p-6 border-b border-border bg-surface/50">
          <h2 className="text-xl font-bold text-text">Recent Message Log</h2>
          <p className="text-sm text-muted mt-1 font-medium">Tracking status of recent outbound communications.</p>
        </div>
        <div className="flex-1 overflow-auto">
          <Table data={mockMessageLogs} columns={columns} className="border-none shadow-none rounded-none w-full" />
        </div>
      </Card>
    </div>
  );
}
