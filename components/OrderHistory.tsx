
import React, { useState } from 'react';
import { ICONS } from '../constants';
import { Order } from '../types';

interface OrderHistoryProps {
  orders: Order[];
  onCopyOrder: (order: Order) => void;
}

const OrderHistory: React.FC<OrderHistoryProps> = ({ orders, onCopyOrder }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders.filter(o => 
    o.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.items.some(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Transaction History</h2>
          <p className="text-xs text-slate-500 mt-1">Total {orders.length} orders processed</p>
        </div>
        <div className="relative w-full md:w-96">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {ICONS.Search}
          </span>
          <input
            type="text"
            placeholder="Search by Invoice or Item name..."
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:bg-white focus:border-orange-500 transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredOrders.length === 0 ? (
          <div className="bg-white p-20 rounded-2xl border border-dashed border-slate-200 flex flex-col items-center text-slate-400">
            <div className="mb-4 opacity-20">{ICONS.History}</div>
            <p className="font-medium">No orders found</p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div key={order.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-6 hover:shadow-md transition-shadow group">
              <div className="flex-1 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-black text-slate-800 tracking-tighter">#{order.invoiceNumber}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      order.paymentMethod === 'CASH' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                      {order.paymentMethod}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-medium">
                    {new Date(order.timestamp).toLocaleString()}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {order.items.map((item, i) => (
                    <span key={i} className="text-xs bg-slate-50 text-slate-500 px-2 py-1 rounded border border-slate-100">
                      {item.name} <span className="font-bold text-slate-700">x{item.quantity}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="md:w-64 border-t md:border-t-0 md:border-l border-slate-50 pt-4 md:pt-0 md:pl-6 flex flex-col justify-between items-end gap-4">
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Grand Total</p>
                  <h4 className="text-2xl font-black text-orange-600">₹{order.finalAmount.toFixed(2)}</h4>
                </div>
                
                <div className="flex gap-2 w-full">
                  <button 
                    onClick={() => onCopyOrder(order)}
                    className="flex-1 py-2.5 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                  >
                    {ICONS.Copy} Repeat Order
                  </button>
                  <button 
                    className="p-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-colors"
                    title="Print Receipt"
                  >
                    {ICONS.Print}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
