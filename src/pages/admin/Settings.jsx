import React from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import toast from 'react-hot-toast';

export default function Settings() {
  const [faceThreshold, setFaceThreshold] = React.useState(0.5);
  const [fps, setFps] = React.useState(3);
  const [timezone, setTimezone] = React.useState('America/Santiago');

  const handleSave = (section) => {
    toast.success(`${section} settings saved successfully!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-12">
      {/* Face Recognition */}
      <Card title="Face Recognition Engine" className="flex flex-col gap-6">
        <div className="border-b border-border pb-3"><h3 className="text-lg font-bold text-text">Face Recognition Engine</h3></div>
        
        <div className="flex flex-col gap-2">
          <div className="flex justify-between">
            <label className="text-sm font-semibold text-text">Face Match Threshold</label>
            <span className="text-sm font-mono font-bold text-primary">{faceThreshold.toFixed(2)}</span>
          </div>
          <input 
            type="range" 
            min="0.3" max="0.9" step="0.01" 
            value={faceThreshold} 
            onChange={e => setFaceThreshold(Number(e.target.value))}
            className="w-full accent-primary h-2 bg-surface rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-muted font-medium mt-1">Lower values are more permissive, higher values are stricter.</span>
        </div>

        <Input 
          label="Camera Processing FPS" 
          type="number" 
          min="1" max="30" 
          value={fps} 
          onChange={e => setFps(Number(e.target.value))} 
        />

        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('Face Recognition')}>Save Settings</Button>
        </div>
      </Card>

      {/* SMS API */}
      <Card title="SMS API Configuration" className="flex flex-col gap-4">
        <div className="border-b border-border pb-3"><h3 className="text-lg font-bold text-text">SMS API Configuration</h3></div>
        <Input label="Provider Name" defaultValue="Twilio" />
        <Input label="API Key" type="password" defaultValue="sk_test_1234567890abcdef" />
        <Input label="Sender ID" defaultValue="Salud360" />
        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('SMS API')}>Save Settings</Button>
        </div>
      </Card>

      {/* WhatsApp Business API */}
      <Card title="WhatsApp Business API" className="flex flex-col gap-4">
        <div className="border-b border-border pb-3"><h3 className="text-lg font-bold text-text">WhatsApp Business API</h3></div>
        <Input label="Account Phone Number" defaultValue="+56912345678" />
        <Input label="API Token" type="password" defaultValue="EAAJXxYz..." />
        <Input label="Webhook URL" defaultValue="https://api.saludtemuco.cl/webhook/whatsapp" />
        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('WhatsApp API')}>Save Settings</Button>
        </div>
      </Card>

      {/* System Configurations */}
      <Card title="System Configurations" className="flex flex-col gap-4">
        <div className="border-b border-border pb-3"><h3 className="text-lg font-bold text-text">System Configuration</h3></div>
        <Input label="System Name" defaultValue="Salud360" readOnly className="bg-surface/50 text-muted" />
        <Input label="Institution Name" defaultValue="CESFAM Milano — Temuco" />
        <Select
          label="Timezone"
          value={timezone}
          onChange={(val) => setTimezone(val)}
          options={[
            { value: 'America/Santiago', label: 'America/Santiago' },
            { value: 'America/Punta_Arenas', label: 'America/Punta_Arenas' },
            { value: 'Pacific/Easter', label: 'Pacific/Easter' },
          ]}
        />
        <div className="mt-auto pt-4 flex justify-end">
          <Button onClick={() => handleSave('System')}>Save Settings</Button>
        </div>
      </Card>
    </div>
  );
}
