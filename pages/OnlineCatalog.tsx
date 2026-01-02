
import React, { useState } from 'react';
import { CATEGORIES, LKR_FORMAT } from '../constants';
import { MenuItem } from '../types';

interface OnlineCatalogProps {
  menuItems: MenuItem[];
}

const OnlineCatalog: React.FC<OnlineCatalogProps> = ({ menuItems }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredItems = menuItems.filter(item => 
    selectedCategory === 'All' || item.category === selectedCategory
  );

  return (
    <div className="flex-1 bg-white flex flex-col max-w-5xl mx-auto w-full">
      {/* Catalog Header */}
      <div className="p-8 text-center bg-gray-50 rounded-b-[3rem] shadow-sm mb-8">
        <h1 className="text-4xl font-black text-gray-900 mb-2">Our Menu</h1>
        <p className="text-gray-500">Traditional Sri Lankan flavors served with love.</p>
      </div>

      {/* Category Chips */}
      <div className="px-4 mb-8 overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-2 justify-center">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-all border ${
              selectedCategory === cat
              ? 'bg-gray-900 text-white border-gray-900 shadow-lg'
              : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product List */}
      <div className="px-6 space-y-8 pb-12">
        {filteredItems.map(item => (
          <div key={item.id} className="flex gap-4 md:gap-8 border-b border-gray-100 pb-8 items-center group">
            <div className="w-24 h-24 md:w-40 md:h-40 flex-shrink-0 overflow-hidden rounded-2xl">
              <img 
                src={item.image} 
                alt={item.name} 
                className="w-full h-full object-cover transition-transform group-hover:scale-110"
              />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg md:text-2xl font-bold text-gray-900">{item.name}</h3>
                {/* Fixed: Use basePrice as MenuItem does not have a price property */}
                <span className="text-blue-600 font-black md:text-xl">{LKR_FORMAT.format(item.basePrice)}</span>
              </div>
              <p className="text-sm md:text-base text-gray-500 line-clamp-2 md:line-clamp-none mb-3">
                {item.description}
              </p>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-gray-100 rounded-full text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  {item.category}
                </span>
                {item.basePrice > 1000 && (
                  <span className="px-3 py-1 bg-amber-50 rounded-full text-[10px] font-bold uppercase tracking-widest text-amber-600">
                    Premium
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Info */}
      <footer className="mt-auto p-12 text-center text-gray-400 text-sm">
        <p>© 2024 Arul Restaurant Group</p>
        <p className="mt-2">Prices subject to 8% SSCL and 10% Service Charge (Dine-in only)</p>
      </footer>
    </div>
  );
};

export default OnlineCatalog;
