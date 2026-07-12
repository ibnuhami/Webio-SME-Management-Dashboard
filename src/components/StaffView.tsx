import React, { useState, useMemo } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Staff } from '../types';

export const StaffView: React.FC = () => {
  const {
    staff,
    branches,
    transactions,
    addStaff,
    updateStaff,
    deleteStaff
  } = useAppData();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranch, setSelectedBranch] = useState<string>('all');

  // Modal Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

  // Form Fields state
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState<'Kasir' | 'Manager' | 'Owner'>('Kasir');
  const [formBranchId, setFormBranchId] = useState('BR001');
  const [formShift, setFormShift] = useState<'Pagi' | 'Siang' | 'Malam'>('Pagi');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formActive, setFormActive] = useState(true);

  // Aggregated staff performance based on transactions
  const staffPerformances = useMemo(() => {
    const perfMap: Record<string, { trxCount: number; revenue: number }> = {};
    
    transactions.forEach(t => {
      if (!perfMap[t.cashierId]) {
        perfMap[t.cashierId] = { trxCount: 0, revenue: 0 };
      }
      perfMap[t.cashierId].trxCount++;
      if (t.paymentStatus === 'Lunas') {
        perfMap[t.cashierId].revenue += t.total;
      }
    });

    return perfMap;
  }, [transactions]);

  // Open modal for add
  const handleOpenAddModal = () => {
    setEditingStaff(null);
    setFormName('');
    setFormRole('Kasir');
    setFormBranchId('BR001');
    setFormShift('Pagi');
    setFormEmail('');
    setFormPhone('');
    setFormImageUrl('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150');
    setFormActive(true);
    setIsModalOpen(true);
  };

  // Open modal for edit
  const handleOpenEditModal = (s: Staff) => {
    setEditingStaff(s);
    setFormName(s.name);
    setFormRole(s.role);
    setFormBranchId(s.branchId);
    setFormShift(s.shift);
    setFormEmail(s.email || '');
    setFormPhone(s.phone || '');
    setFormImageUrl(s.imageUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150');
    setFormActive(s.active);
    setIsModalOpen(true);
  };

  // Submit add or edit form
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return alert('Nama staff wajib diisi');

    const staffPayload = {
      name: formName,
      role: formRole,
      branchId: formBranchId,
      shift: formShift,
      email: formEmail,
      phone: formPhone,
      imageUrl: formImageUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      active: formActive
    };

    if (editingStaff) {
      updateStaff({
        ...staffPayload,
        id: editingStaff.id
      });
    } else {
      addStaff(staffPayload);
    }
    setIsModalOpen(false);
  };

  // Safe delete handler
  const handleDelete = (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data staff "${name}"?`)) {
      deleteStaff(id);
    }
  };

  // Filter staff list based on filters
  const filteredStaff = useMemo(() => {
    return staff.filter(s => {
      if (selectedBranch !== 'all' && s.branchId !== selectedBranch) return false;
      if (searchTerm && !s.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
  }, [staff, selectedBranch, searchTerm]);

  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header with add button */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-xs">
        <div>
          <h3 className="font-extrabold text-headline-sm text-primary">Manajemen Karyawan & Staff</h3>
          <p className="text-xs text-on-surface-variant">Kelola penugasan shift kerja, penempatan cabang outlet, dan pantau performa omzet kasir.</p>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="bg-primary text-on-primary font-bold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all self-start sm:self-auto shadow-xs"
        >
          <span className="material-symbols-outlined text-[16px]">person_add</span>
          Tambah Karyawan
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-surface-container-lowest border border-outline-variant p-4 rounded-2xl shadow-xs flex flex-col md:flex-row gap-4 justify-between shrink-0">
        <div className="relative w-full md:max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
          <input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:ring-2 focus:ring-primary-container outline-none" 
            placeholder="Cari nama karyawan..." 
            type="text" 
          />
        </div>

        <select
          value={selectedBranch}
          onChange={(e) => setSelectedBranch(e.target.value)}
          className="bg-surface-container-low border border-outline-variant/60 rounded-xl py-2 px-4 text-xs font-semibold text-on-surface-variant focus:ring-2 focus:ring-primary-container outline-none cursor-pointer w-full md:w-64"
        >
          <option value="all">Semua Cabang Toko</option>
          {branches.filter(b => b.id !== 'all').map(b => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </div>

      {/* Staff Grid Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.map(s => {
          const bObj = branches.find(b => b.id === s.branchId);
          const branchName = bObj ? bObj.name : 'Webio';
          
          // Performance aggregations
          const performance = staffPerformances[s.id] || { trxCount: 0, revenue: 0 };

          return (
            <div key={s.id} className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all">
              
              <div>
                {/* Upper block with picture, name, status indicator */}
                <div className="flex gap-4 items-start pb-4 border-b border-outline-variant/40">
                  <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border border-outline-variant bg-surface-container">
                    <img referrerPolicy="no-referrer" src={s.imageUrl} alt={s.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-body-md text-on-surface truncate leading-tight">{s.name}</h4>
                      <span className={`w-2.5 h-2.5 rounded-full ${s.active ? 'bg-emerald-500' : 'bg-gray-300'}`} title={s.active ? 'Aktif' : 'Nonaktif'} />
                    </div>
                    <p className="text-xs text-primary font-bold mt-1">{s.role}</p>
                    <p className="text-[10px] text-on-surface-variant mt-0.5">{branchName}</p>
                  </div>
                </div>

                {/* Info and Work schedules */}
                <div className="py-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Shift Kerja:</span>
                    <span className="font-bold text-primary">Shift {s.shift}</span>
                  </div>
                  {s.email && (
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Email:</span>
                      <span className="truncate max-w-[150px] font-semibold">{s.email}</span>
                    </div>
                  )}
                  {s.phone && (
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Kontak:</span>
                      <span className="font-semibold">{s.phone}</span>
                    </div>
                  )}
                </div>

                {/* Dynamically aggregated performance indicators */}
                <div className="p-3 bg-surface-container-low/50 rounded-xl space-y-2 border border-outline-variant/30 text-xs">
                  <p className="text-[9px] font-extrabold text-on-surface-variant uppercase tracking-wide">Performa Kasir (Lunas)</p>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Jumlah Transaksi:</span>
                    <span className="font-extrabold text-on-surface">{performance.trxCount} Trx</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Volume Penjualan:</span>
                    <span className="font-extrabold text-primary">{formatIDR(performance.revenue)}</span>
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-4 border-t border-outline-variant/40 mt-4 justify-end">
                <button 
                  onClick={() => handleOpenEditModal(s)}
                  className="py-1.5 px-3 border border-primary text-primary font-bold rounded-xl text-xs hover:bg-primary/5 transition-colors flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">edit</span>
                  Edit
                </button>
                <button 
                  onClick={() => handleDelete(s.id, s.name)}
                  className="py-1.5 px-3 border border-error text-error font-bold rounded-xl text-xs hover:bg-error/5 transition-colors flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">delete</span>
                  Hapus
                </button>
              </div>

            </div>
          );
        })}

        {filteredStaff.length === 0 && (
          <div className="col-span-full py-12 text-center bg-surface-container-lowest border border-dashed border-outline-variant rounded-2xl">
            <span className="material-symbols-outlined text-4xl block opacity-30">group</span>
            <p className="text-xs font-bold mt-2">Tidak ada data karyawan sesuai filter.</p>
          </div>
        )}
      </div>

      {/* Staff Add & Edit Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-outline-variant shadow-2xl p-6 w-full max-w-md flex flex-col max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center pb-4 border-b border-outline-variant mb-4">
              <h4 className="font-extrabold text-body-lg text-primary">
                {editingStaff ? `Edit Profil: ${editingStaff.name}` : 'Tambah Karyawan Baru'}
              </h4>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px] block">close</span>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Nama Lengkap *</label>
                <input 
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary-container outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Role */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Jabatan / Role</label>
                  <select 
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as any)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold focus:ring-2 focus:ring-primary-container outline-none cursor-pointer"
                  >
                    <option value="Kasir">Kasir</option>
                    <option value="Manager">Manager</option>
                    <option value="Owner">Owner</option>
                  </select>
                </div>

                {/* Branch */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Penempatan Cabang</label>
                  <select 
                    value={formBranchId}
                    onChange={(e) => setFormBranchId(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold focus:ring-2 focus:ring-primary-container outline-none cursor-pointer"
                  >
                    {branches.filter(b => b.id !== 'all').map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                {/* Shift */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Shift Tugas</label>
                  <select 
                    value={formShift}
                    onChange={(e) => setFormShift(e.target.value as any)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold focus:ring-2 focus:ring-primary-container outline-none cursor-pointer"
                  >
                    <option value="Pagi">Pagi (08:00 - 15:00)</option>
                    <option value="Siang">Siang (15:00 - 22:00)</option>
                    <option value="Malam">Malam (22:00 - 05:00)</option>
                  </select>
                </div>

                {/* Active Switch */}
                <div className="flex flex-col justify-center">
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-2">Status Karyawan</label>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={formActive} 
                      onChange={(e) => setFormActive(e.target.checked)}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    <span className="ml-2 text-xs font-bold text-on-surface-variant">{formActive ? 'Aktif' : 'Nonaktif'}</span>
                  </label>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Email Karyawan</label>
                <input 
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="budi@webio.com"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary-container outline-none"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">No. Handphone</label>
                <input 
                  type="text"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary-container outline-none"
                />
              </div>

              {/* Photo URL */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Foto Karyawan (Image URL)</label>
                <input 
                  type="text"
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary-container outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="py-2.5 px-4 border border-outline rounded-xl text-xs font-bold text-on-surface-variant hover:bg-surface-container transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-5 bg-primary text-on-primary font-bold rounded-xl text-xs hover:opacity-90 transition-all shadow-xs"
                >
                  Simpan Profil
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
