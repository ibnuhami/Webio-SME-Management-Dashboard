import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Branch,
  Product,
  Staff,
  Customer,
  Supplier,
  SupplierOrder,
  Promo,
  Transaction,
  FinanceRecord
} from '../types';
import {
  INITIAL_BRANCHES,
  INITIAL_PRODUCTS,
  INITIAL_STAFF,
  INITIAL_CUSTOMERS,
  INITIAL_SUPPLIERS,
  INITIAL_SUPPLIER_ORDERS,
  INITIAL_PROMOS,
  INITIAL_FINANCE,
  INITIAL_TRANSACTIONS
} from '../data/mockData';

interface AppDataContextType {
  branches: Branch[];
  products: Product[];
  staff: Staff[];
  customers: Customer[];
  suppliers: Supplier[];
  supplierOrders: SupplierOrder[];
  promos: Promo[];
  transactions: Transaction[];
  financeRecords: FinanceRecord[];
  selectedBranchId: string; // Global branch filter
  setSelectedBranchId: (id: string) => void;
  
  // State Mutators
  addTransaction: (trxData: Omit<Transaction, 'id' | 'timestamp' | 'cashierName'>) => Transaction;
  updateOrderStatus: (id: string, status: Transaction['orderStatus']) => void;
  updatePaymentStatus: (id: string, status: Transaction['paymentStatus']) => void;
  
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  restockProductQuickly: (productId: string, amount: number) => void;

  addStaff: (staff: Omit<Staff, 'id'>) => void;
  updateStaff: (staff: Staff) => void;
  deleteStaff: (id: string) => void;

  addCustomer: (customer: Omit<Customer, 'id' | 'totalSpend' | 'transactionCount' | 'lastPurchaseDate' | 'tier'>) => void;
  
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  addSupplierOrder: (order: Omit<SupplierOrder, 'id' | 'timestamp'>) => void;
  updateSupplierOrderStatus: (id: string, status: SupplierOrder['status']) => void;

  addPromo: (promo: Omit<Promo, 'id'>) => void;
  togglePromoActive: (id: string) => void;

  addFinanceRecord: (record: Omit<FinanceRecord, 'id' | 'timestamp'>) => void;
  resetAllData: () => void;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export const AppDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load initial state or local storage state
  const [branches, setBranches] = useState<Branch[]>(() => {
    const local = localStorage.getItem('webio_branches');
    return local ? JSON.parse(local) : INITIAL_BRANCHES;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const local = localStorage.getItem('webio_products');
    return local ? JSON.parse(local) : INITIAL_PRODUCTS;
  });

  const [staff, setStaff] = useState<Staff[]>(() => {
    const local = localStorage.getItem('webio_staff');
    return local ? JSON.parse(local) : INITIAL_STAFF;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const local = localStorage.getItem('webio_customers');
    return local ? JSON.parse(local) : INITIAL_CUSTOMERS;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const local = localStorage.getItem('webio_suppliers');
    return local ? JSON.parse(local) : INITIAL_SUPPLIERS;
  });

  const [supplierOrders, setSupplierOrders] = useState<SupplierOrder[]>(() => {
    const local = localStorage.getItem('webio_supplier_orders');
    return local ? JSON.parse(local) : INITIAL_SUPPLIER_ORDERS;
  });

  const [promos, setPromos] = useState<Promo[]>(() => {
    const local = localStorage.getItem('webio_promos');
    return local ? JSON.parse(local) : INITIAL_PROMOS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const local = localStorage.getItem('webio_transactions');
    return local ? JSON.parse(local) : INITIAL_TRANSACTIONS;
  });

  const [financeRecords, setFinanceRecords] = useState<FinanceRecord[]>(() => {
    const local = localStorage.getItem('webio_finance');
    return local ? JSON.parse(local) : INITIAL_FINANCE;
  });

  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('webio_branches', JSON.stringify(branches));
  }, [branches]);

  useEffect(() => {
    localStorage.setItem('webio_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('webio_staff', JSON.stringify(staff));
  }, [staff]);

  useEffect(() => {
    localStorage.setItem('webio_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('webio_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('webio_supplier_orders', JSON.stringify(supplierOrders));
  }, [supplierOrders]);

  useEffect(() => {
    localStorage.setItem('webio_promos', JSON.stringify(promos));
  }, [promos]);

  useEffect(() => {
    localStorage.setItem('webio_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('webio_finance', JSON.stringify(financeRecords));
  }, [financeRecords]);

  // MUTATORS
  
  // 1. Add Transaction (POS/New Transaction Form)
  const addTransaction = (trxData: Omit<Transaction, 'id' | 'timestamp' | 'cashierName'>) => {
    const newId = `TRX-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10)}`;
    const nowIso = new Date().toISOString();
    
    // Resolve cashier name
    const matchingStaff = staff.find(s => s.id === trxData.cashierId);
    const cashierName = matchingStaff ? matchingStaff.name : 'Staff POS';

    const newTrx: Transaction = {
      ...trxData,
      id: newId,
      timestamp: nowIso,
      cashierName
    };

    // Update transactions state
    setTransactions(prev => [newTrx, ...prev]);

    // Update product stock automatically
    setProducts(prevProducts => {
      return prevProducts.map(p => {
        const boughtItem = trxData.items.find(item => item.productId === p.id);
        if (boughtItem) {
          return {
            ...p,
            stock: Math.max(0, p.stock - boughtItem.qty)
          };
        }
        return p;
      });
    });

    // Record dynamic finance entry if payment is completed ("Lunas")
    if (trxData.paymentStatus === 'Lunas') {
      const financeEntry: FinanceRecord = {
        id: `FN-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10)}`,
        timestamp: nowIso,
        type: 'Pemasukan',
        category: 'Penjualan POS',
        description: `Penjualan #${newId} - ${trxData.items.map(i => `${i.name} (${i.qty})`).join(', ')}`,
        amount: trxData.total,
        branchId: trxData.branchId
      };
      setFinanceRecords(prev => [financeEntry, ...prev]);
    }

    // Update or add Customer loyal records
    if (trxData.customerName) {
      setCustomers(prevCustomers => {
        const phone = trxData.customerPhone || '';
        const index = prevCustomers.findIndex(c => c.name.toLowerCase() === trxData.customerName?.toLowerCase() || (phone && c.contact === phone));
        
        if (index > -1) {
          const target = prevCustomers[index];
          const newTotalSpend = target.totalSpend + trxData.total;
          const newCount = target.transactionCount + 1;
          
          let tier: 'Bronze' | 'Silver' | 'Gold' = 'Bronze';
          if (newTotalSpend >= 1000000) tier = 'Gold';
          else if (newTotalSpend >= 400000) tier = 'Silver';

          const updated = [...prevCustomers];
          updated[index] = {
            ...target,
            totalSpend: newTotalSpend,
            transactionCount: newCount,
            lastPurchaseDate: nowIso.split('T')[0],
            tier
          };
          return updated;
        } else {
          // Add as new bronze/silver customer
          const newCustomer: Customer = {
            id: `CS-${Date.now().toString().slice(-4)}`,
            name: trxData.customerName || 'Pelanggan Baru',
            contact: phone || '-',
            totalSpend: trxData.total,
            transactionCount: 1,
            lastPurchaseDate: nowIso.split('T')[0],
            tier: trxData.total >= 1000000 ? 'Gold' : (trxData.total >= 400000 ? 'Silver' : 'Bronze')
          };
          return [...prevCustomers, newCustomer];
        }
      });
    }

    return newTrx;
  };

  // 2. Update Order Status
  const updateOrderStatus = (id: string, status: Transaction['orderStatus']) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, orderStatus: status } : t));
  };

  // 3. Update Payment Status (Updates Cash Flow if changed to 'Lunas')
  const updatePaymentStatus = (id: string, status: Transaction['paymentStatus']) => {
    setTransactions(prev => {
      return prev.map(t => {
        if (t.id === id) {
          // If was pending and now is lunas, trigger finance log
          if (t.paymentStatus !== 'Lunas' && status === 'Lunas') {
            const nowIso = new Date().toISOString();
            const financeEntry: FinanceRecord = {
              id: `FN-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10)}`,
              timestamp: nowIso,
              type: 'Pemasukan',
              category: 'Penjualan POS',
              description: `Pemberesan Pembayaran Penjualan #${t.id}`,
              amount: t.total,
              branchId: t.branchId
            };
            setFinanceRecords(f => [financeEntry, ...f]);
          }
          return { ...t, paymentStatus: status };
        }
        return t;
      });
    });
  };

  // 4. Products Inventory
  const addProduct = (pData: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...pData,
      id: `PR-${Date.now().toString().slice(-4)}`
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = (pData: Product) => {
    setProducts(prev => prev.map(p => p.id === pData.id ? pData : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  // Quick Restock from Dashboard / Modal Alert
  const restockProductQuickly = (productId: string, amount: number) => {
    setProducts(prevProducts => prevProducts.map(p => {
      if (p.id === productId) {
        const updatedStock = p.stock + amount;
        
        // Add finance record of restock expense
        const restockCost = p.costPrice * amount;
        const nowIso = new Date().toISOString();
        const financeEntry: FinanceRecord = {
          id: `FN-${Date.now().toString().slice(-4)}`,
          timestamp: nowIso,
          type: 'Pengeluaran',
          category: 'Stok & Restok',
          description: `Restok Cepat ${p.name} (+${amount} ${p.unit})`,
          amount: restockCost,
          branchId: p.branchId
        };
        setFinanceRecords(prevF => [financeEntry, ...prevF]);

        return { ...p, stock: updatedStock };
      }
      return p;
    }));
  };

  // 5. Staff Management
  const addStaff = (sData: Omit<Staff, 'id'>) => {
    const newStaff: Staff = {
      ...sData,
      id: `ST-${Date.now().toString().slice(-4)}`
    };
    setStaff(prev => [...prev, newStaff]);
  };

  const updateStaff = (sData: Staff) => {
    setStaff(prev => prev.map(s => s.id === sData.id ? sData : s));
  };

  const deleteStaff = (id: string) => {
    setStaff(prev => prev.filter(s => s.id !== id));
  };

  // 6. Customer Management
  const addCustomer = (cData: Omit<Customer, 'id' | 'totalSpend' | 'transactionCount' | 'lastPurchaseDate' | 'tier'>) => {
    const newCustomer: Customer = {
      ...cData,
      id: `CS-${Date.now().toString().slice(-4)}`,
      totalSpend: 0,
      transactionCount: 0,
      lastPurchaseDate: '-',
      tier: 'Bronze'
    };
    setCustomers(prev => [...prev, newCustomer]);
  };

  // 7. Suppliers & Restock Orders
  const addSupplier = (sData: Omit<Supplier, 'id'>) => {
    const newSupplier: Supplier = {
      ...sData,
      id: `SP-${Date.now().toString().slice(-4)}`
    };
    setSuppliers(prev => [...prev, newSupplier]);
  };

  const addSupplierOrder = (orderData: Omit<SupplierOrder, 'id' | 'timestamp'>) => {
    const newOrder: SupplierOrder = {
      ...orderData,
      id: `SO-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString()
    };
    setSupplierOrders(prev => [newOrder, ...prev]);

    // Record as finance record right away when restock order is placed (or we can record when received)
    const financeEntry: FinanceRecord = {
      id: `FN-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      type: 'Pengeluaran',
      category: 'Stok & Restok',
      description: `Pemesanan Restok: ${newOrder.itemName} via ${newOrder.supplierName}`,
      amount: newOrder.totalCost,
      branchId: 'BR001' // default or branch linked
    };
    setFinanceRecords(prev => [financeEntry, ...prev]);
  };

  const updateSupplierOrderStatus = (id: string, status: SupplierOrder['status']) => {
    setSupplierOrders(prevOrders => {
      return prevOrders.map(order => {
        if (order.id === id) {
          // If status changes to 'Diterima', we automatically add stock to the relevant product
          if (order.status !== 'Diterima' && status === 'Diterima') {
            setProducts(prevProducts => {
              // Try to find product by parsing itemName or matching exactly
              return prevProducts.map(p => {
                // If product name is in the supplier order item name, add stock!
                if (order.itemName.toLowerCase().includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(order.itemName.toLowerCase())) {
                  return {
                    ...p,
                    stock: p.stock + order.qty
                  };
                }
                return p;
              });
            });
          }
          return { ...order, status };
        }
        return order;
      });
    });
  };

  // 8. Promo Management
  const addPromo = (pData: Omit<Promo, 'id'>) => {
    const newPromo: Promo = {
      ...pData,
      id: `PRM-${Date.now().toString().slice(-4)}`
    };
    setPromos(prev => [...prev, newPromo]);
  };

  const togglePromoActive = (id: string) => {
    setPromos(prev => prev.map(p => p.id === id ? { ...p, active: !p.active } : p));
  };

  // 9. Finance Log manually
  const addFinanceRecord = (record: Omit<FinanceRecord, 'id' | 'timestamp'>) => {
    const newRec: FinanceRecord = {
      ...record,
      id: `FN-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString()
    };
    setFinanceRecords(prev => [newRec, ...prev]);
  };

  // Reset ALL data to original defaults
  const resetAllData = () => {
    setBranches(INITIAL_BRANCHES);
    setProducts(INITIAL_PRODUCTS);
    setStaff(INITIAL_STAFF);
    setCustomers(INITIAL_CUSTOMERS);
    setSuppliers(INITIAL_SUPPLIERS);
    setSupplierOrders(INITIAL_SUPPLIER_ORDERS);
    setPromos(INITIAL_PROMOS);
    setTransactions(INITIAL_TRANSACTIONS);
    setFinanceRecords(INITIAL_FINANCE);
    localStorage.clear();
  };

  return (
    <AppDataContext.Provider
      value={{
        branches,
        products,
        staff,
        customers,
        suppliers,
        supplierOrders,
        promos,
        transactions,
        financeRecords,
        selectedBranchId,
        setSelectedBranchId,
        
        addTransaction,
        updateOrderStatus,
        updatePaymentStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        restockProductQuickly,
        addStaff,
        updateStaff,
        deleteStaff,
        addCustomer,
        addSupplier,
        addSupplierOrder,
        updateSupplierOrderStatus,
        addPromo,
        togglePromoActive,
        addFinanceRecord,
        resetAllData
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = () => {
  const context = useContext(AppDataContext);
  if (!context) throw new Error('useAppData must be used within AppDataProvider');
  return context;
};
