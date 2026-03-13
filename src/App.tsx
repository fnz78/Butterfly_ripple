/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import ButterflyCanvas from './components/ButterflyCanvas';

export default function App() {
  return (
    <div className="relative w-full h-screen bg-[#050508] overflow-hidden selection:bg-purple-500/30">
      {/* Background Gradient Mesh (Subtle) */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(20,20,30,1)_0%,_rgba(5,5,8,1)_100%)]" />
      
      {/* Canvas Layer */}
      <ButterflyCanvas />
      
      {/* Vignette Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.6)_100%)]" />

      {/* Optional minimal overlay hint */}
      <div className="absolute bottom-12 left-0 right-0 text-center pointer-events-none opacity-30 animate-pulse">
        <p className="text-white/40 font-light text-xs tracking-[0.3em] uppercase font-mono">Touch to awaken</p>
      </div>
    </div>
  );
}


