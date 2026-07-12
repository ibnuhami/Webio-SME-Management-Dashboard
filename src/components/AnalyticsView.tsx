import React, { useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

export const AnalyticsView: React.FC = () => {
  const {
    transactions,
    branches,
    products
  } = useAppData();

  // Period filters
  const [selectedPeriod, setSelectedPeriod] = useState<'7' | '30'>('7');
  const [selectedBranch, setSelectedBranch] = useState<string>('all');

  // Filter raw transactions by branch & date limit
  const analyticTransactions = useMemo(() => {
    let list = transactions.filter(t => t.paymentStatus === 'Lunas');
    
    // Filter branch
    if (selectedBranch !== 'all') {
      list = list.filter(t => t.branchId === selectedBranch);
    }
    
    // Date limits based on period selection
    const limitDate = new Date('2026-07-12');
    const periodDays = parseInt(selectedPeriod);
    limitDate.setDate(limitDate.getDate() - periodDays);

    return list.filter(t => new Date(t.timestamp) >= limitDate);
  }, [transactions, selectedBranch, selectedPeriod]);

  // CHART 1: Line chart for Revenue Trend over dates
  const revenueTrendData = useMemo(() => {
    const dataPoints: Record<string, number> = {};
    const daysName = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const periodDays = parseInt(selectedPeriod);
    
    // Initialize periods
    for (let i = periodDays - 1; i >= 0; i--) {
      const d = new Date('2026-07-12');
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dataPoints[dateStr] = 0;
    }

    // Accumulate
    analyticTransactions.forEach(t => {
      const dateStr = t.timestamp.split('T')[0];
      if (dataPoints[dateStr] !== undefined) {
        dataPoints[dateStr] += t.total;
      }
    });

    // Map to recharts model
    return Object.keys(dataPoints).map(dateStr => {
      const d = new Date(dateStr);
      const label = periodDays === 7 
        ? daysName[d.getDay()] 
        : `${d.getDate()}/${d.getMonth() + 1}`;
        
      return {
        tanggal: label,
        Omzet: dataPoints[dateStr]
      };
    });
  }, [selectedPeriod, analyticTransactions]);

  // CHART 2: Bar chart comparing Branch Performances
  const branchComparisonData = useMemo(() => {
    const list = branches.filter(b => b.id !== 'all');
    return list.map(b => {
      const bRevenue = transactions
        .filter(t => t.branchId === b.id && t.paymentStatus === 'Lunas')
        .reduce((sum, t) => sum + t.total, 0);

      return {
        name: b.name.replace('Webio - ', ''),
        Pendapatan: bRevenue
      };
    });
  }, [branches, transactions]);

  // CHART 3: Pie/Donut Chart for Category Composition
  const categoryCompositionData = useMemo(() => {
    const counts: Record<string, number> = {};
    
    analyticTransactions.forEach(t => {
      t.items.forEach(item => {
        // Resolve category from products list
        const productObj = products.find(p => p.id === item.productId);
        const category = productObj ? productObj.category : 'Lainnya';
        
        counts[category] = (counts[category] || 0) + item.qty;
      });
    });

    return Object.keys(counts).map(cat => ({
      name: cat,
      value: counts[cat]
    }));
  }, [analyticTransactions, products]);

  // CHART 4: Hourly Busy Spread (Hour: 08:00 to 22:00)
  const hourlyBusyData = useMemo(() => {
    const hours = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
    const counts = Array(hours.length).fill(0);

    analyticTransactions.forEach(t => {
      const tHour = new Date(t.timestamp).getHours();
      
      if (tHour >= 8 && tHour < 10) counts[0]++;
      else if (tHour >= 10 && tHour < 12) counts[1]++;
      else if (tHour >= 12 && tHour < 14) counts[2]++;
      else if (tHour >= 14 && tHour < 16) counts[3]++;
      else if (tHour >= 16 && tHour < 18) counts[4]++;
      else if (tHour >= 18 && tHour < 20) counts[5]++;
      else if (tHour >= 20 && tHour < 22) counts[6]++;
      else if (tHour >= 22) counts[7]++;
    });

    return hours.map((h, idx) => ({
      Jam: h,
      Transaksi: counts[idx]
    }));
  }, [analyticTransactions]);

  // Pie colors matching branding
  const PIE_COLORS = ['#024594', '#006492', '#703900', '#ffdcc4', '#ffb77f'];

  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header with filters */}
      <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-xs flex flex-col lg:flex-row justify-between lg:items-center gap-4">
        <div>
          <h3 className="font-extrabold text-headline-sm text-primary">Laporan Analytics & Grafik Performa</h3>
          <p className="text-xs text-on-surface-variant">Analisis tren penjualan, segmentasi kategori menu terlaris, dan jam-jam sibuk outlet cafe secara visual.</p>
        </div>
        
        {/* Filters bar */}
        <div className="flex flex-wrap gap-3 shrink-0 self-start lg:self-auto">
          {/* Branch select */}
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="bg-surface-container border border-outline-variant rounded-xl py-2 px-4 text-xs font-semibold text-on-surface-variant focus:ring-1 focus:ring-primary outline-none cursor-pointer"
          >
            <option value="all">Semua Cabang Toko</option>
            {branches.filter(b => b.id !== 'all').map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          {/* Period selector buttons */}
          <div className="flex bg-surface-container rounded-xl p-1 gap-1 border border-outline-variant/30">
            <button 
              onClick={() => setSelectedPeriod('7')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                selectedPeriod === '7' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              7 Hari Terakhir
            </button>
            <button 
              onClick={() => setSelectedPeriod('30')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                selectedPeriod === '30' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              30 Hari Terakhir
            </button>
          </div>
        </div>
      </div>

      {/* Bento Grid Charts Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Chart 1: Revenue Trend (Line) (8 columns) */}
        <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-xs">
          <h4 className="font-extrabold text-body-md text-primary mb-1">Tren Nilai Penjualan Harian</h4>
          <p className="text-[11px] text-on-surface-variant mb-4">Grafik omzet pendapatan total (lunas)</p>
          
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e2e9" />
                <XAxis dataKey="tanggal" stroke="#737782" fontSize={11} tickLine={false} />
                <YAxis stroke="#737782" fontSize={10} tickLine={false} tickFormatter={(v) => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v} />
                <Tooltip formatter={(value: any) => [formatIDR(value), 'Omzet']} />
                <Line type="monotone" dataKey="Omzet" stroke="#024594" strokeWidth={3} activeDot={{ r: 8 }} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Product Categories sold composition (Pie) (4 columns) */}
        <div className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-xs">
          <h4 className="font-extrabold text-body-md text-primary mb-1">Segmentasi Kategori Menu</h4>
          <p className="text-[11px] text-on-surface-variant mb-4">Persentase porsi item terjual per kategori</p>
          
          <div className="h-60 w-full relative flex items-center justify-center">
            {categoryCompositionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryCompositionData}
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryCompositionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} Porsi/Gelas`, 'Kuantitas']} />
                  <Legend verticalAlign="bottom" height={36} iconSize={10} iconType="circle" fontSize={10} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-on-surface-variant">Tidak ada data porsi penjualan.</p>
            )}
          </div>
        </div>

        {/* Chart 3: Branch Revenue comparison (Bar) (6 columns) */}
        <div className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-xs">
          <h4 className="font-extrabold text-body-md text-primary mb-1">Perbandingan Pendapatan Cabang</h4>
          <p className="text-[11px] text-on-surface-variant mb-4">Omzet kumulatif seluruh transaksi terverifikasi</p>
          
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e2e9" />
                <XAxis dataKey="name" stroke="#737782" fontSize={11} tickLine={false} />
                <YAxis stroke="#737782" fontSize={10} tickLine={false} tickFormatter={(v) => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v} />
                <Tooltip formatter={(value: any) => [formatIDR(value), 'Total Omzet']} />
                <Bar dataKey="Pendapatan" fill="#006492" radius={[4, 4, 0, 0]} maxBarSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Hourly Busy spread (Bar) (6 columns) */}
        <div className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-xs">
          <h4 className="font-extrabold text-body-md text-primary mb-1">Peta Jam Sibuk Outlet</h4>
          <p className="text-[11px] text-on-surface-variant mb-4">Frekuensi transaksi terselesaikan berdasarkan jam sistem</p>
          
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyBusyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e2e9" />
                <XAxis dataKey="Jam" stroke="#737782" fontSize={11} tickLine={false} />
                <YAxis stroke="#737782" fontSize={10} tickLine={false} />
                <Tooltip formatter={(value) => [`${value} Transaksi`, 'Frekuensi']} />
                <Bar dataKey="Transaksi" fill="#703900" radius={[4, 4, 0, 0]} maxBarSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
