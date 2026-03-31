'use client';

import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '@/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Calendar, Phone, Mail, MapPin, TrendingUp, ArrowRight, LogIn, LogOut, ShieldAlert, Loader2, Sparkles, Wallet, X, Car } from 'lucide-react';
import { format } from 'date-fns';

export const AdminDashboard = () => {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [leads, setLeads] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [filter, setFilter] = useState<'All' | 'Hot' | 'Warm' | 'Cold'>('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const leadsQuery = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
    const unsubscribeLeads = onSnapshot(leadsQuery, (snapshot) => {
      setLeads(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (err) => {
      setError("Permission Denied: You must be an admin to view leads.");
      handleFirestoreError(err, OperationType.GET, 'leads');
    });

    const bookingsQuery = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    const unsubscribeBookings = onSnapshot(bookingsQuery, (snapshot) => {
      setBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => { unsubscribeLeads(); unsubscribeBookings(); };
  }, [user]);

  const handleLogin = async () => {
    try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (err) { console.error(err); }
  };
  const handleLogout = () => signOut(auth);

  if (authLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>;
  if (!user) return (
    <div className="flex flex-col items-center justify-center p-12 bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] max-w-md mx-auto text-center border border-gray-100">
      <ShieldAlert className="text-gray-300 w-16 h-16 mb-4" />
      <h2 className="text-2xl font-bold mb-2">Admin Portal</h2>
      <p className="text-gray-500 text-sm mb-8">Sign in with your authorized credentials.</p>
      <button onClick={handleLogin} className="w-full bg-black text-white font-bold py-4 rounded-2xl hover:bg-orange-500 transition-all flex items-center justify-center gap-2 shadow-xl shadow-black/10">
        <LogIn className="w-4 h-4" /> Continue with Google
      </button>
    </div>
  );

  const filteredLeads = filter === 'All' ? leads : leads.filter(l => l.status === filter);
  const stats = {
    total: leads.length,
    hot: leads.filter(l => l.status === 'Hot').length,
    bookings: bookings.length,
    rate: leads.length ? Math.round((leads.filter(l => l.status === 'Hot').length / leads.length) * 100) : 0
  };

  return (
    <div className="min-h-screen pb-12 relative">
      {/* Detail Modal Overlay */}
      <AnimatePresence>
        {selectedLead && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setSelectedLead(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl overflow-hidden"
            >
              <div className="bg-gradient-to-r from-gray-900 to-black p-8 relative">
                <button onClick={() => setSelectedLead(null)} className="absolute top-6 right-6 w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all">
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-tr from-orange-500 to-orange-400 rounded-2xl flex items-center justify-center shadow-lg text-white font-bold text-2xl uppercase">
                    {selectedLead.name?.[0]}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white tracking-tight">{selectedLead.name}</h3>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className={`px-3 py-1 rounded-full text-[10px] uppercase font-black tracking-widest ${selectedLead.status === 'Hot' ? 'bg-orange-500 text-white' : selectedLead.status === 'Warm' ? 'bg-yellow-500 text-white' : 'bg-blue-500 text-white'}`}>
                        {selectedLead.status} LEAD
                      </span>
                      <span className="text-gray-400 text-xs flex items-center gap-1 font-medium"><MapPin className="w-3 h-3" /> {selectedLead.city}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-8 grid grid-cols-2 gap-8 bg-gray-50/50">
                <div className="space-y-6">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Contact Details</p>
                    <div className="flex items-center gap-2 text-gray-900 font-medium mb-1"><Mail className="w-4 h-4 text-orange-500" /> {selectedLead.email}</div>
                    <div className="flex items-center gap-2 text-gray-900 font-medium"><Phone className="w-4 h-4 text-orange-500" /> {selectedLead.phone}</div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Lead Score</p>
                    <div className="flex items-center gap-3">
                      <div className="text-3xl font-black text-gray-900">{selectedLead.score}</div>
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-orange-400 to-orange-600" style={{ width: `${selectedLead.score}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Vehicle Match</p>
                    <p className="font-bold text-gray-900 text-lg flex items-center gap-2"><Car className="w-4 h-4 text-gray-400" /> {selectedLead.interest}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Budget</p>
                    <p className="font-bold text-gray-900 flex items-center gap-2"><Wallet className="w-4 h-4 text-gray-400" /> {selectedLead.budget}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Primary Purpose</p>
                    <p className="font-semibold text-gray-600 bg-gray-50 inline-block px-3 py-1 rounded-lg text-sm mt-1">{selectedLead.purpose}</p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-white border-t border-gray-100 flex gap-2">
                <button className="flex-1 bg-black text-white font-bold py-3 rounded-xl hover:bg-orange-500 transition-colors">Call Customer</button>
                <button className="flex-1 bg-white border-2 border-gray-100 text-gray-900 font-bold py-3 rounded-xl hover:border-black transition-all">Send Email</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center bg-white/80 backdrop-blur-xl p-4 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4 px-4">
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Overview</h1>
            <div className="h-6 w-px bg-gray-200" />
            <button onClick={handleLogout} className="text-xs font-bold text-gray-500 hover:text-red-500 transition-colors uppercase tracking-widest">Sign Out</button>
          </div>
          <div className="flex gap-1 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
            {['All', 'Hot', 'Warm', 'Cold'].map(f => (
              <button key={f} onClick={() => setFilter(f as any)} className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${filter === f ? 'bg-white text-black shadow-sm border border-gray-200' : 'text-gray-400 hover:text-gray-900'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'Total Prospects', value: stats.total, icon: Users, color: 'from-gray-900 to-black' },
            { label: 'Hot Pipeline', value: stats.hot, icon: TrendingUp, color: 'from-orange-500 to-red-500' },
            { label: 'Test Drives', value: stats.bookings, icon: Calendar, color: 'from-gray-900 to-black' },
            { label: 'Conversion Rate', value: `${stats.rate}%`, icon: Sparkles, color: 'from-orange-500 to-orange-400' }
          ].map((stat, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} className="bg-white p-6 rounded-[2rem] shadow-lg border border-gray-100 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-tr ${stat.color} opacity-5 rounded-bl-full transition-all duration-500 group-hover:scale-150`} />
              <div className="flex flex-col gap-4">
                <div className={`w-14 h-14 bg-gradient-to-tr ${stat.color} rounded-2xl flex items-center justify-center shadow-lg`}>
                  <stat.icon className="text-white w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-4xl font-black text-gray-900 tracking-tighter mb-1">{stat.value}</h3>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden flex flex-col h-[600px]">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-orange-500" /> Active Leads
              </h2>
              <span className="text-[10px] uppercase tracking-widest font-bold bg-white px-3 py-1 rounded-full border border-gray-200">
                {filteredLeads.length} Matches
              </span>
            </div>
            <div className="overflow-y-auto flex-1 p-2">
              <AnimatePresence>
                {filteredLeads.map((lead) => (
                  <motion.div key={lead.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedLead(lead)} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl cursor-pointer transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white shadow-sm ${lead.status==='Hot' ? 'bg-gradient-to-tr from-orange-500 to-orange-400' : 'bg-gradient-to-tr from-gray-800 to-black'}`}>
                        {lead.name?.[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 group-hover:text-orange-500 transition-colors">{lead.name}</h4>
                        <div className="text-xs font-medium text-gray-400 flex items-center gap-2 mt-0.5">
                          <Car className="w-3 h-3" /> {lead.interest}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right hidden sm:block">
                        <div className="text-xs font-bold text-gray-900">{lead.score} / 100</div>
                        <div className="text-[10px] uppercase tracking-widest text-gray-400 mt-0.5">Matching Score</div>
                      </div>
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${lead.status === 'Hot' ? 'bg-orange-50 text-orange-600 border-orange-100' : lead.status === 'Warm' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                        {lead.status}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-tr from-gray-900 to-black p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500 opacity-20 blur-[50px] rounded-full" />
              <h3 className="text-white font-bold text-xl mb-3 tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-400" /> AI Sales Assist
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-6 font-medium">
                Your top-performing segment this week is <span className="text-white">SUVs under 20L</span>. You have {stats.hot} high-intent customers waiting for contact.
              </p>
              <button className="w-full bg-white text-black font-bold py-3.5 rounded-xl hover:bg-orange-500 hover:text-white transition-all text-xs uppercase tracking-widest">
                Auto-Dispatch Emails
              </button>
            </div>
            
            <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-gray-100 h-[320px] flex flex-col">
              <h3 className="text-gray-900 font-bold text-lg mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-500" /> Upcoming Drives
              </h3>
              <div className="space-y-3 overflow-y-auto flex-1 pr-2">
                {bookings.slice(0, 5).map((booking) => (
                  <div key={booking.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="w-10 h-10 bg-white rounded-lg flex flex-col items-center justify-center shadow-sm shrink-0 border border-gray-100">
                      <span className="text-[8px] uppercase font-bold text-gray-400">{format(new Date(booking.date), 'MMM')}</span>
                      <span className="text-sm font-black text-gray-900 leading-none">{format(new Date(booking.date), 'dd')}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-gray-900 truncate">{booking.carModel}</div>
                      <div className="text-[10px] text-gray-400 font-medium">{booking.time} • {booking.status}</div>
                    </div>
                    <button className="w-8 h-8 hover:bg-black hover:text-white rounded-lg flex items-center justify-center text-gray-400 transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
