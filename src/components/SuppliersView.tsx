import React, { useState, useMemo } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Supplier, SupplierOrder } from '../types';

export const SuppliersView: React.FC = () => {
  const {
    suppliers,
    supplierOrders,
    products,
    branches,
    addSupplier,
    addSupplierOrder,
    updateSupplierOrderStatus
  } = useAppData();

  // Dialog modal states
  const [isAddSupplierOpen, setIsAddSupplierOpen] = useState(false);
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);

  // Form Fields for Supplier
  const [supName, setSupName] = useState('');
  const [supContact, setSupContact] = useState('');
  const [supCategory, setSupCategory] = useState('Kopi & Teh');

  // Form Fields for Supplier Order (Procurement)
  const [orderSupplierId, setOrderSupplierId] = useState('SP001');
  const [orderProductId, setOrderProductId] = useState('PR001');
  const [orderQty, setOrderQty] = useState<number>(10);
  const [orderUnitPrice, setOrderUnitPrice] = useState<number>(8000);

  // Submit Supplier
  const handleAddSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim()) return alert('Nama supplier wajib diisi');

    addSupplier({
      name: supName,
      contact: supContact,
      category: supCategory,
      status: 'Aktif'
    });

    setIsAddSupplierOpen(false);
    setSupName('');
    setSupContact('');
  };

  // Submit Procurement Order
  const handleNewOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const matchedProduct = products.find(p => p.id === orderProductId);
    const matchedSupplier = suppliers.find(s => s.id === orderSupplierId);

    if (!matchedProduct || !matchedSupplier) return alert('Data produk atau supplier tidak valid');

    const totalCost = orderQty * orderUnitPrice;

    addSupplierOrder({
      supplierId: orderSupplierId,
      supplierName: matchedSupplier.name,
      itemName: matchedProduct.name, // Will be parsed to update stock when Received (Diterima)
      qty: Number(orderQty),
      unitPrice: Number(orderUnitPrice),
      totalCost,
      status: 'Dipesan'
    });

    setIsNewOrderOpen(false);
  };

  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header with action buttons */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-xs">
        <div>
          <h3 className="font-extrabold text-headline-sm text-primary">Manajemen Supplier & Restok Bahan</h3>
          <p className="text-xs text-on-surface-variant">Kelola kontrak pabrik kopi/susu supplier, pesan restok bahan baku, dan sinkronkan stok secara otomatis saat barang diterima.</p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0 self-start lg:self-auto">
          <button 
            onClick={() => setIsAddSupplierOpen(true)}
            className="border border-primary text-primary font-bold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 hover:bg-primary/5 active:scale-95 transition-all shadow-xs font-sans"
          >
            <span className="material-symbols-outlined text-[16px]">person_add</span>
            Daftarkan Supplier
          </button>
          <button 
            onClick={() => setIsNewOrderOpen(true)}
            className="bg-primary text-on-primary font-bold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-xs font-sans"
          >
            <span className="material-symbols-outlined text-[16px]">local_shipping</span>
            Buat Pesanan Restok
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Suppliers Contact List Card (4 Columns) */}
        <div className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="font-extrabold text-headline-sm text-primary">Kontak Supplier Mitra</h4>
          
          <div className="space-y-3.5 max-h-[450px] overflow-y-auto custom-scrollbar pr-1">
            {suppliers.map(s => (
              <div key={s.id} className="p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/30 text-xs flex justify-between items-center">
                <div className="min-w-0">
                  <p className="font-bold text-on-surface truncate">{s.name}</p>
                  <p className="text-on-surface-variant text-[10px] mt-0.5">Kategori: <strong>{s.category}</strong></p>
                  <p className="text-on-surface-variant text-[10px]">Tlp: {s.contact}</p>
                </div>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full text-[9px] font-extrabold">
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Procurement Restock Order history list (8 Columns) */}
        <div className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="font-extrabold text-headline-sm text-primary">Riwayat Pengadaan Bahan Baku (Procurement)</h4>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant text-xs font-bold uppercase border-b border-outline-variant">
                  <th className="py-3 px-4">Waktu Pesan</th>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Nama Supplier</th>
                  <th className="py-3 px-4">Bahan / Item</th>
                  <th className="py-3 px-4 text-center">Jumlah</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Biaya</th>
                  <th className="py-3 px-4 text-center">Aksi Stok</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60 text-body-sm">
                {supplierOrders.map(order => {
                  const date = new Date(order.timestamp);
                  const dateStr = date.toLocaleDateString('id-ID');
                  
                  return (
                    <tr key={order.id} className="hover:bg-surface-container-low/30 transition-colors">
                      <td className="py-3 px-4 text-on-surface-variant text-xs">{dateStr}</td>
                      <td className="py-3 px-4 font-mono text-xs">{order.id}</td>
                      <td className="py-3 px-4 font-bold">{order.supplierName}</td>
                      <td className="py-3 px-4 font-semibold text-primary">{order.itemName}</td>
                      <td className="py-3 px-4 text-center font-bold">{order.qty} pcs</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          order.status === 'Diterima' 
                            ? 'bg-secondary-container text-on-secondary-fixed' 
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-rose-600">{formatIDR(order.totalCost)}</td>
                      <td className="py-3 px-4 text-center">
                        {order.status !== 'Diterima' ? (
                          <button
                            onClick={() => updateSupplierOrderStatus(order.id, 'Diterima')}
                            className="bg-emerald-600 text-white font-extrabold text-[10px] py-1 px-2.5 rounded-lg hover:opacity-90 transition-all shadow-xs"
                          >
                            Set Diterima ✔
                          </button>
                        ) : (
                          <span className="text-xs text-emerald-600 font-extrabold flex items-center justify-center gap-0.5">
                            <span className="material-symbols-outlined text-[14px]">done_all</span>
                            Masuk Stok
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {supplierOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-on-surface-variant text-xs">
                      Belum ada pemesanan bahan baku tercatat.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* MODAL 1: Register New Supplier */}
      {isAddSupplierOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-outline-variant shadow-2xl p-6 w-full max-w-sm flex flex-col">
            
            <div className="flex justify-between items-center pb-4 border-b border-outline-variant mb-4">
              <h4 className="font-extrabold text-body-lg text-primary">Daftarkan Supplier Baru</h4>
              <button 
                onClick={() => setIsAddSupplierOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px] block">close</span>
              </button>
            </div>

            <form onSubmit={handleAddSupplierSubmit} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Nama Perusahaan Supplier *</label>
                <input 
                  type="text"
                  required
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  placeholder="Contoh: PT Kopi Harum Abadi"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Nomor Kontak / Telepon *</label>
                <input 
                  type="text"
                  required
                  value={supContact}
                  onChange={(e) => setSupContact(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Kategori Barang Pasokan</label>
                <select
                  value={supCategory}
                  onChange={(e) => setSupCategory(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  <option value="Kopi & Teh">Biji Kopi & Teh</option>
                  <option value="Susu & Dairy">Susu & Dairy Products</option>
                  <option value="Roti & Pastry">Roti & Pastry</option>
                  <option value="Bahan Makanan">Bahan Utama & Bumbu Dapur</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant mt-4">
                <button
                  type="button"
                  onClick={() => setIsAddSupplierOpen(false)}
                  className="py-2 px-4 border border-outline rounded-xl text-xs font-bold text-on-surface-variant hover:bg-surface-container"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 bg-primary text-on-primary font-bold rounded-xl text-xs hover:opacity-90 transition-all shadow-xs"
                >
                  Daftarkan Supplier
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Create restock order (procurement request) */}
      {isNewOrderOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-outline-variant shadow-2xl p-6 w-full max-w-sm flex flex-col">
            
            <div className="flex justify-between items-center pb-4 border-b border-outline-variant mb-4">
              <h4 className="font-extrabold text-body-lg text-primary">Buat Pesanan Restok</h4>
              <button 
                onClick={() => setIsNewOrderOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px] block">close</span>
              </button>
            </div>

            <form onSubmit={handleNewOrderSubmit} className="space-y-4">
              
              {/* Select supplier */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Pilih Supplier Mitra</label>
                <select
                  value={orderSupplierId}
                  onChange={(e) => setOrderSupplierId(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold focus:ring-1 focus:ring-primary outline-none cursor-pointer"
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.category})</option>
                  ))}
                </select>
              </div>

              {/* Select target product to replenish */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Bahan / Menu yg Direstok</label>
                <select
                  value={orderProductId}
                  onChange={(e) => setOrderProductId(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold focus:ring-1 focus:ring-primary outline-none cursor-pointer"
                >
                  {products.map(p => {
                    const bName = branches.find(b => b.id === p.branchId)?.name.replace('Webio - ', '') || 'Cabang';
                    return (
                      <option key={p.id} value={p.id}>{p.name} [{bName}]</option>
                    );
                  })}
                </select>
              </div>

              {/* Quantity and unit price */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Kuantitas (Qty) *</label>
                  <input 
                    type="number"
                    required
                    min="1"
                    value={orderQty}
                    onChange={(e) => setOrderQty(parseInt(e.target.value) || 0)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Harga Satuan (Rp) *</label>
                  <input 
                    type="number"
                    required
                    min="1"
                    value={orderUnitPrice}
                    onChange={(e) => setOrderUnitPrice(parseInt(e.target.value) || 0)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="p-3 bg-rose-50 text-rose-900 rounded-xl text-xs flex justify-between font-bold border border-rose-200">
                <span>Total Estimasi Biaya:</span>
                <span>{formatIDR(orderQty * orderUnitPrice)}</span>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant mt-4">
                <button
                  type="button"
                  onClick={() => setIsNewOrderOpen(false)}
                  className="py-2 px-4 border border-outline rounded-xl text-xs font-bold text-on-surface-variant hover:bg-surface-container"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 bg-primary text-on-primary font-bold rounded-xl text-xs hover:opacity-90 transition-all shadow-xs"
                >
                  Ajukan Restok
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
