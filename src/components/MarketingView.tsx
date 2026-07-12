import React, { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Promo } from '../types';

export const MarketingView: React.FC = () => {
  const {
    promos,
    branches,
    addPromo,
    togglePromoActive
  } = useAppData();

  // Dialog modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formDiscountType, setFormDiscountType] = useState<'percentage' | 'nominal'>('percentage');
  const [formDiscountValue, setFormDiscountValue] = useState<number>(10);
  const [formStartDate, setFormStartDate] = useState('2026-07-12');
  const [formEndDate, setFormEndDate] = useState('2026-07-31');
  const [formBranchId, setFormBranchId] = useState<string>('all');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return alert('Nama kampanye promo wajib diisi');

    addPromo({
      name: formName,
      discountType: formDiscountType,
      discountValue: Number(formDiscountValue),
      startDate: formStartDate,
      endDate: formEndDate,
      branchIds: [formBranchId],
      active: true
    });

    setIsModalOpen(false);
    setFormName('');
  };

  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header with action button */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-xs">
        <div>
          <h3 className="font-extrabold text-headline-sm text-primary">Kampanye Promosi & Marketing</h3>
          <p className="text-xs text-on-surface-variant">Buat kupon diskon nominal atau diskon persentase otomatis untuk meningkatkan konversi dan retensi loyalitas pelanggan.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-on-primary font-bold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all self-start sm:self-auto shadow-xs"
        >
          <span className="material-symbols-outlined text-[16px]">campaign</span>
          Buat Promo Baru
        </button>
      </div>

      {/* Promos grid list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {promos.map(p => {
          const promoBranches = p.branchIds.includes('all') 
            ? 'Semua Cabang' 
            : p.branchIds.map(id => branches.find(b => b.id === id)?.name.replace('Webio - ', '')).join(', ');

          return (
            <div key={p.id} className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all">
              
              <div>
                <div className="flex justify-between items-start pb-3 border-b border-outline-variant/40 mb-3.5">
                  <div className="flex gap-2.5 items-center">
                    <span className="material-symbols-outlined text-primary text-2xl">loyalty</span>
                    <div>
                      <h4 className="font-extrabold text-xs text-on-surface line-clamp-1">{p.name}</h4>
                      <p className="text-[10px] text-on-surface-variant">ID: {p.id}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    p.active ? 'bg-secondary-container text-on-secondary-fixed' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {p.active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between bg-surface-container-low p-2.5 rounded-xl border border-outline-variant/30">
                    <span className="text-on-surface-variant font-medium">Bentuk Diskon:</span>
                    <span className="font-extrabold text-primary">
                      {p.discountType === 'percentage' ? `${p.discountValue}%` : formatIDR(p.discountValue)}
                    </span>
                  </div>

                  <div className="flex justify-between text-[11px] pt-1">
                    <span className="text-on-surface-variant">Target Outlet:</span>
                    <span className="font-semibold text-on-surface">{promoBranches}</span>
                  </div>

                  <div className="flex justify-between text-[11px]">
                    <span className="text-on-surface-variant">Masa Berlaku:</span>
                    <span className="font-semibold text-on-surface text-right">{p.startDate} s/d {p.endDate}</span>
                  </div>
                </div>
              </div>

              {/* Status Switch Active */}
              <div className="flex items-center justify-between pt-4 border-t border-outline-variant/40 mt-4">
                <span className="text-[11px] font-bold text-on-surface-variant">Status Aktif POS</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={p.active} 
                    onChange={() => togglePromoActive(p.id)}
                    className="sr-only peer" 
                  />
                  <div className="w-10 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

            </div>
          );
        })}
      </div>

      {/* Add promo modal dialog form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-outline-variant shadow-2xl p-6 w-full max-w-sm flex flex-col">
            
            <div className="flex justify-between items-center pb-4 border-b border-outline-variant mb-4">
              <h4 className="font-extrabold text-body-lg text-primary">Buat Promo Marketing Baru</h4>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px] block">close</span>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Promo Name */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Nama Kampanye Promo *</label>
                <input 
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Promo Gajian - Diskon 15%"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-primary outline-none"
                />
              </div>

              {/* Discount type */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Bentuk Diskon</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { setFormDiscountType('percentage'); setFormDiscountValue(10); }}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      formDiscountType === 'percentage' 
                        ? 'bg-primary border-primary text-white' 
                        : 'bg-white border-outline-variant text-on-surface-variant'
                    }`}
                  >
                    Persentase (%)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setFormDiscountType('nominal'); setFormDiscountValue(5000); }}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      formDiscountType === 'nominal' 
                        ? 'bg-primary border-primary text-white' 
                        : 'bg-white border-outline-variant text-on-surface-variant'
                    }`}
                  >
                    Nominal Rupiah (Rp)
                  </button>
                </div>
              </div>

              {/* Discount value */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">
                  Nilai Potongan {formDiscountType === 'percentage' ? '(%)' : '(Rupiah)'} *
                </label>
                <input 
                  type="number"
                  required
                  min="1"
                  value={formDiscountValue}
                  onChange={(e) => setFormDiscountValue(parseInt(e.target.value) || 0)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-primary outline-none"
                />
              </div>

              {/* Branch eligibility */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Berlaku di Cabang</label>
                <select 
                  value={formBranchId}
                  onChange={(e) => setFormBranchId(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold focus:ring-1 focus:ring-primary outline-none cursor-pointer"
                >
                  <option value="all">Semua Cabang (All Location)</option>
                  {branches.filter(b => b.id !== 'all').map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              {/* Date Ranges */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Tanggal Mulai</label>
                  <input 
                    type="date"
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-2 text-xs focus:ring-1 focus:ring-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Tanggal Selesai</label>
                  <input 
                    type="date"
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-2 text-xs focus:ring-1 focus:ring-primary outline-none"
                  />
                </div>
              </div>

              {/* Submit */}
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
                  Simpan Promo
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
