import { motion, AnimatePresence } from "motion/react";
import { useGameStore } from "../store";
import { Battery, Sword, Shield } from "lucide-react";

export const HUD = () => {
  const { 
    flashlightBattery, 
    activeWeapon, 
    isJumpscare, 
    generatorOn,
    dialogue,
    quests
  } = useGameStore();

  return (
    <div className="fixed inset-0 pointer-events-none select-none font-serif text-neutral-300 overflow-hidden">
      {/* Cinematic Overlays */}
      <div className="absolute inset-0 vignette z-10" />
      <div className="absolute inset-0 noise z-20" />

      {/* Jumpscare Overlay */}
      <AnimatePresence>
        {isJumpscare && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black"
          >
             <div className="absolute inset-0 bg-red-950/20 animate-pulse" />
             <div className="text-red-700 text-[12rem] font-bold tracking-tighter italic opacity-80">STOP</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Radio Dialogue */}
      <AnimatePresence>
        {dialogue && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute bottom-32 left-10 max-w-sm z-30 pointer-events-auto"
          >
            <div className="bg-neutral-950/80 border border-neutral-800 p-4 relative">
               <div className="absolute -top-3 left-4 bg-orange-900/80 px-2 py-0.5 text-[8px] uppercase tracking-widest text-white">Incoming Transmission</div>
               <div className="text-[10px] text-neutral-500 uppercase tracking-widest mb-1 italic">Sender: {dialogue.sender}</div>
               <div className="text-sm text-neutral-200 leading-relaxed italic">"{dialogue.text}"</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quest Board */}
      <div className="absolute top-32 left-10 space-y-2 z-30 opacity-60 hover:opacity-100 transition-opacity">
        <span className="text-[9px] uppercase tracking-widest text-neutral-500 font-bold">Active Quests</span>
        {quests.map(quest => (
          <div key={quest.id} className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${quest.isCompleted ? 'bg-green-600' : 'bg-neutral-800 border border-neutral-600'}`} />
            <span className={`text-xs ${quest.isCompleted ? 'line-through text-neutral-600' : 'text-neutral-400'}`}>{quest.title}</span>
          </div>
        ))}
      </div>

      {/* TOP RIGHT: Status */}
      <div className="absolute top-10 right-10 flex flex-col items-end space-y-6 z-30">
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-widest text-neutral-500 mb-1 font-sans font-bold">Flashlight [F]</span>
          <div className="w-32 h-1 bg-neutral-900 border border-neutral-800 flex overflow-hidden">
            <motion.div 
              className={`h-full shadow-[0_0_5px_rgba(194,65,12,0.5)] ${flashlightBattery < 0.2 ? 'bg-red-700' : 'bg-orange-700'}`}
              animate={{ width: `${flashlightBattery * 100}%` }}
              transition={{ type: 'spring', damping: 20 }}
            />
          </div>
          {flashlightBattery < 0.2 && (
            <span className="text-[9px] text-red-900 mt-1 uppercase animate-pulse">Battery Critical</span>
          )}
        </div>
      </div>

      {/* BOTTOM LEFT: Vitals & Weapon */}
      <div className="absolute bottom-10 left-10 flex items-end space-x-8 z-30">
        {/* Health / Vitality (Decorative for atmosphere) */}
        <div className="relative">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle cx="48" cy="48" r="40" stroke="currentColor" stroke-width="1.5" fill="transparent" className="text-neutral-900" />
            <circle 
              cx="48" cy="48" r="40" 
              stroke="currentColor" 
              stroke-width="1.5" 
              fill="transparent" 
              stroke-dasharray="251.2" 
              stroke-dashoffset="62.8" 
              className="text-red-900 opacity-60" 
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center translate-y-1">
            <span className="text-[8px] text-red-700 font-sans font-bold uppercase tracking-widest">Vital</span>
            <span className="text-xl text-neutral-300">75%</span>
          </div>
        </div>

        {/* Weapon Toggle UI */}
        <div className="flex space-x-2">
          <div className={`w-16 h-16 border flex flex-col items-center justify-center transition-all duration-500 ${activeWeapon === 'knife' ? 'border-white/20 bg-neutral-800' : 'border-neutral-800 bg-neutral-950/50'}`}>
             <div className={`w-10 h-[1px] -rotate-45 mb-2 ${activeWeapon === 'knife' ? 'bg-neutral-300' : 'bg-neutral-700'}`}></div>
             <span className={`text-[9px] uppercase tracking-tighter ${activeWeapon === 'knife' ? 'text-white' : 'text-neutral-600'}`}>Knife</span>
          </div>
          <div className={`w-16 h-16 border flex flex-col items-center justify-center relative transition-all duration-500 ${activeWeapon === 'axe' ? 'border-white/20 bg-neutral-800' : 'border-neutral-800 bg-neutral-950/50'}`}>
             <div className={`w-6 h-8 border-t-2 border-l-2 rounded-tr-xl mb-1 ${activeWeapon === 'axe' ? 'border-neutral-300' : 'border-neutral-700'}`}></div>
             <span className={`text-[9px] uppercase tracking-tighter ${activeWeapon === 'axe' ? 'text-white' : 'text-neutral-600'}`}>Axe</span>
             <div className="absolute -top-1 -right-1 bg-red-900/80 text-white text-[8px] font-sans font-bold px-1.5 py-0.5">V</div>
          </div>
        </div>
      </div>

      {/* BOTTOM RIGHT: Location */}
      <div className="absolute bottom-10 right-10 text-right z-30">
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-widest text-neutral-600 font-sans font-bold">Current Location</span>
          <span className="text-xl italic text-neutral-400">
            {generatorOn ? "Shadowside Estate" : "Ground Floor Hallway"}
          </span>
        </div>
        <div className="mt-4 opacity-40">
          <div className="grid grid-cols-3 gap-1">
            <div className="w-6 h-6 bg-neutral-900 border border-neutral-800/20"></div>
            <div className="w-6 h-6 bg-neutral-900 border border-neutral-800/20"></div>
            <div className="w-6 h-6 border border-neutral-700/30"></div>
            <div className="w-6 h-6 bg-neutral-900 border border-neutral-800/20"></div>
            <div className="w-6 h-6 bg-white/20 border border-white/10"></div>
            <div className="w-6 h-6 bg-neutral-900 border border-neutral-800/20"></div>
            <div className="w-6 h-6 border border-neutral-700/30"></div>
            <div className="w-6 h-6 bg-neutral-900 border border-neutral-800/20"></div>
            <div className="w-6 h-6 bg-neutral-900 border border-neutral-800/20"></div>
          </div>
        </div>
      </div>

      {/* CENTER: Crosshair */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30">
        <div className="w-1 h-1 bg-white/30 rounded-full"></div>
      </div>

      {/* Interactions (Contextual) */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 text-center group z-30">
        <p className="text-[10px] tracking-[0.4em] text-neutral-600 uppercase animate-pulse">
          {generatorOn ? "The shadows grow restless..." : "Something is watching from the dark..."}
        </p>
      </div>
    </div>
  );
};
