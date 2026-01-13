
import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Settings, 
  PieChart, 
  LogOut, 
  Store, 
  Utensils, 
  Layers,
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  Share2,
  Bell,
  User,
  Scan,
  Coffee,
  ShoppingBag,
  Zap,
  History,
  Download,
  Copy
} from 'lucide-react';

export const ICONS = {
  Dashboard: <LayoutDashboard size={20} />,
  Billing: <ShoppingCart size={20} />,
  Inventory: <Package size={20} />,
  Analytics: <PieChart size={20} />,
  Settings: <Settings size={20} />,
  Logout: <LogOut size={20} />,
  Grocery: <Store size={20} />,
  Restaurant: <Utensils size={20} />,
  Hybrid: <Layers size={20} />,
  Search: <Search size={18} />,
  Plus: <Plus size={16} />,
  Minus: <Minus size={16} />,
  Trash: <Trash2 size={16} />,
  Print: <Printer size={18} />,
  Share: <Share2 size={18} />,
  Alert: <Bell size={18} />,
  User: <User size={18} />,
  Scan: <Scan size={18} />,
  Veg: <span className="w-3 h-3 bg-green-500 rounded-full inline-block mr-1"></span>,
  NonVeg: <span className="w-3 h-3 bg-red-500 rounded-full inline-block mr-1"></span>,
  Coffee: <Coffee size={18} />,
  Bag: <ShoppingBag size={18} />,
  Zap: <Zap size={20} />,
  History: <History size={20} />,
  Download: <Download size={18} />,
  Copy: <Copy size={16} />
};

export const CATEGORIES = {
  GROCERY: ['Rice', 'Oil', 'Snacks', 'Beverages', 'Dairy', 'Spices', 'Cleaning'],
  RESTAURANT: ['Starters', 'Main Course', 'Breads', 'Desserts', 'Drinks', 'Fast Food']
};
