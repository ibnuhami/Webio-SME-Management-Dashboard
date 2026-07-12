export interface Branch {
  id: string;
  name: string;
  address: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  branchId: string; // "all" can represent available globally, or specifically bound to a branch
  stock: number;
  minStock: number;
  unit: string;
  costPrice: number;
  sellPrice: number;
  imageUrl: string;
}

export interface TransactionItem {
  productId: string;
  name: string;
  qty: number;
  price: number; // sellPrice at time of purchase
}

export interface Transaction {
  id: string;
  timestamp: string; // ISO String
  branchId: string;
  cashierId: string;
  cashierName: string;
  items: TransactionItem[];
  total: number;
  discount: number; // percentage or direct amount
  paymentMethod: 'Tunai' | 'QRIS' | 'Kartu';
  paymentStatus: 'Lunas' | 'Pending' | 'Gagal';
  orderStatus: 'Baru' | 'Diproses' | 'Selesai' | 'Dibatalkan';
  customerName?: string;
  customerPhone?: string;
}

export interface Staff {
  id: string;
  name: string;
  role: 'Kasir' | 'Manager' | 'Owner';
  branchId: string;
  active: boolean;
  shift: 'Pagi' | 'Siang' | 'Malam';
  imageUrl?: string;
  email?: string;
  phone?: string;
}

export interface Customer {
  id: string;
  name: string;
  contact: string;
  totalSpend: number;
  transactionCount: number;
  lastPurchaseDate: string;
  tier: 'Bronze' | 'Silver' | 'Gold';
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  category: string;
  status: 'Aktif' | 'Nonaktif';
}

export interface SupplierOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  timestamp: string;
  itemName: string;
  qty: number;
  unitPrice: number;
  totalCost: number;
  status: 'Dipesan' | 'Diterima';
}

export interface Promo {
  id: string;
  name: string;
  discountType: 'percentage' | 'nominal';
  discountValue: number;
  startDate: string;
  endDate: string;
  branchIds: string[]; // empty or ["all"] for all branches
  active: boolean;
}

export interface FinanceRecord {
  id: string;
  timestamp: string;
  type: 'Pemasukan' | 'Pengeluaran';
  category: string;
  description: string;
  amount: number;
  branchId: string;
}
