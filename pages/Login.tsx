
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '../types';

interface LoginProps {
  staffMembers: User[];
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ staffMembers, onLogin }) => {
  const [selectedStaff, setSelectedStaff] = useState<User | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handlePinSubmit = useCallback((e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    if (!selectedStaff) return;

    if (pin === selectedStaff.pin) {
      onLogin(selectedStaff);
    } else {
      setError('Incorrect PIN. Please try again.');
      setPin('');
    }
  }, [pin, selectedStaff, onLogin]);

  // Effect to auto-submit when PIN reaches 4 digits
  useEffect(() => {
    if (pin.length === 4) {
      const timer = setTimeout(() => {
        handlePinSubmit();
      }, 100); // Slight delay for visual feedback of the 4th dot
      return () => clearTimeout(timer);
    }
  }, [pin, handlePinSubmit]);

  const handleKeypadPress = useCallback((num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
      setError('');
    }
  }, [pin]);

  const handleBackspace = useCallback(() => {
    setPin(prev => prev.slice(0, -1));
    setError('');
  }, []);

  const handleClear = useCallback(() => {
    setPin('');
    setError('');
  }, []);

  // Keyboard support for physical input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedStaff) return;
      
      if (e.key >= '0' && e.key <= '9') {
        handleKeypadPress(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter' && pin.length === 4) {
        handlePinSubmit();
      } else if (e.key === 'Escape') {
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedStaff, pin, handleKeypadPress, handleBackspace, handlePinSubmit, handleClear]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-4xl w-full flex flex-col md:flex-row bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100">
        
        {/* Left Side: Staff Selection */}
        <div className="w-full md:w-1/2 p-10 bg-gray-50/50 border-r border-gray-100">
          <div className="mb-8">
            <h1 className="text-3xl font-black text-gray-900 mb-2">Arul Restaurant</h1>
            <p className="text-gray-500 font-medium">Select your name to sign in</p>
          </div>
          
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {staffMembers.map(staff => (
              <button
                key={staff.id}
                onClick={() => {
                  setSelectedStaff(staff);
                  setPin('');
                  setError('');
                }}
                className={`w-full p-6 rounded-2xl flex items-center gap-4 transition-all duration-300 ${
                  selectedStaff?.id === staff.id
                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-200 scale-[1.02]'
                    : 'bg-white text-gray-700 hover:bg-white hover:shadow-lg border border-gray-100'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                  selectedStaff?.id === staff.id ? 'bg-white/20' : 'bg-blue-50 text-blue-600'
                }`}>
                  {staff.name[0]}
                </div>
                <div className="text-left">
                  <p className="font-bold">{staff.name}</p>
                  <p className={`text-xs uppercase tracking-widest font-bold ${
                    selectedStaff?.id === staff.id ? 'text-blue-100' : 'text-gray-400'
                  }`}>
                    {staff.role}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: PIN Entry */}
        <div className="w-full md:w-1/2 p-10 flex flex-col items-center justify-center">
          {selectedStaff ? (
            <form onSubmit={handlePinSubmit} className="w-full max-w-xs animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="text-center mb-8">
                <p className="text-gray-500 font-medium mb-1 uppercase text-xs tracking-widest">Entering as</p>
                <h2 className="text-2xl font-black text-blue-600">{selectedStaff.name}</h2>
              </div>

              {/* PIN Display Dots */}
              <div className="flex justify-center gap-4 mb-10">
                {[0, 1, 2, 3].map(i => (
                  <div 
                    key={i}
                    className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                      pin.length > i ? 'bg-blue-600 border-blue-600 scale-125' : 'bg-transparent border-gray-200'
                    } ${error ? 'border-red-500' : ''}`}
                  />
                ))}
              </div>

              {error && (
                <div className="mb-6 p-3 bg-red-50 text-red-500 text-xs font-bold text-center rounded-xl animate-in fade-in zoom-in-95">
                  {error}
                </div>
              )}

              {/* Numeric Keypad */}
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleKeypadPress(num.toString())}
                    className="h-16 w-16 rounded-full bg-gray-50 hover:bg-blue-50 hover:text-blue-600 font-black text-xl flex items-center justify-center transition-all active:scale-90"
                  >
                    {num}
                  </button>
                ))}
                <button 
                  type="button"
                  onClick={handleClear}
                  className="h-16 w-16 rounded-full bg-red-50 text-red-500 font-bold text-xs flex items-center justify-center hover:bg-red-100 transition-all"
                >
                  CLR
                </button>
                <button
                  type="button"
                  onClick={() => handleKeypadPress('0')}
                  className="h-16 w-16 rounded-full bg-gray-50 hover:bg-blue-50 hover:text-blue-600 font-black text-xl flex items-center justify-center transition-all active:scale-90"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handleBackspace}
                  className="h-16 w-16 rounded-full bg-gray-100 text-gray-500 font-bold text-xs flex items-center justify-center hover:bg-gray-200 transition-all"
                >
                  DEL
                </button>
              </div>

              <button
                type="submit"
                disabled={pin.length < 4}
                className="w-full mt-8 bg-blue-600 disabled:opacity-50 disabled:bg-gray-200 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                {pin.length === 4 && <span className="animate-pulse">✨</span>}
                ENTER POS
              </button>
            </form>
          ) : (
            <div className="text-center text-gray-300">
              <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-gray-200 text-4xl">
                🔒
              </div>
              <p className="font-bold text-gray-400">Security Locked</p>
              <p className="text-sm mt-1">Please select your staff profile</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
