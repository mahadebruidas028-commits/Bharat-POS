
import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area 
} from 'recharts';
// Import PieChart from lucide-react for the background decoration
import { PieChart } from 'lucide-react';
import { ICONS } from '../constants';
import { Order, Product } from '../types';
import { getSalesInsights } from '../services/geminiService';

interface DashboardProps {
  orders: Order[];
  inventory: Product[];
}

const Dashboard: React.FC<DashboardProps> = ({ orders, inventory }) => {
  const [insights, setInsights] = useState<string>('Analyzing business performance...');
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      setIsLoadingInsights(true);
      const text = await getSalesInsights(orders, inventory);
      setInsights(text || '');
      setIsLoadingInsights(false);
    };
    if (orders.length > 0) {
      fetchInsights();
    }
  }, [orders, inventory]);

  const todaySales = orders.filter(o => 
    new Date(o.timestamp).toDateString() === new Date().toDateString()
  ).reduce((acc, curr) => acc + curr.finalAmount, 0);

  const lowStockCount = inventory.filter(i => i.stock < 10).length;

  const chartData = [
    { name: 'Mon', sales: 4000 },
    { name: 'Tue', sales: 3000 },
    { name: 'Wed', sales: 2000 },
    { name: 'Thu', sales: 2780 },
    { name: 'Fri', sales: 1890 },
    { name: 'Sat', sales: 2390 },
    { name: 'Sun', sales: 3490 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Overview</h2>
        <div className="text-sm text-slate-500">Last updated: {new Date().toLocaleTimeString()}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Today's Sales" value={`₹${todaySales.toFixed(2)}`} icon={ICONS.Billing} color="blue" />
        <StatCard title="Total Orders" value={orders.length.toString()} icon={ICONS.Inventory} color="green" />
        <StatCard title="Low Stock Items" value={lowStockCount.toString()} icon={ICONS.Alert} color="red" />
        <StatCard title="Active Tables" value="4" icon={ICONS.Restaurant} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-6">Sales Performance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="sales" stroke="#f97316" fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-xl shadow-sm overflow-hidden relative">
          <div className="relative z-10">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="text-orange-400">✨</span> AI Insights
            </h3>
            {isLoadingInsights ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-slate-700 rounded w-full"></div>
                <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                <div className="h-4 bg-slate-700 rounded w-5/6"></div>
              </div>
            ) : (
              <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                {insights}
              </div>
            )}
          </div>
          <div className="absolute top-0 right-0 -mr-10 -mt-10 opacity-10">
            <PieChart size={200} />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-sm uppercase tracking-wider border-b border-slate-50">
                <th className="pb-4 font-medium">Invoice #</th>
                <th className="pb-4 font-medium">Items</th>
                <th className="pb-4 font-medium">Amount</th>
                <th className="pb-4 font-medium">Method</th>
                <th className="pb-4 font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id} className="text-slate-600">
                  <td className="py-4 font-medium">#{order.invoiceNumber}</td>
                  <td className="py-4">{order.items.length} items</td>
                  <td className="py-4">₹{order.finalAmount.toFixed(2)}</td>
                  <td className="py-4">
                    <span className="px-2 py-1 bg-slate-100 rounded text-xs font-medium uppercase">
                      {order.paymentMethod}
                    </span>
                  </td>
                  <td className="py-4 text-slate-400 text-sm">
                    {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }: { title: string, value: string, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
    <div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <h4 className="text-2xl font-bold text-slate-800 mt-1">{value}</h4>
    </div>
    <div className={`p-3 rounded-xl bg-${color}-50 text-${color}-600`}>
      {icon}
    </div>
  </div>
);

export default Dashboard;
