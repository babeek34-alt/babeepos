
import React, { useState, useEffect } from 'react';
import { LKR_FORMAT } from '../constants';
import { useNavigate } from 'react-router-dom';
import { PrinterService } from '../services/printerService';
import { CloudService } from '../services/cloudService';
import { MessagingService } from '../services/messagingService';
import { MenuItem, Order, CloudSyncStatus, User, Branch, Customer } from '../types';

interface AdminPanelProps {
  menuItems: MenuItem[];
  staffMembers: User[];
  branches: Branch[];
  customers: Customer[];
  orderHistory: Order[];
  syncStatus: CloudSyncStatus;
  onUpdateMenuItem: (updatedItem: MenuItem) => void;
  onUpdateStaff: (updatedStaff: User) => void;
  onAddBranch: (newBranch: Branch) => void;
  onUpdateBranch: (updatedBranch: Branch) => void;
  onManualSync: () => void;
  onCloudRestore: () => void;
  onLogout: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  menuItems, 
  staffMembers,
  branches,
  customers,
  orderHistory, 
  syncStatus, 
  onUpdateMenuItem, 
  onUpdateStaff,
  onAddBranch,
  onUpdateBranch,
  onManualSync, 
  onCloudRestore, 
  onLogout 
}) => {
  const navigate = useNavigate();
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [selectedBranchForPrice, setSelectedBranchForPrice] = useState<string>('base');
  const [editingStaff, setEditingStaff] = useState<User | null>(null);
  const [showAddBranch, setShowAddBranch] = useState(false);
  const [newPrice, setNewPrice] = useState<string>('');
  const [newPin, setNewPin] = useState<string>('');
  
  const [promoMessage, setPromoMessage] = useState("Big news from Arul Restaurant! 🍲 Get 10% OFF your next Cheese Kottu when you show this message at our Colombo or Kandy branch. Offer valid this weekend!");
  
  const [branchForm, setBranchForm] = useState({ name: '', address: '', phone: '' });

  const handleStartEdit = (item: MenuItem) => {
    setEditingItem(item);
    setSelectedBranchForPrice('base');
    setNewPrice(item.basePrice.toString());
  };

  const handleBranchPriceChange = (branchId: string) => {
    setSelectedBranchForPrice(branchId);
    if (editingItem) {
      const price = branchId === 'base' ? editingItem.basePrice : (editingItem.branchPrices[branchId] || editingItem.basePrice);
      setNewPrice(price.toString());
    }
  };

  const handleSavePrice = () => {
    if (editingItem && newPrice) {
      const priceVal = parseFloat(newPrice);
      const updatedItem = { ...editingItem };
      
      if (selectedBranchForPrice === 'base') {
        updatedItem.basePrice = priceVal;
      } else {
        updatedItem.branchPrices = {
          ...updatedItem.branchPrices,
          [selectedBranchForPrice]: priceVal
        };
      }
      
      onUpdateMenuItem(updatedItem);
      setEditingItem(null);
    }
  };

  const handleStartStaffEdit = (staff: User) => {
    setEditingStaff(staff);
    setNewPin('');
  };

  const handleSavePin = () => {
    if (editingStaff && newPin.length === 4) {
      onUpdateStaff({
        ...editingStaff,
        pin: newPin
      });
      setEditingStaff(null);
      alert(`PIN updated for ${editingStaff.name}`);
    } else {
      alert("PIN must be exactly 4 digits.");
    }
  };

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchForm.name || !branchForm.address) return;
    
    const newBranch: Branch = {
      id: `b${Date.now()}`,
      name: branchForm.name,
      address: branchForm.address,
      phone: branchForm.phone,
      isActive: true
    };
    
    onAddBranch(newBranch);
    setBranchForm({ name: '', address: '', phone: '' });
    setShowAddBranch(false);
  };

  const handleSendBulkPromo = () => {
    if (customers.length === 0) {
      alert("No customers in database yet.");
      return;
    }
    const confirmSend = window.confirm(`Send promo to ${customers.length} customers?`);
    if (confirmSend) {
      MessagingService.sendBulkPromo(customers.map(c => c.phone), promoMessage);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6 md:p-12 relative">
      {/* Modals... */}
      {showAddBranch && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black mb-6 text-gray-900">Add New Branch</h3>
            <form onSubmit={handleCreateBranch} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Branch Name</label>
                <input 
                  type="text" 
                  value={branchForm.name}
                  onChange={e => setBranchForm({...branchForm, name: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="e.g. Kandy Branch"
                  required
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddBranch(false)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold">Create Branch</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-8 max-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black mb-4 text-gray-900">Edit Price: {editingItem.name}</h3>
            <div className="flex gap-4">
              <button onClick={() => setEditingItem(null)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold">Cancel</button>
              <button onClick={handleSavePrice} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold">Save</button>
            </div>
          </div>
        </div>
      )}

      {editingStaff && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-8 max-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black mb-1 text-gray-900">Secure PIN Change</h3>
            <div className="flex gap-4 mt-6">
              <button onClick={() => setEditingStaff(null)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold">Cancel</button>
              <button onClick={handleSavePin} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold">Update PIN</button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-black text-gray-900 mb-2">System Admin</h1>
            <p className="text-gray-500 font-medium">Manage branches, pricing, and promotions.</p>
          </div>
          <div className="flex gap-4">
            <button onClick={() => navigate('/')} className="px-6 py-3 bg-white border border-gray-200 rounded-xl font-bold">Back to POS</button>
            <button onClick={onLogout} className="px-6 py-3 bg-red-600 text-white rounded-xl font-bold">Logout</button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* PROMOTIONS SECTION */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] shadow-xl p-10 text-white lg:col-span-2">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-black">Marketing & Promotions</h2>
                <p className="text-blue-100 font-medium">Broadcast news to {customers.length} saved customers</p>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-2xl font-black text-xs uppercase tracking-widest border border-white/20">
                🚀 One-Step Send
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-4">
                <label className="block text-[10px] font-black text-blue-200 uppercase tracking-widest">Promotion Message Content</label>
                <textarea 
                  value={promoMessage}
                  onChange={(e) => setPromoMessage(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-3xl p-6 text-white placeholder-blue-300 outline-none focus:ring-2 focus:ring-white h-40 font-medium"
                  placeholder="Type your message here..."
                />
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-blue-200 px-2">
                  <span>Characters: {promoMessage.length}</span>
                  <span>Supports SMS & WhatsApp</span>
                </div>
              </div>

              <div className="bg-white/10 border border-white/20 rounded-[2rem] p-8 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-lg mb-2">Instructions</h4>
                  <ul className="text-xs text-blue-100 space-y-3">
                    <li className="flex gap-2"><span>✅</span> Draft your offer</li>
                    <li className="flex gap-2"><span>✅</span> Click "Send to All"</li>
                    <li className="flex gap-2"><span>✅</span> Messaging app opens with recipients pre-loaded</li>
                  </ul>
                </div>
                
                <button 
                  onClick={handleSendBulkPromo}
                  className="w-full bg-white text-blue-600 py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-50 transition-all shadow-xl active:scale-95"
                >
                  📢 Send to All
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-gray-100">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-gray-800">Branches</h2>
              <button 
                onClick={() => setShowAddBranch(true)}
                className="text-blue-600 text-xs font-black uppercase tracking-widest hover:underline"
              >
                + Add Branch
              </button>
            </div>
            
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {branches.map(branch => (
                <div key={branch.id} className="p-5 bg-gray-50 rounded-3xl border border-transparent hover:border-blue-100 transition-all flex justify-between items-center group">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-gray-900">{branch.name}</h4>
                      {branch.isActive ? (
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 font-medium line-clamp-1">{branch.address}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-gray-100">
             <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-gray-800">Recent Customers</h2>
              <span className="text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{customers.length} Total</span>
            </div>
            
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {customers.length === 0 ? (
                <div className="text-center py-10 text-gray-300">No customers saved yet.</div>
              ) : (
                customers.sort((a,b) => b.lastOrderDate - a.lastOrderDate).map(customer => (
                  <div key={customer.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-transparent">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-black">
                        {customer.phone.slice(-2)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-sm">{customer.phone}</p>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                          {customer.totalOrders} Orders • Last: {new Date(customer.lastOrderDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={() => MessagingService.openWhatsAppPromo(customer.phone, promoMessage)}
                      className="p-2 bg-white text-green-500 rounded-lg shadow-sm hover:bg-green-50 transition-colors"
                      title="Direct WhatsApp"
                    >
                      💬
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-gray-100 lg:col-span-2">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-gray-800">Menu & Pricing</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {menuItems.map(item => (
                <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-3xl border border-transparent hover:border-blue-100 transition-all group">
                  <img src={item.image} className="w-16 h-16 rounded-2xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 truncate">{item.name}</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      <span className="text-[10px] bg-white px-2 py-0.5 rounded border font-black text-gray-400">Base: {LKR_FORMAT.format(item.basePrice as number)}</span>
                      {Object.entries(item.branchPrices).map(([bid, bprice]) => (
                        <span key={bid} className="text-[10px] bg-blue-50 px-2 py-0.5 rounded border border-blue-100 font-black text-blue-600">
                          {branches.find(b => b.id === bid)?.name.split(' ')[0]}: {LKR_FORMAT.format(bprice as number)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button onClick={() => handleStartEdit(item)} className="p-3 bg-white rounded-xl shadow-sm text-blue-600 hover:bg-blue-50 transition-colors">✏️</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
