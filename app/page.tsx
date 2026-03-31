'use client';

import React, { useState } from 'react';
import { Chatbot, AdminDashboard } from '@/components';
import { LayoutDashboard, MessageSquare, Car, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Home() {
  const [view, setView] = useState<'user' | 'admin'>('user');

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Premium Automotive Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-gray-100">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?q=80&w=2560&auto=format&fit=crop')] bg-cover bg-right bg-no-repeat opacity-50 grayscale scale-105" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/70 to-white" />
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-orange-500/15 blur-[120px] rounded-full mix-blend-multiply" />
        <div className="absolute bottom-[10%] left-[-20%] w-[50%] h-[50%] bg-black/10 blur-[120px] rounded-full items-end" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-white/80 backdrop-blur-xl border border-gray-100 p-1.5 rounded-2xl shadow-2xl flex items-center gap-1">
        <button
          onClick={() => setView('user')}
          className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${
            view === 'user' ? 'bg-black text-white shadow-lg' : 'text-gray-400 hover:text-black'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Customer Funnel
        </button>
        <button
          onClick={() => setView('admin')}
          className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${
            view === 'admin' ? 'bg-black text-white shadow-lg' : 'text-gray-400 hover:text-black'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          Admin Dashboard
        </button>
      </nav>

      {/* Content */}
      <div className="pt-28 pb-12 px-6">
        <AnimatePresence mode="wait">
          {view === 'user' ? (
            <motion.div
              key="user"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl mx-auto space-y-12"
            >
              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-600 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4">
                  <Car className="w-3 h-3" />
                  Next-Gen Automobile Sales
                </div>
                <h1 className="text-6xl font-black text-gray-900 tracking-tighter leading-[0.9]">
                  FIND YOUR <span className="text-orange-500">PERFECT</span> DRIVE.
                </h1>
                <p className="text-gray-400 max-w-lg mx-auto text-sm leading-relaxed font-medium">
                  Experience the future of car buying with our AI-powered sales funnel. Personalized recommendations, instant EMI calculations, and seamless test drive scheduling.
                </p>
              </div>

              <Chatbot />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto pt-12">
                {[
                  { title: 'AI Recommendations', desc: 'Personalized car suggestions based on your lifestyle.', icon: MessageSquare },
                  { title: 'Smart Financing', desc: 'Instant EMI calculations with real-time interest rates.', icon: LayoutDashboard },
                  { title: 'Easy Scheduling', desc: 'Book test drives at your nearest dealer in seconds.', icon: Car }
                ].map((feature, idx) => (
                  <div key={idx} className="text-center space-y-3 p-6 rounded-3xl bg-white border border-gray-50 shadow-xl shadow-black/5">
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto text-orange-500">
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-gray-900 text-sm">{feature.title}</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <div className="max-w-7xl mx-auto mb-8 px-8 flex items-center gap-2 text-[10px] font-bold text-orange-500 uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4" /> Secure Admin Access
              </div>
              <AdminDashboard />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-100 mt-20">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Car className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tighter">AutoFlow</span>
          </div>
          <div className="flex gap-8 text-[10px] uppercase tracking-widest font-bold text-gray-400">
            <a href="#" className="hover:text-orange-500 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-orange-500 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-orange-500 transition-colors">Dealer Network</a>
          </div>
          <div className="text-[10px] text-gray-400 font-mono">
            © 2026 AUTOFLOW AI. ALL RIGHTS RESERVED.
          </div>
        </div>
      </footer>
    </main>
  );
}
