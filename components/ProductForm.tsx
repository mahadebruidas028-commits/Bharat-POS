
import React, { useState } from 'react';
import { Product, BusinessMode, ProductVariant } from '../types';
import { ICONS, CATEGORIES } from '../constants';

interface ProductFormProps {
  product?: Product | null;
  onSave: (product: Product) => void;
  onClose: () => void;
  onDelete?: (id: string) => void;
  availableUnits: string[];
}

const ProductForm: React.FC<ProductFormProps> = ({ product, onSave, onClose, onDelete, availableUnits }) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: '',
    price: 0,
    gstPercent: 5,
    stock: 0,
    unit: availableUnits[0] || 'PCS',
    type: BusinessMode.GROCERY,
    isAvailable: true,
    isVeg: true,
    variants: [],
    ...product
  });

  const [newVariantName, setNewVariantName] = useState('');
  const [newVariantPrice, setNewVariantPrice] = useState(0);

  const categories = formData.type === BusinessMode.GROCERY 
    ? CATEGORIES.GROCERY 
    : CATEGORIES.RESTAURANT;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.category) {
      alert("Please fill all required fields (*) to proceed.");
      return;
    }
    onSave({
      ...formData as Product,
      id: formData.id || Date.now().toString()
    });
  };

  const addVariant = () => {
    if (newVariantName && newVariantPrice > 0) {
      const variant: ProductVariant = {
        id: Date.now().toString(),
        name: newVariantName,
        price: newVariantPrice
      };
      setFormData({
        ...formData,
        variants: [...(formData.variants || []), variant]
      });
      setNewVariantName('');
      setNewVariantPrice(0);
    }
  };

  const removeVariant = (id: string) => {
    setFormData({
      ...formData,
      variants: formData.variants?.filter(v => v.id !== id)
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 max-h-[90vh] flex flex-col">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="text-xl font-bold text-slate-800">{product ? 'Edit Item' : 'Create New Item'}</h3>
            <p className="text-xs text-slate-500 font-medium mt-1">Manage product details and variations</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Basic Info */}
            <div className="space-y-6">
              <h4 className="text-xs font-black text-orange-500 uppercase tracking-widest border-b pb-2">Basic Information</h4>
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Product Name*</label>
                <input 
                  autoFocus
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-orange-500 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Category*</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none"
                  >
                    <option value="">Select</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Base Price (₹)*</label>
                  <input 
                    type="number" 
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-orange-500 font-black text-xl text-orange-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Business Type</label>
                  <div className="flex bg-slate-100 p-1 rounded-2xl">
                    <button type="button" onClick={() => setFormData({...formData, type: BusinessMode.GROCERY})} className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${formData.type === BusinessMode.GROCERY ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}>Grocery</button>
                    <button type="button" onClick={() => setFormData({...formData, type: BusinessMode.RESTAURANT})} className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${formData.type === BusinessMode.RESTAURANT ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}>Kitchen</button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Dietary</label>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setFormData({...formData, isVeg: true})} className={`flex-1 py-2.5 rounded-xl text-[10px] font-black border-2 ${formData.isVeg ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-slate-100 text-slate-300'}`}>VEG</button>
                    <button type="button" onClick={() => setFormData({...formData, isVeg: false})} className={`flex-1 py-2.5 rounded-xl text-[10px] font-black border-2 ${!formData.isVeg ? 'bg-red-500 border-red-500 text-white' : 'bg-white border-slate-100 text-slate-300'}`}>NON-VEG</button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Inventory</label>
                <div className="flex gap-2">
                  <input type="number" placeholder="Qty" value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} className="flex-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" />
                  <select value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} className="w-32 p-4 bg-slate-100 rounded-2xl font-black text-xs outline-none uppercase">
                    {availableUnits.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Variations */}
            <div className="space-y-6">
              <h4 className="text-xs font-black text-orange-500 uppercase tracking-widest border-b pb-2">Manage Variations</h4>
              <p className="text-[10px] text-slate-400 -mt-4">Define multiple price points like Half/Full Plate or 100g/500g</p>
              
              <div className="bg-slate-50 p-6 rounded-3xl space-y-4">
                <div className="flex gap-2">
                  <input type="text" placeholder="Label (e.g. Half)" value={newVariantName} onChange={e => setNewVariantName(e.target.value)} className="flex-1 p-3 border rounded-xl outline-none focus:border-orange-500 text-sm font-bold" />
                  <input type="number" placeholder="Price" value={newVariantPrice || ''} onChange={e => setNewVariantPrice(Number(e.target.value))} className="w-24 p-3 border rounded-xl outline-none focus:border-orange-500 text-sm font-bold" />
                  <button type="button" onClick={addVariant} className="px-4 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors">ADD</button>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
                  {formData.variants?.map(v => (
                    <div key={v.id} className="flex justify-between items-center p-4 bg-white rounded-2xl shadow-sm border border-slate-100 group">
                      <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                        <span className="font-bold text-slate-800 text-sm">{v.name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-black text-slate-900">₹{v.price}</span>
                        <button type="button" onClick={() => removeVariant(v.id)} className="p-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          {ICONS.Trash}
                        </button>
                      </div>
                    </div>
                  ))}
                  {(!formData.variants || formData.variants.length === 0) && (
                    <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-2xl opacity-30">
                      <p className="text-xs font-medium">No variations added yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 flex gap-4">
            {product && onDelete && (
              <button type="button" onClick={() => onDelete(product.id)} className="px-6 py-4 bg-red-50 text-red-600 rounded-2xl font-bold hover:bg-red-100 transition-colors">{ICONS.Trash}</button>
            )}
            <button type="submit" className="flex-1 py-5 bg-slate-900 text-white rounded-2xl font-black text-lg hover:bg-slate-800 shadow-xl shadow-slate-900/20 transition-all active:scale-[0.98]">
              {product ? 'SAVE CHANGES' : 'CREATE PRODUCT'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
