
import React from 'react';
import { UserRole } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { UploadIcon, SaveIcon } from './icons/Icons';

interface ConfigurationPanelProps {
  userRole: UserRole;
}

const EditableRow: React.FC<{ label: string; value: string; isLocked: boolean }> = ({ label, value, isLocked }) => (
    <div className="grid grid-cols-2 gap-4 items-center py-2 border-b border-gray-100">
        <label className="text-sm text-gray-600">{label}</label>
        <Input type="text" defaultValue={value} disabled={isLocked} />
    </div>
);

const ConfigurationPanel: React.FC<ConfigurationPanelProps> = ({ userRole }) => {
  const isLocked = userRole !== UserRole.Admin;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Configuration Backoffice</h2>
        {isLocked && (
            <div className="bg-risk-light text-risk-dark text-sm font-medium px-4 py-2 rounded-md">
                Read-only mode for Strategist role. Switch to Admin to edit.
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        <Card title="Maintenance & License Costs">
            <div className="space-y-4">
                <EditableRow label="Cost per person" value="€1,200/year" isLocked={isLocked} />
                <EditableRow label="Cost per channel" value="€5,000/year" isLocked={isLocked} />
                <EditableRow label="System license" value="€15,000/year" isLocked={isLocked} />
                <Button variant="outline" className="w-full mt-2" disabled={isLocked}>
                    <UploadIcon /> Upload Cost Sheet
                </Button>
            </div>
        </Card>
        
        <Card title="Commissions & Contracts">
            <div className="space-y-4">
                <p className="text-sm text-gray-500">Define commission tiers (rappels).</p>
                <EditableRow label="Tier 1 (<1000 RN)" value="18%" isLocked={isLocked} />
                <EditableRow label="Tier 2 (1k-5k RN)" value="16.5%" isLocked={isLocked} />
                <EditableRow label="Tier 3 (>5k RN)" value="15%" isLocked={isLocked} />
                <Button variant="outline" className="w-full mt-2" disabled={isLocked}>
                    <UploadIcon /> Upload Contracts
                </Button>
            </div>
        </Card>
        
        <Card title="Channel Costs (Variable)">
            <div className="space-y-4">
                <EditableRow label="TTOO" value="€12.50 / roomnight" isLocked={isLocked} />
                <EditableRow label="OTA" value="€8.75 / roomnight" isLocked={isLocked} />
                <EditableRow label="Direct" value="€2.10 / roomnight" isLocked={isLocked} />
                <EditableRow label="Agency" value="€10.20 / roomnight" isLocked={isLocked} />
            </div>
        </Card>

        <Card title="Channel Advantages">
            <div className="space-y-4">
                <Select label="TTOO Advantage" disabled={isLocked} options={['Risk Protection', 'Volume', 'Low Maintenance']} />
                <Select label="OTA Advantage" disabled={isLocked} options={['Visibility', 'Reach', 'Marketing']} />
                <Select label="Direct Advantage" disabled={isLocked} options={['Loyalty Potential', 'Highest Margin', 'Data Ownership']} />
                <Select label="Agency Advantage" disabled={isLocked} options={['Corporate Segment', 'High Rate', 'Pre-payment']} />
            </div>
        </Card>

        <Card title="Risk Assumption">
            <div className="space-y-4">
                <Select label="Primary Risk Factor" disabled={isLocked} options={['Economic', 'Geopolitical', 'Seasonality', 'Competition']} />
                <Select label="Secondary Risk Factor" disabled={isLocked} options={['Seasonality', 'Geopolitical', 'Economic', 'Competition']} />
            </div>
        </Card>

        <Card title="Comparison Range">
             <div className="space-y-4">
                <div>
                    <label className="text-sm font-medium text-gray-700">Time Window</label>
                    <div className="flex space-x-2 mt-1">
                        <Input type="date" defaultValue="2023-01-01" disabled={isLocked} />
                        <Input type="date" defaultValue="2023-12-31" disabled={isLocked} />
                    </div>
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-700">Exclude Dates</label>
                    <Input type="text" placeholder="e.g., 2023-08-15, 2023-12-25" disabled={isLocked} />
                </div>
            </div>
        </Card>
      </div>

      <div className="flex justify-end pt-4">
        <Button size="lg" disabled={isLocked}>
          <SaveIcon /> Save Configuration
        </Button>
      </div>
    </div>
  );
};

export default ConfigurationPanel;
