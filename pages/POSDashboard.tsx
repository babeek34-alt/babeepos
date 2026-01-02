
import React, { useState, useMemo, useEffect } from 'react';
import { MenuItem, CartItem, Order, User, CloudSyncStatus } from '../types';
import { CATEGORIES, LKR_FORMAT } from '../constants';
import { getSmartRecommendations } from '../services/geminiService';
import { PrinterService } from '../services/printerService';
import { MessagingService } from '../services/messagingService';
import { useNavigate } from 'react-router-dom';

interface POSDashboardProps {
  user: User;
  menuItems: MenuItem[];
  cart: CartItem[];
  syncStatus: CloudSyncStatus;
  onUpdateCart: (newCart: CartItem[]) => void;
  onCompleteOrder: (order: Order) => void;
  onClearCart: () => void;
  onLogout: () => void;
  onSaveCustomer: (phone: string) => void;
}

const POSDashboard: React.FC<POSDashboardProps> = ({ user, menuItems, cart, syncStatus, onUpdateCart, onCompleteOrder, onClearCart, onLogout, onSaveCustomer }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [lastProcessedOrder, setLastProcessedOrder] = useState<Order | null>(null);
  const [isPrinterOnline, setIsPrinterOnline] = useState(false);
  const [currentOrderPhone, setCurrentOrderPhone] = useState('');
  const [showMobileCart, setShowMobileCart] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsPrinterOnline(PrinterService.isConnected());
  }, []);

  const getItemPrice = (item: MenuItem) => {
    return item.branchPrices[user.branchId] || item.basePrice;
  };

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery, menuItems]);

  const subTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subTotal * 0.08; 
  const total = subTotal + tax;

  const addToCart = (item: MenuItem) => {
    const price = getItemPrice(item);
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      onUpdateCart(cart.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      const { basePrice, ...rest } = item;
      onUpdateCart([...cart, { ...rest, price, quantity: 1 }]);
    }
  };

  const removeFromCart = (id: string) => {
    const existing = cart.find(c => c.id === id);
    if (existing && existing.quantity > 1) {
      onUpdateCart(cart.map(c => c.id === id ? { ...c, quantity: c.quantity - 1 } : c));
    } else {
      onUpdateCart(cart.filter(c => c.id !== id));
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (currentOrderPhone) {
      onSaveCustomer(currentOrderPhone);
    }
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 5).toUpperCase(),
      items: cart,
      total,
      status: 'completed',
      timestamp: Date.now(),
      orderType: 'dine-in',
      staffId: user.id,
      branchId: user.branchId,
      customerPhone: currentOrderPhone
    };
    onCompleteOrder(newOrder);
    setLastProcessedOrder(newOrder);
    setShowMobileCart(true); 
    if (PrinterService.isConnected()) {
      await PrinterService.printReceipt(newOrder, "Arul Restaurant", user.name);
    }
  };

  const launchCustomerDisplay = () => {
    const width = 1024;
    const height = 600;
    const left = window.screen.width; 
    window.open('#/customer', 'CustomerDisplay', `width=${width},height=${height},left=${left},top=0,menubar=no,status=no,titlebar=no,toolbar=no`);
  };

  return (
    <div className="flex flex-1 overflow-hidden h-full relative">
      <div className="w-16 md:w-56 bg-white border-r flex flex-col shadow-sm z-30">
        <div className="p-4 md:p-6 border-b">
          <h1 className="text-xl font-black text-gray-900 hidden md:block leading-tight">Arul POS</h1>
          <div className="md:hidden text-center text-xl font-black text-blue-600">A</div>
          <div className="space-y-2 mt-4 hidden md:block">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isPrinterOnline ? 'bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]' : 'bg-red-400'}`}></span>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Printer: {isPrinterOnline ? 'Ready' : 'Off'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${syncStatus === 'synced' ? 'bg-blue-500' : 'bg-amber-400 animate-pulse'}`}></span>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Backup: {syncStatus === 'synced' ? 'Secured' : 'Syncing'}</span>
            </div>
          </div>
          <button onClick={launchCustomerDisplay} className="mt-4 w-full py-2 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-colors flex items-center justify-center gap-2">
            🖥️ <span className="hidden md:inline">Dual Display</span>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto pt-4 no-scrollbar">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`w-full p-4 md:px-6 md:py-4 text-left text-sm font-bold transition-all border-l-4 ${selectedCategory === cat ? 'bg-blue-50 text-blue-600 border-blue-600' : 'text-gray-500 hover:bg-gray-50 border-transparent'}`}>
              <span className="md:inline hidden">{cat}</span>
              <span className="md:hidden text-lg block text-center">{cat === 'All' ? '🏠' : cat[0]}</span>
            </button>
          ))}
        </div>

        <div className="mt-auto border-t">
          {user.role === 'owner' && (
            <button 
              onClick={() => navigate('/back-office')}
              className="w-full p-4 md:p-6 text-left text-xs font-black text-slate-800 hover:bg-slate-50 transition-colors border-b flex items-center justify-center md:justify-start gap-3"
            >
              <span className="text-xl">🏢</span>
              <span className="md:inline hidden">BACK OFFICE</span>
            </button>
          )}
          <button onClick={onLogout} className="w-full p-4 md:p-6 text-left text-xs font-black text-red-500 hover:bg-red-50 transition-colors flex items-center justify-center md:justify-start gap-3">
            <span className="text-xl">🚪</span>
            <span className="md:inline hidden">LOGOUT</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0 bg-gray-50/50">
        <header className="bg-white border-b p-4 flex items-center justify-between sticky top-0 z-20">
          <div className="relative w-full max-w-xs md:max-w-md">
            <input type="text" placeholder="Search menu..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-gray-50 rounded-xl px-4 py-2.5 outline-none border border-transparent focus:border-blue-500 transition-all text-sm" />
          </div>
          <div className="ml-4 flex items-center gap-2 md:gap-4">
            <div className={`hidden lg:flex items-center gap-2 px-3 py-1 rounded-full border ${syncStatus === 'synced' ? 'bg-green-50 border-green-100 text-green-600' : 'bg-amber-50 border-amber-100 text-amber-600'}`}>
               <span className="text-[10px] font-black uppercase tracking-widest">{syncStatus === 'synced' ? '✓ Backup Active' : '⚡ Syncing Changes'}</span>
            </div>
            <button onClick={() => setShowMobileCart(true)} className="lg:hidden relative p-2 bg-blue-600 text-white rounded-xl shadow-lg">🛒 {cart.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">{cart.reduce((a, b) => a + b.quantity, 0)}</span>}</button>
            <div className="hidden sm:flex flex-col text-right">
              <p className="text-xs font-black text-gray-900 leading-none">{user.name}</p>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{user.role} • {user.branchId}</p>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black shadow-lg shadow-blue-100">{user.name[0]}</div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {filteredItems.map(item => (
            <div key={item.id} onClick={() => addToCart(item)} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md active:scale-95 transition-all flex flex-col group h-full">
              <div className="relative h-32 sm:h-40 w-full overflow-hidden">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-3 md:p-4 flex flex-col flex-1">
                <h3 className="text-xs md:text-sm font-bold leading-tight line-clamp-2 mb-1 text-gray-800">{item.name}</h3>
                <div className="mt-auto flex justify-between items-center">
                  <span className="font-black text-blue-600 text-sm md:text-base">{LKR_FORMAT.format(getItemPrice(item))}</span>
                  <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 text-sm">+</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {cart.length > 0 && !showMobileCart && (
          <div className="lg:hidden fixed bottom-6 right-6 left-6 z-40">
            <button onClick={() => setShowMobileCart(true)} className="w-full bg-blue-600 text-white rounded-2xl py-4 px-6 flex justify-between items-center shadow-2xl font-black">
              <div className="flex items-center gap-3">
                <span className="bg-white/20 px-2 py-1 rounded-lg text-xs">{cart.reduce((a, b) => a + b.quantity, 0)} Items</span>
                <span>VIEW CART</span>
              </div>
              <span className="text-lg">{LKR_FORMAT.format(total)}</span>
            </button>
          </div>
        )}
      </div>

      <div className={`fixed inset-y-0 right-0 z-50 lg:relative lg:z-10 w-full sm:w-[420px] lg:w-[400px] xl:w-[450px] bg-white border-l flex flex-col shadow-2xl transition-transform duration-300 ${showMobileCart ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 md:p-6 border-b bg-white flex justify-between items-center">
          <div>
            <h2 className="text-lg md:text-xl font-black text-gray-900">Cart</h2>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{user.branchId} Station</p>
          </div>
          <button onClick={() => setShowMobileCart(false)} className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-xl">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
          {lastProcessedOrder && cart.length === 0 ? (
            <div className="p-6 md:p-8">
              <div className="bg-green-50 rounded-[2.5rem] p-6 md:p-8 text-center border border-green-100">
                <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 text-2xl shadow-lg">✓</div>
                <h3 className="text-xl font-black text-green-800 mb-2">Order Confirmed!</h3>
                <p className="text-sm text-green-600 mb-4">Sale recorded & synced to cloud.</p>
                <div className="bg-white p-5 rounded-3xl border border-green-200 mb-6 text-left">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Order Reference</label>
                  <p className="text-sm font-bold text-gray-700">#{lastProcessedOrder.id}</p>
                </div>
                <button onClick={() => {setLastProcessedOrder(null); setShowMobileCart(false);}} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest">NEXT CUSTOMER</button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-300 p-12 text-center">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-3xl">🍛</div>
              <p className="font-bold text-gray-400 uppercase tracking-widest">Awaiting Items</p>
            </div>
          ) : (
            <>
              <div className="p-6 bg-blue-50/50 border-b border-blue-100">
                <input type="tel" placeholder="Loyalty Mobile Number" value={currentOrderPhone} onChange={(e) => setCurrentOrderPhone(e.target.value)} className="w-full px-4 py-3 bg-white border border-blue-200 rounded-xl font-bold text-sm" />
              </div>
              <div className="divide-y divide-gray-100">
                {cart.map(item => (
                  <div key={item.id} className="p-4 md:p-6 flex gap-4">
                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={item.image} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs md:text-sm font-bold text-gray-900 truncate">{item.name}</h4>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center bg-gray-100 rounded-lg px-2 py-1">
                          <button onClick={() => removeFromCart(item.id)} className="w-8 h-8 font-bold">-</button>
                          <span className="text-sm font-black w-8 text-center">{item.quantity}</span>
                          <button onClick={() => addToCart(item)} className="w-8 h-8 font-bold">+</button>
                        </div>
                        <span className="text-xs md:text-sm font-black text-gray-900 ml-auto">{LKR_FORMAT.format(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="p-6 md:p-8 border-t bg-gray-50 rounded-t-[2.5rem]">
          <div className="flex justify-between text-xl md:text-2xl font-black text-gray-900 mb-6">
            <span>Total</span>
            <span className="text-blue-600">{LKR_FORMAT.format(total)}</span>
          </div>
          <button onClick={handleCheckout} disabled={cart.length === 0} className="w-full bg-blue-600 text-white font-black py-4 md:py-5 rounded-2xl shadow-xl shadow-blue-200 active:scale-95 disabled:opacity-50">COMPLETE SALE 🚀</button>
        </div>
      </div>
    </div>
  );
};

export default POSDashboard;
