"use client";
import { UsernameGenerator } from "@/components/UsernameGenerator";
import { PasswordGenerator } from "@/components/PasswordGenerator";
import { AvatarGenerator } from "@/components/AvatarGenerator";
import { CoverGenerator } from "@/components/CoverGenerator";

export default function Home() {
  return (
    <div className="w-full text-white">
      {/* Hero */}
      <section className="min-h-[60vh] flex flex-col items-center justify-center border-b border-lime-500/20">
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-lime-400 drop-shadow-2xl text-center px-4">ZenithApp</h1>
        <p className="mt-8 text-xl font-medium tracking-widest uppercase text-slate-400">Scroll to Explore</p>
      </section>

      <section className="min-h-screen flex items-center justify-center p-4 md:p-8 py-20 border-b border-lime-500/20">
        <div className="w-full max-w-[1400px]">
          <h2 className="text-5xl font-bold mb-16 border-l-8 pl-6 border-lime-500">Username Engine</h2>
          <UsernameGenerator />
        </div>
      </section>

      <section className="min-h-screen flex items-center justify-center p-4 md:p-8 py-20 border-b border-lime-500/20 bg-black/20">
        <div className="w-full max-w-[1400px]">
          <h2 className="text-5xl font-bold mb-16 border-l-8 pl-6 border-lime-500">Password Vault</h2>
          <PasswordGenerator />
        </div>
      </section>

      <section className="min-h-screen flex items-center justify-center p-4 md:p-8 py-20 border-b border-lime-500/20">
        <div className="w-full max-w-[1600px]">
          <h2 className="text-5xl font-bold mb-16 border-l-8 pl-6 border-lime-500">Avatar Station</h2>
          <AvatarGenerator />
        </div>
      </section>

      <section className="min-h-screen flex items-center justify-center p-4 md:p-8 py-20 bg-black/40">
        <div className="w-full max-w-[1600px]">
          <h2 className="text-5xl font-bold mb-16 border-l-8 pl-6 border-lime-500">Cover Masterpiece</h2>
          <CoverGenerator />
        </div>
      </section>
    </div>
  );
}