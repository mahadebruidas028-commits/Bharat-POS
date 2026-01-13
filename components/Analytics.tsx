
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart as RePieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { Order, PaymentMethod } from '../types';
import { ICONS } from '../constants';

interface AnalyticsProps {
  orders: Order[];
}

const Analytics: React.FC<AnalyticsProps> = ({ orders }) => {
  // Process Data for Payment Methods
  const paymentData = [
    { name: 'Cash', value: orders.filter(o => o.paymentMethod === PaymentMethod.CASH).reduce((a, b) => a + b.finalAmount, 0) },
    { name: 'UPI', value: orders.filter(o => o.paymentMethod === PaymentMethod.UPI).reduce((a, b) => a + b.finalAmount, 0) },
    { name: 'Card', value: orders.filter(o => o.paymentMethod === PaymentMethod.CARD).reduce((a, b) => a + b.finalAmount, 0) },
  ].filter(d => d.value > 0);

  const COLORS = ['#f97316', '#3b82f6', '#10b981'];

  // Process Sales by Hour/Day (Last 7 orders for demo trend)
  const trendData = orders.slice(-7).reverse().map(o => ({
    time: new Date(o.timestamp).toLocaleTimeString([], { hour: '2-digit' }),
    amount: o.finalAmount
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
          <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-8">Revenue Distribution</h3>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={paymentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {paymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RePieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {paymentData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }}></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase leading-none">{d.name}</p>
                    <p className="text-sm font-black text-slate-800">₹{d.value.toFixed(0)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
          <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-8">Recent Transaction Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="amount" fill="#f97316" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 text-white p-8 rounded-[40px] shadow-2xl relative overflow-hidden group">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <h2 className="text-3xl font-black tracking-tighter uppercase leading-none mb-2">Profit Growth Insight</h2>
            <p className="text-slate-400 text-sm font-medium">Daily average is up by 12% compared to last week.</p>
          </div>
          <div className="flex gap-4">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">Total Margin</p>
              <h4 className="text-2xl font-black">₹{ (orders.reduce((a, b) => a + b.finalAmount, 0) * 0.15).toFixed(0) }</h4>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Conversion</p>
              <h4 className="text-2xl font-black">84%</h4>
            </div>
          </div>
        </div>
        <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl transition-all group-hover:scale-110"></div>
      </div>
    </div>
  );
};

export default Analytics;
