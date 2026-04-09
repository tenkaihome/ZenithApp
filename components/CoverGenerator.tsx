"use client";

import { useState, useRef, useEffect } from "react";
import { Download, RefreshCw, Palette, ImageIcon } from "lucide-react";

export function CoverGenerator() {
  const [color1, setColor1] = useState("#4f46e5");
  const [color2, setColor2] = useState("#ec4899");
  const [text, setText] = useState("OmniGen Cover");
  const [direction, setDirection] = useState("to right");
  const [bgMode, setBgMode] = useState<"color" | "image">("color");
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateRandomColor = () => {
    return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  };

  const handleRandomize = () => {
    setColor1(generateRandomColor());
    setColor2(generateRandomColor());
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set high-resolution internal canvas dimensions
    const width = 1513;
    const height = 381;
    canvas.width = width;
    canvas.height = height;

    // Create elegant gradient
    let grd;
    if (direction === "to right") {
      grd = ctx.createLinearGradient(0, 0, width, 0);
    } else if (direction === "to bottom") {
      grd = ctx.createLinearGradient(0, 0, 0, height);
    } else { // to bottom right
      grd = ctx.createLinearGradient(0, 0, width, height);
    }

    grd.addColorStop(0, color1);
    grd.addColorStop(1, color2);

    // Fill background
    const drawContent = (image?: HTMLImageElement) => {
      if (bgMode === "image" && image) {
        const imgRatio = image.width / image.height;
        const canvasRatio = width / height;
        let drawWidth, drawHeight, offsetX, offsetY;

        if (imgRatio > canvasRatio) {
          drawHeight = height;
          drawWidth = image.width * (height / image.height);
          offsetX = (width - drawWidth) / 2;
          offsetY = 0;
        } else {
          drawWidth = width;
          drawHeight = image.height * (width / image.width);
          offsetX = 0;
          offsetY = (height - drawHeight) / 2;
        }
        
        ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
        
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
        for (let i = 0; i < 1500; i += 50) {
          for (let j = 0; j < 400; j += 50) {
            ctx.beginPath();
            ctx.arc(i, j, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw text
      if (text) {
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 96px Inter, system-ui, sans-serif";
        
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 10;
        
        ctx.fillText(text, width / 2, height / 2);
        
        ctx.shadowColor = "transparent";
      }
    };

    if (bgMode === "image" && bgImage) {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => drawContent(img);
      img.src = bgImage;
    } else {
      drawContent();
    }
  }, [color1, color2, text, direction, bgMode, bgImage]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement('a');
    link.href = url;
    const safeText = text.replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'cover';
    const finalFileName = customFileName.trim() || safeText;
    link.download = `${finalFileName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRandomImage = () => {
    const timestamp = new Date().getTime();
    setBgImage(`https://picsum.photos/1513/381?random=${timestamp}`);
  };

  return (
    <div className="flex flex-col gap-6 w-full object-contain">
      <div className="text-left px-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-300">
          Create beautiful gradient cover images (<span className="text-emerald-400 font-mono">1513x381</span>).
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start w-full">
        {/* Configuration */}
        <div className="flex flex-col gap-4 w-full">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-emerald-400 font-bold">{"//"}</span>
            <h3 className="text-xl font-bold text-white">Configuration</h3>
          </div>

          <div className="bg-[#181d29] border border-[#282d39] rounded-xl p-6 flex flex-col gap-5 w-full">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-400 tracking-wider">COVER TEXT</label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter cover title..."
                className="w-full bg-[#1e2333] border border-[#282d39] text-white rounded-md p-3 outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div className="flex bg-[#1e2333] border border-[#282d39] rounded-md p-1 mb-2">
              <button 
                onClick={() => setBgMode("color")}
                className={`flex-1 py-2 text-sm font-medium rounded transition-colors ${bgMode === "color" ? "bg-[#282d39] text-white" : "text-slate-400 hover:text-white"}`}
              >
                Gradient Color
              </button>
              <button 
                onClick={() => {
                  setBgMode("image");
                  if (!bgImage) handleRandomImage();
                }}
                className={`flex-1 py-2 text-sm font-medium rounded transition-colors flex items-center justify-center gap-2 ${bgMode === "image" ? "bg-[#282d39] text-white" : "text-slate-400 hover:text-white"}`}
              >
                 Random Image
              </button>
            </div>

            {bgMode === "color" ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-400 tracking-wider">COLOR 1</label>
                    <div className="flex bg-[#1e2333] border border-[#282d39] rounded-md overflow-hidden focus-within:border-emerald-500 transition-colors">
                      <input
                        type="color"
                        value={color1}
                        onChange={(e) => setColor1(e.target.value)}
                        className="w-12 h-12 p-1 bg-transparent cursor-pointer border-none outline-none"
                      />
                      <input
                        type="text"
                        value={color1}
                        onChange={(e) => setColor1(e.target.value)}
                        className="flex-1 bg-transparent text-white p-3 outline-none uppercase font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-400 tracking-wider">COLOR 2</label>
                    <div className="flex bg-[#1e2333] border border-[#282d39] rounded-md overflow-hidden focus-within:border-emerald-500 transition-colors">
                      <input
                        type="color"
                        value={color2}
                        onChange={(e) => setColor2(e.target.value)}
                        className="w-12 h-12 p-1 bg-transparent cursor-pointer border-none outline-none"
                      />
                      <input
                        type="text"
                        value={color2}
                        onChange={(e) => setColor2(e.target.value)}
                        className="flex-1 bg-transparent text-white p-3 outline-none uppercase font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-400 tracking-wider">GRADIENT DIRECTION</label>
                  <select
                    value={direction}
                    onChange={(e) => setDirection(e.target.value)}
                    className="w-full bg-[#1e2333] border border-[#282d39] text-white rounded-md p-3 outline-none focus:border-emerald-500 transition-colors"
                  >
                    <option value="to right">Left to Right</option>
                    <option value="to bottom right">Top-Left to Bottom-Right</option>
                    <option value="to bottom">Top to Bottom</option>
                  </select>
                </div>

                <button
                  onClick={handleRandomize}
                  className="w-full bg-transparent hover:bg-[#282d39] text-emerald-400 font-medium p-3 rounded-md border border-emerald-500/30 transition-colors flex items-center justify-center gap-2 mt-2"
                >
                  <Palette size={16} />
                  RANDOMIZE COLORS
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-400 tracking-wider">RANDOM IMAGE</label>
                <div className="flex flex-col gap-4 p-5 bg-[#1e2333] border border-[#282d39] rounded-md">
                  <p className="text-sm text-slate-400 text-center">
                    Get a beautiful random photograph from Picsum to use as your cover background.
                  </p>
                  <button
                    onClick={handleRandomImage}
                    className="w-full bg-transparent hover:bg-[#282d39] text-emerald-400 font-medium p-3 rounded-md border border-emerald-500/30 transition-colors flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={16} />
                    GENERATE RANDOM IMAGE
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Result */}
        <div className="flex flex-col gap-4 w-full">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-emerald-400 font-bold">{"//"}</span>
            <h3 className="text-xl font-bold text-white">Preview & Download</h3>
          </div>

          <div className="bg-[#181d29] border border-[#282d39] rounded-xl p-6 flex flex-col gap-5 w-full">
            <div className="flex justify-center bg-[#12161f] rounded-lg border border-[#282d39] overflow-hidden w-full">
               {/* 1513/381 is roughly 3.97 aspect ratio */}
              <canvas 
                ref={canvasRef} 
                className="w-full h-auto aspect-[1513/381] object-cover"
                style={{ width: '100%' }}
              />
            </div>

            <div className="bg-[#12161f] border border-[#282d39] rounded-md p-4">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-slate-400 tracking-wider">DIMENSIONS</span>
                <span className="text-emerald-400 font-mono text-sm font-semibold">1513 x 381</span>
              </div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-slate-400 tracking-wider">FORMAT</span>
                <span className="text-white font-mono text-sm">PNG</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 mb-2">
              <label className="text-xs font-bold text-slate-400 tracking-wider">FILE NAME</label>
              <input
                type="text"
                value={customFileName}
                onChange={(e) => setCustomFileName(e.target.value)}
                placeholder={text.replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'cover'}
                className="w-full bg-[#12161f] border border-[#282d39] text-white rounded-md p-3 outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <button
              onClick={handleDownload}
              className="w-full text-center bg-emerald-500 hover:bg-emerald-600 text-white font-medium p-3 rounded-md transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              <Download size={18} /> DOWNLOAD COVER
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
