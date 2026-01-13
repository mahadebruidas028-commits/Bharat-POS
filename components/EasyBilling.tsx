
import React, { useState, useRef } from 'react';
import { ICONS } from '../constants';
import { Product, CartItem, PaymentMethod, BusinessMode, Order, Customer } from '../types';

interface EasyBillingProps {
  products: Product[];
  customers: Customer[];
  onOrderComplete: (order: Order, customer?: Customer) => void;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  businessMode: BusinessMode;
}

const EasyBilling: React.FC<EasyBillingProps> = ({ 
  products, 
  customers,
  onOrderComplete, 
  cart, 
  setCart, 
  businessMode 
}) => {
  // Customer State
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Use first 12 items as "Quick Picks"
  const quickPicks = products.slice(0, 12);

  const handlePhoneChange = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '').slice(0, 10);
    setCustomerPhone(cleanPhone);
    
    if (cleanPhone.length === 10) {
      const existing = customers.find(c => c.phone === cleanPhone);
      if (existing) {
        setSelectedCustomer(existing);
        setCustomerName(existing.name);
        setIsNewCustomer(false);
      } else {
        setSelectedCustomer(null);
        setIsNewCustomer(true);
        setTimeout(() => nameInputRef.current?.focus(), 100);
      }
    } else {
      setSelectedCustomer(null);
      setIsNewCustomer(false);
    }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const clearCart = () => setCart([]);

  const subTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const gstTotal = cart.reduce((acc, item) => acc + (item.price * (item.gstPercent / 100) * item.quantity), 0);
  const finalTotal = subTotal + gstTotal;

  const handleQuickPay = () => {
    if (cart.length === 0) return;

    let customerToSave: Customer | undefined = undefined;
    if (customerPhone.length === 10) {
      customerToSave = {
        id: selectedCustomer?.id || Date.now().toString(),
        name: customerName || 'Valued Customer',
        phone: customerPhone,
        totalOrders: (selectedCustomer?.totalOrders || 0) + 1,
        totalSpent: (selectedCustomer?.totalSpent || 0) + finalTotal,
        lastVisit: Date.now()
      };
    }

    const newOrder: Order = {
      id: Date.now().toString(),
      items: [...cart],
      totalAmount: subTotal,
      gstAmount: gstTotal,
      discount: 0,
      finalAmount: finalTotal,
      paymentMethod: PaymentMethod.CASH,
      timestamp: Date.now(),
      orderType: businessMode,
      invoiceNumber: `INV-${Math.floor(Math.random() * 90000) + 10000}`,
      customer: customerToSave
    };

    onOrderComplete(newOrder, customerToSave);
    
    // Reset local state
    setCustomerPhone('');
    setCustomerName('');
    setSelectedCustomer(null);
    setIsNewCustomer(false);
  };

  return (
    <div className="flex h-[calc(100vh-120px)] gap-6">
      <div className="flex-1">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            {ICONS.Zap} Quick Picks
          </h3>
          <p className="text-sm text-slate-500">Fastest selling items for quick checkout</p>
        </div>
        
        <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
          {quickPicks.map(product => (
            <button
              key={product.id}
              onClick={() => addToCart(product)}
              className="bg-white p-4 rounded-2xl border-2 border-slate-100 hover:border-orange-500 hover:shadow-xl hover:shadow-orange-500/10 transition-all active:scale-[0.98] group flex flex-col items-center text-center gap-2"
            >
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors">
                {product.type === BusinessMode.GROCERY ? ICONS.Grocery : ICONS.Coffee}
              </div>
              <span className="font-bold text-slate-800 text-sm">{product.name}</span>
              <span className="text-orange-600 font-black">₹{product.price}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="w-[380px] flex flex-col gap-4">
        <div className="flex-1 bg-white rounded-[32px] border border-slate-200 flex flex-col shadow-sm overflow-hidden">
          {/* Customer Section */}
          <div className="p-5 border-b border-slate-50 bg-slate-50/30 space-y-3">
             <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">+91</span>
                  <input 
                    type="tel" 
                    placeholder="Mobile Number" 
                    className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-black outline-none focus:border-orange-500"
                    value={customerPhone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                  />
                </div>
                <input 
                  ref={nameInputRef}
                  type="text" 
                  placeholder="Name" 
                  className={`w-1/3 p-2.5 border rounded-xl text-xs font-black outline-none transition-all ${isNewCustomer ? 'bg-orange-50 border-orange-200' : 'bg-white border-slate-200'}`}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
             </div>
             {selectedCustomer && (
               <div className="px-3 py-1.5 bg-green-50 text-green-700 text-[10px] font-black rounded-lg border border-green-100 flex justify-between animate-in zoom-in">
                 <span>{ICONS.User} REPEAT</span>
                 <span>Spent: ₹{selectedCustomer.totalSpent.toFixed(0)}</span>
               </div>
             )}
          </div>

          <div className="p-5 flex justify-between items-center bg-white">
            <h4 className="font-black text-slate-800 text-sm uppercase tracking-widest">Active Cart</h4>
            <button onClick={clearCart} className="text-[10px] font-black text-red-500 hover:underline uppercase tracking-widest">Clear</button>
          </div>
          
          <div className="flex-1 overflow-y-auto px-5 space-y-3">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between items-center p-3 bg-slate-50/50 rounded-xl border border-slate-50">
                <div className="flex flex-col">
                  <span className="font-bold text-slate-800 text-xs uppercase">{item.name}</span>
                  <span className="text-[10px] text-slate-400 font-medium">Qty: {item.quantity} × ₹{item.price}</span>
                </div>
                <span className="font-black text-slate-900 text-xs">₹{item.price * item.quantity}</span>
              </div>
            ))}
            {cart.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center opacity-20 text-slate-400 py-10">
                {ICONS.Bag}
                <p className="mt-2 text-[10px] font-black uppercase tracking-widest">Empty Cart</p>
              </div>
            )}
          </div>

          <div className="mt-auto p-6 bg-slate-900 text-white space-y-4">
            <div className="flex justify-between items-end">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">Total Payable</span>
                <span className="text-4xl font-black tracking-tighter">₹{finalTotal.toFixed(0)}</span>
              </div>
            </div>
            
            <button
              onClick={handleQuickPay}
              disabled={cart.length === 0}
              className="w-full py-5 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-800 disabled:text-slate-700 text-white font-black text-xl rounded-2xl shadow-xl shadow-orange-500/20 transition-all flex items-center justify-center gap-3 active:scale-95"
            >
              {ICONS.Zap} CASH SETTLE
            </button>
            <p className="text-[9px] text-center text-slate-500 uppercase tracking-[0.3em] font-black">Express Billing Enabled</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EasyBilling;
