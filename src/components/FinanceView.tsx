import React, { useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { FinanceRecord } from '../types';

export const FinanceView: React.FC = () => {
  const {
    financeRecords,
    branches,
    addFinanceRecord
  } = useAppData();

  // Dialog fields
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formType, setFormType] = useState<'Pemasukan' | 'Pengeluaran'>('Pengeluaran');
  const [formCategory, setFormCategory] = useState('Operasional');
  const [formDesc, setFormDesc] = useState('');
  const [formAmount, setFormAmount] = useState<number>(100000);
  const [formBranchId, setFormBranchId] = useState('BR001');

  // Aggregated calculations
  const totalIncome = useMemo(() => {
    return financeRecords
      .filter(r => r.type === 'Pemasukan')
      .reduce((sum, r) => sum + r.amount, 0);
  }, [financeRecords]);

  const totalExpense = useMemo(() => {
    return financeRecords
      .filter(r => r.type === 'Pengeluaran')
      .reduce((sum, r) => sum + r.amount, 0);
  }, [financeRecords]);

  const netProfit = totalIncome - totalExpense;

  // Handles adding custom finance records
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDesc.trim()) return alert('Keterangan pencatatan wajib diisi');

    addFinanceRecord({
      type: formType,
      category: formCategory,
      description: formDesc,
      amount: Number(formAmount),
      branchId: formBranchId
    });

    setIsModalOpen(false);
    setFormDesc('');
  };

  // CSV Exporter (Fully functional CSV downloader)
  const exportCSV = () => {
    const headers = ['ID', 'Waktu', 'Tipe', 'Kategori', 'Keterangan', 'Jumlah (Rp)', 'ID Cabang'];
    const rows = financeRecords.map(r => [
      r.id,
      new Date(r.timestamp).toLocaleString('id-ID'),
      r.type,
      r.category,
      `"${r.description.replace(/"/g, '""')}"`,
      r.amount,
      r.branchId
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Webio_Laporan_Keuangan_12_Juli_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="space-y-6">
      
      {/* Header and buttons */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-xs">
        <div>
          <h3 className="font-extrabold text-headline-sm text-primary">Keuangan & Pencatatan Laba Rugi</h3>
          <p className="text-xs text-on-surface-variant">Lacak riwayat cash flow, pengeluaran bahan baku, dan unduh laporan kas untuk administrasi pajak UMKM.</p>
        </div>
        <div className="flex gap-2.5 shrink-0 self-start sm:self-auto">
          <button 
            onClick={exportCSV}
            className="border border-primary text-primary font-bold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 hover:bg-primary/5 active:scale-95 transition-all shadow-xs"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            Export CSV
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-on-primary font-bold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-xs"
          >
            <span className="material-symbols-outlined text-[16px]">add_circle</span>
            Catat Pengeluaran/Pemasukan
          </button>
        </div>
      </div>

      {/* Overview stats layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Income Card */}
        <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-sm hover:border-primary transition-all">
          <p className="text-xs font-bold text-on-surface-variant">TOTAL PENDAPATAN (INFLOW)</p>
          <h3 className="text-headline-md font-extrabold text-emerald-600 mt-2">{formatIDR(totalIncome)}</h3>
          <div className="flex items-center gap-1.5 mt-3 text-emerald-600 text-xs font-bold">
            <span className="material-symbols-outlined text-sm">arrow_upward</span>
            100% dari transaksi POS
          </div>
        </div>

        {/* Expenses Card */}
        <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-sm hover:border-primary transition-all">
          <p className="text-xs font-bold text-on-surface-variant">TOTAL PENGELUARAN (OUTFLOW)</p>
          <h3 className="text-headline-md font-extrabold text-rose-600 mt-2">{formatIDR(totalExpense)}</h3>
          <div className="flex items-center gap-1.5 mt-3 text-rose-600 text-xs font-bold">
            <span className="material-symbols-outlined text-sm">arrow_downward</span>
            Restok, sewa, gaji, & operasional
          </div>
        </div>

        {/* Profits Card */}
        <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-sm hover:border-primary transition-all">
          <p className="text-xs font-bold text-on-surface-variant">LABA BERSIH (NET INCOME)</p>
          <h3 className={`text-headline-md font-extrabold mt-2 ${netProfit >= 0 ? 'text-primary' : 'text-error'}`}>
            {formatIDR(netProfit)}
          </h3>
          <div className="flex items-center gap-1.5 mt-3 text-xs font-bold text-on-surface-variant">
            <span className="material-symbols-outlined text-sm">account_balance</span>
            Laba Bersih Kumulatif
          </div>
        </div>

      </div>

      {/* Cashflow history logs table */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 bg-surface-container-low/70 border-b border-outline-variant flex justify-between items-center shrink-0">
          <span className="font-bold text-xs text-primary uppercase">Jurnal Pencatatan Kas</span>
          <span className="text-[10px] text-on-surface-variant font-bold">Terupdate otomatis via POS & Restok</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-xs font-bold uppercase border-b border-outline-variant">
                <th className="py-3 px-4">Waktu Jurnal</th>
                <th className="py-3 px-4">ID Log</th>
                <th className="py-3 px-4">Cabang</th>
                <th className="py-3 px-4">Tipe Aliran</th>
                <th className="py-3 px-4">Kategori Jurnal</th>
                <th className="py-3 px-4">Deskripsi / Catatan</th>
                <th className="py-3 px-4 text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-body-sm">
              {financeRecords.map(r => {
                const date = new Date(r.timestamp);
                const dateStr = `${date.toLocaleDateString('id-ID')} ${date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
                
                const bObj = branches.find(b => b.id === r.branchId);
                const branchName = bObj ? bObj.name.replace('Webio - ', '') : 'Kemang';

                return (
                  <tr key={r.id} className="hover:bg-surface-container-low/30 transition-colors">
                    <td className="py-3 px-4 text-on-surface-variant text-xs">{dateStr}</td>
                    <td className="py-3 px-4 font-mono text-xs">{r.id}</td>
                    <td className="py-3 px-4 font-semibold">{branchName}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        r.type === 'Pemasukan' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {r.type === 'Pemasukan' ? 'Inflow' : 'Outflow'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-on-surface-variant font-semibold">{r.category}</td>
                    <td className="py-3 px-4 font-medium max-w-[250px] truncate">{r.description}</td>
                    <td className={`py-3 px-4 text-right font-bold ${
                      r.type === 'Pemasukan' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {r.type === 'Pemasukan' ? '+' : '-'} {formatIDR(r.amount)}
                    </td>
                  </tr>
                );
              })}

              {financeRecords.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-on-surface-variant">
                    Belum ada jurnal kas terekam.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Input Finance Dialog modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-outline-variant shadow-2xl p-6 w-full max-w-md flex flex-col">
            
            <div className="flex justify-between items-center pb-4 border-b border-outline-variant mb-4">
              <h4 className="font-extrabold text-body-lg text-primary">Catat Mutasi Kas Manual</h4>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px] block">close</span>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Type selector */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Tipe Transaksi</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormType('Pemasukan')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      formType === 'Pemasukan' 
                        ? 'bg-emerald-600 border-emerald-600 text-white' 
                        : 'bg-white border-outline-variant text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    Pemasukan (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormType('Pengeluaran')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      formType === 'Pengeluaran' 
                        ? 'bg-rose-600 border-rose-600 text-white' 
                        : 'bg-white border-outline-variant text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    Pengeluaran (-)
                  </button>
                </div>
              </div>

              {/* Category selector */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Kategori Jurnal</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  <option value="Operasional">Biaya Operasional (Listrik, Tissue, dll)</option>
                  <option value="Gaji & Karyawan">Gaji & Karyawan</option>
                  <option value="Stok & Restok">Stok & Bahan Baku</option>
                  <option value="Sewa Tempat">Sewa Tempat / Gedung</option>
                  <option value="Marketing & Promo">Promosi & Periklanan</option>
                  <option value="Pemasukan Lainnya">Injeksi Kas / Pemasukan Lain</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Keterangan / Catatan *</label>
                <input 
                  type="text"
                  required
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Contoh: Pembayaran listrik bulanan SCBD Sudirman"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Amount and branch */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Jumlah (Rupiah) *</label>
                  <input 
                    type="number"
                    required
                    min="1"
                    value={formAmount}
                    onChange={(e) => setFormAmount(parseInt(e.target.value) || 0)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Cabang Terkait</label>
                  <select
                    value={formBranchId}
                    onChange={(e) => setFormBranchId(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                  >
                    {branches.filter(b => b.id !== 'all').map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Submit buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="py-2 px-4 border border-outline rounded-xl text-xs font-bold text-on-surface-variant hover:bg-surface-container"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 bg-primary text-on-primary font-bold rounded-xl text-xs hover:opacity-90 transition-all shadow-xs"
                >
                  Simpan Jurnal
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
