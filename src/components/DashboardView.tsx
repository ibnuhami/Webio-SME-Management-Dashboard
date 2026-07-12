import React, { useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Product, Transaction } from '../types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

interface DashboardViewProps {
  onNavigate: (tab: string) => void;
  openQuickRestock: (product: Product) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, openQuickRestock }) => {
  const {
    transactions,
    products,
    branches,
    selectedBranchId,
    restockProductQuickly,
    financeRecords
  } = useAppData();

  const [chartPeriod, setChartPeriod] = useState<'7' | '30'>('7');

  // Dynamic greeting based on time of day
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 11) return 'Selamat pagi ☕';
    if (hour >= 11 && hour < 15) return 'Selamat siang ☀️';
    if (hour >= 15 && hour < 18) return 'Selamat sore 🌇';
    return 'Selamat malam 🌙';
  }, []);

  // Today's Date representation in UTC-like format for matches: '2026-07-12'
  const todayPrefix = '2026-07-12';

  // Filter transactions based on selected branch and date
  const filteredTransactions = useMemo(() => {
    let list = transactions;
    if (selectedBranchId !== 'all') {
      list = list.filter(t => t.branchId === selectedBranchId);
    }
    return list;
  }, [transactions, selectedBranchId]);

  // Today's transactions
  const todayTransactions = useMemo(() => {
    return filteredTransactions.filter(t => t.timestamp.startsWith(todayPrefix));
  }, [filteredTransactions]);

  // Calculate today's total revenue (Omzet) from completed 'Lunas' sales
  const todayOmzet = useMemo(() => {
    return todayTransactions
      .filter(t => t.paymentStatus === 'Lunas')
      .reduce((sum, t) => sum + t.total, 0);
  }, [todayTransactions]);

  // Calculate yesterday's revenue to evaluate percentage change
  const yesterdayOmzet = useMemo(() => {
    const yesterdayPrefix = '2026-07-11';
    let list = transactions;
    if (selectedBranchId !== 'all') {
      list = list.filter(t => t.branchId === selectedBranchId);
    }
    return list
      .filter(t => t.timestamp.startsWith(yesterdayPrefix) && t.paymentStatus === 'Lunas')
      .reduce((sum, t) => sum + t.total, 0);
  }, [transactions, selectedBranchId]);

  const revenueChangePercent = useMemo(() => {
    if (yesterdayOmzet === 0) return 100; // default indicator
    return Math.round(((todayOmzet - yesterdayOmzet) / yesterdayOmzet) * 100);
  }, [todayOmzet, yesterdayOmzet]);

  // Total Transaction count today
  const todayTrxCount = todayTransactions.length;
  const trxTarget = 150;
  const targetProgress = Math.min(100, Math.round((todayTrxCount / trxTarget) * 100));

  // Determine today's top selling product based on transaction items
  const topSellingProduct = useMemo(() => {
    const counts: Record<string, { name: string; qty: number; img: string }> = {};
    
    todayTransactions.forEach(t => {
      t.items.forEach(item => {
        if (!counts[item.productId]) {
          const originalProduct = products.find(p => p.id === item.productId);
          counts[item.productId] = {
            name: item.name,
            qty: 0,
            img: originalProduct?.imageUrl || 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200'
          };
        }
        counts[item.productId].qty += item.qty;
      });
    });

    const sorted = Object.values(counts).sort((a, b) => b.qty - a.qty);
    return sorted.length > 0 ? sorted[0] : null;
  }, [todayTransactions, products]);

  // Products under min stock (Stock menipis) specifically filtered by selected branch
  const lowStockProducts = useMemo(() => {
    return products
      .filter(p => {
        if (selectedBranchId !== 'all' && p.branchId !== selectedBranchId) {
          return false;
        }
        return p.stock <= p.minStock;
      })
      .slice(0, 4); // limit list
  }, [products, selectedBranchId]);

  // Calculate Chart data for Weekly / Monthly performance
  const chartData = useMemo(() => {
    // We will aggregate transactions for the past 7 days or 30 days
    const numDays = parseInt(chartPeriod);
    const result = [];
    const daysName = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date('2026-07-12');
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().split('T')[0];
      
      const dayName = numDays === 7 
        ? daysName[d.getDay()] 
        : `${d.getDate()}/${d.getMonth() + 1}`;

      // Sum revenue for this day
      const dailyOmzet = filteredTransactions
        .filter(t => t.timestamp.startsWith(dateString) && t.paymentStatus === 'Lunas')
        .reduce((sum, t) => sum + t.total, 0);

      result.push({
        name: dayName,
        Omzet: dailyOmzet,
        formatted: `Rp ${dailyOmzet.toLocaleString('id-ID')}`
      });
    }
    return result;
  }, [chartPeriod, filteredTransactions]);

  // Branch Performance aggregation
  const branchPerformances = useMemo(() => {
    return branches
      .filter(b => b.id !== 'all')
      .map(b => {
        const branchTrxs = transactions.filter(t => t.branchId === b.id);
        const branchRevenue = branchTrxs
          .filter(t => t.paymentStatus === 'Lunas')
          .reduce((sum, t) => sum + t.total, 0);
        
        return {
          id: b.id,
          name: b.name.replace('Webio - ', ''),
          trxCount: branchTrxs.length,
          revenue: branchRevenue
        };
      })
      .sort((a, b) => b.revenue - a.revenue);
  }, [branches, transactions]);

  // Recent 5 activities
  const recentActivities = useMemo(() => {
    let list = transactions;
    if (selectedBranchId !== 'all') {
      list = list.filter(t => t.branchId === selectedBranchId);
    }
    return list.slice(0, 5);
  }, [transactions, selectedBranchId]);

  // Format currency
  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="space-y-6">
      {/* Dynamic greeting header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-xs">
        <div>
          <h2 className="text-headline-md text-primary font-extrabold leading-tight">
            {greeting}, Owner Account
          </h2>
          <p className="text-body-md text-on-surface-variant mt-1">
            Pantau dan kelola seluruh operasi bisnis kafe/resto multi-cabang Anda secara tersinkronisasi.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-primary-container/10 border border-primary/10 rounded-xl px-4 py-2 text-primary font-bold text-sm">
          <span className="material-symbols-outlined text-[18px]">calendar_today</span>
          Hari Ini: 12 Juli 2026
        </div>
      </div>

      {/* 4 Summary Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Omzet Hari Ini */}
        <div id="card-omzet" className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm hover:border-primary transition-all duration-200">
          <div className="flex justify-between items-start mb-2">
            <span className="text-body-sm font-semibold text-on-surface-variant">Omzet Hari Ini</span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-0.5 ${
              revenueChangePercent >= 0 
                ? 'bg-secondary-container text-on-secondary-fixed' 
                : 'bg-error-container text-on-error-container'
            }`}>
              <span className="material-symbols-outlined text-[14px]">
                {revenueChangePercent >= 0 ? 'trending_up' : 'trending_down'}
              </span>
              {revenueChangePercent >= 0 ? '+' : ''}{revenueChangePercent}%
            </span>
          </div>
          <h3 className="text-headline-md font-extrabold text-primary">{formatIDR(todayOmzet)}</h3>
          <p className="text-xs text-on-surface-variant mt-1">
            vs kemarin ({formatIDR(yesterdayOmzet)})
          </p>

          {/* Simple Dynamic Sparkline */}
          <div className="h-10 flex items-end gap-1.5 mt-4">
            {chartData.slice(-6).map((d, idx) => {
              const max = Math.max(...chartData.map(cd => cd.Omzet)) || 1;
              const heightPct = Math.max(15, Math.round((d.Omzet / max) * 100)) + '%';
              return (
                <div 
                  key={idx} 
                  style={{ height: heightPct }} 
                  className={`w-full rounded-t-xs transition-all duration-300 ${
                    idx === 5 ? 'bg-primary' : 'bg-secondary-container/40'
                  }`}
                  title={`${d.name}: ${d.formatted}`}
                />
              );
            })}
          </div>
        </div>

        {/* Card 2: Total Transaksi */}
        <div id="card-transaksi" className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm hover:border-primary transition-all duration-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="text-body-sm font-semibold text-on-surface-variant">Total Transaksi</span>
              <span className="material-symbols-outlined text-primary text-[20px]">receipt_long</span>
            </div>
            <h3 className="text-headline-md font-extrabold text-on-surface">{todayTrxCount} Trx</h3>
            <p className="text-xs text-on-surface-variant mt-1">Target Harian: {trxTarget} Trx</p>
          </div>
          
          <div className="mt-4">
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-on-surface-variant">Pencapaian Target</span>
              <span className="text-primary">{targetProgress}%</span>
            </div>
            <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
              <div 
                style={{ width: `${targetProgress}%` }} 
                className="bg-primary h-full rounded-full transition-all duration-500"
              />
            </div>
          </div>
        </div>

        {/* Card 3: Produk Terlaris */}
        <div id="card-terlaris" className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm hover:border-primary transition-all duration-200">
          <div className="flex justify-between items-start mb-2">
            <span className="text-body-sm font-semibold text-on-surface-variant">Produk Terlaris Hari Ini</span>
            <span className="material-symbols-outlined text-[20px] text-tertiary">workspace_premium</span>
          </div>
          
          {topSellingProduct ? (
            <div className="flex items-center gap-3 mt-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-outline-variant bg-surface-container">
                <img referrerPolicy="no-referrer" src={topSellingProduct.img} alt={topSellingProduct.name} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-body-md text-on-surface truncate leading-tight">
                  {topSellingProduct.name}
                </h4>
                <p className="text-xs text-on-surface-variant mt-1">
                  Terjual <span className="font-extrabold text-primary">{topSellingProduct.qty} gelas/porsi</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4 py-2 text-center text-xs text-on-surface-variant border border-dashed border-outline-variant rounded-xl">
              Belum ada penjualan hari ini
            </div>
          )}
        </div>

        {/* Card 4: Stok Menipis */}
        <div id="card-alert" className="bg-error-container text-on-error-container border border-error/20 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2 text-error">
              <span className="material-symbols-outlined text-[20px]">warning</span>
              <span className="font-bold text-body-sm">Peringatan Stok ({lowStockProducts.length})</span>
            </div>
            
            {lowStockProducts.length > 0 ? (
              <div className="space-y-1.5 mt-2 max-h-[85px] overflow-y-auto custom-scrollbar pr-1">
                {lowStockProducts.map(p => (
                  <div key={p.id} className="flex justify-between text-xs border-b border-error/10 pb-1">
                    <span className="truncate max-w-[120px] font-semibold">{p.name}</span>
                    <span className="font-extrabold text-error">
                      {p.stock} {p.unit}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-on-error-container mt-4">
                Semua stok aman dan berada di atas batas minimum.
              </p>
            )}
          </div>

          {lowStockProducts.length > 0 && (
            <button 
              onClick={() => openQuickRestock(lowStockProducts[0])}
              className="text-xs font-bold text-left underline mt-3 hover:text-error hover:opacity-85"
            >
              Restok Cepat "{lowStockProducts[0].name}" →
            </button>
          )}
        </div>
      </div>

      {/* Main Charts & Branch Standings Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Trend (Recharts Area Chart) */}
        <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h4 className="font-extrabold text-headline-sm text-primary">Performa Penjualan</h4>
              <p className="text-xs text-on-surface-variant">
                Grafik omzet penjualan lunas kumulatif cabang ter-filter
              </p>
            </div>
            <div className="flex bg-surface-container rounded-xl p-1 gap-1 shrink-0 self-start sm:self-auto">
              <button 
                onClick={() => setChartPeriod('7')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                  chartPeriod === '7' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                7 Hari Terakhir
              </button>
              <button 
                onClick={() => setChartPeriod('30')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                  chartPeriod === '30' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                30 Hari Terakhir
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#024594" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#024594" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e2e9" />
                <XAxis dataKey="name" stroke="#737782" fontSize={11} tickLine={false} />
                <YAxis 
                  stroke="#737782" 
                  fontSize={10} 
                  tickLine={false} 
                  tickFormatter={(v) => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}rb` : v}
                />
                <Tooltip 
                  formatter={(value: any) => [formatIDR(value), 'Pendapatan']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', borderColor: '#c3c6d3' }}
                />
                <Area type="monotone" dataKey="Omzet" stroke="#024594" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Per-Branch performance rank list */}
        <div className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-extrabold text-headline-sm text-primary mb-1">Performa Cabang</h4>
            <p className="text-xs text-on-surface-variant mb-4">Total penjualan lunas tiap outlet aktif</p>
            
            <div className="space-y-3.5">
              {branchPerformances.map((b, idx) => {
                const colors = ['bg-primary/10 border-primary/20', 'bg-secondary/10 border-secondary/20', 'bg-tertiary/10 border-tertiary/20'];
                return (
                  <div key={b.id} className={`p-3.5 rounded-xl border flex justify-between items-center ${colors[idx % colors.length]}`}>
                    <div className="min-w-0">
                      <p className="font-bold text-body-sm text-on-surface truncate">{b.name}</p>
                      <p className="text-xs text-on-surface-variant mt-0.5">{b.trxCount} transaksi dicatat</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-primary text-body-md">{formatIDR(b.revenue)}</p>
                      <span className="text-[10px] bg-white px-1.5 py-0.5 rounded-md text-secondary font-bold inline-block mt-1">
                        Outlet Rank {idx + 1}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button 
            onClick={() => onNavigate('Analytics')}
            className="w-full mt-6 py-2.5 border border-primary text-primary font-bold rounded-xl text-xs hover:bg-primary/5 active:scale-98 transition-all"
          >
            Lihat Laporan Analytics Detail
          </button>
        </div>
      </div>

      {/* Recent Activities Section */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="font-extrabold text-headline-sm text-primary">Aktivitas & Transaksi Terbaru</h4>
            <p className="text-xs text-on-surface-variant">Update pesanan masuk dari kasir cabang secara real-time</p>
          </div>
          <button 
            onClick={() => onNavigate('Orders')}
            className="text-xs font-bold text-primary hover:underline"
          >
            Lihat Semua Order →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant text-on-surface-variant text-xs font-bold uppercase">
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Cabang</th>
                <th className="py-3 px-4">Kasir</th>
                <th className="py-3 px-4">Keterangan Item</th>
                <th className="py-3 px-4">Pembayaran</th>
                <th className="py-3 px-4 text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-body-sm">
              {recentActivities.map(t => {
                const date = new Date(t.timestamp);
                const timeString = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
                const branchObj = branches.find(b => b.id === t.branchId);
                const branchName = branchObj ? branchObj.name.replace('Webio - ', '') : 'Cabang';
                
                return (
                  <tr key={t.id} className="hover:bg-surface-container-low/40 transition-colors">
                    <td className="py-3 px-4 text-on-surface-variant">{timeString}</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">{t.id}</td>
                    <td className="py-3 px-4 font-semibold">{branchName}</td>
                    <td className="py-3 px-4">{t.cashierName}</td>
                    <td className="py-3 px-4 max-w-[200px] truncate">
                      {t.items.map(item => `${item.name} (x${item.qty})`).join(', ')}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        t.paymentStatus === 'Lunas' 
                          ? 'bg-secondary-container text-on-secondary-fixed' 
                          : t.paymentStatus === 'Pending' 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-error-container text-on-error-container'
                      }`}>
                        {t.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-extrabold text-right text-primary">{formatIDR(t.total)}</td>
                  </tr>
                );
              })}
              {recentActivities.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-on-surface-variant text-xs">
                    Belum ada transaksi terekam saat ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
