import React from 'react';
import { motion } from 'motion/react';
import { LoaderType } from '../../types';

interface LoadingScreensProps {
  type?: LoaderType;
  message?: string;
}

export const LoadingScreens: React.FC<LoadingScreensProps> = ({ type = 'orbit', message = 'Loading CoinAstra...' }) => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070B14] text-white">
      {type === 'orbit' && (
        <div className="relative flex items-center justify-center w-32 h-32">
          {/* Outer Orbit Ring */}
          <motion.div
            className="absolute inset-0 border-2 border-amber-500/30 border-t-amber-400 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />
          {/* Inner Counter Ring */}
          <motion.div
            className="absolute w-24 h-24 border-2 border-cyan-500/30 border-b-cyan-400 rounded-full"
            animate={{ rotate: -360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          />
          {/* Bitcoin Center Pulse */}
          <motion.div
            className="flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-amber-600 to-amber-400 text-black font-extrabold text-xl rounded-full shadow-[0_0_25px_rgba(245,158,11,0.5)]"
            animate={{ scale: [0.9, 1.1, 0.9] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            ₿
          </motion.div>
        </div>
      )}

      {type === 'nodes' && (
        <div className="relative flex items-center justify-center w-32 h-32">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            {/* Connecting Lines */}
            <motion.line x1="20" y1="20" x2="80" y2="20" stroke="#3B82F6" strokeWidth="2" strokeDasharray="5 5" animate={{ strokeDashoffset: [0, -20] }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
            <motion.line x1="80" y1="20" x2="50" y2="80" stroke="#3B82F6" strokeWidth="2" strokeDasharray="5 5" animate={{ strokeDashoffset: [0, -20] }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
            <motion.line x1="50" y1="80" x2="20" y2="20" stroke="#3B82F6" strokeWidth="2" strokeDasharray="5 5" animate={{ strokeDashoffset: [0, -20] }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
            {/* Nodes */}
            <circle cx="20" cy="20" r="8" fill="#F59E0B" className="shadow-lg shadow-amber-500" />
            <circle cx="80" cy="20" r="8" fill="#3B82F6" className="shadow-lg shadow-blue-500" />
            <circle cx="50" cy="80" r="8" fill="#10B981" className="shadow-lg shadow-emerald-500" />
          </svg>
        </div>
      )}

      {type === 'ring' && (
        <div className="relative flex items-center justify-center w-28 h-28">
          <motion.div
            className="w-full h-full rounded-full border-4 border-transparent border-t-amber-400 border-r-blue-500 border-b-cyan-400"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <span className="absolute font-black text-amber-400 tracking-wider text-xs">ASTRA</span>
        </div>
      )}

      {type === 'blockchain' && (
        <div className="flex items-center gap-2">
          {[0, 1, 2, 3].map((idx) => (
            <motion.div
              key={idx}
              className="w-8 h-10 bg-gradient-to-b from-[#1E293B] to-[#0F172A] border border-amber-500/40 rounded flex items-center justify-center shadow-lg"
              animate={{ y: [-8, 8, -8], borderColor: ['rgba(245,158,11,0.3)', 'rgba(59,130,246,0.8)', 'rgba(245,158,11,0.3)'] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: idx * 0.2 }}
            >
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            </motion.div>
          ))}
        </div>
      )}

      {type === 'geometric' && (
        <div className="relative flex items-center justify-center w-28 h-28">
          <motion.div
            className="absolute w-20 h-20 border-2 border-amber-400/80"
            animate={{ rotate: [0, 90, 180, 270, 360], borderRadius: ['0%', '50%', '0%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute w-12 h-12 border-2 border-blue-500/80"
            animate={{ rotate: [360, 270, 180, 90, 0], borderRadius: ['50%', '0%', '50%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      )}

      {type === 'minimal' && (
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-1 bg-gradient-to-r from-amber-500 via-blue-500 to-cyan-400 rounded-full animate-pulse" />
          <motion.div
            className="text-lg font-bold tracking-widest text-amber-400 uppercase"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            CoinAstra
          </motion.div>
        </div>
      )}

      <p className="mt-6 text-sm font-medium tracking-wide text-gray-400 uppercase">{message}</p>
    </div>
  );
};
