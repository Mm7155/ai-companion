import React, { useState, useEffect } from 'react';
import { Lock, Delete } from 'lucide-react';
import { ThemePreset } from '../types';

interface LockScreenProps {
  isLocked: boolean;
  pin: string;
  decoyMode: boolean;
  onUnlock: () => void;
  theme?: ThemePreset;
}

export const LockScreen: React.FC<LockScreenProps> = ({ isLocked, pin, decoyMode, onUnlock, theme }) => {
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcOp, setCalcOp] = useState<string | null>(null);
  const [prevVal, setPrevVal] = useState<number | null>(null);

  useEffect(() => {
    if (!isLocked) {
      setInput('');
      setError(false);
      setCalcDisplay('0');
      setCalcOp(null);
      setPrevVal(null);
    }
  }, [isLocked]);

  if (!isLocked) return null;

  const isDark = theme ? theme.mode === 'dark' : true;
  const bgClass = isDark ? 'bg-slate-950/95' : 'bg-white/95';
  const textClass = isDark ? 'text-white' : 'text-slate-900';
  const subTextClass = isDark ? 'text-slate-400' : 'text-slate-500';
  const keyBg = isDark ? 'bg-slate-800/50 hover:bg-slate-700 border-slate-700' : 'bg-gray-100 hover:bg-gray-200 border-gray-200';
  const keyText = isDark ? 'text-white' : 'text-slate-800';
  const dotEmpty = isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-200 border-gray-300';

  // --- PIN LOGIC ---
  const handlePinInput = (digit: string) => {
    if (input.length < 4) {
      const newInput = input + digit;
      setInput(newInput);
      if (newInput.length === 4) {
        if (newInput === pin) {
          onUnlock();
        } else {
          setError(true);
          setTimeout(() => {
            setInput('');
            setError(false);
          }, 500);
        }
      }
    }
  };

  const handleBackspace = () => {
    setInput(prev => prev.slice(0, -1));
    setError(false);
  };

  // --- CALCULATOR LOGIC (Decoy) ---
  const handleCalcInput = (btn: string) => {
    // If it's a number
    if (!isNaN(parseInt(btn)) || btn === '.') {
      setCalcDisplay(prev => {
        // Special handling for decoy mode to allow PIN entry like '0000'
        if (prev === '0') {
           if (btn === '.') return '0.';
           if (btn === '0') return '00'; // Allow sequence of zeros
           return btn; // Replace initial single 0 with the number
        }
        return prev + btn;
      });
      return;
    }

    // Operators
    if (['+', '-', '×', '÷'].includes(btn)) {
      setPrevVal(parseFloat(calcDisplay));
      setCalcOp(btn);
      setCalcDisplay('0');
      return;
    }

    if (btn === 'C') {
      setCalcDisplay('0');
      setPrevVal(null);
      setCalcOp(null);
      return;
    }

    if (btn === '=') {
      // SECRET UNLOCK CONDITION: If current display matches PIN, unlock
      if (calcDisplay === pin) {
        onUnlock();
        return;
      }
      
      // Otherwise do math
      if (prevVal !== null && calcOp) {
        const current = parseFloat(calcDisplay);
        let result = 0;
        switch(calcOp) {
          case '+': result = prevVal + current; break;
          case '-': result = prevVal - current; break;
          case '×': result = prevVal * current; break;
          case '÷': result = prevVal / current; break;
        }
        // Basic formatting to avoid long decimals
        setCalcDisplay(String(Math.round(result * 1000000) / 1000000));
        setPrevVal(null);
        setCalcOp(null);
      }
    }
  };

  if (decoyMode) {
    return (
      <div className="fixed inset-0 z-[100] bg-black text-white flex flex-col font-mono h-full w-full">
        <div className="flex-1 flex items-end justify-end p-8 pb-12 bg-black">
           <span className="text-6xl font-light break-all text-right">{calcDisplay}</span>
        </div>
        <div className="grid grid-cols-4 gap-px bg-slate-800 w-full aspect-[4/5] sm:aspect-auto sm:h-2/3">
           {['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '='].map((btn, i) => (
              <button 
                key={i}
                onClick={() => handleCalcInput(btn)}
                className={`flex items-center justify-center text-3xl active:bg-slate-700 transition-colors ${
                  btn === '0' ? 'col-span-2 pl-8 justify-start' : ''
                } ${
                  ['÷', '×', '-', '+', '='].includes(btn) ? 'bg-orange-500 hover:bg-orange-400' : 'bg-slate-900 hover:bg-slate-800'
                } ${
                  ['C', '±', '%'].includes(btn) ? 'bg-slate-400 text-black font-bold' : ''
                }`}
              >
                {btn}
              </button>
           ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`fixed inset-0 z-[100] ${bgClass} backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-in fade-in duration-300`}>
      <div className="mb-12 flex flex-col items-center">
         <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-xl border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
            <Lock size={32} className="text-indigo-500" />
         </div>
         <h2 className={`text-xl font-bold tracking-wide ${textClass}`}>Enter Passcode</h2>
         <p className={`${subTextClass} text-sm mt-2`}>Your companion is waiting</p>
      </div>

      <div className="flex space-x-6 mb-12">
        {[0, 1, 2, 3].map((i) => (
          <div 
            key={i} 
            className={`w-4 h-4 rounded-full transition-all duration-300 ${
              input.length > i 
                ? 'bg-indigo-500 scale-110 shadow-[0_0_10px_rgba(99,102,241,0.5)]' 
                : dotEmpty
            } ${error ? 'bg-red-500 animate-shake' : ''}`}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6 sm:gap-8 mb-8">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => handlePinInput(num.toString())}
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full border text-2xl font-light flex items-center justify-center transition-all active:scale-95 ${keyBg} ${keyText}`}
          >
            {num}
          </button>
        ))}
        <div /> 
        <button
            onClick={() => handlePinInput('0')}
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full border text-2xl font-light flex items-center justify-center transition-all active:scale-95 ${keyBg} ${keyText}`}
        >
          0
        </button>
        <button
            onClick={handleBackspace}
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-colors active:scale-95 ${subTextClass} hover:${textClass}`}
        >
          <Delete size={24} />
        </button>
      </div>
      
      <button 
        onClick={() => { alert("If you forgot your PIN, clear your browser data for this site to reset it."); }} 
        className={`text-sm mt-8 ${subTextClass} hover:${textClass}`}
      >
        Forgot Passcode?
      </button>
    </div>
  );
};