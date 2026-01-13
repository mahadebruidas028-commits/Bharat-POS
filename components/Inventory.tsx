
import React, { useState } from 'react';
import { ICONS } from '../constants';
import { Product, BusinessMode } from '../types';
import ProductForm from './ProductForm';

interface InventoryProps {
  products: Product[];
  onAdd: (p: Product) => void;
  onUpdate: (p: Product) => void;
  onDelete: (id: string) => void;
  availableUnits: string[];
}

const Inventory: React.FC<InventoryProps> = ({ products, onAdd, onUpdate, onDelete, availableUnits }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.barcode?.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 uppercase tracking-tight">Stock Inventory</h2>
          <p className="text-xs text-slate-500 mt-1 font-bold">Manage {products.length} active products</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              {ICONS.Search}
            </span>
            <input
              type="text"
              placeholder="Search items..."
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/5 transition-all text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => { setEditingProduct(null); setIsFormOpen(true); }}
            className="px-6 py-3 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-slate-900/10 active:scale-95 transition-all"
          >
            {ICONS.Plus} Add Item
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50">
              <tr className="text-[10px] text-slate-400 font-black uppercase tracking-widest border-b border-slate-100">
                <th className="px-6 py-4">Product Details</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Price / MRP</th>
                <th className="px-6 py-4">Tax (GST)</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-[10px] ${product.type === BusinessMode.GROCERY ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'}`}>
                        {product.type === BusinessMode.GROCERY ? 'G' : 'R'}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 leading-tight">{product.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">{product.barcode || 'NO BARCODE'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-wider">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${product.stock < 10 ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
                      <span className={`font-black text-sm ${product.stock < 10 ? 'text-red-600' : 'text-slate-700'}`}>
                        {product.stock} {product.unit}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div>
                      <p className="font-black text-slate-900">₹{product.price}</p>
                      {product.mrp && <p className="text-[10px] text-slate-400 line-through">MRP: ₹{product.mrp}</p>}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs font-bold text-slate-500">{product.gstPercent}%</span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button 
                      onClick={() => { setEditingProduct(product); setIsFormOpen(true); }}
                      className="p-2 text-slate-400 hover:text-orange-500 transition-colors"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <ProductForm 
          product={editingProduct}
          availableUnits={availableUnits}
          onClose={() => { setIsFormOpen(false); setEditingProduct(null); }}
          onSave={(p) => {
            if (editingProduct) onUpdate(p);
            else onAdd(p);
            setIsFormOpen(false);
          }}
          onDelete={(id) => {
            onDelete(id);
            setIsFormOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default Inventory;
