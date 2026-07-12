import React, { useState, useMemo } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Product } from '../types';

export const InventoryView: React.FC = () => {
  const {
    products,
    branches,
    addProduct,
    updateProduct,
    deleteProduct
  } = useAppData();

  // Search, filter, sorting states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<keyof Product>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Form Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields state
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Kopi');
  const [formBranchId, setFormBranchId] = useState('BR001');
  const [formStock, setFormStock] = useState<number>(10);
  const [formMinStock, setFormMinStock] = useState<number>(5);
  const [formUnit, setFormUnit] = useState('Gelas');
  const [formCostPrice, setFormCostPrice] = useState<number>(5000);
  const [formSellPrice, setFormSellPrice] = useState<number>(15000);
  const [formImageUrl, setFormImageUrl] = useState('');

  // Extract unique categories for filters
  const categories = useMemo(() => {
    const list = new Set<string>();
    products.forEach(p => list.add(p.category));
    return Array.from(list);
  }, [products]);

  // Open modal for add
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('Kopi');
    setFormBranchId('BR001');
    setFormStock(20);
    setFormMinStock(10);
    setFormUnit('Gelas');
    setFormCostPrice(8000);
    setFormSellPrice(22000);
    setFormImageUrl('https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200');
    setIsModalOpen(true);
  };

  // Open modal for edit
  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormCategory(p.category);
    setFormBranchId(p.branchId);
    setFormStock(p.stock);
    setFormMinStock(p.minStock);
    setFormUnit(p.unit);
    setFormCostPrice(p.costPrice);
    setFormSellPrice(p.sellPrice);
    setFormImageUrl(p.imageUrl);
    setIsModalOpen(true);
  };

  // Submit product add or edit
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return alert('Nama produk wajib diisi');

    const productPayload = {
      name: formName,
      category: formCategory,
      branchId: formBranchId,
      stock: Number(formStock),
      minStock: Number(formMinStock),
      unit: formUnit,
      costPrice: Number(formCostPrice),
      sellPrice: Number(formSellPrice),
      imageUrl: formImageUrl || 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200'
    };

    if (editingProduct) {
      updateProduct({
        ...productPayload,
        id: editingProduct.id
      });
    } else {
      addProduct(productPayload);
    }
    setIsModalOpen(false);
  };

  // Safe delete handler
  const handleDelete = (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus produk "${name}" dari inventori?`)) {
      deleteProduct(id);
    }
  };

  // Handle table header sorting
  const requestSort = (field: keyof Product) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortField === field && sortDirection === 'asc') {
      direction = 'desc';
    }
    setSortField(field);
    setSortDirection(direction);
  };

  // Dynamic filter and sorting processes
  const processedProducts = useMemo(() => {
    let list = [...products];

    // 1. Filter Search Term
    if (searchTerm) {
      list = list.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    // 2. Filter Category
    if (selectedCategory !== 'all') {
      list = list.filter(p => p.category === selectedCategory);
    }

    // 3. Filter Branch
    if (selectedBranchFilter !== 'all') {
      list = list.filter(p => p.branchId === selectedBranchFilter);
    }

    // 4. Sorting logic
    list.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === 'string') {
        return sortDirection === 'asc' 
          ? (aVal as string).localeCompare(bVal as string)
          : (bVal as string).localeCompare(aVal as string);
      } else {
        return sortDirection === 'asc'
          ? (aVal as number) - (bVal as number)
          : (bVal as number) - (aVal as number);
      }
    });

    return list;
  }, [products, searchTerm, selectedCategory, selectedBranchFilter, sortField, sortDirection]);

  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header with add button */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-xs">
        <div>
          <h3 className="font-extrabold text-headline-sm text-primary">Manajemen Inventori & Stok</h3>
          <p className="text-xs text-on-surface-variant">Kelola daftar menu kopi, makanan, dan melacak persediaan cabang Anda secara online.</p>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="bg-primary text-on-primary font-bold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all self-start sm:self-auto shadow-xs"
        >
          <span className="material-symbols-outlined text-[16px]">add_box</span>
          Tambah Produk Baru
        </button>
      </div>

      {/* Filter and search bar controls */}
      <div className="bg-surface-container-lowest border border-outline-variant p-4 rounded-2xl shadow-xs grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Search */}
        <div className="md:col-span-4 relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
          <input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:ring-2 focus:ring-primary-container outline-none" 
            placeholder="Cari ID atau nama produk..." 
            type="text" 
          />
        </div>

        {/* Category Filter */}
        <div className="md:col-span-4">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl py-2.5 px-4 text-xs font-semibold text-on-surface-variant focus:ring-2 focus:ring-primary-container outline-none cursor-pointer"
          >
            <option value="all">Semua Kategori</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Branch Filter */}
        <div className="md:col-span-4">
          <select
            value={selectedBranchFilter}
            onChange={(e) => setSelectedBranchFilter(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl py-2.5 px-4 text-xs font-semibold text-on-surface-variant focus:ring-2 focus:ring-primary-container outline-none cursor-pointer"
          >
            <option value="all">Semua Cabang Toko</option>
            {branches.filter(b => b.id !== 'all').map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Inventory Data Table */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-xs font-bold uppercase border-b border-outline-variant">
                <th className="py-3.5 px-4 cursor-pointer hover:bg-surface-container-high transition-colors" onClick={() => requestSort('id')}>
                  ID {sortField === 'id' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 px-4 cursor-pointer hover:bg-surface-container-high transition-colors" onClick={() => requestSort('name')}>
                  Nama Produk {sortField === 'name' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 px-4 cursor-pointer hover:bg-surface-container-high transition-colors" onClick={() => requestSort('category')}>
                  Kategori {sortField === 'category' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 px-4">Cabang</th>
                <th className="py-3.5 px-4 text-center cursor-pointer hover:bg-surface-container-high transition-colors" onClick={() => requestSort('stock')}>
                  Stok {sortField === 'stock' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right cursor-pointer hover:bg-surface-container-high transition-colors" onClick={() => requestSort('costPrice')}>
                  Harga Modal {sortField === 'costPrice' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 px-4 text-right cursor-pointer hover:bg-surface-container-high transition-colors" onClick={() => requestSort('sellPrice')}>
                  Harga Jual {sortField === 'sellPrice' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-body-sm">
              {processedProducts.map(p => {
                const branchObj = branches.find(b => b.id === p.branchId);
                const branchName = branchObj ? branchObj.name.replace('Webio - ', '') : 'Cabang';
                
                // Status Calculation
                let status: 'Tersedia' | 'Menipis' | 'Habis' = 'Tersedia';
                let statusBg = 'bg-secondary-container text-on-secondary-fixed';
                if (p.stock === 0) {
                  status = 'Habis';
                  statusBg = 'bg-error-container text-on-error-container';
                } else if (p.stock <= p.minStock) {
                  status = 'Menipis';
                  statusBg = 'bg-amber-100 text-amber-800';
                }

                return (
                  <tr key={p.id} className={`hover:bg-surface-container-low/30 transition-colors ${
                    p.stock <= p.minStock ? 'bg-amber-50/20' : ''
                  }`}>
                    <td className="py-3.5 px-4 font-mono font-bold text-primary">{p.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-outline-variant bg-surface-container">
                          <img referrerPolicy="no-referrer" src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <span className="font-bold text-on-surface">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-on-surface-variant font-semibold">{p.category}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-1 bg-surface-container-low text-on-surface border border-outline-variant/40 rounded-lg text-xs font-semibold">
                        {branchName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold">
                      <span className={p.stock <= p.minStock ? 'text-error text-sm font-extrabold' : ''}>
                        {p.stock} {p.unit}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${statusBg}`}>
                        {status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-on-surface-variant">{formatIDR(p.costPrice)}</td>
                    <td className="py-3.5 px-4 text-right font-extrabold text-primary">{formatIDR(p.sellPrice)}</td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => handleOpenEditModal(p)}
                          className="p-1.5 hover:bg-primary/10 text-primary rounded-lg transition-colors" 
                          title="Edit Produk"
                        >
                          <span className="material-symbols-outlined text-[18px] block">edit</span>
                        </button>
                        <button 
                          onClick={() => handleDelete(p.id, p.name)}
                          className="p-1.5 hover:bg-error/10 text-error rounded-lg transition-colors" 
                          title="Hapus Produk"
                        >
                          <span className="material-symbols-outlined text-[18px] block">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {processedProducts.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-4xl block opacity-30">inventory</span>
                    <p className="text-xs font-bold mt-2">Tidak ada produk yang sesuai dengan filter.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Form Modal (Add & Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-outline-variant shadow-2xl p-6 w-full max-w-lg flex flex-col max-h-[90vh] overflow-y-auto">
            
            {/* Modal Title */}
            <div className="flex justify-between items-center pb-4 border-b border-outline-variant mb-4">
              <h4 className="font-extrabold text-body-lg text-primary">
                {editingProduct ? `Edit Data Produk: ${editingProduct.name}` : 'Tambah Produk Inventori Baru'}
              </h4>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px] block">close</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Product Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Nama Produk *</label>
                  <input 
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Contoh: Kopi Susu Gula Aren, Espresso Latte"
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary-container outline-none"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Kategori</label>
                  <select 
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold focus:ring-2 focus:ring-primary-container outline-none cursor-pointer"
                  >
                    <option value="Kopi">Kopi</option>
                    <option value="Non-Kopi">Non-Kopi</option>
                    <option value="Makanan">Makanan</option>
                    <option value="Bahan Baku">Bahan Baku</option>
                  </select>
                </div>

                {/* Branch */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Cabang Penempatan</label>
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

                {/* Initial Stock */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Stok Saat Ini</label>
                  <input 
                    type="number"
                    min="0"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(parseInt(e.target.value) || 0)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary-container outline-none"
                  />
                </div>

                {/* Unit */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Satuan Ukur</label>
                  <select 
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold focus:ring-2 focus:ring-primary-container outline-none cursor-pointer"
                  >
                    <option value="Gelas">Gelas</option>
                    <option value="Pcs">Pcs</option>
                    <option value="Porsi">Porsi</option>
                    <option value="Botol">Botol</option>
                    <option value="Ltr">Liter (Ltr)</option>
                    <option value="Kg">Kilogram (Kg)</option>
                  </select>
                </div>

                {/* Minimum Threshold Stock */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Ambang Batas Minimum</label>
                  <input 
                    type="number"
                    min="1"
                    required
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(parseInt(e.target.value) || 0)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary-container outline-none"
                  />
                </div>

                {/* Image URL */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Foto Menu (Image URL)</label>
                  <input 
                    type="text"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary-container outline-none"
                  />
                </div>

                {/* Cost Price */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Harga Modal (Rp)</label>
                  <input 
                    type="number"
                    min="0"
                    required
                    value={formCostPrice}
                    onChange={(e) => setFormCostPrice(parseInt(e.target.value) || 0)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary-container outline-none"
                  />
                </div>

                {/* Sell Price */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Harga Jual (Rp)</label>
                  <input 
                    type="number"
                    min="0"
                    required
                    value={formSellPrice}
                    onChange={(e) => setFormSellPrice(parseInt(e.target.value) || 0)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary-container outline-none"
                  />
                </div>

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
                  Simpan Produk
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};
