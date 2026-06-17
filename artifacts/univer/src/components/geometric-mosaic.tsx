import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function GeometricMosaic() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    <div className="absolute inset-0 overflow-hidden bg-zinc-950 flex items-center justify-center p-12">
      <div className="w-full h-full max-w-[800px] max-h-[800px] grid grid-cols-4 grid-rows-4 gap-4 relative">
        {/* Cell 1,1: Circle */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.1 }}
          className="bg-white rounded-full"
        />
        {/* Cell 1,2: Quarter Circle Top Right */}
        <motion.div
          initial={{ opacity: 0, rotate: -90 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.2 }}
          className="bg-zinc-700 rounded-tr-full"
        />
        {/* Cell 1,3: Diamond */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="bg-zinc-500 rotate-45 m-4"
        />
        {/* Cell 1,4: Dot Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="bg-[radial-gradient(circle,rgba(255,255,255,0.2)_2px,transparent_2px)] bg-[size:16px_16px]"
        />

        {/* Cell 2,1: Square */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="bg-zinc-800"
        />
        {/* Cell 2,2: Quarter Circle Bottom Left */}
        <motion.div
          initial={{ opacity: 0, rotate: 90 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 1.1, delay: 0.3 }}
          className="bg-white rounded-bl-full"
        />
        {/* Cell 2,3: Half Circle Top */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="bg-zinc-600 rounded-t-full mt-auto h-1/2 w-full"
        />
        {/* Cell 2,4: Square */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="bg-zinc-400"
        />

        {/* Cell 3,1: Quarter Circle Top Left */}
        <motion.div
          initial={{ opacity: 0, rotate: 180 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 1.3, delay: 0.3 }}
          className="bg-zinc-500 rounded-tl-full"
        />
        {/* Cell 3,2: Dot Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="bg-[radial-gradient(circle,rgba(255,255,255,0.4)_2px,transparent_2px)] bg-[size:20px_20px]"
        />
        {/* Cell 3,3: Circle */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="bg-zinc-800 rounded-full border-4 border-zinc-600"
        />
        {/* Cell 3,4: Quarter Circle Bottom Right */}
        <motion.div
          initial={{ opacity: 0, rotate: -180 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="bg-white rounded-br-full"
        />

        {/* Cell 4,1: Diamond */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="border-4 border-white rotate-45 m-6"
        />
        {/* Cell 4,2: Half Circle Bottom */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="bg-zinc-400 rounded-b-full mb-auto h-1/2 w-full"
        />
        {/* Cell 4,3: Square */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="bg-white"
        />
        {/* Cell 4,4: Circle */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.7 }}
          className="bg-zinc-600 rounded-full flex items-center justify-center"
        >
          <div className="w-1/2 h-1/2 bg-zinc-950 rounded-full" />
        </motion.div>
      </div>
    </div>
  );
}
