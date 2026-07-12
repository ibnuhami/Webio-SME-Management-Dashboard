import { Branch, Product, Staff, Customer, Supplier, SupplierOrder, Promo, Transaction, FinanceRecord } from '../types';

export const INITIAL_BRANCHES: Branch[] = [
  { id: 'all', name: 'Semua Cabang', address: 'Multi-lokasi' },
  { id: 'BR001', name: 'Webio - Kemang', address: 'Jl. Kemang Raya No. 12, Jakarta Selatan' },
  { id: 'BR002', name: 'Webio - Sudirman', address: 'Gedung Artha Graha Lt. 2, SCBD, Jakarta Pusat' },
  { id: 'BR003', name: 'Webio - Bintaro', address: 'Ruko Emerald Blok CE No. 5, Tangerang Selatan' }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'PR001',
    name: 'Kopi Susu Gula Aren',
    category: 'Kopi',
    branchId: 'BR001',
    stock: 8, // low stock! (< 10 threshold)
    minStock: 10,
    unit: 'Gelas',
    costPrice: 8000,
    sellPrice: 22000,
    imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'PR002',
    name: 'Cold Caramel Latte',
    category: 'Kopi',
    branchId: 'BR001',
    stock: 45,
    minStock: 10,
    unit: 'Gelas',
    costPrice: 10000,
    sellPrice: 28000,
    imageUrl: 'https://images.unsplash.com/photo-1572286258217-40142c1c6a70?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'PR003',
    name: 'Matcha Latte',
    category: 'Non-Kopi',
    branchId: 'BR001',
    stock: 12,
    minStock: 8,
    unit: 'Gelas',
    costPrice: 12000,
    sellPrice: 26000,
    imageUrl: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'PR004',
    name: 'Croissant Cokelat',
    category: 'Makanan',
    branchId: 'BR001',
    stock: 15,
    minStock: 5,
    unit: 'Pcs',
    costPrice: 9000,
    sellPrice: 24000,
    imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=200'
  },
  // Branch 2 Sudirman
  {
    id: 'PR005',
    name: 'Kopi Susu Gula Aren',
    category: 'Kopi',
    branchId: 'BR002',
    stock: 65,
    minStock: 15,
    unit: 'Gelas',
    costPrice: 8000,
    sellPrice: 22000,
    imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'PR006',
    name: 'Cold Caramel Latte',
    category: 'Kopi',
    branchId: 'BR002',
    stock: 4, // low stock! (< 10 threshold)
    minStock: 12,
    unit: 'Gelas',
    costPrice: 10000,
    sellPrice: 28000,
    imageUrl: 'https://images.unsplash.com/photo-1572286258217-40142c1c6a70?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'PR007',
    name: 'Spaghetti Carbonara',
    category: 'Makanan',
    branchId: 'BR002',
    stock: 18,
    minStock: 5,
    unit: 'Porsi',
    costPrice: 18000,
    sellPrice: 42000,
    imageUrl: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'PR008',
    name: 'Iced Lychee Tea',
    category: 'Non-Kopi',
    branchId: 'BR002',
    stock: 5, // low stock!
    minStock: 10,
    unit: 'Gelas',
    costPrice: 5000,
    sellPrice: 18000,
    imageUrl: 'https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&q=80&w=200'
  },
  // Branch 3 Bintaro
  {
    id: 'PR009',
    name: 'Kopi Susu Gula Aren',
    category: 'Kopi',
    branchId: 'BR003',
    stock: 35,
    minStock: 10,
    unit: 'Gelas',
    costPrice: 8000,
    sellPrice: 22000,
    imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'PR010',
    name: 'Matcha Latte',
    category: 'Non-Kopi',
    branchId: 'BR003',
    stock: 22,
    minStock: 8,
    unit: 'Gelas',
    costPrice: 12000,
    sellPrice: 26000,
    imageUrl: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'PR011',
    name: 'Cinnamon Roll',
    category: 'Makanan',
    branchId: 'BR003',
    stock: 3, // low stock!
    minStock: 8,
    unit: 'Pcs',
    costPrice: 7000,
    sellPrice: 18000,
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'PR012',
    name: 'Susu UHT Full Cream',
    category: 'Bahan Baku',
    branchId: 'BR001',
    stock: 4, // low stock!
    minStock: 15,
    unit: 'Ltr',
    costPrice: 14000,
    sellPrice: 14000, // typically internal or cost based
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=200'
  }
];

export const INITIAL_STAFF: Staff[] = [
  {
    id: 'ST001',
    name: 'Budi Santoso',
    role: 'Manager',
    branchId: 'BR001',
    active: true,
    shift: 'Pagi',
    email: 'budi.kemang@webio.com',
    phone: '081234567890',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'ST002',
    name: 'Siti Aminah',
    role: 'Kasir',
    branchId: 'BR001',
    active: true,
    shift: 'Siang',
    email: 'siti.kemang@webio.com',
    phone: '081234567891',
    imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'ST003',
    name: 'Rian Hidayat',
    role: 'Kasir',
    branchId: 'BR002',
    active: true,
    shift: 'Pagi',
    email: 'rian.sudirman@webio.com',
    phone: '081234567892',
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'ST004',
    name: 'Amalia Putri',
    role: 'Manager',
    branchId: 'BR002',
    active: true,
    shift: 'Siang',
    email: 'amalia.sudirman@webio.com',
    phone: '081234567893',
    imageUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'ST005',
    name: 'Dedi Kurniawan',
    role: 'Kasir',
    branchId: 'BR003',
    active: true,
    shift: 'Malam',
    email: 'dedi.bintaro@webio.com',
    phone: '081234567894',
    imageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150'
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'CS001',
    name: 'Andi Wijaya',
    contact: '08111222333',
    totalSpend: 1250000,
    transactionCount: 24,
    lastPurchaseDate: '2026-07-12',
    tier: 'Gold'
  },
  {
    id: 'CS002',
    name: 'Dewi Lestari',
    contact: '08111222334',
    totalSpend: 450000,
    transactionCount: 8,
    lastPurchaseDate: '2026-07-11',
    tier: 'Silver'
  },
  {
    id: 'CS003',
    name: 'Roni Pratama',
    contact: '08111222335',
    totalSpend: 150000,
    transactionCount: 3,
    lastPurchaseDate: '2026-07-08',
    tier: 'Bronze'
  },
  {
    id: 'CS004',
    name: 'Siska Amelia',
    contact: '08111222336',
    totalSpend: 850000,
    transactionCount: 15,
    lastPurchaseDate: '2026-07-12',
    tier: 'Silver'
  },
  {
    id: 'CS005',
    name: 'Hendra Saputra',
    contact: '08111222337',
    totalSpend: 2350000,
    transactionCount: 42,
    lastPurchaseDate: '2026-07-12',
    tier: 'Gold'
  }
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 'SP001', name: 'PT Kopi Nusantara Mandiri', contact: '0812-9988-7766', category: 'Kopi & Teh', status: 'Aktif' },
  { id: 'SP002', name: 'CV Berkah Susu Segar', contact: '0812-5544-3322', category: 'Susu & Dairy', status: 'Aktif' },
  { id: 'SP003', name: 'IndoBakery Supplier', contact: '0813-1122-3344', category: 'Roti & Pastry', status: 'Aktif' },
  { id: 'SP004', name: 'Prima Sembako Grosir', contact: '0811-5566-7788', category: 'Bahan Makanan', status: 'Aktif' }
];

export const INITIAL_SUPPLIER_ORDERS: SupplierOrder[] = [
  {
    id: 'SO001',
    supplierId: 'SP001',
    supplierName: 'PT Kopi Nusantara Mandiri',
    timestamp: '2026-07-10T14:30:00Z',
    itemName: 'Biji Kopi House Blend Arabica 5kg',
    qty: 4,
    unitPrice: 625000,
    totalCost: 2500000,
    status: 'Diterima'
  },
  {
    id: 'SO002',
    supplierId: 'SP002',
    supplierName: 'CV Berkah Susu Segar',
    timestamp: '2026-07-12T09:00:00Z',
    itemName: 'Susu UHT Greenfield 12 Box',
    qty: 2,
    unitPrice: 180000,
    totalCost: 360000,
    status: 'Dipesan'
  },
  {
    id: 'SO003',
    supplierId: 'SP003',
    supplierName: 'IndoBakery Supplier',
    timestamp: '2026-07-11T16:00:00Z',
    itemName: 'Croissant Butter Frozen isi 50',
    qty: 1,
    unitPrice: 450000,
    totalCost: 450000,
    status: 'Diterima'
  }
];

export const INITIAL_PROMOS: Promo[] = [
  {
    id: 'PRM001',
    name: 'Promo Gajian - Diskon 15%',
    discountType: 'percentage',
    discountValue: 15,
    startDate: '2026-07-01',
    endDate: '2026-07-31',
    branchIds: ['all'],
    active: true
  },
  {
    id: 'PRM002',
    name: 'Kemang Special Coffee - Rp 5.000',
    discountType: 'nominal',
    discountValue: 5000,
    startDate: '2026-07-10',
    endDate: '2026-07-20',
    branchIds: ['BR001'],
    active: true
  },
  {
    id: 'PRM003',
    name: 'Sudirman Happy Hour - 10%',
    discountType: 'percentage',
    discountValue: 10,
    startDate: '2026-07-01',
    endDate: '2026-07-31',
    branchIds: ['BR002'],
    active: false
  }
];

export const INITIAL_FINANCE: FinanceRecord[] = [
  {
    id: 'FN001',
    timestamp: '2026-07-10T14:35:00Z',
    type: 'Pengeluaran',
    category: 'Stok & Restok',
    description: 'Pembelian Biji Kopi House Blend Arabica 5kg (PT Kopi Nusantara)',
    amount: 2500000,
    branchId: 'BR001'
  },
  {
    id: 'FN002',
    timestamp: '2026-07-11T16:10:00Z',
    type: 'Pengeluaran',
    category: 'Stok & Restok',
    description: 'Pembelian Croissant Butter Frozen (IndoBakery Supplier)',
    amount: 450000,
    branchId: 'BR001'
  },
  {
    id: 'FN003',
    timestamp: '2026-07-11T09:00:00Z',
    type: 'Pengeluaran',
    category: 'Operasional',
    description: 'Pembelian Es Batu & Tissue bulanan',
    amount: 350000,
    branchId: 'BR002'
  },
  {
    id: 'FN004',
    timestamp: '2026-07-12T05:00:00Z',
    type: 'Pemasukan',
    category: 'Penjualan POS',
    description: 'Sinkronisasi Kas Penjualan Cabang Kemang Shift Pagi',
    amount: 4200000,
    branchId: 'BR001'
  },
  {
    id: 'FN005',
    timestamp: '2026-07-12T05:30:00Z',
    type: 'Pemasukan',
    category: 'Penjualan POS',
    description: 'Sinkronisasi Kas Penjualan Cabang Sudirman Shift Pagi',
    amount: 6100000,
    branchId: 'BR002'
  },
  {
    id: 'FN006',
    timestamp: '2026-07-12T06:00:00Z',
    type: 'Pemasukan',
    category: 'Penjualan POS',
    description: 'Sinkronisasi Kas Penjualan Cabang Bintaro Shift Pagi',
    amount: 2150000,
    branchId: 'BR003'
  }
];

// Let's create transactions across multiple days and on July 12, 2026
// Current date: 2026-07-12
export const INITIAL_TRANSACTIONS: Transaction[] = [
  // Today's Transactions (July 12, 2026)
  {
    id: 'TRX-1001',
    timestamp: '2026-07-12T08:15:00Z',
    branchId: 'BR001',
    cashierId: 'ST002',
    cashierName: 'Siti Aminah',
    items: [
      { productId: 'PR001', name: 'Kopi Susu Gula Aren', qty: 2, price: 22000 },
      { productId: 'PR004', name: 'Croissant Cokelat', qty: 1, price: 24000 }
    ],
    total: 68000,
    discount: 0,
    paymentMethod: 'QRIS',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai',
    customerName: 'Andi Wijaya',
    customerPhone: '08111222333'
  },
  {
    id: 'TRX-1002',
    timestamp: '2026-07-12T09:30:00Z',
    branchId: 'BR002',
    cashierId: 'ST003',
    cashierName: 'Rian Hidayat',
    items: [
      { productId: 'PR005', name: 'Kopi Susu Gula Aren', qty: 3, price: 22000 },
      { productId: 'PR007', name: 'Spaghetti Carbonara', qty: 2, price: 42000 }
    ],
    total: 150000,
    discount: 0,
    paymentMethod: 'Kartu',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai',
    customerName: 'Siska Amelia',
    customerPhone: '08111222336'
  },
  {
    id: 'TRX-1003',
    timestamp: '2026-07-12T10:15:00Z',
    branchId: 'BR002',
    cashierId: 'ST003',
    cashierName: 'Rian Hidayat',
    items: [
      { productId: 'PR007', name: 'Spaghetti Carbonara', qty: 1, price: 42000 },
      { productId: 'PR008', name: 'Iced Lychee Tea', qty: 1, price: 18000 }
    ],
    total: 60000,
    discount: 0,
    paymentMethod: 'QRIS',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai',
    customerName: 'Hendra Saputra',
    customerPhone: '08111222337'
  },
  {
    id: 'TRX-1004',
    timestamp: '2026-07-12T11:00:00Z',
    branchId: 'BR003',
    cashierId: 'ST005',
    cashierName: 'Dedi Kurniawan',
    items: [
      { productId: 'PR009', name: 'Kopi Susu Gula Aren', qty: 1, price: 22000 },
      { productId: 'PR011', name: 'Cinnamon Roll', qty: 1, price: 18000 }
    ],
    total: 40000,
    discount: 0,
    paymentMethod: 'Tunai',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai',
    customerName: 'Roni Pratama',
    customerPhone: '08111222335'
  },
  {
    id: 'TRX-1005',
    timestamp: '2026-07-12T11:45:00Z',
    branchId: 'BR001',
    cashierId: 'ST002',
    cashierName: 'Siti Aminah',
    items: [
      { productId: 'PR002', name: 'Cold Caramel Latte', qty: 1, price: 28000 },
      { productId: 'PR004', name: 'Croissant Cokelat', qty: 1, price: 24000 }
    ],
    total: 52000,
    discount: 0,
    paymentMethod: 'QRIS',
    paymentStatus: 'Lunas',
    orderStatus: 'Diproses'
  },
  {
    id: 'TRX-1006',
    timestamp: '2026-07-12T12:05:00Z',
    branchId: 'BR002',
    cashierId: 'ST003',
    cashierName: 'Rian Hidayat',
    items: [
      { productId: 'PR005', name: 'Kopi Susu Gula Aren', qty: 4, price: 22000 },
      { productId: 'PR008', name: 'Iced Lychee Tea', qty: 2, price: 18000 }
    ],
    total: 124000,
    discount: 0,
    paymentMethod: 'QRIS',
    paymentStatus: 'Lunas',
    orderStatus: 'Baru'
  },

  // Past Historical Transactions (Pre-July 12, 2026)
  {
    id: 'TRX-0951',
    timestamp: '2026-07-11T14:20:00Z',
    branchId: 'BR001',
    cashierId: 'ST002',
    cashierName: 'Siti Aminah',
    items: [
      { productId: 'PR001', name: 'Kopi Susu Gula Aren', qty: 4, price: 22000 },
      { productId: 'PR002', name: 'Cold Caramel Latte', qty: 2, price: 28000 }
    ],
    total: 144000,
    discount: 0,
    paymentMethod: 'QRIS',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai'
  },
  {
    id: 'TRX-0952',
    timestamp: '2026-07-11T16:15:00Z',
    branchId: 'BR002',
    cashierId: 'ST003',
    cashierName: 'Rian Hidayat',
    items: [
      { productId: 'PR007', name: 'Spaghetti Carbonara', qty: 3, price: 42000 },
      { productId: 'PR005', name: 'Kopi Susu Gula Aren', qty: 3, price: 22000 }
    ],
    total: 192000,
    discount: 10, // 10%
    paymentMethod: 'Kartu',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai'
  },
  {
    id: 'TRX-0953',
    timestamp: '2026-07-10T12:00:00Z',
    branchId: 'BR003',
    cashierId: 'ST005',
    cashierName: 'Dedi Kurniawan',
    items: [
      { productId: 'PR009', name: 'Kopi Susu Gula Aren', qty: 5, price: 22000 },
      { productId: 'PR010', name: 'Matcha Latte', qty: 2, price: 26000 }
    ],
    total: 162000,
    discount: 0,
    paymentMethod: 'QRIS',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai'
  },
  {
    id: 'TRX-0954',
    timestamp: '2026-07-09T18:30:00Z',
    branchId: 'BR001',
    cashierId: 'ST002',
    cashierName: 'Siti Aminah',
    items: [
      { productId: 'PR001', name: 'Kopi Susu Gula Aren', qty: 3, price: 22000 },
      { productId: 'PR003', name: 'Matcha Latte', qty: 2, price: 26000 }
    ],
    total: 118000,
    discount: 0,
    paymentMethod: 'Tunai',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai'
  },
  {
    id: 'TRX-0955',
    timestamp: '2026-07-08T10:15:00Z',
    branchId: 'BR002',
    cashierId: 'ST003',
    cashierName: 'Rian Hidayat',
    items: [
      { productId: 'PR005', name: 'Kopi Susu Gula Aren', qty: 2, price: 22000 },
      { productId: 'PR007', name: 'Spaghetti Carbonara', qty: 1, price: 42000 }
    ],
    total: 86000,
    discount: 0,
    paymentMethod: 'Kartu',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai'
  },
  {
    id: 'TRX-0956',
    timestamp: '2026-07-07T11:45:00Z',
    branchId: 'BR003',
    cashierId: 'ST005',
    cashierName: 'Dedi Kurniawan',
    items: [
      { productId: 'PR009', name: 'Kopi Susu Gula Aren', qty: 1, price: 22000 },
      { productId: 'PR011', name: 'Cinnamon Roll', qty: 2, price: 18000 }
    ],
    total: 58000,
    discount: 0,
    paymentMethod: 'Tunai',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai'
  },
  {
    id: 'TRX-0957',
    timestamp: '2026-07-06T15:00:00Z',
    branchId: 'BR001',
    cashierId: 'ST002',
    cashierName: 'Siti Aminah',
    items: [
      { productId: 'PR002', name: 'Cold Caramel Latte', qty: 3, price: 28000 }
    ],
    total: 84000,
    discount: 0,
    paymentMethod: 'QRIS',
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai'
  }
];
