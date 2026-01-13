
import React from 'react';
import { ICONS } from '../constants';
import Logo from './Logo';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: string;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: ICONS.Dashboard, roles: ['ADMIN', 'STAFF'] },
    { id: 'billing', label: 'Billing', icon: ICONS.Billing, roles: ['ADMIN', 'STAFF'] },
    { id: 'easy-billing', label: 'Easy Billing', icon: ICONS.Zap, roles: ['ADMIN', 'STAFF'] },
    { id: 'history', label: 'History', icon: ICONS.History, roles: ['ADMIN', 'STAFF'] },
    { id: 'customers', label: 'Customers', icon: ICONS.User, roles: ['ADMIN', 'STAFF'] },
    { id: 'inventory', label: 'Inventory', icon: ICONS.Inventory, roles: ['ADMIN'] },
    { id: 'analytics', label: 'Analytics', icon: ICONS.Analytics, roles: ['ADMIN'] },
    { id: 'settings', label: 'Settings', icon: ICONS.Settings, roles: ['ADMIN'] },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 text-white flex flex-col no-print">
      <div className="p-6 border-b border-slate-800">
        <Logo />
        <p className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-widest leading-none">
          {userRole} Portal
        </p>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto scrollbar-hide">
        {navItems.filter(item => item.roles.includes(userRole)).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              activeTab === item.id 
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20 translate-x-1' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span className={activeTab === item.id ? 'text-white' : 'text-slate-500'}>
              {item.icon}
            </span>
            <span className="font-semibold text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors text-sm font-semibold">
          {ICONS.Logout}
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
