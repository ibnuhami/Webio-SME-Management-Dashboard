import React, { useState, useMemo } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Transaction } from '../types';

export const OrdersView: React.FC = () => {
  const {
    transactions,
    branches,
    updateOrderStatus,
    updatePaymentStatus
  } = useAppData();

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [branchFilter, setBranchFilter] = useState<string>('all');
  
  // Selection state for detail panel
  const [selectedOrder, setSelectedOrder] = useState<Transaction | null>(null);

  // Sync selection if context updates
  const activeOrder = useMemo(() => {
    if (!selectedOrder) return null;
    return transactions.find(t => t.id === selectedOrder.id) || selectedOrder;
  }, [transactions, selectedOrder]);

  // Filter computation
  const filteredOrders = useMemo(() => {
    return transactions.filter(t => {
      // 1. Search filter (ID or customer name)
      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        const idMatch = t.id.toLowerCase().includes(query);
        const nameMatch = t.customerName?.toLowerCase().includes(query) || false;
        if (!idMatch && !nameMatch) return false;
      }
      
      // 2. Status filter
      if (statusFilter !== 'all' && t.orderStatus !== statusFilter) return false;
      
      // 3. Branch filter
      if (branchFilter !== 'all' && t.branchId !== branchFilter) return false;

      return true;
    });
  }, [transactions, searchTerm, statusFilter, branchFilter]);

  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
      
      {/* Left panel: Orders list (8 columns or full depending on selection) */}
      <div className={`${activeOrder ? 'lg:col-span-8' : 'lg:col-span-12'} flex flex-col h-full space-y-4 min-w-0`}>
        
        {/* Title Header */}
        <div className="bg-surface-container-lowest border border-outline-variant p-4 rounded-2xl shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
          <div>
            <h3 className="font-extrabold text-headline-sm text-primary">Daftar Transaksi & Order</h3>
            <p className="text-xs text-on-surface-variant">Lacak status penyajian makanan, minuman, dan status lunas tagihan pelanggan.</p>
          </div>
          <div className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full text-xs shrink-0">
            Total {filteredOrders.length} Order
          </div>
        </div>

        {/* Search and Filters box */}
        <div className="bg-surface-container-lowest border border-outline-variant p-4 rounded-2xl shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">
          
          {/* Search ID/Customer */}
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
            <input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl py-2 px-9 text-xs focus:ring-1 focus:ring-primary outline-none" 
              placeholder="Cari ID transaksi/nama..." 
              type="text" 
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl py-2 px-4 text-xs font-semibold text-on-surface-variant focus:ring-1 focus:ring-primary outline-none cursor-pointer"
            >
              <option value="all">Semua Status Pesanan</option>
              <option value="Baru">Baru</option>
              <option value="Diproses">Diproses</option>
              <option value="Selesai">Selesai</option>
              <option value="Dibatalkan">Dibatalkan</option>
            </select>
          </div>

          {/* Branch Filter */}
          <div>
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl py-2 px-4 text-xs font-semibold text-on-surface-variant focus:ring-1 focus:ring-primary outline-none cursor-pointer"
            >
              <option value="all">Semua Cabang</option>
              {branches.filter(b => b.id !== 'all').map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table list area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 pb-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant text-xs font-bold uppercase border-b border-outline-variant">
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4">ID Order</th>
                  <th className="py-3 px-4">Cabang</th>
                  <th className="py-3 px-4">Pelanggan</th>
                  <th className="py-3 px-4">Menu Items</th>
                  <th className="py-3 px-4 text-center">Status Pembayaran</th>
                  <th className="py-3 px-4 text-center">Status Sajian</th>
                  <th className="py-3 px-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60 text-body-sm">
                {filteredOrders.map(t => {
                  const date = new Date(t.timestamp);
                  const datetimeStr = `${date.toLocaleDateString('id-ID')} ${date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
                  const bObj = branches.find(b => b.id === t.branchId);
                  const branchName = bObj ? bObj.name.replace('Webio - ', '') : 'Cabang';

                  // Dynamic badges
                  const payColor = t.paymentStatus === 'Lunas' 
                    ? 'bg-secondary-container text-on-secondary-fixed' 
                    : t.paymentStatus === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800';

                  const orderColor = t.orderStatus === 'Selesai' 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : t.orderStatus === 'Diproses' ? 'bg-indigo-100 text-indigo-800' 
                    : t.orderStatus === 'Baru' ? 'bg-sky-100 text-sky-800' : 'bg-gray-100 text-gray-800';

                  const isSelected = activeOrder?.id === t.id;

                  return (
                    <tr 
                      key={t.id} 
                      onClick={() => setSelectedOrder(t)}
                      className={`hover:bg-surface-container-low/40 cursor-pointer transition-colors ${
                        isSelected ? 'bg-primary-container/10 border-l-4 border-primary font-bold' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 text-on-surface-variant text-xs">{datetimeStr}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-primary">{t.id}</td>
                      <td className="py-3.5 px-4 font-semibold text-on-surface">{branchName}</td>
                      <td className="py-3.5 px-4 font-semibold text-on-surface truncate max-w-[110px]">
                        {t.customerName || '- walk in -'}
                      </td>
                      <td className="py-3.5 px-4 max-w-[180px] truncate text-xs text-on-surface-variant">
                        {t.items.map(i => `${i.name} (x${i.qty})`).join(', ')}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${payColor}`}>
                          {t.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${orderColor}`}>
                          {t.orderStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-extrabold text-primary">{formatIDR(t.total)}</td>
                    </tr>
                  );
                })}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-on-surface-variant text-xs">
                      <span className="material-symbols-outlined text-4xl block opacity-30">receipt</span>
                      Tidak ada data transaksi yang cocok dengan filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Right panel: Selected Order detail panel (4 columns) */}
      {activeOrder && (
        <div className="lg:col-span-4 bg-white border border-outline-variant rounded-2xl p-5 shadow-md flex flex-col justify-between h-full overflow-hidden shrink-0">
          
          <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
            
            {/* Drawer title & Close */}
            <div className="flex justify-between items-center pb-3 border-b border-outline-variant/60">
              <div>
                <p className="text-[10px] text-on-surface-variant leading-none font-bold uppercase">Detail Order</p>
                <h4 className="font-mono text-body-md font-extrabold text-primary mt-1">{activeOrder.id}</h4>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-1 hover:bg-surface-container rounded-lg"
              >
                <span className="material-symbols-outlined text-[18px] block">close</span>
              </button>
            </div>

            {/* Quick Metadata */}
            <div className="bg-surface-container-low/60 p-3 rounded-xl border border-outline-variant/30 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Tanggal/Waktu:</span>
                <span className="font-bold">{new Date(activeOrder.timestamp).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Kasir Pelayan:</span>
                <span className="font-bold">{activeOrder.cashierName} ({activeOrder.cashierId})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Metode Bayar:</span>
                <span className="font-bold">{activeOrder.paymentMethod}</span>
              </div>
              {activeOrder.customerName && (
                <div className="flex justify-between pt-1.5 border-t border-outline-variant/30">
                  <span className="text-on-surface-variant">Pelanggan:</span>
                  <span className="font-bold">{activeOrder.customerName} ({activeOrder.customerPhone})</span>
                </div>
              )}
            </div>

            {/* Transition Controls */}
            <div className="space-y-3 p-3 bg-primary/5 rounded-xl border border-primary/10">
              <p className="text-[10px] font-extrabold text-primary uppercase">Kontrol Status Order</p>
              
              {/* Payment toggle */}
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-on-surface-variant">Status Lunas:</span>
                <select 
                  value={activeOrder.paymentStatus} 
                  onChange={(e) => updatePaymentStatus(activeOrder.id, e.target.value as any)}
                  className="bg-white border border-outline-variant rounded-lg px-2 py-1 text-xs font-bold text-primary outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Lunas">Lunas</option>
                  <option value="Pending">Pending</option>
                  <option value="Gagal">Gagal</option>
                </select>
              </div>

              {/* Order Service step */}
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-on-surface-variant">Status Sajian:</span>
                <select 
                  value={activeOrder.orderStatus} 
                  onChange={(e) => updateOrderStatus(activeOrder.id, e.target.value as any)}
                  className="bg-white border border-outline-variant rounded-lg px-2 py-1 text-xs font-bold text-primary outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Baru">Baru</option>
                  <option value="Diproses">Diproses</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Dibatalkan">Dibatalkan</option>
                </select>
              </div>
            </div>

            {/* Itemized List */}
            <div className="space-y-2 pt-2">
              <p className="text-[10px] font-extrabold text-on-surface-variant uppercase">Rincian Menu Item</p>
              
              <div className="space-y-1.5 text-xs">
                {activeOrder.items.map((i, idx) => (
                  <div key={idx} className="flex justify-between bg-surface-container-low/30 p-2 rounded-lg">
                    <div>
                      <p className="font-bold text-on-surface">{i.name}</p>
                      <p className="text-[10px] text-on-surface-variant">{i.qty} x {formatIDR(i.price)}</p>
                    </div>
                    <span className="font-extrabold text-primary">{formatIDR(i.qty * i.price)}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Subtotal & Totals Box */}
          <div className="pt-4 border-t border-outline-variant mt-4 space-y-2 shrink-0">
            {activeOrder.discount > 0 && (
              <div className="flex justify-between text-xs text-on-surface-variant">
                <span>Diskon Terpangkas</span>
                <span className="font-bold">-{formatIDR(activeOrder.discount)}</span>
              </div>
            )}
            <div className="flex justify-between items-center font-extrabold text-body-lg text-primary bg-primary-container/10 p-3 rounded-xl border border-primary/20">
              <span className="text-xs uppercase text-primary font-bold">TOTAL PENJUALAN</span>
              <span>{formatIDR(activeOrder.total)}</span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
