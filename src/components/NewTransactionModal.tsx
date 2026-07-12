import React, { useState, useMemo } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Product, TransactionItem } from '../types';

interface NewTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewTransactionModal: React.FC<NewTransactionModalProps> = ({ isOpen, onClose }) => {
  const {
    products,
    branches,
    addTransaction
  } = useAppData();

  // Selected Branch for the transaction
  const [selectedBranch, setSelectedBranch] = useState('BR001');
  const [searchProduct, setSearchProduct] = useState('');
  
  // Cart for the transaction
  const [selectedItems, setSelectedItems] = useState<{ product: Product; qty: number }[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS' | 'Kartu'>('QRIS');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  // Filter products specifically belonging to the selected branch
  const availableProducts = useMemo(() => {
    return products.filter(p => {
      if (p.branchId !== selectedBranch) return false;
      if (searchProduct && !p.name.toLowerCase().includes(searchProduct.toLowerCase())) return false;
      return true;
    });
  }, [products, selectedBranch, searchProduct]);

  // Add product to cart inside modal
  const addItem = (product: Product) => {
    if (product.stock <= 0) return alert('Stok produk habis!');
    
    setSelectedItems(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          alert(`Sisa stok hanya ada ${product.stock} ${product.unit}`);
          return prev;
        }
        return prev.map(item => item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  // Stepper inside modal
  const handleQtyChange = (productId: string, amount: number) => {
    setSelectedItems(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const nextQty = item.qty + amount;
          if (nextQty <= 0) return null;
          if (nextQty > item.product.stock) {
            alert(`Sisa stok hanya ada ${item.product.stock} ${item.product.unit}`);
            return item;
          }
          return { ...item, qty: nextQty };
        }
        return item;
      }).filter(Boolean) as any;
    });
  };

  // Calculate totals
  const subtotal = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + (item.product.sellPrice * item.qty), 0);
  }, [selectedItems]);

  // Submit transaction
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0) return alert('Silakan tambahkan minimal 1 item terlebih dahulu.');

    const itemsPayload: TransactionItem[] = selectedItems.map(i => ({
      productId: i.product.id,
      name: i.product.name,
      qty: i.qty,
      price: i.product.sellPrice
    }));

    addTransaction({
      branchId: selectedBranch,
      cashierId: 'ST001', // defaults to admin
      items: itemsPayload,
      total: subtotal,
      discount: 0,
      paymentMethod,
      paymentStatus: 'Lunas',
      orderStatus: 'Selesai',
      customerName: customerName || undefined,
      customerPhone: customerPhone || undefined
    });

    // Reset modal states
    setSelectedItems([]);
    setCustomerName('');
    setCustomerPhone('');
    onClose();
    
    // Quick success toast simulation
    alert('Transaksi baru berhasil dicatat dan stok otomatis berkurang!');
  };

  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-outline-variant shadow-2xl p-6 w-full max-w-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-outline-variant mb-4 shrink-0">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-3xl">add_shopping_cart</span>
            <div>
              <h4 className="font-extrabold text-body-lg text-primary leading-none">Registrasi Transaksi Baru</h4>
              <p className="text-[10px] text-on-surface-variant mt-1">Gunakan panel ini untuk input penjualan kasir offline.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-container">
            <span className="material-symbols-outlined text-[20px] block">close</span>
          </button>
        </div>

        {/* Scrollable Form Body split into 2 Columns */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar pr-1 grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
          
          {/* Left Column: Branch selector + Product Search & List */}
          <div className="space-y-4">
            {/* Branch */}
            <div>
              <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Pilih Cabang Transaksi</label>
              <select
                value={selectedBranch}
                onChange={(e) => {
                  setSelectedBranch(e.target.value);
                  setSelectedItems([]); // Clear selected items when branch changes to avoid mixing stocks
                }}
                className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-2 px-3 text-xs font-semibold outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                {branches.filter(b => b.id !== 'all').map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            {/* Product selection list inside modal */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-on-surface-variant uppercase">Pilih Menu ({availableProducts.length})</label>
              
              {/* Mini search inside modal */}
              <input 
                type="text"
                value={searchProduct}
                onChange={(e) => setSearchProduct(e.target.value)}
                placeholder="Cari nama kopi/makanan..."
                className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-1.5 px-3 text-xs outline-none focus:ring-1 focus:ring-primary mb-2"
              />

              <div className="max-h-[220px] overflow-y-auto custom-scrollbar border border-outline-variant/30 rounded-xl divide-y divide-outline-variant bg-surface-container-low/30 p-1.5">
                {availableProducts.map(p => (
                  <div key={p.id} className="p-2 flex justify-between items-center hover:bg-white rounded-lg transition-colors text-xs">
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="font-bold text-on-surface truncate">{p.name}</p>
                      <p className="text-[10px] text-on-surface-variant mt-0.5">Stok: {p.stock} | {formatIDR(p.sellPrice)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addItem(p)}
                      disabled={p.stock === 0}
                      className="bg-primary/10 text-primary font-bold text-[10px] py-1 px-3 rounded-lg hover:bg-primary hover:text-white disabled:opacity-45 transition-colors"
                    >
                      Tambah +
                    </button>
                  </div>
                ))}

                {availableProducts.length === 0 && (
                  <p className="p-4 text-center text-xs text-on-surface-variant opacity-60">Tidak ada produk tersedia di cabang ini.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Selected items lists + Payment + Customer loyalty details */}
          <div className="space-y-4 flex flex-col justify-between">
            
            {/* Added items list */}
            <div>
              <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Rincian Pembelian ({selectedItems.length})</label>
              
              <div className="max-h-[150px] overflow-y-auto custom-scrollbar space-y-1.5 bg-surface-container-low/30 border border-outline-variant/30 rounded-xl p-2">
                {selectedItems.map(item => (
                  <div key={item.product.id} className="flex justify-between items-center text-xs bg-white p-2 rounded-lg border border-outline-variant/20">
                    <span className="font-semibold truncate max-w-[120px]">{item.product.name}</span>
                    
                    <div className="flex items-center gap-1.5">
                      <button 
                        type="button" 
                        onClick={() => handleQtyChange(item.product.id, -1)}
                        className="w-5 h-5 bg-surface-container hover:bg-surface-container-high rounded flex items-center justify-center font-bold"
                      >
                        -
                      </button>
                      <span className="font-bold">{item.qty}</span>
                      <button 
                        type="button" 
                        onClick={() => handleQtyChange(item.product.id, 1)}
                        className="w-5 h-5 bg-surface-container hover:bg-surface-container-high rounded flex items-center justify-center font-bold"
                      >
                        +
                      </button>
                    </div>

                    <span className="font-extrabold text-primary">{formatIDR(item.product.sellPrice * item.qty)}</span>
                  </div>
                ))}

                {selectedItems.length === 0 && (
                  <p className="py-6 text-center text-[11px] text-on-surface-variant opacity-60">Belum ada item ditambahkan.</p>
                )}
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1.5">Metode Pembayaran</label>
              <div className="grid grid-cols-3 gap-2">
                {(['QRIS', 'Tunai', 'Kartu'] as const).map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      paymentMethod === m 
                        ? 'bg-primary border-primary text-on-primary' 
                        : 'bg-white border-outline-variant text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer loyalty detail */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-on-surface-variant uppercase">Data Pelanggan (Loyalty)</label>
              <div className="grid grid-cols-2 gap-2">
                <input 
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama Pembeli..."
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-1.5 px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                />
                <input 
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="No. Telp/Hp..."
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl py-1.5 px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            {/* Bottom Total & Save button */}
            <div className="pt-3 border-t border-outline-variant space-y-3">
              <div className="flex justify-between items-center font-extrabold text-body-lg text-primary">
                <span className="text-xs uppercase text-on-surface-variant font-bold">TOTAL PEMBELIAN:</span>
                <span>{formatIDR(subtotal)}</span>
              </div>
              
              <button
                type="submit"
                disabled={selectedItems.length === 0}
                className="w-full py-3 bg-primary text-on-primary font-bold rounded-xl text-xs flex justify-center items-center gap-1.5 hover:opacity-90 transition-all disabled:opacity-45"
              >
                <span className="material-symbols-outlined text-[16px]">save_alt</span>
                Simpan Transaksi Offline
              </button>
            </div>

          </div>

        </form>

      </div>
    </div>
  );
};
