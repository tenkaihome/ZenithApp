"use client";

import { useState } from "react";
import { Copy, RefreshCw, Download, Check } from "lucide-react";
import Image from "next/image";

const STYLES = [
  { value: "adventurer", label: "Adventurer" },
  { value: "avataaars", label: "Avataaars" },
  { value: "bottts", label: "Bottts" },
  { value: "identicon", label: "Identicon" },
  { value: "miniavs", label: "Miniavs" },
  { value: "micah", label: "Micah" },
  { value: "pixel-art", label: "Pixel Art" },
];

export function AvatarGenerator() {
  const [style, setStyle] = useState("adventurer");
  const [seed, setSeed] = useState("omnigen");
  const [copiedSeed, setCopiedSeed] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [customFileName, setCustomFileName] = useState("");

  // Format: https://api.dicebear.com/9.x/adventurer/svg?seed=j2team
  const apiUrl = `https://api.dicebear.com/9.x/${style}/svg?seed=${seed}`;
  
  const generateRandom = () => {
    const randomSeed = Math.random().toString(36).substring(2, 10);
    setSeed(randomSeed);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSeed(true);
    setTimeout(() => setCopiedSeed(false), 2000);
  };

  const handleDownload = async (format: 'svg' | 'png') => {
    try {
      setIsDownloading(true);
      const url = format === 'png' ? apiUrl.replace('/svg', '/png') : apiUrl;
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      const finalFileName = customFileName.trim() || `avatar-${seed}`;
      link.download = `${finalFileName}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Error downloading image:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  const currentStyleLabel = STYLES.find(s => s.value === style)?.label || style;

  return (
    <div className="flex flex-col gap-6">
      <div className="text-left px-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-300">
          Generate random avatars from <span className="text-sky-500">DiceBear</span> with various styles.
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left Side: Cấu hình */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-indigo-500 font-bold">{"//"}</span>
            <h3 className="text-xl font-bold text-white">Configuration</h3>
          </div>

          <div className="bg-[#181d29] border border-[#282d39] rounded-xl p-6 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-400 tracking-wider">STYLE</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full bg-[#1e2333] border border-[#282d39] text-white rounded-md p-3 outline-none focus:border-indigo-500 transition-colors"
              >
                {STYLES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-400 tracking-wider">SEED</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={seed}
                  onChange={(e) => setSeed(e.target.value)}
                  className="flex-1 bg-[#1e2333] border border-[#282d39] text-white rounded-md p-3 outline-none focus:border-indigo-500 transition-colors"
                />
                <button
                  onClick={() => {/* no-op or re-render */}}
                  className="bg-[#2a3040] hover:bg-[#343b4e] text-white px-4 rounded-md font-medium text-sm transition-colors border border-[#3b4359]"
                >
                  Apply
                </button>
              </div>
              <p className="text-xs text-slate-500">Press Enter or "Apply" to generate with this seed.</p>
            </div>

            <button
              onClick={generateRandom}
              className="w-full bg-transparent hover:bg-[#282d39] text-indigo-500 font-medium p-3 rounded-md border border-indigo-500/30 transition-colors flex items-center justify-center gap-2 mt-2"
            >
              <RefreshCw size={16} />
              RANDOMIZE
            </button>

            <div className="bg-[#12161f] border border-[#282d39] rounded-md p-4 mt-2">
              <p className="text-xs font-bold text-slate-400 tracking-wider mb-2">API URL</p>
              <p className="text-[#e2b02e] text-xs font-mono break-all">{apiUrl}</p>
            </div>
          </div>
        </div>

        {/* Right Side: Kết quả */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-indigo-500 font-bold">{"//"}</span>
            <h3 className="text-xl font-bold text-white">Result</h3>
          </div>

          <div className="bg-[#181d29] border border-[#282d39] rounded-xl p-6 flex flex-col gap-5">
            <div className="flex justify-center p-8 bg-[#12161f] rounded-lg border border-[#282d39]">
              <div className="w-48 h-48 bg-[#0a0c10] rounded-lg border border-[#282d39] overflow-hidden flex items-center justify-center">
                <img 
                  src={apiUrl} 
                  alt="Generated Avatar" 
                  className="w-full h-full object-contain p-2"
                />
              </div>
            </div>

            <div className="flex items-center justify-between bg-[#12161f] border border-[#282d39] rounded-md p-3">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 tracking-wider">CURRENT SEED</span>
                <span className="text-white font-mono text-sm">{seed}</span>
              </div>
              <button 
                onClick={() => copyToClipboard(seed)}
                className={`text-xs font-medium bg-transparent rounded px-3 py-1.5 transition-colors flex items-center gap-1 border ${
                  copiedSeed
                    ? "text-green-400 border-green-500/30 bg-green-500/10"
                    : "text-slate-300 hover:text-white border-[#282d39]"
                }`}
              >
                {copiedSeed ? (
                  <>
                    <Check size={12} />
                    COPIED
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    COPY
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-4 text-sm mt-2">
              <span className="text-slate-400 font-bold text-xs tracking-wider">STYLE:</span>
              <span className="text-indigo-500 bg-indigo-500/10 px-2 py-1 rounded font-mono border border-indigo-500/20">
                {style}
              </span>
            </div>

            <div className="flex flex-col gap-2 mt-2">
              <label className="text-xs font-bold text-slate-400 tracking-wider">FILE NAME</label>
              <input
                type="text"
                value={customFileName}
                onChange={(e) => setCustomFileName(e.target.value)}
                placeholder={`avatar-${seed}`}
                className="w-full bg-[#12161f] border border-[#282d39] text-white rounded-md p-3 outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <button
                onClick={() => handleDownload('png')}
                disabled={isDownloading}
                className="text-center bg-[#2a3040] hover:bg-[#343b4e] text-white font-medium p-3 rounded-md border border-[#3b4359] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Download size={16} /> PNG
              </button>
              <button
                onClick={() => handleDownload('svg')}
                disabled={isDownloading}
                className="text-center bg-[#2a3040] hover:bg-[#343b4e] text-white font-medium p-3 rounded-md border border-[#3b4359] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Download size={16} /> SVG
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
