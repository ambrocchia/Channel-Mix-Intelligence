import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { Card } from './ui/Card';
import { Kpi, Scenario } from '../types';
import { DollarSignIcon, TrendingUpIcon, UsersIcon, PlusIcon, CompareIcon } from './icons/Icons';
import { Button } from './ui/Button';
import { Select } from './ui/Select';

const generateKpis = (margin: string, cost: string, rate: string, occupancy: string): Kpi[] => [
    { title: 'Total Margin', value: margin, change: '+5.2%', changeType: 'increase', icon: <DollarSignIcon /> },
    { title: 'Total Cost', value: cost, change: '+2.1%', changeType: 'increase', icon: <DollarSignIcon colorClass="text-red-500" /> },
    { title: 'Avg. Rate', value: rate, change: '-1.8%', changeType: 'decrease', icon: <TrendingUpIcon /> },
    { title: 'Occupancy', value: occupancy, change: '+3.0%', changeType: 'increase', icon: <UsersIcon /> },
];

const initialScenarios: Scenario[] = [
    {
        id: 'baseline',
        name: 'Baseline',
        channels: [
            { name: 'OTA', share: 45, color: '#3b82f6' },
            { name: 'Direct', share: 25, color: '#22c55e' },
            { name: 'TTOO', share: 20, color: '#f97316' },
            { name: 'Agency', share: 10, color: '#8b5cf6' },
        ],
        kpis: generateKpis('€2.3M', '€850K', '€182.50', '88.5%'),
    },
    {
        id: 'optimized',
        name: 'Optimized',
        channels: [
            { name: 'OTA', share: 35, color: '#3b82f6' },
            { name: 'Direct', share: 40, color: '#22c55e' },
            { name: 'TTOO', share: 15, color: '#f97316' },
            { name: 'Agency', share: 10, color: '#8b5cf6' },
        ],
        kpis: generateKpis('€2.5M', '€810K', '€185.00', '90.1%'),
    }
];

const barChartData = [
    { month: 'Jan', OTA: 400, Direct: 240, TTOO: 210, Agency: 100 },
    { month: 'Feb', OTA: 300, Direct: 139, TTOO: 221, Agency: 90 },
    { month: 'Mar', OTA: 200, Direct: 980, TTOO: 229, Agency: 120 },
    { month: 'Apr', OTA: 278, Direct: 390, TTOO: 200, Agency: 110 },
    { month: 'May', OTA: 189, Direct: 480, TTOO: 218, Agency: 80 },
    { month: 'Jun', OTA: 239, Direct: 380, TTOO: 250, Agency: 130 },
];

const Gauge: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
    <div className="flex flex-col items-center">
        <div className="relative w-32 h-16">
            <div className="absolute bottom-0 left-0 w-full h-full border-8 border-gray-200 rounded-t-full border-b-0 overflow-hidden">
                <div 
                    className="absolute bottom-0 left-0 w-full h-full rounded-t-full border-b-0 origin-bottom transform-gpu transition-transform duration-500"
                    style={{ backgroundColor: color, transform: `rotate(${value * 1.8}deg)` }}
                />
            </div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-28 h-14 bg-surface rounded-t-full border-b-0" />
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-xl font-bold">{value}%</div>
        </div>
        <div className="text-sm font-medium mt-1">{label}</div>
    </div>
);

const ScenarioComparison: React.FC<{ scenarios: Scenario[] }> = ({ scenarios }) => (
    <Card title="Scenario Comparison Benchmark">
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                    <tr>
                        <th className="p-3 font-semibold">Metric</th>
                        {scenarios.map(s => <th key={s.id} className="p-3 font-semibold text-center">{s.name}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {scenarios[0]?.kpis.map(kpi => (
                        <tr key={kpi.title} className="border-b hover:bg-gray-50">
                            <td className="p-3 font-medium text-gray-900">{kpi.title}</td>
                            {scenarios.map(s => (
                                <td key={s.id} className="p-3 text-center">
                                    {s.kpis.find(k => k.title === kpi.title)?.value}
                                </td>
                            ))}
                        </tr>
                    ))}
                    <tr className="bg-gray-50"><td colSpan={scenarios.length + 1} className="p-1"></td></tr>
                    {scenarios[0]?.channels.map(channel => (
                        <tr key={channel.name} className="border-b hover:bg-gray-50">
                            <td className="p-3 font-medium text-gray-900 flex items-center">
                                <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: channel.color }}></span>
                                {channel.name} Share
                            </td>
                            {scenarios.map(s => (
                                <td key={s.id} className="p-3 text-center font-mono">
                                    {Math.round(s.channels.find(c => c.name === channel.name)?.share ?? 0)}%
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </Card>
);

const SimulationDashboard: React.FC = () => {
    const [scenarios, setScenarios] = useState<Scenario[]>(initialScenarios);
    const [activeScenarioId, setActiveScenarioId] = useState<string>('baseline');
    const [isComparing, setIsComparing] = useState<boolean>(false);

    const activeScenario = useMemo(() => scenarios.find(s => s.id === activeScenarioId)!, [scenarios, activeScenarioId]);

    const handleSliderChange = (channelName: string, newValue: number) => {
        setScenarios(currentScenarios => 
            currentScenarios.map(scenario => {
                if (scenario.id !== activeScenarioId) return scenario;

                const updatedChannels = [...scenario.channels];
                const channelIndex = updatedChannels.findIndex(c => c.name === channelName);
                
                const oldValue = updatedChannels[channelIndex].share;
                updatedChannels[channelIndex].share = newValue;

                const totalOtherShare = updatedChannels.reduce((sum, ch, i) => i === channelIndex ? sum : sum + ch.share, 0);
                const diff = (100 - newValue) - totalOtherShare;

                if (totalOtherShare > 0) {
                    for (let i = 0; i < updatedChannels.length; i++) {
                        if (i !== channelIndex) {
                            const proportion = updatedChannels[i].share / totalOtherShare;
                            updatedChannels[i].share += diff * proportion;
                        }
                    }
                }
                
                // Final normalization to ensure sum is exactly 100
                const total = updatedChannels.reduce((sum, ch) => sum + ch.share, 0);
                const normFactor = 100 / total;
                updatedChannels.forEach(ch => ch.share *= normFactor);

                return { ...scenario, channels: updatedChannels };
            })
        );
    };

    const handleCreateNewScenario = () => {
        const name = prompt("Enter new scenario name:", `My Scenario ${scenarios.length - 1}`);
        if (name && !scenarios.some(s => s.name === name)) {
            const newScenario: Scenario = {
                id: `scenario-${Date.now()}`,
                name,
                channels: JSON.parse(JSON.stringify(initialScenarios[0].channels)),
                kpis: JSON.parse(JSON.stringify(initialScenarios[0].kpis))
            };
            setScenarios([...scenarios, newScenario]);
            setActiveScenarioId(newScenario.id);
        } else if (name) {
            alert("A scenario with this name already exists.");
        }
    };
    
    if (!activeScenario) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <h2 className="text-2xl font-bold text-gray-800">Scenario Simulation</h2>
                <div className="flex items-center flex-wrap gap-2">
                    <Select
                        label="Active Scenario"
                        value={activeScenario.name}
                        onChange={(e) => {
                            const selected = scenarios.find(s => s.name === e.target.value);
                            if (selected) setActiveScenarioId(selected.id);
                        }}
                        options={scenarios.map(s => s.name)}
                    />
                    <Button variant="outline" onClick={() => setIsComparing(!isComparing)}>
                        <CompareIcon /> {isComparing ? 'Hide Comparison' : 'Compare Scenarios'}
                    </Button>
                    <Button variant="outline" onClick={handleCreateNewScenario}>
                        <PlusIcon /> Create New
                    </Button>
                    <Button onClick={() => alert(`Scenario '${activeScenario.name}' is up to date.`)}>Update Scenario</Button>
                </div>
            </div>
            
            {isComparing && <ScenarioComparison scenarios={scenarios} />}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {activeScenario.kpis.map((kpi) => (
                    <Card key={kpi.title} className="flex items-center justify-between p-4">
                        <div>
                            <p className="text-sm text-gray-500">{kpi.title}</p>
                            <p className="text-2xl font-bold text-gray-800">{kpi.value}</p>
                            <p className={`text-sm font-medium ${kpi.changeType === 'increase' ? 'text-profit' : 'text-danger'}`}>
                                {kpi.change}
                            </p>
                        </div>
                        <div className="bg-primary-light p-3 rounded-full">{kpi.icon}</div>
                    </Card>
                ))}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card title="Dynamic Channel Mix" className="lg:col-span-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={activeScenario.channels} dataKey="share" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={(entry) => `${Math.round(entry.value)}%`}>
                                        {activeScenario.channels.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`}/>
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="space-y-4">
                            {activeScenario.channels.map((channel) => (
                                <div key={channel.name}>
                                    <label className="flex justify-between text-sm font-medium">
                                        <span>{channel.name}</span>
                                        <span>{Math.round(channel.share)}%</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        step="1"
                                        value={channel.share}
                                        onChange={(e) => handleSliderChange(channel.name, parseInt(e.target.value))}
                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                        style={{ accentColor: channel.color }}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>

                <Card title="Key Indicators">
                    <div className="flex justify-around items-center h-full">
                        <Gauge label="Risk Exposure" value={35} color="#f59e0b" />
                        <Gauge label="Occupancy Rate" value={89} color="#22c55e" />
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card title="Monthly Roomnights by Channel" className="lg:col-span-2">
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barChartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="month" fontSize={12} />
                                <YAxis fontSize={12} />
                                <Tooltip />
                                <Legend />
                                {activeScenario.channels.map(ch => <Bar key={ch.name} dataKey={ch.name} stackId="a" fill={ch.color} />)}
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card title="Market Sensitivity">
                    <div className="space-y-4">
                        <Select label="Demand Growth (Origin)" options={['All', 'Europe +5%', 'USA -2%', 'Asia +10%']} />
                        <Select label="Cancellations" options={['Baseline', 'Increase by 5%', 'Decrease by 3%']} />
                        <Select label="Client Type Shift" options={['Baseline', 'More Leisure', 'More Corporate']} />
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default SimulationDashboard;