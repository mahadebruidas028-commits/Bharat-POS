
import React, { useState, useEffect } from 'react';
import { 
  BusinessMode, 
  UserRole, 
  Order, 
  Product, 
  BusinessSettings, 
  DEFAULT_UNITS,
  CartItem,
  PaymentMethod,
  Customer
} from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Billing from './components/Billing';
import EasyBilling from './components/EasyBilling';
import OrderHistory from './components/OrderHistory';
import Receipt from './components/Receipt';
import Inventory from './components/Inventory';
import Analytics from './components/Analytics';
import { ICONS } from './constants';
import { printerService } from './services/thermalPrinterService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('billing');
  const [businessMode, setBusinessMode] = useState<BusinessMode>(BusinessMode.GROCERY);
  
  // Persistent State
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('bharatpos_orders');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('bharatpos_products');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', name: 'Aashirvaad Atta (5kg)', category: 'Rice', price: 245, mrp: 280, gstPercent: 5, stock: 45, unit: 'PKT', barcode: '8901231', isAvailable: true, type: BusinessMode.GROCERY },
      { id: '4', name: 'Fortune Soyabean Oil (1L)', category: 'Oil', price: 145, mrp: 165, gstPercent: 5, stock: 12, unit: 'LITRE', barcode: '8905672', isAvailable: true, type: BusinessMode.GROCERY },
      { id: '7', name: 'Maggi Masala Noodles (70g)', category: 'Snacks', price: 14, mrp: 14, gstPercent: 12, stock: 100, unit: 'PCS', barcode: '8908001', isAvailable: true, type: BusinessMode.GROCERY },
      { id: '11', name: 'Red Label Tea (250g)', category: 'Beverages', price: 125, mrp: 140, gstPercent: 5, stock: 25, unit: 'PKT', barcode: '8909001', isAvailable: true, type: BusinessMode.GROCERY },
      { id: '14', name: 'Amul Taaza Milk (500ml)', category: 'Dairy', price: 27, mrp: 27, gstPercent: 0, stock: 50, unit: 'PKT', barcode: '8901001', isAvailable: true, type: BusinessMode.GROCERY },
      { id: '17', name: 'Tata Salt (1kg)', category: 'Spices', price: 25, mrp: 28, gstPercent: 0, stock: 80, unit: 'PKT', barcode: '8902001', isAvailable: true, type: BusinessMode.GROCERY },
      { id: '20', name: 'Surf Excel Easy Wash (1kg)', category: 'Cleaning', price: 125, mrp: 140, gstPercent: 18, stock: 20, unit: 'PKT', barcode: '8903001', isAvailable: true, type: BusinessMode.GROCERY },
    ];
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('bharatpos_customers');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<BusinessSettings>(() => {
    const saved = localStorage.getItem('bharatpos_settings');
    return saved ? JSON.parse(saved) : {
      shopName: "Bharat SuperMart",
      address: "B-42, Sector 18, Noida, Uttar Pradesh",
      gstNumber: "09AAACB1234F1Z5",
      phone: "+91 98765 43210",
      isGstEnabled: true,
      language: 'EN',
      mode: BusinessMode.GROCERY,
      theme: 'LIGHT',
      availableUnits: [...DEFAULT_UNITS]
    };
  });

  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [isPrinterConnected, setIsPrinterConnected] = useState(false);
  const [printerType, setPrinterType] = useState<string | null>(null);

  const [activeCart, setActiveCart] = useState<CartItem[]>([]);
  const [activeDiscount, setActiveDiscount] = useState<number>(0);
  const [activePaymentMethod, setActivePaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);

  useEffect(() => {
    localStorage.setItem('bharatpos_orders', JSON.stringify(orders));
    localStorage.setItem('bharatpos_products', JSON.stringify(products));
    localStorage.setItem('bharatpos_customers', JSON.stringify(customers));
    localStorage.setItem('bharatpos_settings', JSON.stringify(settings));
  }, [orders, products, customers, settings]);

  const handleOrderComplete = (order: Order, customerData?: Customer) => {
    setOrders(prev => [order, ...prev]);
    setLastOrder(order);
    setProducts(prev => prev.map(p => {
      const item = order.items.find(i => i.id === p.id);
      return item ? { ...p, stock: Math.max(0, p.stock - item.quantity) } : p;
    }));
    if (customerData) {
      setCustomers(prev => {
        const exists = prev.find(c => c.phone === customerData.phone);
        if (exists) {
          return prev.map(c => c.phone === customerData.phone ? {
            ...c, 
            name: customerData.name,
            totalOrders: c.totalOrders + 1,
            totalSpent: c.totalSpent + order.finalAmount,
            lastVisit: Date.now()
          } : c);
        }
        return [...prev, customerData];
      });
    }
    setActiveCart([]);
    setActiveDiscount(0);
    if (isPrinterConnected) printerService.printReceipt(order, settings);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 overflow-hidden text-slate-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} userRole="ADMIN" />
      
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8 no-print">
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight uppercase leading-none">
              {activeTab === 'dashboard' ? 'Overview' : activeTab.replace('-', ' ')}
            </h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
              {settings.shopName} Smart Suite
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest transition-all ${isPrinterConnected ? 'bg-green-50 border-green-200 text-green-600 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
               <span className={`w-1.5 h-1.5 rounded-full ${isPrinterConnected ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></span>
               {isPrinterConnected ? `${printerType} Ready` : 'No Printer'}
            </div>
            <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner">
               <button onClick={() => setBusinessMode(BusinessMode.GROCERY)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${businessMode === BusinessMode.GROCERY ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}>Grocery</button>
               <button onClick={() => setBusinessMode(BusinessMode.RESTAURANT)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${businessMode === BusinessMode.RESTAURANT ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}>Kitchen</button>
            </div>
          </div>
        </header>

        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {activeTab === 'dashboard' && <Dashboard orders={orders} inventory={products} />}
          {activeTab === 'billing' && (
            <Billing 
              products={products} customers={customers} onOrderComplete={handleOrderComplete} businessMode={businessMode}
              cart={activeCart} setCart={setActiveCart} discount={activeDiscount} setDiscount={setActiveDiscount}
              paymentMethod={activePaymentMethod} setPaymentMethod={setActivePaymentMethod}
            />
          )}
          {activeTab === 'easy-billing' && (
            <EasyBilling 
              products={products} customers={customers} onOrderComplete={handleOrderComplete}
              cart={activeCart} setCart={setActiveCart} businessMode={businessMode}
            />
          )}
          {activeTab === 'inventory' && (
            <Inventory 
              products={products} availableUnits={settings.availableUnits}
              onAdd={(p) => setProducts([...products, p])}
              onUpdate={(p) => setProducts(products.map(item => item.id === p.id ? p : item))}
              onDelete={(id) => setProducts(products.filter(item => item.id !== id))}
            />
          )}
          {activeTab === 'analytics' && <Analytics orders={orders} />}
          {activeTab === 'history' && <OrderHistory orders={orders} onCopyOrder={(o) => { setActiveCart(o.items); setActiveTab('billing'); }} />}
          {activeTab === 'settings' && (
            <div className="max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                <h2 className="text-xl font-bold">Business Profile</h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Shop Name</label>
                    <input type="text" value={settings.shopName} onChange={e => setSettings({...settings, shopName: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl font-bold outline-none focus:border-orange-500" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Address</label>
                    <textarea value={settings.address} onChange={e => setSettings({...settings, address: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl font-bold outline-none focus:border-orange-500 h-20" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">GST Number</label>
                    <input type="text" value={settings.gstNumber} onChange={e => setSettings({...settings, gstNumber: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl font-bold outline-none focus:border-orange-500" />
                  </div>
                </div>
              </div>
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
                <h2 className="text-xl font-bold">Hardware & Data</h2>
                <div className="space-y-3">
                  <button onClick={async () => setIsPrinterConnected(await printerService.connectBluetooth())} className="w-full py-4 bg-blue-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/20 active:scale-95 transition-all">Pair Bluetooth Printer</button>
                  <button onClick={async () => setIsPrinterConnected(await printerService.connectSerial())} className="w-full py-4 bg-slate-800 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all">Pair Serial Printer</button>
                  <button onClick={() => { if(confirm("Clear Database?")) { localStorage.clear(); window.location.reload(); }}} className="w-full py-4 text-red-500 bg-red-50 rounded-2xl font-bold text-sm">Reset Database</button>
                </div>
              </div>
            </div>
          )}
        </div>

        {lastOrder && (
          <Receipt 
            order={lastOrder} settings={settings} isPrinterConnected={isPrinterConnected}
            onClose={() => setLastOrder(null)} 
          />
        )}
      </main>
    </div>
  );
};

export default App;
