import React, { useState } from 'react';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import { DashboardView } from './components/DashboardView';
import { POSView } from './components/POSView';
import { InventoryView } from './components/InventoryView';
import { OrdersView } from './components/OrdersView';
import { StaffView } from './components/StaffView';
import { CustomersView } from './components/CustomersView';
import { AnalyticsView } from './components/AnalyticsView';
import { FinanceView } from './components/FinanceView';
import { MarketingView } from './components/MarketingView';
import { SuppliersView } from './components/SuppliersView';
import { SettingsView } from './components/SettingsView';
import { NewTransactionModal } from './components/NewTransactionModal';

// Type definitions for the available views
type ViewType = 
  | 'dashboard'
  | 'pos'
  | 'inventory'
  | 'orders'
  | 'staff'
  | 'customers'
  | 'analytics'
  | 'finance'
  | 'marketing'
  | 'suppliers'
  | 'settings';

const AppContent: React.FC = () => {
  const {
    branches,
    selectedBranchId,
    setSelectedBranchId
  } = useAppData();

  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [isNewTxOpen, setIsNewTxOpen] = useState(false);

  // Sidebar navigation menu items config
  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard Utama', icon: 'dashboard', desc: 'Pemantauan Ringkas & Real-time' },
    { id: 'pos' as const, label: 'Kasir POS Pintar', icon: 'point_of_sale', desc: 'Sistem Input Transaksi Langsung' },
    { id: 'inventory' as const, label: 'Stok & Produk', icon: 'inventory_2', desc: 'Manajemen Katalog Menu & Gudang' },
    { id: 'orders' as const, label: 'Daftar Transaksi', icon: 'receipt_long', desc: 'Status Pesanan & Penyajian' },
    { id: 'staff' as const, label: 'Kelola Karyawan', icon: 'badge', desc: 'Data Staff, Shift, & Performa' },
    { id: 'customers' as const, label: 'Loyalty Pelanggan', icon: 'diversity_3', desc: 'Statistik Member & Tiering' },
    { id: 'analytics' as const, label: 'Grafik Analisis', icon: 'monitoring', desc: 'Omzet Penjualan & Jam Sibuk' },
    { id: 'finance' as const, label: 'Jurnal Keuangan', icon: 'payments', desc: 'Cash Flow & Laba Rugi Bersih' },
    { id: 'marketing' as const, label: 'Promosi & Kupon', icon: 'campaign', desc: 'Diskon Belanja & Voucher Aktif' },
    { id: 'suppliers' as const, label: 'Supplier & Restok', icon: 'local_shipping', desc: 'Pengadaan Bahan Baku Rantai Pasok' },
    { id: 'settings' as const, label: 'Pengaturan', icon: 'settings', desc: 'Profil Cafe & Reset Basis Data' },
  ];

  // Helper to determine active page header metadata
  const activeMetadata = navItems.find(item => item.id === activeView) || navItems[0];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-on-surface">
      
      {/* 1. SIDEBAR NAVIGATION - Sticky Left Side */}
      <aside className="w-72 bg-surface-container border-r border-outline-variant flex flex-col justify-between shrink-0">
        
        {/* Brand Header */}
        <div className="p-5 border-b border-outline-variant/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center text-on-primary shadow-sm">
              <span className="material-symbols-outlined font-extrabold text-[22px]">storefront</span>
            </div>
            <div>
              <h1 className="font-extrabold text-body-lg text-primary leading-none tracking-tight">Webio</h1>
              <p className="text-[10px] text-on-surface-variant font-bold uppercase mt-1 tracking-wider">SME Management</p>
            </div>
          </div>
        </div>

        {/* Scrollable Navigation Links */}
        <nav className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
          {navItems.map(item => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-left transition-all ${
                  isActive 
                    ? 'bg-primary text-on-primary font-bold shadow-xs' 
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                <span className={`material-symbols-outlined text-[20px] ${isActive ? 'text-on-primary' : 'text-primary/75'}`}>
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-xs leading-none">{item.label}</p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Sticky Action Button & Footer */}
        <div className="p-4 border-t border-outline-variant/60 shrink-0 space-y-3 bg-surface-container">
          <button
            onClick={() => setIsNewTxOpen(true)}
            className="w-full bg-primary text-on-primary font-extrabold text-xs py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md hover:bg-primary/95 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            Transaksi Baru (+)
          </button>
          
          <div className="text-center">
            <p className="text-[9px] text-on-surface-variant/70 font-mono">Webio Platform v1.4.0</p>
          </div>
        </div>

      </aside>

      {/* 2. MAIN APPLICATION CONTENT - Right Side */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Main Application Header - Top Bar */}
        <header className="h-16 bg-surface-container-lowest border-b border-outline-variant flex justify-between items-center px-6 shrink-0 shadow-xs">
          
          {/* Active page labels */}
          <div>
            <h2 className="font-extrabold text-body-md text-primary">{activeMetadata.label}</h2>
            <p className="text-[10px] text-on-surface-variant hidden sm:block mt-0.5">{activeMetadata.desc}</p>
          </div>

          {/* Quick controls: Branch Switcher + Notification + Admin Avatar */}
          <div className="flex items-center gap-4">
            
            {/* Global Branch selector */}
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[18px] hidden md:block">location_on</span>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="bg-surface-container border border-outline-variant rounded-xl py-1.5 px-3 text-xs font-bold text-on-surface-variant focus:ring-1 focus:ring-primary outline-none cursor-pointer"
              >
                <option value="all">Semua Cabang (Kumulatif)</option>
                {branches.filter(b => b.id !== 'all').map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            {/* Simulated Notification bell */}
            <button className="p-2 hover:bg-surface-container rounded-full relative" title="Notifikasi Sistem">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px] block">notifications</span>
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-600 rounded-full" />
            </button>

            {/* Profile Avatar */}
            <div className="flex items-center gap-2.5 border-l border-outline-variant/60 pl-4">
              <div className="text-right hidden xl:block">
                <p className="text-xs font-bold leading-none">Rizky (Owner)</p>
                <span className="text-[9px] text-emerald-600 font-extrabold uppercase tracking-wide">Administrator</span>
              </div>
              <div className="w-9 h-9 rounded-full overflow-hidden border border-outline bg-primary-container/10 flex items-center justify-center shrink-0">
                <img 
                  referrerPolicy="no-referrer"
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150" 
                  alt="Administrator Profile" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

          </div>

        </header>

        {/* Scrollable View Area */}
        <section className="flex-1 p-6 overflow-y-auto bg-surface/40">
          
          {activeView === 'dashboard' && <DashboardView />}
          {activeView === 'pos' && <POSView />}
          {activeView === 'inventory' && <InventoryView />}
          {activeView === 'orders' && <OrdersView />}
          {activeView === 'staff' && <StaffView />}
          {activeView === 'customers' && <CustomersView />}
          {activeView === 'analytics' && <AnalyticsView />}
          {activeView === 'finance' && <FinanceView />}
          {activeView === 'marketing' && <MarketingView />}
          {activeView === 'suppliers' && <SuppliersView />}
          {activeView === 'settings' && <SettingsView />}

        </section>

      </main>

      {/* 3. GLOBAL POPUP MODALS */}
      <NewTransactionModal 
        isOpen={isNewTxOpen} 
        onClose={() => setIsNewTxOpen(false)} 
      />

    </div>
  );
};

export default function App() {
  return (
    <AppDataProvider>
      <AppContent />
    </AppDataProvider>
  );
}
