import React, { useState } from 'react';
import { useAppData } from '../context/AppDataContext';

export const SettingsView: React.FC = () => {
  const {
    branches,
    resetAllData
  } = useAppData();

  // Dark mode trigger
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark');
  });

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    }
  };

  const handleReset = () => {
    if (confirm('PERINGATAN: Apakah Anda yakin ingin mereset seluruh data transaksi, produk, dan pengaturan kembali ke dummy data semula? Sesi localStorage akan dihapus.')) {
      resetAllData();
      alert('Data berhasil di-reset ke pengaturan pabrik semula!');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Title Header */}
      <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-xs">
        <h3 className="font-extrabold text-headline-sm text-primary">Pengaturan Sistem Webio</h3>
        <p className="text-xs text-on-surface-variant">Konfigurasi profile bisnis UMKM, sistem otorisasi karyawan, preferensi tampilan, dan reset basis data.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Profile and theme card */}
        <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-2xl shadow-sm space-y-4">
          <h4 className="font-extrabold text-headline-sm text-primary">Informasi & Profil Bisnis</h4>
          
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">Nama Perusahaan SME</label>
              <input 
                type="text" 
                disabled 
                value="Webio SME Management Group"
                className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-on-surface font-semibold cursor-not-allowed" 
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">Kategori Usaha</label>
              <input 
                type="text" 
                disabled 
                value="Food & Beverage Cafe and Bistro Restaurant"
                className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-on-surface font-semibold cursor-not-allowed" 
              />
            </div>

            <div className="pt-4 border-t border-outline-variant/50">
              <p className="font-bold text-on-surface leading-none">Preferensi Tampilan Aplikasi</p>
              <p className="text-[10px] text-on-surface-variant mt-1">Ubah tema visual untuk kenyamanan mata pada shift kerja malam.</p>
              
              <button
                type="button"
                onClick={toggleTheme}
                className="mt-3 py-2 px-4 bg-primary text-on-primary font-bold rounded-xl text-xs flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-95 shadow-xs"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {isDarkMode ? 'light_mode' : 'dark_mode'}
                </span>
                Ubah ke Tema {isDarkMode ? 'Light (Terang)' : 'Dark (Gelap)'}
              </button>
            </div>
          </div>
        </div>

        {/* Branches administration list & clear data */}
        <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-2xl shadow-sm space-y-5 flex flex-col justify-between">
          
          <div className="space-y-4">
            <h4 className="font-extrabold text-headline-sm text-primary">Lokasi Outlet / Cabang Aktif</h4>
            
            <div className="space-y-2.5 max-h-[160px] overflow-y-auto custom-scrollbar">
              {branches.filter(b => b.id !== 'all').map(b => (
                <div key={b.id} className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30 text-xs">
                  <p className="font-bold text-primary">{b.name}</p>
                  <p className="text-on-surface-variant mt-0.5 text-[10px]">{b.address}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant mt-4 space-y-2">
            <h5 className="font-bold text-error text-xs uppercase leading-none">Zona Bahaya Basis Data</h5>
            <p className="text-[10px] text-on-surface-variant leading-tight">Gunakan fitur reset ini jika ingin membersihkan seluruh cache sisa simulasi untuk demonstrasi bersih selanjutnya.</p>
            
            <button
              onClick={handleReset}
              className="py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
            >
              <span className="material-symbols-outlined text-[16px]">delete_forever</span>
              Reset & Bersihkan Seluruh Cache Data
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
