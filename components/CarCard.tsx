'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Car, IndianRupee, ChevronRight, Star } from 'lucide-react';
import Image from 'next/image';

interface CarProps {
  car: {
    model: string;
    type: string;
    price: number;
    description: string;
    image: string;
  };
}

export const CarCard = ({ car }: CarProps) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden flex flex-col group"
    >
      <div className="relative h-48 w-full overflow-hidden">
        <Image
          src={car.image || `https://picsum.photos/seed/${car.model}/400/300`}
          alt={car.model}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4 bg-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">
          {car.type}
        </div>
        <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-md text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1 shadow-lg">
          <Star className="w-3 h-3 text-orange-500 fill-orange-500" />
          4.8 / 5.0
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-gray-900 font-bold text-xl leading-tight group-hover:text-orange-500 transition-colors">{car.model}</h3>
          <div className="flex items-center gap-0.5 text-orange-500">
            <IndianRupee className="w-4 h-4" />
            <span className="text-lg font-bold tracking-tighter">{(car.price / 100000).toFixed(1)}L*</span>
          </div>
        </div>
        
        <p className="text-gray-500 text-sm mb-6 line-clamp-2 leading-relaxed">
          {car.description}
        </p>

        <div className="mt-auto flex gap-2">
          <button className="flex-1 bg-black text-white text-xs font-bold py-3 rounded-xl hover:bg-orange-600 transition-all flex items-center justify-center gap-2 group/btn shadow-lg shadow-black/10">
            View Details
            <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
          </button>
          <button className="w-12 h-12 bg-gray-100 text-gray-800 rounded-xl hover:bg-orange-500 hover:text-white transition-all flex items-center justify-center shadow-lg shadow-black/5">
            <Car className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
