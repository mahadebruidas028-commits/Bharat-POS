
import React, { useState, useEffect, useRef } from 'react';
import { ICONS, CATEGORIES } from '../constants';
import { Product, CartItem, PaymentMethod, BusinessMode, Order, ProductVariant, Customer } from '../types';

interface BillingProps {
  products: Product[];
  customers: Customer[];
  onOrderComplete: (order: Order, customer?: Customer) => void;
  businessMode: BusinessMode;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  discount: number;
  setDiscount: (val: number) => void;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (val: PaymentMethod) => void;
}

const Billing: React.FC<BillingProps> = ({ 
  products, 
  customers,
  onOrderComplete, 
  businessMode,
  cart,
  setCart,
  discount,
  setDiscount,
  paymentMethod,
  setPaymentMethod
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [variantModalProduct, setVariantModalProduct] = useState<Product | null>(null);
  const [isExpressMode, setIsExpressMode] = useState(true);
  
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isNewCustomer, setIsNewCustomer] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isExpressMode) searchInputRef.current?.focus();
  }, [isExpressMode, cart]);

  const handlePhoneChange = (phone: string) => {
    // Sanitize input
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
        // Delay focus slightly for better UX
        setTimeout(() => nameInputRef.current?.focus(), 100);
      }
    } else {
      setSelectedCustomer(null);
      setIsNewCustomer(false);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.barcode?.includes(searchQuery);
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory && p.isAvailable;
  });

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (isExpressMode && val.length >= 6) {
      const exactMatch = products.find(p => p.barcode === val);
      if (exactMatch) {
        if (exactMatch.variants && exactMatch.variants.length > 0) {
          setVariantModalProduct(exactMatch);
        } else {
          addToCart(exactMatch);
        }
        setSearchQuery('');
      }
    }
  };

  const addToCart = (product: Product, variant?: ProductVariant) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id && (variant ? item.selectedVariant?.id === variant.id : !item.selectedVariant));
      if (existing) {
        return prev.map(item => (item.id === product.id && (variant ? item.selectedVariant?.id === variant.id : !item.selectedVariant)) ? { ...item, quantity: item.quantity + 1 } : item);
      }
      const price = variant ? variant.price : product.price;
      return [...prev, { ...product, price, quantity: 1, selectedVariant: variant }];
    });
    setVariantModalProduct(null);
  };

  const updateQuantity = (cartItemId: string, variantId: string | undefined, delta: number) => {
    setCart(prev => prev.map(item => (item.id === cartItemId && item.selectedVariant?.id === variantId) ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  };

  const removeFromCart = (cartItemId: string, variantId: string | undefined) => {
    setCart(prev => prev.filter(item => !(item.id === cartItemId && item.selectedVariant?.id === variantId)));
  };

  const subTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const gstTotal = cart.reduce((acc, item) => acc + (item.price * (item.gstPercent / 100) * item.quantity), 0);
  const totalSavings = cart.reduce((acc, item) => item.mrp && item.mrp > item.price ? acc + ((item.mrp - item.price) * item.quantity) : acc, 0);
  const finalTotal = subTotal + gstTotal - discount;

  const handleCheckout = () => {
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
      discount,
      finalAmount: finalTotal,
      paymentMethod,
      timestamp: Date.now(),
      orderType: businessMode,
      invoiceNumber: `INV-${Math.floor(Math.random() * 90000) + 10000}`,
      customer: customerToSave
    };

    onOrderComplete(newOrder, customerToSave);
    
    // Reset local billing UI
    setCustomerPhone('');
    setCustomerName('');
    setSelectedCustomer(null);
    setIsNewCustomer(false);
  };

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6 no-print">
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        {/* Search & Mode */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{ICONS.Search}</span>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Scan Barcode or Type Product Name..."
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-bold text-slate-800 shadow-sm placeholder:text-slate-300"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsExpressMode(!isExpressMode)}
            className={`flex items-center gap-2 px-6 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${isExpressMode ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-white text-slate-400 border border-slate-200'}`}
          >
            {ICONS.Zap} {isExpressMode ? 'Auto Scan' : 'Manual'}
          </button>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button onClick={() => setSelectedCategory('All')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === 'All' ? 'bg-slate-900 text-white' : 'bg-white text-slate-400 border border-slate-200 shadow-sm'}`}>All Items</button>
          {(businessMode === BusinessMode.GROCERY ? CATEGORIES.GROCERY : CATEGORIES.RESTAURANT).map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedCategory === cat ? 'bg-slate-900 text-white' : 'bg-white text-slate-400 border border-slate-200 shadow-sm'}`}>{cat}</button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-4 pr-1">
          {filteredProducts.map(product => (
            <button key={product.id} onClick={() => addToCart(product)} className="bg-white p-5 rounded-3xl border border-slate-100 hover:border-orange-500 hover:shadow-2xl hover:shadow-orange-500/10 transition-all text-left flex flex-col justify-between group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/5 rounded-bl-full -mr-4 -mt-4 transition-all group-hover:scale-110"></div>
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{product.category}</span>
                  {product.stock < 10 && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>}
                </div>
                <h4 className="font-black text-slate-800 leading-tight group-hover:text-orange-600 transition-colors text-sm">{product.name}</h4>
              </div>
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <span className="text-lg font-black text-slate-900">₹{product.price}</span>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{product.stock} {product.unit} In Stock</div>
                </div>
                <div className="p-2 bg-slate-50 rounded-xl group-hover:bg-orange-500 group-hover:text-white transition-all">
                  {ICONS.Plus}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Checkout Sidebar */}
      <div className="w-[420px] bg-white border border-slate-200 rounded-[32px] flex flex-col overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 space-y-4">
          <h3 className="font-black text-slate-900 flex items-center gap-2 uppercase tracking-tighter text-xl">
             <span className="p-2 bg-orange-500 text-white rounded-xl">{ICONS.Bag}</span>
             Order Bill
          </h3>
          
          <div className="space-y-3">
             <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <span className="text-[10px] font-black">+91</span>
                  </span>
                  <input 
                    type="tel" 
                    placeholder="Phone Number" 
                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-black outline-none focus:border-orange-500 transition-all shadow-sm"
                    value={customerPhone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                  />
                </div>
                <div className="w-2/5">
                  <input 
                    ref={nameInputRef}
                    type="text" 
                    placeholder="Customer Name" 
                    className={`w-full p-3 border rounded-2xl text-xs font-black outline-none transition-all shadow-sm ${isNewCustomer ? 'bg-orange-50 border-orange-200 focus:border-orange-500' : 'bg-white border-slate-200 focus:border-slate-800'}`}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
             </div>
             
             {selectedCustomer && (
               <div className="px-4 py-2 bg-green-50 text-green-700 text-[10px] font-black rounded-xl border border-green-100 flex items-center justify-between animate-in fade-in zoom-in">
                 <div className="flex items-center gap-2">{ICONS.User} REPEAT CUSTOMER</div>
                 <div>Total Spent: ₹{selectedCustomer.totalSpent.toFixed(0)}</div>
               </div>
             )}
             
             {isNewCustomer && (
               <div className="px-4 py-2 bg-orange-50 text-orange-700 text-[10px] font-black rounded-xl border border-orange-100 flex items-center gap-2 animate-in slide-in-from-left">
                 <span className="flex h-2 w-2 rounded-full bg-orange-500 animate-pulse"></span>
                 NEW CUSTOMER - SAVE DETAILS?
               </div>
             )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-white scrollbar-hide">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 opacity-50 space-y-4">
              <div className="p-8 bg-slate-50 rounded-full">{ICONS.Bag}</div>
              <p className="text-xs font-black uppercase tracking-widest">Cart is Empty</p>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="flex gap-4 p-4 bg-slate-50/50 rounded-2xl border border-slate-50 group hover:border-orange-200 hover:bg-white transition-all shadow-sm">
                <div className="flex-1">
                  <h5 className="text-xs font-black text-slate-800 uppercase tracking-tight">{item.name} {item.selectedVariant && `(${item.selectedVariant.name})`}</h5>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-xs font-black text-orange-600">₹{item.price}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">GST {item.gstPercent}%</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-white border border-slate-200 rounded-xl p-0.5 shadow-sm">
                    <button onClick={() => updateQuantity(item.id, item.selectedVariant?.id, -1)} className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors">{ICONS.Minus}</button>
                    <span className="w-8 text-center text-xs font-black text-slate-900">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.selectedVariant?.id, 1)} className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors">{ICONS.Plus}</button>
                  </div>
                  <button onClick={() => removeFromCart(item.id, item.selectedVariant?.id)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">{ICONS.Trash}</button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-8 bg-slate-900 text-white space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              <span>Subtotal</span>
              <span className="text-white">₹{subTotal.toFixed(2)}</span>
            </div>
            {totalSavings > 0 && (
              <div className="flex justify-between text-[10px] font-black text-green-400 uppercase tracking-[0.2em]">
                <span>Member Savings</span>
                <span>-₹{totalSavings.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              <span>Tax (GST)</span>
              <span className="text-white">₹{gstTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-between items-end">
            <div>
              <p className="text-[10px] font-black text-orange-500 uppercase tracking-[0.3em] mb-1">Final Amount</p>
              <h4 className="text-5xl font-black leading-none tracking-tighter">₹{finalTotal.toFixed(0)}</h4>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <div className="flex gap-1 bg-slate-800 p-1 rounded-xl">
                {[PaymentMethod.CASH, PaymentMethod.UPI].map(m => (
                  <button 
                    key={m} 
                    onClick={() => setPaymentMethod(m)} 
                    className={`px-3 py-1.5 text-[9px] font-black rounded-lg transition-all ${paymentMethod === m ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button 
            onClick={handleCheckout} 
            disabled={cart.length === 0} 
            className="w-full py-5 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-800 disabled:text-slate-600 text-white font-black text-xl rounded-2xl shadow-2xl shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            {ICONS.Billing} SETTLE BILL
          </button>
        </div>
      </div>
    </div>
  );
};

export default Billing;
