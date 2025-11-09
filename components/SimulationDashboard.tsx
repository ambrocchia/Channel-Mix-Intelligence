import React, { useState, useMemo, useCallback } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { Card } from './ui/Card';
import { Kpi, Hotel, PropertyType, Scenario, ChannelGroup, IndividualChannel, ScenarioAssumptions, CalculatedMetrics, ChannelGroupName } from '../types';
import { DollarSignIcon, TrendingUpIcon, UsersIcon, FilterIcon, PlusIcon, CompareIcon, AlertIcon, FinancialIcon, GlobeIcon } from './icons/Icons';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
import { Input } from './ui/Input';

// --- MOCK DATA GENERATION ---
const baseHotels: Hotel[] = [
  { id: 'h1', name: 'Grand Hyatt', city: 'New York', coordinates: { lat: 40.7128, lng: -74.0060 }, type: PropertyType.Business, rooms: 450, baseAvgRate: 320, nationalities: [{ name: 'USA', value: 60, color: '#3b82f6' }, { name: 'Europe', value: 25, color: '#22c55e' }, { name: 'Asia', value: 10, color: '#f97316'}, { name: 'Other', value: 5, color: '#6b7280'}] },
  { id: 'h2', name: 'Beachfront Resort', city: 'Cancun', coordinates: { lat: 21.1619, lng: -86.8515 }, type: PropertyType.Leisure, rooms: 280, baseAvgRate: 250, nationalities: [{ name: 'USA', value: 50, color: '#3b82f6' }, { name: 'Europe', value: 30, color: '#22c55e' }, { name: 'LatAm', value: 15, color: '#f97316'}, { name: 'Other', value: 5, color: '#6b7280'}] },
  { id: 'h3', name: 'The Ritz', city: 'London', coordinates: { lat: 51.5099, lng: -0.1180 }, type: PropertyType.Business, rooms: 320, baseAvgRate: 450, nationalities: [{ name: 'USA', value: 20, color: '#3b82f6' }, { name: 'Europe', value: 65, color: '#22c55e' }, { name: 'Asia', value: 10, color: '#f97316'}, { name: 'Other', value: 5, color: '#6b7280'}] },
  { id: 'h4', name: 'Tokyo Palace', city: 'Tokyo', coordinates: { lat: 35.6895, lng: 139.6917 }, type: PropertyType.Business, rooms: 510, baseAvgRate: 400, nationalities: [{ name: 'USA', value: 15, color: '#3b82f6' }, { name: 'Europe', value: 20, color: '#22c55e' }, { name: 'Asia', value: 60, color: '#f97316'}, { name: 'Other', value: 5, color: '#6b7280'}] },
];

const baselineAssumptions: ScenarioAssumptions = { demandGrowth: 2, macroEconomicFactor: 1.0, cancellationRiskImpact: 0.5 };
const baselineChannelMix: ChannelGroup[] = [
  { name: 'TTOO', share: 40, color: '#f97316', channels: [ { name: 'TUI', share: 60, commission: 25, cancellationRate: 5, variableCostPerRN: 12 }, { name: 'Hotelbeds', share: 40, commission: 22, cancellationRate: 8, variableCostPerRN: 11 }]},
  { name: 'OTA', share: 30, color: '#0ea5e9', channels: [ { name: 'Booking.com', share: 50, commission: 18, cancellationRate: 25, variableCostPerRN: 8 }, { name: 'Expedia', share: 50, commission: 19, cancellationRate: 22, variableCostPerRN: 9 }]},
  { name: 'Direct', share: 20, color: '#22c55e', channels: [ { name: 'brand.com', share: 100, commission: 0, cancellationRate: 35, variableCostPerRN: 2 }]},
  { name: 'Agency', share: 10, color: '#6b7280', channels: [ { name: 'Business Travel', share: 100, commission: 10, cancellationRate: 10, variableCostPerRN: 10 }]},
];

const mockScenarios: Scenario[] = [
    { id: 's1', name: 'Baseline', isEditable: false, channelMix: baselineChannelMix, assumptions: baselineAssumptions, hotels: baseHotels },
    { id: 's2', name: 'Optimized', isEditable: false, 
      channelMix: [
        { ...baselineChannelMix[0], share: 30 }, // TTOO
        { ...baselineChannelMix[1], share: 30 }, // OTA
        { ...baselineChannelMix[2], share: 30 }, // Direct
        { ...baselineChannelMix[3], share: 10 }, // Agency
      ], 
      assumptions: { ...baselineAssumptions, demandGrowth: 3 }, hotels: baseHotels 
    },
    { id: 's3', name: 'Aggressive', isEditable: false, 
      channelMix: [
        { ...baselineChannelMix[0], share: 20 }, // TTOO
        { ...baselineChannelMix[1], share: 30 }, // OTA
        { ...baselineChannelMix[2], share: 45 }, // Direct
        { ...baselineChannelMix[3], share: 5 },  // Agency
      ],
      assumptions: { ...baselineAssumptions, demandGrowth: 4, cancellationRiskImpact: 0.6 }, hotels: baseHotels 
    },
];

// --- CALCULATION ENGINE ---
const calculateScenarioMetrics = (scenario: Scenario, filteredHotels: Hotel[]): CalculatedMetrics => {
    if (filteredHotels.length === 0) return { kpis: [], nationalityData: [], channelMetrics: [] };

    let totalRevenue = 0, totalCost = 0, totalRoomNights = 0, weightedOccupancy = 0, weightedCancellationRate = 0;
    const totalRooms = filteredHotels.reduce((sum, h) => sum + h.rooms, 0);

    filteredHotels.forEach(hotel => {
        const hotelOccupancy = 85 + scenario.assumptions.demandGrowth - (scenario.channelMix.find(c => c.name === 'Direct')!.share / 10); // Mock occupancy logic
        const hotelRoomNights = hotel.rooms * (hotelOccupancy / 100) * 365;
        weightedOccupancy += hotelRoomNights;

        scenario.channelMix.forEach(group => {
            group.channels.forEach(channel => {
                const channelShare = (group.share / 100) * (channel.share / 100);
                const channelRoomNights = hotelRoomNights * channelShare;
                const channelRevenue = channelRoomNights * hotel.baseAvgRate * scenario.assumptions.macroEconomicFactor;
                const commissionCost = channelRevenue * (channel.commission / 100);
                const variableCost = channelRoomNights * channel.variableCostPerRN;
                const channelCost = commissionCost + variableCost;

                totalRevenue += channelRevenue;
                totalCost += channelCost;
                totalRoomNights += channelRoomNights;
                weightedCancellationRate += channelShare * channel.cancellationRate;
            });
        });
    });

    const finalMargin = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue) * 100 : 0;
    const riskAdjustedMargin = finalMargin * (1 - (weightedCancellationRate / 100) * scenario.assumptions.cancellationRiskImpact);
    const avgRate = totalRoomNights > 0 ? totalRevenue / totalRoomNights : 0;
    const avgOccupancy = (weightedOccupancy / (totalRooms * 365)) * 100 || 0;
    
    const kpis: Kpi[] = [
        { title: 'Net Margin', value: `${riskAdjustedMargin.toFixed(1)}%`, icon: <DollarSignIcon />, description: 'Profitability after all channel costs and cancellation risks.' },
        { title: 'Avg. Daily Rate', value: `€${avgRate.toFixed(2)}`, icon: <TrendingUpIcon />, description: 'Average room revenue per occupied room.' },
        { title: 'Occupancy', value: `${avgOccupancy.toFixed(1)}%`, icon: <UsersIcon />, description: 'Percentage of available rooms sold.' },
        { title: 'Cancellation Risk', value: `${weightedCancellationRate.toFixed(1)}%`, icon: <AlertIcon />, description: 'Weighted average risk of cancellations based on channel mix.' }
    ];
    
    const nationalityData = [{ name: 'USA', value: 30, color: '#3b82f6' }, { name: 'Europe', value: 50, color: '#22c55e' }, { name: 'Asia', value: 15, color: '#f97316'}, { name: 'Other', value: 5, color: '#6b7280'}];
    const channelMetrics = []; // Simplified for brevity

    return { kpis, nationalityData, channelMetrics };
};


// --- SUB-COMPONENTS ---
const KpiCard: React.FC<{ kpi: Kpi }> = ({ kpi }) => (
    <div className="bg-surface rounded-lg shadow p-3 flex flex-col justify-between" title={kpi.description}>
        <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-gray-600">{kpi.title}</p>
            <div className="text-primary">{kpi.icon}</div>
        </div>
        <div>
            <p className="text-2xl font-bold text-gray-800">{kpi.value}</p>
        </div>
    </div>
);

const FilterPanel: React.FC<{ filters: any; setFilters: any; onReset: any; cities: string[] }> = ({ filters, setFilters, onReset, cities }) => {
    const handleFilterChange = (key: string, value: string) => setFilters((prev: any) => ({ ...prev, [key]: value }));
    return (
        <Card title="Filters" className="h-full flex flex-col">
            <div className="space-y-4 flex-grow">
                <Select label="Property Type" value={filters.type} onChange={(e) => handleFilterChange('type', e.target.value)} options={['All', ...Object.values(PropertyType)]} />
                <Select label="City" value={filters.city} onChange={(e) => handleFilterChange('city', e.target.value)} options={['All', ...cities]} />
                <Input label="Min. Rooms" type="number" placeholder="e.g., 300" value={filters.minRooms} onChange={(e) => handleFilterChange('minRooms', e.target.value)} />
            </div>
            <Button variant="outline" onClick={onReset} className="w-full mt-4"> <FilterIcon /> Reset Filters </Button>
        </Card>
    );
};

const InteractiveMap: React.FC<{ hotels: Hotel[] }> = ({ hotels }) => {
    const MAP_WIDTH = 800; const MAP_HEIGHT = 400;
    const project = (lat: number, lng: number) => ({ x: (lng + 180) * (MAP_WIDTH / 360), y: (MAP_HEIGHT / 2) - (MAP_WIDTH / (2 * Math.PI)) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI / 180) / 2)) });
    return (
        <Card title="Hotel Network" className="h-full flex flex-col">
            <div className="flex-grow bg-blue-50 rounded-md relative overflow-hidden">
                <svg width="100%" height="100%" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
                    <path d="M400,200 m-200,0 a200,200 0 1,0 400,0 a200,200 0 1,0 -400,0" fill="#e0f2fe" stroke="#a5f3fc" strokeWidth="0.5" />
                    {hotels.map(hotel => {
                        const { x, y } = project(hotel.coordinates.lat, hotel.coordinates.lng);
                        return (
                            <g key={hotel.id} transform={`translate(${x}, ${y})`}>
                                <circle cx="0" cy="0" r={5} className="fill-primary" stroke="#fff" strokeWidth="1" />
                                <title>{`${hotel.name} (${hotel.city})`}</title>
                            </g>
                        );
                    })}
                </svg>
            </div>
        </Card>
    );
};

const ChannelMixEditor: React.FC<{ scenario: Scenario; onUpdate: (updatedMix: ChannelGroup[]) => void }> = ({ scenario, onUpdate }) => {
    if (!scenario.isEditable) {
        return <Card title="Channel Mix" className="h-full"><div className="text-center text-gray-500 p-8">Select a custom scenario to edit the channel mix.</div></Card>
    }
    // Editing logic would be implemented here. For this version, it's a display.
    return (
        <Card title="Channel Mix" className="h-full">
            <div className="space-y-4">
                {scenario.channelMix.map(group => (
                    <div key={group.name}>
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-semibold text-sm">{group.name}</span>
                            <span className="font-bold text-sm">{group.share.toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div className="h-2.5 rounded-full" style={{ width: `${group.share}%`, backgroundColor: group.color }}></div>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const ScenarioComparisonView: React.FC<{ scenarios: Scenario[]; filters: any }> = ({ scenarios, filters }) => {
    const baselineMetrics = useMemo(() => {
        const baselineScenario = scenarios.find(s => s.id === 's1');
        if (!baselineScenario) return new Map<string, number>();
        let filtered = baselineScenario.hotels;
        if (filters.type !== 'All') filtered = filtered.filter(h => h.type === filters.type);
        if (filters.city !== 'All') filtered = filtered.filter(h => h.city === filters.city);
        if (filters.minRooms) filtered = filtered.filter(h => h.rooms >= parseInt(filters.minRooms, 10));
        const { kpis } = calculateScenarioMetrics(baselineScenario, filtered);
        return new Map(kpis.map(k => [k.title, parseFloat(k.value)]));
    }, [scenarios, filters]);

    const calculatedData = useMemo(() => {
        return scenarios.map(scenario => {
            let filtered = scenario.hotels;
            if (filters.type !== 'All') filtered = filtered.filter(h => h.type === filters.type);
            if (filters.city !== 'All') filtered = filtered.filter(h => h.city === filters.city);
            if (filters.minRooms) filtered = filtered.filter(h => h.rooms >= parseInt(filters.minRooms, 10));
            
            const { kpis } = calculateScenarioMetrics(scenario, filtered);
            const kpiMap = new Map(kpis.map(k => [k.title, k.value]));
            return { id: scenario.id, name: scenario.name, kpis: kpiMap };
        });
    }, [scenarios, filters]);
    
    const kpiTitles = calculatedData[0]?.kpis.keys() ? Array.from(calculatedData[0].kpis.keys()) : [];

    const formatDelta = (delta: number, isPercentage: boolean) => {
        const sign = delta > 0 ? '+' : '';
        const value = isPercentage ? `${delta.toFixed(1)}pp` : `€${delta.toFixed(2)}`;
        const color = delta > 0 ? 'text-profit-dark' : delta < 0 ? 'text-danger-dark' : 'text-gray-500';
        return <span className={`text-xs font-semibold ${color}`}>{sign}{value}</span>;
    };

    return (
        <Card title="Scenario KPI Comparison" className="h-full overflow-y-auto">
            <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 sticky top-0">
                    <tr>
                        <th scope="col" className="px-4 py-3">Metric</th>
                        {calculatedData.map(data => (
                            <th key={data.id} scope="col" className="px-4 py-3 text-center" colSpan={data.name === 'Baseline' ? 1 : 2}>{data.name}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {kpiTitles.map(title => (
                        <tr key={title} className="bg-white border-b">
                            <th scope="row" className="px-4 py-4 font-medium text-gray-900">{title}</th>
                            {calculatedData.map(data => {
                                const valueStr = data.kpis.get(title) || 'N/A';
                                const valueNum = parseFloat(valueStr);
                                const baselineValue = baselineMetrics.get(title);
                                const delta = (baselineValue !== undefined && !isNaN(valueNum)) ? valueNum - baselineValue : NaN;
                                const isPercentage = valueStr.includes('%');
                                return (
                                    <React.Fragment key={`${data.id}-${title}`}>
                                        <td className="px-4 py-4 text-center font-semibold text-gray-800">{valueStr}</td>
                                        {data.name !== 'Baseline' && (
                                            <td className="px-4 py-4 text-center">{!isNaN(delta) ? formatDelta(delta, isPercentage) : ''}</td>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </Card>
    );
};


// --- MAIN DASHBOARD COMPONENT ---
const SimulationDashboard: React.FC = () => {
    const [scenarios, setScenarios] = useState<Scenario[]>(mockScenarios);
    const [activeScenarioId, setActiveScenarioId] = useState<string>(mockScenarios[0].id);
    const [filters, setFilters] = useState({ type: 'All', city: 'All', minRooms: ''});
    const [isComparisonMode, setComparisonMode] = useState(false);

    const activeScenario = useMemo(() => scenarios.find(s => s.id === activeScenarioId)!, [scenarios, activeScenarioId]);
    const uniqueCities = useMemo(() => [...new Set(baseHotels.map(h => h.city))], []);

    const filteredHotels = useMemo(() => {
        let filtered = baseHotels;
        if (filters.type !== 'All') filtered = filtered.filter(h => h.type === filters.type);
        if (filters.city !== 'All') filtered = filtered.filter(h => h.city === filters.city);
        if (filters.minRooms) filtered = filtered.filter(h => h.rooms >= parseInt(filters.minRooms, 10));
        return filtered;
    }, [filters]);

    const displayData = useMemo(() => {
        return calculateScenarioMetrics(activeScenario, filteredHotels);
    }, [activeScenario, filteredHotels]);

    const resetFilters = useCallback(() => setFilters({ type: 'All', city: 'All', minRooms: '' }), []);
    
    const createNewScenario = useCallback(() => {
        const newScenario: Scenario = {
            id: `s${scenarios.length + 1}`,
            name: `Custom ${scenarios.filter(s => s.name.startsWith('Custom')).length + 1}`,
            isEditable: true,
            channelMix: JSON.parse(JSON.stringify(baselineChannelMix)),
            assumptions: JSON.parse(JSON.stringify(baselineAssumptions)),
            hotels: baseHotels,
        };
        setScenarios(prev => [...prev, newScenario]);
        setActiveScenarioId(newScenario.id);
        setComparisonMode(false);
    }, [scenarios]);
    
    const handleChannelMixUpdate = (updatedMix: ChannelGroup[]) => {
        setScenarios(prev => prev.map(s => s.id === activeScenarioId ? { ...s, channelMix: updatedMix } : s));
    };

    return (
        <div className="space-y-4 h-[calc(100vh-6rem)] flex flex-col">
             <Card className="p-3 flex-shrink-0">
                <div className="flex flex-wrap justify-between items-center gap-2">
                    <div className="flex items-center flex-wrap gap-1 border-r border-gray-200 pr-4">
                         <h3 className="text-sm font-semibold text-gray-600 mr-2">Scenarios:</h3>
                        {scenarios.map(scenario => (
                            <Button key={scenario.id} variant={(activeScenarioId === scenario.id && !isComparisonMode) ? 'solid' : 'ghost'} size="sm" onClick={() => { setActiveScenarioId(scenario.id); setComparisonMode(false); }}>{scenario.name}</Button>
                        ))}
                    </div>
                     <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={createNewScenario}><PlusIcon/> Create New</Button>
                        <Button variant={isComparisonMode ? "solid" : "outline"} size="sm" onClick={() => setComparisonMode(!isComparisonMode)}><CompareIcon/> Compare Scenarios</Button>
                    </div>
                </div>
            </Card>

            <div className="flex-grow grid grid-cols-12 gap-6 min-h-0">
                <div className="col-span-12 lg:col-span-2">
                    <FilterPanel filters={filters} setFilters={setFilters} onReset={resetFilters} cities={uniqueCities} />
                </div>
                
                {isComparisonMode ? (
                    <div className="col-span-12 lg:col-span-10">
                         <ScenarioComparisonView scenarios={scenarios} filters={filters} />
                    </div>
                ) : (
                    <>
                        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
                           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {displayData.kpis.map(kpi => <KpiCard key={kpi.title} kpi={kpi} />)}
                            </div>
                            <div className="flex-grow min-h-0">
                                <InteractiveMap hotels={filteredHotels} />
                            </div>
                        </div>
                        <div className="col-span-12 lg:col-span-3">
                           <ChannelMixEditor scenario={activeScenario} onUpdate={handleChannelMixUpdate} />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
export default SimulationDashboard;
