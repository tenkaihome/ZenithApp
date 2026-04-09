"use client";

import { useState } from "react";
import { Copy, RefreshCw, Check } from "lucide-react";

const CATEGORIES = {
  Gaming: ["dark_sniper365", "proGamerX", "NinjaStriker", "cyber_blade", "shadow_hunter", "ghost_rider"],
  Social: ["casual_vibes", "sunny_days", "chill_wave", "urban_explorer", "foodie_delight"],
  Coding: ["code_ninja", "bug_squasher", "dev_master", "byte_wizard", "syntax_error"],
};

export function UsernameGenerator() {
  const [category, setCategory] = useState<keyof typeof CATEGORIES>("Gaming");
  const [username, setUsername] = useState("dark_sniper365");
  const [isCopied, setIsCopied] = useState(false);

  const generateUsername = () => {
    const list = CATEGORIES[category];
    const randomName = list[Math.floor(Math.random() * list.length)];
    // Add random suffix to make it more unique
    const isGamingOrCoding = category === "Gaming" || category === "Coding";
    const suffix = isGamingOrCoding ? Math.floor(Math.random() * 999) : "";
    setUsername(`${randomName}${suffix}`);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(username);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center px-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-300">
          Generate unique usernames for games, social media, or coding.
        </h2>
      </div>

      <div className="bg-[#181d29] border border-[#282d39] rounded-xl p-6 flex flex-col gap-5">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as keyof typeof CATEGORIES)}
          className="w-full bg-[#1e2333] border border-[#282d39] text-white rounded-md p-3 outline-none focus:border-indigo-500 transition-colors"
        >
          {Object.keys(CATEGORIES).map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button
          onClick={generateUsername}
          className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-medium p-3 rounded-md transition-colors flex items-center justify-center gap-2"
        >
          Generate Username
        </button>

        <div className="w-full bg-[#12161f] border border-[#282d39] text-white rounded-md p-4 text-center font-mono text-lg font-bold tracking-wide">
          {username}
        </div>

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
              Username copied
            </>
          ) : (
            <>
              <Copy size={18} />
              Copy username
            </>
          )}
        </button>
      </div>
    </div>
  );
}
