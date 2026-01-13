
import React from 'react';
import { Order, BusinessSettings } from '../types';
import { ICONS } from '../constants';
import Logo from './Logo';
import { printerService } from '../services/thermalPrinterService';

interface ReceiptProps {
  order: Order;
  settings: BusinessSettings;
  isPrinterConnected: boolean;
  onClose: () => void;
}

const Receipt: React.FC<ReceiptProps> = ({ order, settings, isPrinterConnected, onClose }) => {
  const handlePrint = () => {
    if (isPrinterConnected) {
      printerService.printReceipt(order, settings);
    } else {
      window.print();
    }
  };

  const handleWhatsAppShare = () => {
    // Sanitize phone number: remove all non-numeric characters
    let phone = (order.customer?.phone || '').replace(/\D/g, '');
    
    // Auto-prefix Indian country code if 10 digits
    if (phone.length === 10) {
      phone = '91' + phone;
    }

    const billItems = order.items
      .map(item => `• ${item.name}${item.selectedVariant ? ` (${item.selectedVariant.name})` : ''} x ${item.quantity} = ₹${(item.price * item.quantity).toFixed(0)}`)
      .join('\n');

    const customerGreeting = order.customer ? `Hi ${order.customer.name}! ` : '';

    const message = `*${settings.shopName.toUpperCase()} - E-BILL*\n` +
      `--------------------------\n` +
      `${customerGreeting}Your bill for ${new Date(order.timestamp).toLocaleDateString()} is ready.\n\n` +
      `*Invoice:* #${order.invoiceNumber}\n` +
      `--------------------------\n` +
      `${billItems}\n` +
      `--------------------------\n` +
      `*Grand Total: ₹${order.finalAmount.toFixed(0)}*\n\n` +
      `Thank you for shopping with us! 🙏`;

    const encodedMessage = encodeURIComponent(message);
    
    // We use wa.me as it is universal (works on web and mobile app)
    // But provide the user-requested whatsapp:// scheme for a direct app trigger on mobile if needed
    const whatsappUrl = `https://wa.me/${phone}?text=${encodedMessage}`;
    // Mobile specific scheme attempt: `whatsapp://send?phone=${phone}&text=${encodedMessage}`
    
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 no-print">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl relative animate-in zoom-in duration-300">
        <div className="receipt-content p-4 font-mono text-[11px] leading-tight text-slate-800">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-2"><Logo hideText size={48} /></div>
            <h2 className="text-lg font-black uppercase tracking-tighter">{settings.shopName}</h2>
            <p className="text-[9px] text-slate-500 uppercase">{settings.address}</p>
          </div>

          <div className="border-y border-dashed border-slate-300 py-2 my-4 space-y-1">
            <div className="flex justify-between"><span>INV: {order.invoiceNumber}</span><span>{new Date(order.timestamp).toLocaleDateString()}</span></div>
            {order.customer && (
              <div className="flex justify-between font-bold"><span>CUST: {order.customer.name}</span><span>{order.customer.phone}</span></div>
            )}
          </div>

          <div className="space-y-2 mb-6">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between border-b border-slate-50 pb-1">
                <div className="flex flex-col">
                  <span className="uppercase font-bold">{item.name}</span>
                  {item.selectedVariant && <span className="text-[8px] italic">{item.selectedVariant.name}</span>}
                </div>
                <div className="flex gap-4">
                  <span className="text-slate-400">x{item.quantity}</span>
                  <span className="font-bold">{(item.price * item.quantity).toFixed(0)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-300 pt-3 flex justify-between font-black text-sm">
            <span className="uppercase tracking-widest">Grand Total:</span>
            <span>₹{order.finalAmount.toFixed(0)}</span>
          </div>

          <div className="text-center mt-8 opacity-50 uppercase font-bold text-[8px] tracking-[0.2em]">
            <p>Thank You!</p>
            <p>Visit Again!</p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button 
            onClick={handlePrint} 
            className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-slate-900/10"
          >
            {ICONS.Print} Print
          </button>
          <button 
            onClick={onClose} 
            className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all hover:bg-slate-200 active:scale-95"
          >
            Close
          </button>
        </div>
        <button 
          onClick={handleWhatsAppShare} 
          className="w-full mt-3 bg-green-500 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:bg-green-600 active:scale-95 shadow-xl shadow-green-500/20"
        >
          {ICONS.Share} Send WhatsApp E-Bill
        </button>
      </div>
    </div>
  );
};

export default Receipt;
