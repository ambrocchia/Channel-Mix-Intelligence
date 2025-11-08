
import React from 'react';
import { Card } from './ui/Card';
import { ChannelPerformance, PerformanceTag } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertIcon, AiIcon } from './icons/Icons';

const performanceData: ChannelPerformance[] = [
  { channel: 'OTA', bookings: 12540, revenue: 2284000, forecast: 2150000, tag: PerformanceTag.Optimal },
  { channel: 'Direct', bookings: 6890, revenue: 1412000, forecast: 1550000, tag: PerformanceTag.BelowExpectation },
  { channel: 'TTOO', bookings: 5510, revenue: 991800, forecast: 950000, tag: PerformanceTag.Optimal },
  { channel: 'Agency', bookings: 2750, revenue: 577500, forecast: 650000, tag: PerformanceTag.CouldImprove },
];

const trendData = [
    { month: 'Jan', Forecast: 4000, Actual: 4200 },
    { month: 'Feb', Forecast: 3800, Actual: 3750 },
    { month: 'Mar', Forecast: 5100, Actual: 5300 },
    { month: 'Apr', Forecast: 4800, Actual: 4700 },
    { month: 'May', Forecast: 6200, Actual: 5900 },
    { month: 'Jun', Forecast: 7000, Actual: 7100 },
];

const heatmapData = [
    { channel: 'OTA', Q1: 5, Q2: 2, Q3: 3, Q4: -1 },
    { channel: 'Direct', Q1: -2, Q2: -8, Q3: -5, Q4: -10 },
    { channel: 'TTOO', Q1: 3, Q2: 5, Q3: 1, Q4: 2 },
    { channel: 'Agency', Q1: -5, Q2: -10, Q3: -8, Q4: -12 },
];

const PerformanceCard: React.FC<{ data: ChannelPerformance }> = ({ data }) => {
    const tagStyles = {
        [PerformanceTag.Optimal]: 'bg-profit-light text-profit-dark',
        [PerformanceTag.CouldImprove]: 'bg-risk-light text-risk-dark',
        [PerformanceTag.BelowExpectation]: 'bg-danger-light text-danger-dark',
    };

    return (
        <Card>
            <div className="flex justify-between items-start">
                <h3 className="font-bold text-lg">{data.channel}</h3>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${tagStyles[data.tag]}`}>
                    {data.tag}
                </span>
            </div>
            <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Real Bookings (RN)</span>
                    <span className="font-medium">{data.bookings.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Revenue</span>
                    <span className="font-medium">€{data.revenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Forecasted Revenue</span>
                    <span className="font-medium">€{data.forecast.toLocaleString()}</span>
                </div>
            </div>
        </Card>
    );
};

const HeatmapCell: React.FC<{ value: number }> = ({ value }) => {
    let bgColor = 'bg-gray-100';
    if (value > 3) bgColor = 'bg-profit';
    else if (value > 0) bgColor = 'bg-profit-light';
    else if (value < -7) bgColor = 'bg-danger';
    else if (value < 0) bgColor = 'bg-risk';
    
    return <div className={`w-full h-full flex items-center justify-center rounded ${bgColor} text-white font-bold`}>{value}%</div>;
};

const PerformanceMonitor: React.FC = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Real-Time Performance Monitor</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {performanceData.map(data => <PerformanceCard key={data.channel} data={data} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Forecast vs. Actual Distribution" className="lg:col-span-2">
            <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="Forecast" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                        <Line type="monotone" dataKey="Actual" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </Card>

        <Card title="Performance Deviation Heatmap (%)">
            <div className="space-y-2 h-full flex flex-col">
                <div className="grid grid-cols-5 gap-2 text-center text-sm font-bold text-gray-500">
                    <div></div><div>Q1</div><div>Q2</div><div>Q3</div><div>Q4</div>
                </div>
                {heatmapData.map(row => (
                    <div key={row.channel} className="grid grid-cols-5 gap-2 flex-1">
                        <div className="font-medium text-sm flex items-center">{row.channel}</div>
                        <HeatmapCell value={row.Q1} />
                        <HeatmapCell value={row.Q2} />
                        <HeatmapCell value={row.Q3} />
                        <HeatmapCell value={row.Q4} />
                    </div>
                ))}
            </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Smart Alerts">
            <div className="space-y-3">
                <div className="flex items-start space-x-3 p-3 bg-risk-light rounded-md">
                    <AlertIcon className="text-risk-dark mt-1 flex-shrink-0" />
                    <div>
                        <p className="font-semibold text-risk-dark">OTA exposure above plan, margin at risk.</p>
                        <p className="text-sm text-risk-dark/80">OTA channel is +15% vs forecast. Consider rate adjustments or promotions on direct channels.</p>
                    </div>
                </div>
                <div className="flex items-start space-x-3 p-3 bg-primary-light rounded-md">
                    <AlertIcon className="text-primary-dark mt-1 flex-shrink-0" />
                    <div>
                        <p className="font-semibold text-primary-dark">Shift percentage to Direct to recover margin.</p>
                        <p className="text-sm text-primary-dark/80">Direct channel performance is below target. A 5% shift from OTA to Direct could recover €50k in margin.</p>
                    </div>
                </div>
            </div>
        </Card>
        <Card title="AI Recommendations">
             <div className="space-y-3">
                <div className="flex items-start space-x-3 p-3 bg-indigo-50 rounded-md">
                    <AiIcon className="text-indigo-600 mt-1 flex-shrink-0" />
                    <div>
                        <p className="font-semibold text-indigo-800">New market trend detected.</p>
                        <p className="text-sm text-indigo-700">Increased demand from Scandinavian markets for summer months. Launch targeted campaigns on OTAs popular in that region.</p>
                    </div>
                </div>
                <div className="flex items-start space-x-3 p-3 bg-indigo-50 rounded-md">
                    <AiIcon className="text-indigo-600 mt-1 flex-shrink-0" />
                    <div>
                        <p className="font-semibold text-indigo-800">Optimize cancellation policy for TTOO.</p>
                        <p className="text-sm text-indigo-700">Current TTOO cancellation rates are lower than market average. Consider a slightly more flexible policy to attract larger groups.</p>
                    </div>
                </div>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default PerformanceMonitor;
