'use client';

import React, { useState, useEffect } from 'react';
import { Calculator, IndianRupee, PieChart } from 'lucide-react';
import { motion } from 'motion/react';

export const EMICalculator = () => {
  const [price, setPrice] = useState(1500000);
  const [downPayment, setDownPayment] = useState(300000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenure, setTenure] = useState(60); // in months
  const principal = price - downPayment;
  const monthlyRate = interestRate / (12 * 100);
  const emi = Math.round((principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) / (Math.pow(1 + monthlyRate, tenure) - 1));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 w-full max-w-md mx-auto"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
          <Calculator className="text-white w-5 h-5" />
        </div>
        <div>
          <h3 className="text-gray-900 font-bold text-lg leading-tight">EMI Calculator</h3>
          <p className="text-orange-500 text-[10px] font-mono uppercase tracking-widest">Plan your purchase</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block mb-2">Car Price (₹)</label>
          <input
            type="range"
            min="500000"
            max="5000000"
            step="50000"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
          <div className="flex justify-between mt-2">
            <span className="text-xs font-mono text-gray-400">₹5L</span>
            <span className="text-sm font-bold text-gray-900">₹{price.toLocaleString()}</span>
            <span className="text-xs font-mono text-gray-400">₹50L</span>
          </div>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block mb-2">Down Payment (₹)</label>
          <input
            type="range"
            min="0"
            max={price * 0.8}
            step="10000"
            value={downPayment}
            onChange={(e) => setDownPayment(Number(e.target.value))}
            className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
          <div className="flex justify-between mt-2">
            <span className="text-xs font-mono text-gray-400">₹0</span>
            <span className="text-sm font-bold text-gray-900">₹{downPayment.toLocaleString()}</span>
            <span className="text-xs font-mono text-gray-400">₹{(price * 0.8).toLocaleString()}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block mb-2">Interest Rate (%)</label>
            <input
              type="number"
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="w-full bg-gray-50 border border-gray-100 rounded-lg p-2 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block mb-2">Tenure (Months)</label>
            <select
              value={tenure}
              onChange={(e) => setTenure(Number(e.target.value))}
              className="w-full bg-gray-50 border border-gray-100 rounded-lg p-2 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value={12}>12 Months</option>
              <option value={24}>24 Months</option>
              <option value={36}>36 Months</option>
              <option value={48}>48 Months</option>
              <option value={60}>60 Months</option>
              <option value={72}>72 Months</option>
              <option value={84}>84 Months</option>
            </select>
          </div>
        </div>

        <div className="bg-black p-6 rounded-2xl text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 opacity-10">
            <PieChart className="text-white w-20 h-20" />
          </div>
          <p className="text-orange-500 text-[10px] font-mono uppercase tracking-widest mb-1">Estimated Monthly EMI</p>
          <div className="flex items-center justify-center gap-1">
            <IndianRupee className="text-white w-6 h-6" />
            <span className="text-white text-4xl font-bold tracking-tighter">
              {emi.toLocaleString()}
            </span>
          </div>
          <p className="text-gray-500 text-[10px] mt-2 font-mono italic">*T&C Apply. Subject to bank approval.</p>
        </div>
      </div>
    </motion.div>
  );
};
