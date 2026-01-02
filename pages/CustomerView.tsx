
import React from 'react';
import { CartItem, Order } from '../types';
import { LKR_FORMAT } from '../constants';

interface CustomerViewProps {
  cart: CartItem[];
  lastOrder: Order | null;
}

const CustomerView: React.FC<CustomerViewProps> = ({ cart, lastOrder }) => {
  const subTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subTotal * 0.08;
  const total = subTotal + tax;

  return (
    <div className="flex-1 flex flex-col md:flex-row h-screen overflow-hidden bg-gray-900">
      {/* Left: Branding & Promotions (Sunmi optimized) */}
      <div className="flex-1 bg-gray-800 text-white flex flex-col items-center justify-center p-12 text-center relative overflow-hidden">
        <div className="absolute top-10 left-10 opacity-5 text-9xl font-black select-none pointer-events-none">ARUL</div>
        <div className="absolute bottom-10 right-10 opacity-5 text-9xl font-black select-none pointer-events-none">FOOD</div>
        
        <div className="z-10 animate-in fade-in duration-1000">
          <h1 className="text-5xl font-black mb-6 text-white drop-shadow-md">Arul Restaurant</h1>
          <p className="text-xl text-gray-400 max-w-lg mx-auto mb-10">
            Sri Lankan Authentic Cuisine
          </p>
          
          <div className="bg-white p-8 rounded-[3rem] shadow-2xl inline-block border-4 border-blue-500">
            <div className="w-48 h-48 bg-gray-50 rounded-2xl flex items-center justify-center p-4">
              {/* Mock QR Code */}
              <div className="w-full h-full grid grid-cols-8 gap-1">
                {Array.from({length: 64}).map((_, i) => (
                  <div key={i} className={`w-full h-full ${Math.random() > 0.4 ? 'bg-black' : 'bg-transparent'}`} />
                ))}
              </div>
            </div>
            <p className="text-black mt-4 font-black text-sm uppercase tracking-widest">Order Online</p>
          </div>
        </div>
      </div>

      {/* Right: Cart Summary (High Visibility for Customer) */}
      <div className="w-full md:w-[500px] bg-white shadow-2xl z-20 flex flex-col border-l border-gray-800">
        <div className="p-8 bg-gray-50 border-b flex items-center justify-between">
          <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Your Selection</h2>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Live Sync</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-300 text-center">
              <div className="text-6xl mb-6">🍛</div>
              <p className="text-xl font-bold text-gray-400 uppercase tracking-widest">Welcome!</p>
              <p className="text-sm text-gray-400 mt-2 max-w-xs">Scan our QR code while we prepare your selection.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between items-center animate-in slide-in-from-right-4 duration-300">
                  <div className="flex gap-4 items-center">
                    <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center font-black text-xl shadow-lg shadow-blue-100">
                      {item.quantity}
                    </div>
                    <div>
                      <h4 className="font-black text-gray-900 text-lg leading-tight">{item.name}</h4>
                      <p className="text-xs text-gray-500 font-bold">{LKR_FORMAT.format(item.price)} each</p>
                    </div>
                  </div>
                  <span className="font-black text-gray-900 text-xl">{LKR_FORMAT.format(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Totals Section - Critical for Sunmi secondary display */}
        <div className="p-10 bg-gray-900 text-white rounded-t-[4rem] shadow-2xl">
          <div className="space-y-4 mb-8">
            <div className="flex justify-between text-gray-400 font-bold">
              <span className="uppercase text-xs tracking-widest">Subtotal</span>
              <span className="text-lg">{LKR_FORMAT.format(subTotal)}</span>
            </div>
            <div className="flex justify-between text-gray-400 font-bold">
              <span className="uppercase text-xs tracking-widest">Tax (8% SSCL)</span>
              <span className="text-lg">{LKR_FORMAT.format(tax)}</span>
            </div>
          </div>
          <div className="flex justify-between items-center border-t border-gray-800 pt-8">
            <div>
              <p className="text-blue-400 text-xs font-black uppercase tracking-[0.2em] mb-2">Total Amount</p>
              <h2 className="text-5xl font-black text-white">{LKR_FORMAT.format(total)}</h2>
            </div>
            <div className="h-20 w-20 bg-blue-600/20 border-2 border-blue-600/30 rounded-3xl flex items-center justify-center text-4xl shadow-inner">
              🇱🇰
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerView;
