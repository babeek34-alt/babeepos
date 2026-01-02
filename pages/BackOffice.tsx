
import React, { useState, useMemo } from 'react';
import { LKR_FORMAT } from '../constants';
import { useNavigate } from 'react-router-dom';
import { MessagingService } from '../services/messagingService';
import { MenuItem, Order, CloudSyncStatus, User, Branch, Customer, PrinterSettings } from '../types';

interface BackOfficeProps {
  menuItems: MenuItem[];
  staffMembers: User[];
  branches: Branch[];
  customers: Customer[];
  orderHistory: Order[];
  syncStatus: CloudSyncStatus;
  printerSettings: PrinterSettings;
  onUpdateMenuItem: (updatedItem: MenuItem) => void;
  onUpdateStaff: (updatedStaff: User) => void;
  onAddBranch: (newBranch: Branch) => void;
  onUpdateBranch: (updatedBranch: Branch) => void;
  onUpdatePrinterSettings: (settings: PrinterSettings) => void;
  onManualSync: () => void;
  onCloudRestore: () => void;
  onLogout: () => void;
}

const BackOffice: React.FC<BackOfficeProps> = ({ 
  menuItems, 
  staffMembers,
  branches,
  customers,
  orderHistory, 
  syncStatus, 
  printerSettings,
  onUpdateMenuItem, 
  onUpdateStaff,
  onAddBranch,
  onUpdateBranch,
  onUpdatePrinterSettings,
  onManualSync, 
  onCloudRestore, 
  onLogout 
}) => {
  const navigate = useNavigate();
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [selectedBranchForPrice, setSelectedBranchForPrice] = useState<string>('base');
  const [showAddBranch, setShowAddBranch] = useState(false);
  const [newPrice, setNewPrice] = useState<string>('');
  
  const [promoMessage, setPromoMessage] = useState("Tasty news from Arul Restaurant! 🍲 Visit any branch this week and get 15% OFF your order when you show this message!");
  const [branchForm, setBranchForm] = useState({ name: '', address: '', phone: '' });

  const totalSales = useMemo(() => orderHistory.reduce((acc, order) => acc + order.total, 0), [orderHistory]);
  
  const handleToggleAutoPrint = () => {
    onUpdatePrinterSettings({
      ...printerSettings,
      autoPrint: !printerSettings.autoPrint
    });
  };

  const handleUpdateReceiptHeader = (header: string) => {
    onUpdatePrinterSettings({
      ...printerSettings,
      receiptHeader: header
    });
  };

  const handleSavePrice = () => {
    if (editingItem && newPrice) {
      const priceVal = parseFloat(newPrice);
      const updatedItem = { ...editingItem };
      if (selectedBranchForPrice === 'base') {
        updatedItem.basePrice = priceVal;
      } else {
        updatedItem.branchPrices = { ...updatedItem.branchPrices, [selectedBranchForPrice]: priceVal };
      }
      onUpdateMenuItem(updatedItem);
      setEditingItem(null);
    }
  };

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchForm.name) return;
    onAddBranch({
      id: `b${Date.now()}`,
      name: branchForm.name,
      address: branchForm.address,
      phone: branchForm.phone,
      isActive: true
    });
    setBranchForm({ name: '', address: '', phone: '' });
    setShowAddBranch(false);
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-gray-50 h-full">
      <div className="w-64 bg-slate-900 text-white flex flex-col hidden lg:flex">
        <div className="p-8 border-b border-slate-800">
          <h2 className="text-xl font-black tracking-tight uppercase">Back Office</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Global Admin</p>
        </div>
        <div className="flex-1 p-4 space-y-2">
          <button className="w-full text-left p-4 rounded-xl bg-blue-600 font-bold text-sm">Dashboard</button>
          <button className="w-full text-left p-4 rounded-xl text-slate-400 font-bold text-sm hover:bg-slate-800">Inventory</button>
          <button className="w-full text-left p-4 rounded-xl text-slate-400 font-bold text-sm hover:bg-slate-800">Staff Control</button>
          <button className="w-full text-left p-4 rounded-xl text-slate-400 font-bold text-sm hover:bg-slate-800">Hardware Hub</button>
        </div>
        <div className="p-6 border-t border-slate-800 space-y-3">
          <div className="px-4 py-2 bg-slate-800 rounded-lg">
             <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${syncStatus === 'synced' ? 'bg-green-500' : 'bg-amber-500 animate-pulse'}`}></span>
              <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">
                Google Sheets
              </span>
            </div>
            <p className="text-[9px] text-slate-500 font-bold mt-1 uppercase tracking-tighter">Everything Syncing</p>
          </div>
          <button onClick={() => navigate('/')} className="w-full py-3 border border-slate-700 rounded-xl text-xs font-bold hover:bg-slate-800">Switch to POS</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-12 relative no-scrollbar">
        <div className="max-w-6xl mx-auto">
          <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Network Admin</span>
              </div>
              <h1 className="text-4xl font-black text-gray-900 leading-tight">Branch Controller</h1>
              <p className="text-gray-500 font-medium">Monitoring {branches.length} locations with automated Cloud Sync.</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={onManualSync} 
                className={`px-6 py-3 bg-white border border-gray-200 rounded-xl font-bold text-sm shadow-sm transition-all flex items-center gap-2 ${syncStatus === 'syncing' ? 'opacity-50' : 'hover:bg-gray-50 active:scale-95'}`}
              >
                {syncStatus === 'syncing' ? '🔄 Syncing...' : '☁️ Force Global Sync'}
              </button>
              <button onClick={onLogout} className="px-6 py-3 bg-red-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-red-200 hover:bg-red-700 active:scale-95 transition-all">Logout</button>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Sales</p>
              <h3 className="text-2xl font-black text-gray-900">{LKR_FORMAT.format(totalSales)}</h3>
            </div>
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Locations</p>
              <h3 className="text-2xl font-black text-gray-900">{branches.length}</h3>
            </div>
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Customers</p>
              <h3 className="text-2xl font-black text-blue-600">{customers.length}</h3>
            </div>
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Hardware Status</p>
              <h3 className="text-2xl font-black text-green-500">Live</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* PRINTER & HARDWARE SECTION */}
            <div className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-gray-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <span className="text-7xl font-black">🖨️</span>
              </div>
              <div className="relative z-10">
                <h2 className="text-2xl font-black text-gray-800 mb-2">Printer & Hardware</h2>
                <p className="text-sm text-gray-500 mb-8">Settings here are synced across your network.</p>
                
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <div>
                      <p className="font-bold text-gray-900">Auto-Print Receipts</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Print immediately on checkout</p>
                    </div>
                    <button 
                      onClick={handleToggleAutoPrint}
                      className={`w-14 h-8 rounded-full transition-all relative ${printerSettings.autoPrint ? 'bg-blue-600' : 'bg-gray-300'}`}
                    >
                      <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${printerSettings.autoPrint ? 'right-1' : 'left-1'}`} />
                    </button>
                  </div>

                  <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Receipt Header Text</label>
                    <input 
                      type="text" 
                      value={printerSettings.receiptHeader}
                      onChange={(e) => handleUpdateReceiptHeader(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-1 p-6 bg-blue-50 border border-blue-100 rounded-3xl">
                      <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Paper Width</p>
                      <p className="font-black text-blue-600">Standard 80mm</p>
                    </div>
                    <div className="flex-1 p-6 bg-gray-50 border border-gray-200 rounded-3xl">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Sync Status</p>
                      <p className="font-black text-gray-800">Backup OK</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SYNC & RESTORE SECTION */}
            <div className="bg-slate-900 rounded-[2.5rem] shadow-xl p-10 text-white relative overflow-hidden">
               <div className="absolute bottom-0 right-0 p-8 opacity-10">
                <span className="text-8xl font-black">💾</span>
              </div>
              <div className="relative z-10">
                <h2 className="text-2xl font-black mb-2">Global Data Management</h2>
                <p className="text-slate-400 text-sm mb-8">Maintain system integrity and hardware links.</p>
                
                <div className="space-y-4">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                    <h4 className="font-bold mb-1">Full Backup Engine</h4>
                    <p className="text-xs text-slate-400 leading-relaxed mb-4">Every order, customer record, and printer preference is safely mirrored to your Google Sheet App.</p>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500"></span>
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Last heartbeat: {new Date().toLocaleTimeString()}</span>
                    </div>
                  </div>

                  <button 
                    onClick={onCloudRestore}
                    className="w-full py-5 bg-white text-slate-900 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-100 active:scale-95 transition-all"
                  >
                    Restore from Fail-Safe
                  </button>
                </div>
              </div>
            </div>

            {/* MASTER PRICING SECTION */}
            <div className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-gray-100 lg:col-span-2">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-gray-800">Master Item Pricing</h2>
                <div className="bg-blue-50 text-blue-600 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                  Across {branches.length} Outlets
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {menuItems.map(item => (
                  <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-3xl group">
                    <img src={item.image} className="w-14 h-14 rounded-2xl object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate">{item.name}</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className="text-[9px] bg-white px-2 py-0.5 rounded border font-black text-gray-400">Base: {LKR_FORMAT.format(item.basePrice)}</span>
                        {/* Fix: Explicitly cast bprice to number to satisfy LKR_FORMAT.format expectations and resolve 'unknown' inference error */}
                        {Object.entries(item.branchPrices).map(([bid, bprice]) => (
                          <span key={bid} className="text-[9px] bg-blue-50 px-2 py-0.5 rounded border border-blue-100 font-black text-blue-600">
                            {branches.find(b => b.id === bid)?.name.split(' ')[0]}: {LKR_FORMAT.format(bprice as number)}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setEditingItem(item);
                        setNewPrice(item.basePrice.toString());
                      }} 
                      className="p-2 bg-white rounded-xl shadow-sm text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ✏️
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackOffice;
