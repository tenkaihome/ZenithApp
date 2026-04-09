"use client";

import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";

export function PasswordGenerator() {
  const [password, setPassword] = useState("!Z6CEME0c80C");
  const [length, setLength] = useState(12);
  const [isCopied, setIsCopied] = useState(false);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    special: true,
  });

  const getStrength = () => {
    let score = 0;
    if (length > 8) score++;
    if (length >= 12) score++;
    if (options.uppercase && options.lowercase) score++;
    if (options.numbers) score++;
    if (options.special) score++;
    
    if (score <= 2) return { text: "Weak", color: "text-red-500", bar: "w-1/4 bg-red-500" };
    if (score <= 4) return { text: "Good", color: "text-yellow-500", bar: "w-2/4 bg-yellow-500" };
    return { text: "Strong", color: "text-indigo-500", bar: "w-full bg-indigo-500" };
  };

  const generatePassword = useCallback(() => {
    const chars = {
      uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      lowercase: "abcdefghijklmnopqrstuvwxyz",
      numbers: "0123456789",
      special: "!@#$%^&*",
    };

    let allowedChars = "";
    if (options.uppercase) allowedChars += chars.uppercase;
    if (options.lowercase) allowedChars += chars.lowercase;
    if (options.numbers) allowedChars += chars.numbers;
    if (options.special) allowedChars += chars.special;

    if (allowedChars.length === 0) return;

    let newPassword = "";
    for (let i = 0; i < length; i++) {
      newPassword += allowedChars.charAt(Math.floor(Math.random() * allowedChars.length));
    }
    setPassword(newPassword);
  }, [length, options]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(password);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const toggleOption = (key: keyof typeof options) => {
    setOptions(prev => {
      // Don't allow unchecking the last option
      const willBeUnchecked = prev[key];
      const activeCount = Object.values(prev).filter(Boolean).length;
      if (willBeUnchecked && activeCount === 1) return prev;
      
      return { ...prev, [key]: !prev[key] };
    });
  };

  const strength = getStrength();

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center px-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-300">
          Create strong passwords to keep your accounts secure.
        </h2>
      </div>

      <div className="bg-[#181d29] border border-[#282d39] rounded-xl p-6 flex flex-col gap-6">
        
        <div className="flex flex-col gap-4">
          <div className="bg-[#12161f] border border-[#282d39] text-white rounded-md p-4 text-center font-mono text-xl tracking-wider select-all break-all h-16 flex items-center justify-center">
            {password}
          </div>
          
          {/* Strength bar block */}
          <div className="w-full h-2 bg-[#12161f] rounded-full overflow-hidden">
            <div className={`h-full ${strength.bar} transition-all duration-300`} />
          </div>
          
          <div className="text-center text-slate-300">
            Strength: <span className={strength.color + " font-medium"}>{strength.text}</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <input 
              type="range" 
              min="4" 
              max="32" 
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value))}
              className="w-full appearance-none h-2 bg-slate-300 rounded-lg outline-none cursor-pointer accent-indigo-500 dark:bg-slate-700" 
            />
            <span className="text-white w-8 text-right font-mono">{length}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-2">
            {[
              { id: 'uppercase', label: 'Uppercase' },
              { id: 'lowercase', label: 'Lowercase' },
              { id: 'numbers', label: 'Numbers' },
              { id: 'special', label: 'Symbols' }
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-3 text-white cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={options[opt.id as keyof typeof options]}
                  onChange={() => toggleOption(opt.id as keyof typeof options)}
                  className="w-4 h-4 rounded text-indigo-500 focus:ring-indigo-500 bg-[#12161f] border-[#282d39] accent-indigo-500"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 mt-2">
          <button
            onClick={generatePassword}
            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-medium p-3 rounded-md transition-colors"
          >
            Generate Password
          </button>

          <button
            onClick={copyToClipboard}
            disabled={isCopied}
            className={`w-full font-medium p-3 rounded-md transition-colors flex items-center justify-center gap-2 border ${
              isCopied 
                ? "bg-green-500/20 text-green-400 border-green-500/30" 
                : "bg-transparent hover:bg-[#282d39] text-white border-[#282d39]"
            }`}
          >
            {isCopied ? (
              <>
                <Check size={18} />
                Password copied
              </>
            ) : (
              <>
                <Copy size={18} />
                Copy password
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
