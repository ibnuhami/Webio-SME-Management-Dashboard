import React, { useState, useMemo } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Customer } from '../types';

export const CustomersView: React.FC = () => {
  const {
    customers,
    transactions
  } = useAppData();

  // Search & Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Dynamic filter
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      if (tierFilter !== 'all' && c.tier !== tierFilter) return false;
      if (searchTerm && !c.name.toLowerCase().includes(searchTerm.toLowerCase()) && !c.contact.includes(searchTerm)) {
        return false;
      }
      return true;
    });
  }, [customers, searchTerm, tierFilter]);

  // Aggregate selected customer's transactions dynamically from transactions list
  const customerTransactions = useMemo(() => {
    if (!selectedCustomer) return [];
    
    // Find matching receipts by matching customerName or customerPhone
    return transactions.filter(t => {
      const nameMatch = t.customerName?.toLowerCase() === selectedCustomer.name.toLowerCase();
      const phoneMatch = selectedCustomer.contact !== '-' && t.customerPhone === selectedCustomer.contact;
      return nameMatch || phoneMatch;
    });
  }, [transactions, selectedCustomer]);

  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
      
      {/* Customers List Left Side */}
      <div className={`${selectedCustomer ? 'lg:col-span-7' : 'lg:col-span-12'} flex flex-col h-full space-y-4 min-w-0`}>
        
        {/* Header */}
        <div className="bg-surface-container-lowest border border-outline-variant p-4 rounded-2xl shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
          <div>
            <h3 className="font-extrabold text-headline-sm text-primary">Manajemen Pelanggan (Loyalty)</h3>
            <p className="text-xs text-on-surface-variant">Lacak tier loyalitas pelanggan setia dan analisis statistik spending mereka.</p>
          </div>
          <div className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full text-xs">
            {filteredCustomers.length} Pelanggan Terdaftar
          </div>
        </div>

        {/* Filter controls */}
        <div className="bg-surface-container-lowest border border-outline-variant p-4 rounded-2xl shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-4 shrink-0">
          {/* Search */}
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
            <input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl py-2 px-9 text-xs focus:ring-1 focus:ring-primary outline-none" 
              placeholder="Cari nama atau nomor kontak..." 
              type="text" 
            />
          </div>

          {/* Tier Filter */}
          <div>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl py-2 px-4 text-xs font-semibold text-on-surface-variant focus:ring-1 focus:ring-primary outline-none cursor-pointer"
            >
              <option value="all">Semua Membership Tier</option>
              <option value="Gold">Gold Tier (Spend &ge; Rp 1jt)</option>
              <option value="Silver">Silver Tier (Spend &ge; Rp 400rb)</option>
              <option value="Bronze">Bronze Tier (Spend &lt; Rp 400rb)</option>
            </select>
          </div>
        </div>

        {/* Customer Table List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 pb-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant text-xs font-bold uppercase border-b border-outline-variant">
                  <th className="py-3 px-4">Nama Pelanggan</th>
                  <th className="py-3 px-4">Kontak / No HP</th>
                  <th className="py-3 px-4 text-center">Membership Tier</th>
                  <th className="py-3 px-4 text-center">Transaksi</th>
                  <th className="py-3 px-4 text-right">Total Spend</th>
                  <th className="py-3 px-4 text-right">Kunjungan Terakhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60 text-body-sm">
                {filteredCustomers.map(c => {
                  let tierBg = 'bg-amber-100 text-amber-800'; // Gold
                  if (c.tier === 'Silver') tierBg = 'bg-slate-200 text-slate-800';
                  if (c.tier === 'Bronze') tierBg = 'bg-orange-100 text-orange-800';

                  const isSelected = selectedCustomer?.id === c.id;

                  return (
                    <tr 
                      key={c.id} 
                      onClick={() => setSelectedCustomer(c)}
                      className={`hover:bg-surface-container-low/40 cursor-pointer transition-colors ${
                        isSelected ? 'bg-primary-container/10 border-l-4 border-primary font-bold' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-primary/70 text-[20px]">account_circle</span>
                          <span className="font-bold text-on-surface">{c.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs">{c.contact}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${tierBg}`}>
                          {c.tier} Member
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold">{c.transactionCount} x</td>
                      <td className="py-3.5 px-4 text-right font-extrabold text-primary">{formatIDR(c.totalSpend)}</td>
                      <td className="py-3.5 px-4 text-right text-xs text-on-surface-variant">{c.lastPurchaseDate}</td>
                    </tr>
                  );
                })}

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-on-surface-variant text-xs">
                      <span className="material-symbols-outlined text-4xl block opacity-30">person_search</span>
                      Belum ada pelanggan terdaftar dalam kategori ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Selected Customer Detailed History panel */}
      {selectedCustomer && (
        <div className="lg:col-span-5 bg-white border border-outline-variant rounded-2xl p-5 shadow-md flex flex-col justify-between h-full overflow-hidden shrink-0">
          
          <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
            
            {/* Header profile of customer */}
            <div className="flex justify-between items-start pb-3 border-b border-outline-variant/60">
              <div className="flex gap-3 items-center">
                <span className="material-symbols-outlined text-primary text-3xl">face</span>
                <div>
                  <h4 className="font-extrabold text-body-lg text-primary">{selectedCustomer.name}</h4>
                  <p className="text-xs text-on-surface-variant leading-none mt-1">Hp: {selectedCustomer.contact}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedCustomer(null)}
                className="p-1 hover:bg-surface-container rounded-lg"
              >
                <span className="material-symbols-outlined text-[18px] block">close</span>
              </button>
            </div>

            {/* Loyalty cards metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-primary/5 p-3 rounded-xl border border-primary/10 text-center">
                <p className="text-[9px] font-bold text-on-surface-variant uppercase">Total Belanja</p>
                <p className="font-extrabold text-primary text-sm mt-1">{formatIDR(selectedCustomer.totalSpend)}</p>
              </div>
              <div className="bg-secondary/5 p-3 rounded-xl border border-secondary/10 text-center">
                <p className="text-[9px] font-bold text-on-surface-variant uppercase">Membership Tier</p>
                <p className="font-extrabold text-secondary text-sm mt-1">{selectedCustomer.tier} Badge</p>
              </div>
            </div>

            {/* Dynamic Purchase transaction logs list */}
            <div className="space-y-3">
              <p className="text-[10px] font-extrabold text-on-surface-variant uppercase tracking-wide">Riwayat Pembelian ({customerTransactions.length})</p>
              
              <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                {customerTransactions.map(t => {
                  const dateObj = new Date(t.timestamp);
                  const dateStr = dateObj.toLocaleDateString('id-ID');
                  
                  return (
                    <div key={t.id} className="p-3 bg-surface-container-low/40 rounded-xl border border-outline-variant/30 text-xs">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-mono font-bold text-primary">{t.id}</span>
                        <span className="text-on-surface-variant text-[10px]">{dateStr}</span>
                      </div>
                      
                      {/* Sub-items */}
                      <p className="text-[11px] text-on-surface font-semibold truncate">
                        {t.items.map(item => `${item.name} (x${item.qty})`).join(', ')}
                      </p>

                      <div className="flex justify-between items-center mt-2 pt-1.5 border-t border-outline-variant/20 text-[10px]">
                        <span className="text-on-surface-variant font-medium">Metode: <strong className="text-on-surface">{t.paymentMethod}</strong></span>
                        <span className="font-extrabold text-primary text-xs">{formatIDR(t.total)}</span>
                      </div>
                    </div>
                  );
                })}

                {customerTransactions.length === 0 && (
                  <p className="text-center text-[11px] text-on-surface-variant py-8 border border-dashed border-outline-variant/60 rounded-xl">
                    Belum ada riwayat transaksi lunas di database.
                  </p>
                )}
              </div>
            </div>

          </div>

          <div className="pt-4 border-t border-outline-variant mt-4 shrink-0">
            <div className="p-3.5 bg-surface-container-low rounded-xl text-center text-xs">
              <p className="text-on-surface-variant">Sering berbelanja meningkatkan tier membership!</p>
              <p className="font-bold text-primary mt-1">Tier Gold diskon 15% pada promo berkala!</p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
