import React, { useState, useMemo } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Product, TransactionItem } from '../types';

export const POSView: React.FC = () => {
  const {
    products,
    branches,
    selectedBranchId,
    setSelectedBranchId,
    addTransaction,
    staff,
    customers
  } = useAppData();

  // Search & Categories state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS' | 'Kartu'>('QRIS');
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerName, setSelectedCustomerName] = useState('');
  const [selectedCustomerPhone, setSelectedCustomerPhone] = useState('');
  
  // Cart state
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  
  // Successful checkout transaction reference for the modal receipt
  const [completedTrx, setCompletedTrx] = useState<any | null>(null);

  // Set default POS branch (if "all" is selected globally, we can default to Kemang BR001 for cashiers)
  const posBranchId = useMemo(() => {
    return selectedBranchId === 'all' ? 'BR001' : selectedBranchId;
  }, [selectedBranchId]);

  const activeBranchName = useMemo(() => {
    const b = branches.find(branch => branch.id === posBranchId);
    return b ? b.name : 'Webio';
  }, [branches, posBranchId]);

  // List of unique categories for POS view
  const categories = useMemo(() => {
    const list = new Set<string>();
    products.forEach(p => {
      if (p.branchId === posBranchId) list.add(p.category);
    });
    return ['Semua', ...Array.from(list)];
  }, [products, posBranchId]);

  // Filter products by branch, category and search term
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      if (p.branchId !== posBranchId) return false;
      if (selectedCategory !== 'Semua' && p.category !== selectedCategory) return false;
      if (searchTerm && !p.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
  }, [products, posBranchId, selectedCategory, searchTerm]);

  // Add item to cart
  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert(`Stok ${product.name} kosong!`);
      return;
    }
    
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          alert(`Tidak dapat membeli melebihi sisa stok (${product.stock} ${product.unit} tersedia)`);
          return prev;
        }
        return prev.map(item => item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  // Stepper controls
  const updateQty = (productId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = item.qty + delta;
          if (newQty <= 0) return null;
          if (newQty > item.product.stock) {
            alert(`Tidak dapat membeli melebihi sisa stok (${item.product.stock} ${item.product.unit} tersedia)`);
            return item;
          }
          return { ...item, qty: newQty };
        }
        return item;
      }).filter(Boolean) as any;
    });
  };

  // Remove single item completely
  const removeItem = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  // Calculation helpers
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.product.sellPrice * item.qty), 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    return Math.round((cartSubtotal * discountPercent) / 100);
  }, [cartSubtotal, discountPercent]);

  const cartTotal = useMemo(() => {
    return Math.max(0, cartSubtotal - discountAmount);
  }, [cartSubtotal, discountAmount]);

  // Find cashier in this branch
  const branchCashier = useMemo(() => {
    const cashiers = staff.filter(s => s.branchId === posBranchId && s.role === 'Kasir');
    return cashiers.length > 0 ? cashiers[0] : staff[0];
  }, [staff, posBranchId]);

  // Process checkout / payment
  const handlePayment = () => {
    if (cart.length === 0) {
      alert('Keranjang belanja kosong!');
      return;
    }

    const items: TransactionItem[] = cart.map(item => ({
      productId: item.product.id,
      name: item.product.name,
      qty: item.qty,
      price: item.product.sellPrice
    }));

    // Perform transaction write
    const newTrx = addTransaction({
      branchId: posBranchId,
      cashierId: branchCashier ? branchCashier.id : 'ST001',
      items,
      total: cartTotal,
      discount: discountAmount,
      paymentMethod,
      paymentStatus: 'Lunas',
      orderStatus: 'Selesai',
      customerName: selectedCustomerName || undefined,
      customerPhone: selectedCustomerPhone || undefined
    });

    // Populate the printable invoice modal
    setCompletedTrx(newTrx);
    
    // Clear states
    setCart([]);
    setDiscountPercent(0);
    setSelectedCustomerName('');
    setSelectedCustomerPhone('');
  };

  const formatIDR = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
      {/* Product Catalog Left Column (8 cols) */}
      <div className="xl:col-span-8 flex flex-col h-full space-y-4 min-w-0">
        
        {/* Branch Switcher & Search Section */}
        <div className="bg-surface-container-lowest border border-outline-variant p-4 rounded-2xl shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center shrink-0">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <span className="material-symbols-outlined text-primary">storefront</span>
            <div>
              <p className="text-xs text-on-surface-variant leading-none">Mengoperasikan POS Cabang</p>
              <select 
                value={posBranchId} 
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="font-extrabold text-primary bg-transparent border-none p-0 focus:ring-0 cursor-pointer pr-8 mt-1 text-sm outline-none"
              >
                {branches.filter(b => b.id !== 'all').map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Search bar inside the catalog */}
          <div className="relative w-full md:max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              search
            </span>
            <input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl py-2 pl-10 pr-4 text-xs focus:ring-2 focus:ring-primary-container outline-none" 
              placeholder="Cari menu minuman atau makanan..." 
              type="text" 
            />
          </div>
        </div>

        {/* Category horizontal bar */}
        <div className="flex gap-2 overflow-x-auto pb-1 shrink-0 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 ${
                selectedCategory === cat 
                  ? 'bg-primary text-on-primary shadow-xs' 
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filteredProducts.map(p => {
              const isLowStock = p.stock <= p.minStock;
              return (
                <div 
                  key={p.id} 
                  onClick={() => addToCart(p)}
                  className={`bg-surface-container-lowest border rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-md hover:border-primary transition-all duration-200 flex flex-col justify-between group h-64 ${
                    p.stock === 0 ? 'opacity-55 cursor-not-allowed' : ''
                  }`}
                >
                  <div className="relative w-full h-32 bg-surface-container-high overflow-hidden shrink-0">
                    <img referrerPolicy="no-referrer" src={p.imageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                    {isLowStock && p.stock > 0 && (
                      <span className="absolute top-2 left-2 bg-amber-500 text-white font-extrabold text-[9px] px-1.5 py-0.5 rounded-md">
                        Stok Menipis
                      </span>
                    )}
                    {p.stock === 0 && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <span className="bg-error text-white font-extrabold text-[10px] px-2 py-0.5 rounded-md">
                          HABIS
                        </span>
                      </div>
                    )}
                    <span className="absolute bottom-2 right-2 bg-primary/80 backdrop-blur-xs text-white text-[9px] font-semibold px-2 py-0.5 rounded-full">
                      {p.category}
                    </span>
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-on-surface line-clamp-2 leading-tight">
                        {p.name}
                      </h4>
                      <p className="text-[10px] text-on-surface-variant mt-1">
                        Sisa stok: <span className={isLowStock ? 'text-error font-bold' : 'font-semibold'}>{p.stock} {p.unit}</span>
                      </p>
                    </div>
                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-outline-variant/30">
                      <span className="text-xs font-extrabold text-primary">{formatIDR(p.sellPrice)}</span>
                      <button 
                        disabled={p.stock === 0}
                        className="p-1 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg transition-all active:scale-90"
                      >
                        <span className="material-symbols-outlined text-[16px] block">add_shopping_cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredProducts.length === 0 && (
              <div className="col-span-full py-12 text-center bg-surface-container-lowest border border-dashed border-outline-variant rounded-2xl">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant/40">coffee_maker</span>
                <p className="text-xs text-on-surface-variant mt-2">Tidak ada menu ditemukan di cabang/kategori ini.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Checkout Sidebar Cart Panel (4 cols) */}
      <div className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-sm flex flex-col h-full overflow-hidden shrink-0">
        <div className="p-4 border-b border-outline-variant bg-surface-container-low shrink-0 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">shopping_basket</span>
            <h4 className="font-extrabold text-body-md text-primary">Keranjang Belanja</h4>
          </div>
          <span className="bg-primary text-on-primary text-xs font-extrabold px-2.5 py-0.5 rounded-full">
            {cart.reduce((sum, item) => sum + item.qty, 0)} Item
          </span>
        </div>

        {/* Customer Attachment Section */}
        <div className="p-3 border-b border-outline-variant bg-surface-container-lowest shrink-0 space-y-2">
          <p className="text-[10px] font-bold text-on-surface-variant">Hubungkan Pelanggan (Loyalty)</p>
          <div className="flex gap-2">
            <input 
              value={selectedCustomerName}
              onChange={(e) => setSelectedCustomerName(e.target.value)}
              className="flex-1 bg-surface-container-low border border-outline-variant rounded-lg p-1.5 text-xs outline-none focus:ring-1 focus:ring-primary" 
              placeholder="Nama Pelanggan..." 
            />
            <input 
              value={selectedCustomerPhone}
              onChange={(e) => setSelectedCustomerPhone(e.target.value)}
              className="w-1/3 bg-surface-container-low border border-outline-variant rounded-lg p-1.5 text-xs outline-none focus:ring-1 focus:ring-primary" 
              placeholder="No Hp..." 
            />
          </div>
        </div>

        {/* Scrollable Cart items list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2.5">
          {cart.map(item => (
            <div key={item.product.id} className="flex gap-3 bg-surface-container-low/40 border border-outline-variant/30 p-2.5 rounded-xl justify-between items-center">
              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-surface-container">
                <img referrerPolicy="no-referrer" src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
              </div>
              
              <div className="flex-1 min-w-0">
                <h5 className="font-bold text-xs text-on-surface truncate leading-tight">{item.product.name}</h5>
                <p className="text-[10px] text-primary font-bold mt-1">{formatIDR(item.product.sellPrice)}</p>
              </div>

              {/* Stepper block */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button 
                  onClick={() => updateQty(item.product.id, -1)}
                  className="w-6 h-6 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-xs font-extrabold text-on-surface hover:bg-surface-container-high"
                >
                  -
                </button>
                <span className="font-extrabold text-xs text-on-surface w-4 text-center">
                  {item.qty}
                </span>
                <button 
                  onClick={() => updateQty(item.product.id, 1)}
                  className="w-6 h-6 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-xs font-extrabold text-on-surface hover:bg-surface-container-high"
                >
                  +
                </button>
              </div>

              {/* Bin / Remove */}
              <button 
                onClick={() => removeItem(item.product.id)}
                className="text-error/75 hover:text-error shrink-0"
              >
                <span className="material-symbols-outlined text-[18px] block">delete</span>
              </button>
            </div>
          ))}

          {cart.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 text-on-surface-variant/40">
              <span className="material-symbols-outlined text-5xl">point_of_sale</span>
              <p className="text-xs font-bold mt-2">Keranjang masih kosong</p>
              <p className="text-[10px] mt-1 max-w-[180px]">Klik produk di sebelah kiri untuk memasukkan ke struk pembelian.</p>
            </div>
          )}
        </div>

        {/* Calculation summary + Payment buttons */}
        <div className="p-4 border-t border-outline-variant bg-surface-container-low shrink-0 space-y-3.5">
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-on-surface-variant">
              <span>Subtotal</span>
              <span className="font-bold">{formatIDR(cartSubtotal)}</span>
            </div>
            
            {/* Discount input row */}
            <div className="flex justify-between items-center text-on-surface-variant py-1">
              <span>Diskon (%)</span>
              <div className="flex items-center gap-1">
                <input 
                  type="number" 
                  min="0" 
                  max="100"
                  value={discountPercent || ''}
                  onChange={(e) => setDiscountPercent(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                  className="w-12 text-center bg-white border border-outline-variant rounded p-0.5 text-xs font-bold focus:ring-1 focus:ring-primary outline-none"
                />
                <span className="font-semibold">%</span>
              </div>
            </div>

            <div className="flex justify-between text-primary font-extrabold text-sm pt-2 border-t border-outline-variant/40">
              <span>TOTAL BAYAR</span>
              <span>{formatIDR(cartTotal)}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold text-on-surface-variant uppercase">Metode Pembayaran</p>
            <div className="grid grid-cols-3 gap-2">
              {(['QRIS', 'Tunai', 'Kartu'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setPaymentMethod(m)}
                  className={`py-2 rounded-lg text-xs font-bold transition-all border flex flex-col items-center justify-center gap-1 ${
                    paymentMethod === m 
                      ? 'bg-primary border-primary text-on-primary shadow-xs' 
                      : 'bg-white border-outline-variant hover:bg-surface-container-high text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {m === 'QRIS' ? 'qr_code_2' : m === 'Tunai' ? 'payments' : 'credit_card'}
                  </span>
                  {m}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={cart.length === 0}
            className="w-full py-3 bg-primary text-on-primary font-extrabold rounded-xl text-xs flex justify-center items-center gap-2 shadow-xs hover:opacity-90 active:scale-98 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[16px]">check_circle</span>
            Bayar & Cetak Struk
          </button>
        </div>
      </div>

      {/* Invoice Receipt Modal Dialog */}
      {completedTrx && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-outline-variant shadow-2xl p-6 w-full max-w-sm flex flex-col max-h-[90vh] overflow-hidden">
            
            {/* Header Success symbol */}
            <div className="text-center pb-4 border-b border-dashed border-outline-variant shrink-0">
              <span className="material-symbols-outlined text-emerald-500 text-5xl">task_alt</span>
              <h4 className="font-extrabold text-body-lg text-on-surface mt-1">Pembayaran Sukses!</h4>
              <p className="text-[10px] text-on-surface-variant">Struk belanja elektronik Webio</p>
            </div>

            {/* Receipt body scroll */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4 text-xs font-mono">
              <div className="text-center space-y-0.5 font-sans">
                <p className="font-extrabold text-primary text-sm">Webio SME Management</p>
                <p className="text-[10px] text-on-surface-variant">{activeBranchName}</p>
                <p className="text-[9px] text-on-surface-variant">ID Kasir: {completedTrx.cashierId} ({completedTrx.cashierName})</p>
              </div>

              <div className="space-y-1 pt-2 border-t border-dashed border-outline-variant">
                <div className="flex justify-between">
                  <span>No Invoice:</span>
                  <span className="font-bold">{completedTrx.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Waktu:</span>
                  <span>{new Date(completedTrx.timestamp).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Metode:</span>
                  <span className="font-bold">{completedTrx.paymentMethod}</span>
                </div>
                {completedTrx.customerName && (
                  <div className="flex justify-between">
                    <span>Pelanggan:</span>
                    <span className="truncate max-w-[120px]">{completedTrx.customerName}</span>
                  </div>
                )}
              </div>

              {/* Items List */}
              <div className="space-y-2 pt-2 border-t border-dashed border-outline-variant">
                {completedTrx.items.map((i: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-start">
                    <div className="max-w-[180px]">
                      <p className="font-bold">{i.name}</p>
                      <p className="text-[10px] text-on-surface-variant">
                        {i.qty} x {formatIDR(i.price)}
                      </p>
                    </div>
                    <span className="font-bold">{formatIDR(i.qty * i.price)}</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-1.5 pt-2 border-t border-dashed border-outline-variant">
                {completedTrx.discount > 0 && (
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Diskon:</span>
                    <span>-{formatIDR(completedTrx.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-extrabold text-sm pt-1">
                  <span>TOTAL AKHIR:</span>
                  <span>{formatIDR(completedTrx.total)}</span>
                </div>
              </div>

              <div className="text-center text-[10px] font-sans text-on-surface-variant pt-4 border-t border-dashed border-outline-variant space-y-0.5">
                <p>Terima kasih atas kunjungan Anda!</p>
                <p className="font-bold">Webio — Digital POS platform</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-outline-variant shrink-0 font-sans">
              <button 
                onClick={() => {
                  window.print();
                }}
                className="py-2 px-4 border border-primary text-primary font-bold rounded-xl text-xs hover:bg-primary/5 flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                Cetak Struk
              </button>
              <button 
                onClick={() => setCompletedTrx(null)}
                className="py-2 px-4 bg-primary text-on-primary font-bold rounded-xl text-xs hover:opacity-90 flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
                Tutup POS
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
