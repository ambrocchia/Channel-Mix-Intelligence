import React, { useState, useMemo, useCallback } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { Card } from './ui/Card';
import { Kpi, Hotel, PropertyType, Scenario } from '../types';
import { DollarSignIcon, TrendingUpIcon, UsersIcon, FilterIcon, BuildingIcon, FinancialIcon, GlobeIcon, PlusIcon, CompareIcon } from './icons/Icons';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
import { Input } from './ui/Input';

// --- MOCK DATA ---
const baseHotels: Hotel[] = [
  { id: 'h1', name: 'Grand Hyatt', city: 'New York', coordinates: { lat: 40.7128, lng: -74.0060 }, type: PropertyType.Business, rooms: 450, avgRate: 320, margin: 22, occupancy: 92, nationalities: [{ name: 'USA', value: 60, color: '#3b82f6' }, { name: 'Europe', value: 25, color: '#22c55e' }, { name: 'Asia', value: 10, color: '#f97316'}, { name: 'Other', value: 5, color: '#6b7280'}] },
  { id: 'h2', name: 'Beachfront Resort', city: 'Cancun', coordinates: { lat: 21.1619, lng: -86.8515 }, type: PropertyType.Leisure, rooms: 280, avgRate: 250, margin: 18, occupancy: 95, nationalities: [{ name: 'USA', value: 50, color: '#3b82f6' }, { name: 'Europe', value: 30, color: '#22c55e' }, { name: 'LatAm', value: 15, color: '#f97316'}, { name: 'Other', value: 5, color: '#6b7280'}] },
  { id: 'h3', name: 'The Ritz', city: 'London', coordinates: { lat: 51.5099, lng: -0.1180 }, type: PropertyType.Business, rooms: 320, avgRate: 450, margin: 28, occupancy: 88, nationalities: [{ name: 'USA', value: 20, color: '#3b82f6' }, { name: 'Europe', value: 65, color: '#22c55e' }, { name: 'Asia', value: 10, color: '#f97316'}, { name: 'Other', value: 5, color: '#6b7280'}] },
  { id: 'h4', name: 'Tokyo Palace', city: 'Tokyo', coordinates: { lat: 35.6895, lng: 139.6917 }, type: PropertyType.Business, rooms: 510, avgRate: 400, margin: 25, occupancy: 94, nationalities: [{ name: 'USA', value: 15, color: '#3b82f6' }, { name: 'Europe', value: 20, color: '#22c55e' }, { name: 'Asia', value: 60, color: '#f97316'}, { name: 'Other', value: 5, color: '#6b7280'}] },
  { id: 'h5', name: 'Sydney Harbour View', city: 'Sydney', coordinates: { lat: -33.8688, lng: 151.2093 }, type: PropertyType.Leisure, rooms: 300, avgRate: 280, margin: 15, occupancy: 85, nationalities: [{ name: 'USA', value: 10, color: '#3b82f6' }, { name: 'Europe', value: 25, color: '#22c55e' }, { name: 'Oceania', value: 55, color: '#f97316'}, { name: 'Other', value: 10, color: '#6b7280'}] },
  { id: 'h6', name: 'Alpine Chalet', city: 'Zermatt', coordinates: { lat: 46.0207, lng: 7.7491 }, type: PropertyType.VacationRental, rooms: 80, avgRate: 550, margin: 35, occupancy: 78, nationalities: [{ name: 'USA', value: 10, color: '#3b82f6' }, { name: 'Europe', value: 80, color: '#22c55e' }, { name: 'Asia', value: 5, color: '#f97316'}, { name: 'Other', value: 5, color: '#6b7280'}] },
];

const mockScenarios: Scenario[] = [
    { id: 's1', name: 'Baseline', hotels: baseHotels },
    { id: 's2', name: 'Optimized', hotels: baseHotels.map(h => ({ ...h, margin: h.margin * 1.1, avgRate: h.avgRate * 1.05 })) },
    { id: 's3', name: 'Aggressive', hotels: baseHotels.map(h => ({ ...h, occupancy: Math.min(100, h.occupancy * 1.08), margin: h.margin * 0.95 })) },
];

// --- UTILITY FUNCTIONS ---
const calculateKpis = (hotels: Hotel[]): Kpi[] => {
    if (hotels.length === 0) return [];
    const totalRooms = hotels.reduce((sum, h) => sum + h.rooms, 0);
    const avgOccupancy = hotels.reduce((sum, h) => sum + h.occupancy * h.rooms, 0) / totalRooms || 0;
    const avgRate = hotels.reduce((sum, h) => sum + h.avgRate * h.rooms, 0) / totalRooms || 0;
    const avgMargin = hotels.reduce((sum, h) => sum + h.margin * h.rooms, 0) / totalRooms || 0;
    const financialOpt = hotels.length * 15000; // Mock calculation
    return [
        { title: 'Avg. Margin', value: `${avgMargin.toFixed(1)}%`, change: '', changeType: 'increase', icon: <DollarSignIcon /> },
        { title: 'Avg. Rate', value: `€${avgRate.toFixed(2)}`, change: '', changeType: 'increase', icon: <TrendingUpIcon /> },
        { title: 'Avg. Occupancy', value: `${avgOccupancy.toFixed(1)}%`, change: '', changeType: 'increase', icon: <UsersIcon /> },
        { title: 'Financial Opt. Margin', value: `+€${(financialOpt / 1000).toFixed(0)}k`, change: '', changeType: 'increase', icon: <FinancialIcon /> }
    ];
};

// --- SUB-COMPONENTS ---
const KpiCard: React.FC<{ kpi: Kpi }> = ({ kpi }) => ( <Card className="flex items-center justify-between p-3"> <div> <p className="text-xs text-gray-500">{kpi.title}</p> <p className="text-xl font-bold text-gray-800">{kpi.value}</p> </div> <div className="bg-primary-light p-2 rounded-full">{kpi.icon}</div> </Card> );
const FilterPanel: React.FC<{ filters: any; setFilters: any; onReset: any; cities: string[] }> = ({ filters, setFilters, onReset, cities }) => {
    const handleFilterChange = (key: string, value: string) => setFilters((prev: any) => ({ ...prev, [key]: value }));
    return (
        <Card title="Filters & Segments" className="h-full flex flex-col">
            <div className="space-y-4 flex-grow">
                <Select label="Property Type" value={filters.type} onChange={(e) => handleFilterChange('type', e.target.value)} options={['All', ...Object.values(PropertyType)]} />
                <Select label="City" value={filters.city} onChange={(e) => handleFilterChange('city', e.target.value)} options={['All', ...cities]} />
                <Input label="Min. Rooms" type="number" placeholder="e.g., 300" value={filters.minRooms} onChange={(e) => handleFilterChange('minRooms', e.target.value)} />
                <Select label="Performance Tier" value={filters.performance} onChange={(e) => handleFilterChange('performance', e.target.value)} options={['All', 'High Margin (>25%)', 'Low Margin (<20%)']} />
            </div>
            <Button variant="outline" onClick={onReset} className="w-full mt-4"> <FilterIcon /> Reset Filters </Button>
        </Card>
    );
};
const InteractiveMap: React.FC<{ hotels: Hotel[]; selectedHotelId: string | null; onSelectHotel: (id: string | null) => void }> = ({ hotels, selectedHotelId, onSelectHotel }) => {
    const MAP_WIDTH = 800; const MAP_HEIGHT = 400;
    const project = (lat: number, lng: number) => ({ x: (lng + 180) * (MAP_WIDTH / 360), y: (MAP_HEIGHT / 2) - (MAP_WIDTH / (2 * Math.PI)) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI / 180) / 2)) });
    const getMarginColor = (margin: number) => margin > 25 ? 'fill-profit' : margin < 20 ? 'fill-danger' : 'fill-risk';
    return (
        <Card title="Hotel Network Performance" className="h-full flex flex-col">
            <div className="flex-grow bg-blue-100 rounded-md relative overflow-hidden" onClick={() => onSelectHotel(null)}>
                <svg width="100%" height="100%" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
                    <path d="M400,200 m-200,0 a200,200 0 1,0 400,0 a200,200 0 1,0 -400,0" fill="#e0f2fe" stroke="#a5f3fc" strokeWidth="0.5" />
                    <text x="50" y="30" fontSize="12" fill="#0369a1">The Americas</text>
                    <text x="350" y="80" fontSize="12" fill="#0369a1">Europe & Africa</text>
                    <text x="600" y="150" fontSize="12" fill="#0369a1">Asia & Oceania</text>
                    {hotels.map(hotel => {
                        const { x, y } = project(hotel.coordinates.lat, hotel.coordinates.lng);
                        const isSelected = hotel.id === selectedHotelId;
                        return (
                            <g key={hotel.id} transform={`translate(${x}, ${y})`} onClick={(e) => { e.stopPropagation(); onSelectHotel(hotel.id); }}>
                                <circle cx="0" cy="0" r={isSelected ? 8 : 5} className={`${getMarginColor(hotel.margin)} cursor-pointer transition-all duration-300`} stroke="#fff" strokeWidth={isSelected ? "2" : "1"} />
                                <title>{`${hotel.name} (${hotel.city})\nMargin: ${hotel.margin}%`}</title>
                            </g>
                        );
                    })}
                </svg>
            </div>
            <p className="text-xs text-center text-gray-500 mt-2">Click on a hotel to isolate its data. Click map to view aggregate.</p>
        </Card>
    );
};
const NationalityBreakdown: React.FC<{ data: { name: string, value: number, color: string }[] }> = ({ data }) => {
    return (
        <Card title="Guest Nationality Forecast" className="h-full flex flex-col">
            <div className="flex-grow">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} labelLine={false}
                            label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
// Fix: Destructured properties from recharts callbacks can be of mixed types.
// Explicitly converting them to numbers before performing arithmetic operations
// prevents potential runtime errors and satisfies TypeScript's type checker.
                                const numericInnerRadius = Number(innerRadius);
                                const numericOuterRadius = Number(outerRadius);
                                const radius = numericInnerRadius + (numericOuterRadius - numericInnerRadius) * 1.2;
                                const x = Number(cx) + radius * Math.cos(-midAngle * (Math.PI / 180));
                                const y = Number(cy) + radius * Math.sin(-midAngle * (Math.PI / 180));
                                return <text x={x} y={y} fill="#4b5563" textAnchor={x > Number(cx) ? 'start' : 'end'} dominantBaseline="central" fontSize={12}>{`${(percent * 100).toFixed(0)}%`}</text>;
                            }}
                        >
                            {data.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                        </Pie>
                        <Tooltip formatter={(value) => `${value}%`} />
                        <Legend iconSize={10} wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
};
const ScenarioComparisonTable: React.FC<{ scenarios: Scenario[]; filters: any }> = ({ scenarios, filters }) => {
    const kpiTitles = ['Avg. Margin', 'Avg. Rate', 'Avg. Occupancy', 'Financial Opt. Margin'];
    const calculatedData = useMemo(() => {
        return scenarios.map(scenario => {
            let filtered = scenario.hotels;
            if (filters.type !== 'All') filtered = filtered.filter(h => h.type === filters.type);
            if (filters.city !== 'All') filtered = filtered.filter(h => h.city === filters.city);
            if (filters.minRooms) filtered = filtered.filter(h => h.rooms >= parseInt(filters.minRooms));
            if (filters.performance === 'High Margin (>25%)') filtered = filtered.filter(h => h.margin > 25);
            else if (filters.performance === 'Low Margin (<20%)') filtered = filtered.filter(h => h.margin < 20);
            
            const kpis = calculateKpis(filtered);
            const kpiMap = new Map(kpis.map(k => [k.title, k.value]));
            return { name: scenario.name, kpis: kpiMap };
        });
    }, [scenarios, filters]);

    return (
        <Card title="Scenario KPI Comparison" className="h-full">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Metric</th>
                            {calculatedData.map(data => <th key={data.name} scope="col" className="px-6 py-3 text-center">{data.name}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {kpiTitles.map(title => (
                            <tr key={title} className="bg-white border-b">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{title}</th>
                                {calculatedData.map(data => <td key={data.name} className="px-6 py-4 text-center font-semibold text-lg text-gray-800">{data.kpis.get(title) || 'N/A'}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

// --- MAIN DASHBOARD COMPONENT ---
const SimulationDashboard: React.FC = () => {
    const [scenarios, setScenarios] = useState<Scenario[]>(mockScenarios);
    const [activeScenarioId, setActiveScenarioId] = useState<string>(mockScenarios[0].id);
    const [filters, setFilters] = useState({ type: 'All', city: 'All', minRooms: '', performance: 'All' });
    const [selectedHotelId, setSelectedHotelId] = useState<string | null>(null);
    const [isComparisonMode, setComparisonMode] = useState(false);

    const activeScenario = useMemo(() => scenarios.find(s => s.id === activeScenarioId)!, [scenarios, activeScenarioId]);
    const uniqueCities = useMemo(() => [...new Set(activeScenario.hotels.map(h => h.city))], [activeScenario]);

    const filteredHotels = useMemo(() => {
        let filtered = activeScenario.hotels;
        if (filters.type !== 'All') filtered = filtered.filter(h => h.type === filters.type);
        if (filters.city !== 'All') filtered = filtered.filter(h => h.city === filters.city);
        if (filters.minRooms) filtered = filtered.filter(h => h.rooms >= parseInt(filters.minRooms));
        if (filters.performance !== 'All') {
            if (filters.performance === 'High Margin (>25%)') filtered = filtered.filter(h => h.margin > 25);
            else if (filters.performance === 'Low Margin (<20%)') filtered = filtered.filter(h => h.margin < 20);
        }
        return filtered;
    }, [activeScenario, filters]);

    const displayData = useMemo(() => {
        const sourceHotels = selectedHotelId ? activeScenario.hotels.filter(h => h.id === selectedHotelId) : filteredHotels;
        if (sourceHotels.length === 0) return { title: 'No Data for Selection', kpis: [], nationalityData: [] };
        
        const kpis = calculateKpis(sourceHotels);
        const nationalityMap = new Map<string, { total: number, color: string }>();
        sourceHotels.forEach(hotel => { hotel.nationalities.forEach(nat => { const existing = nationalityMap.get(nat.name) || { total: 0, color: nat.color }; nationalityMap.set(nat.name, { total: existing.total + nat.value, color: nat.color }); }); });
        let totalNatValue = 0;
        nationalityMap.forEach(v => totalNatValue += v.total);
        const nationalityData = Array.from(nationalityMap.entries()).map(([name, data]) => ({ name, value: (data.total / totalNatValue) * 100, color: data.color }));
        const title = selectedHotelId ? sourceHotels[0].name : `${filteredHotels.length} Properties Selected`;
        return { title, kpis, nationalityData };
    }, [filteredHotels, selectedHotelId, activeScenario]);

    const resetFilters = useCallback(() => {
        setFilters({ type: 'All', city: 'All', minRooms: '', performance: 'All' });
        setSelectedHotelId(null);
    }, []);
    
    const createNewScenario = useCallback(() => {
        const newScenario: Scenario = {
            id: `s${scenarios.length + 1}`,
            name: `Custom Scenario ${scenarios.filter(s => s.name.startsWith('Custom')).length + 1}`,
            hotels: baseHotels.map(h => ({ ...h, avgRate: h.avgRate * 0.9, occupancy: Math.min(100, h.occupancy * 1.1) })) // Example modification
        };
        setScenarios(prev => [...prev, newScenario]);
        setActiveScenarioId(newScenario.id);
        setComparisonMode(false);
    }, [scenarios]);

    return (
        <div className="space-y-4">
            <Card className="p-3">
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <div className="flex items-center flex-wrap gap-2 border-r pr-4">
                         <h3 className="text-md font-semibold text-gray-600 mr-2">Scenarios:</h3>
                        {scenarios.map(scenario => (
                            <Button key={scenario.id} variant={activeScenarioId === scenario.id ? 'solid' : 'ghost'} size="sm" onClick={() => setActiveScenarioId(scenario.id)}>{scenario.name}</Button>
                        ))}
                    </div>
                     <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={createNewScenario}><PlusIcon/> Create New</Button>
                        <Button variant={isComparisonMode ? "solid" : "outline"} size="sm" onClick={() => setComparisonMode(!isComparisonMode)}><CompareIcon/> Compare Scenarios</Button>
                    </div>
                    <div className="flex items-center gap-2">
                        <GlobeIcon className="w-6 h-6 text-primary" />
                        <span className="font-semibold text-lg text-gray-700">{isComparisonMode ? 'Comparison Mode' : displayData.title}</span>
                    </div>
                </div>
            </Card>
            <div className="flex flex-col lg:flex-row gap-6" style={{ height: 'calc(100vh - 16rem)' }}>
                <div className="w-full lg:w-1/4">
                    <FilterPanel filters={filters} setFilters={setFilters} onReset={resetFilters} cities={uniqueCities} />
                </div>
                <div className="w-full lg:w-3/4 flex flex-col gap-6">
                    {isComparisonMode ? (
                        <ScenarioComparisonTable scenarios={scenarios} filters={filters} />
                    ) : (
                        <>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {displayData.kpis.map(kpi => <KpiCard key={kpi.title} kpi={kpi} />)}
                            </div>
                            <div className="flex-grow grid grid-cols-1 xl:grid-cols-3 gap-6">
                                <div className="xl:col-span-2">
                                    <InteractiveMap hotels={filteredHotels} selectedHotelId={selectedHotelId} onSelectHotel={setSelectedHotelId} />
                                </div>
                                <div className="xl:col-span-1">
                                    <NationalityBreakdown data={displayData.nationalityData} />
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
export default SimulationDashboard;