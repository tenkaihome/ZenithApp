"use client";

import { X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

interface DonateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DonateModal({ isOpen, onClose }: DonateModalProps) {
  if (!isOpen) return null;

  const donationLink = "https://www.buymeacoffee.com/yourusername"; // User can change this later

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-slate-100">
      <div className="relative w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-white transition-colors"
          title="Close"
        >
          <X size={24} />
        </button>
        
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold text-white">Buy me a coffee ☕</h2>
            <p className="text-sm text-slate-400">
              Scan the QR code below or click the link to support my work!
            </p>
          </div>

          <div className="rounded-xl bg-white p-4 shadow-inner">
            <QRCodeSVG value={donationLink} size={200} />
          </div>

          <a
            href={donationLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full rounded-lg bg-[#FFDD00] px-4 py-3 font-semibold text-black transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-[#FFDD00]/20 flex items-center justify-center gap-2"
          >
            Go to donation page
          </a>
        </div>
      </div>
    </div>
  );
}
