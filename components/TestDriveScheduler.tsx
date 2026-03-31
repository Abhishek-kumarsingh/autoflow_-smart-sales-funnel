'use client';

import React, { useState } from 'react';
import { Calendar, Clock, CheckCircle2, Loader2, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { format, addDays, startOfToday } from 'date-fns';

interface SchedulerProps {
  leadId: string;
}

export const TestDriveScheduler = ({ leadId }: SchedulerProps) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(false);

  const timeSlots = [
    '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];

  const dates = Array.from({ length: 7 }, (_, i) => addDays(startOfToday(), i + 1));

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'bookings'), {
        leadId,
        carModel: 'SUV (General)', // In a real app, this would be passed from selection
        date: format(selectedDate, 'yyyy-MM-dd'),
        time: selectedTime,
        status: 'Pending',
        createdAt: serverTimestamp()
      });
      setBooked(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (booked) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-black p-8 rounded-2xl text-center shadow-2xl border border-orange-500/20"
      >
        <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-orange-500/20">
          <CheckCircle2 className="text-white w-10 h-10" />
        </div>
        <h3 className="text-white font-bold text-2xl mb-2 tracking-tight">Test Drive Scheduled!</h3>
        <p className="text-gray-400 text-sm mb-6 leading-relaxed">
          Your test drive for <span className="text-orange-500 font-bold">SUV (General)</span> on <span className="text-white font-bold">{format(selectedDate!, 'MMM dd, yyyy')}</span> at <span className="text-white font-bold">{selectedTime}</span> has been confirmed.
        </p>
        <div className="flex items-center justify-center gap-2 text-orange-500 text-[10px] font-mono uppercase tracking-widest">
          <MapPin className="w-3 h-3" /> Nearest Dealer Assigned
        </div>
      </motion.div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 w-full max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
          <Calendar className="text-white w-5 h-5" />
        </div>
        <div>
          <h3 className="text-gray-900 font-bold text-lg leading-tight">Schedule Test Drive</h3>
          <p className="text-orange-500 text-[10px] font-mono uppercase tracking-widest">Experience the thrill</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block mb-3">Select Date</label>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {dates.map((date) => (
              <button
                key={date.toISOString()}
                onClick={() => setSelectedDate(date)}
                className={`flex flex-col items-center justify-center min-w-[60px] p-3 rounded-xl border transition-all ${
                  selectedDate?.toDateString() === date.toDateString()
                    ? 'bg-black border-black text-white shadow-lg'
                    : 'bg-gray-50 border-gray-100 text-gray-600 hover:border-orange-500'
                }`}
              >
                <span className="text-[10px] uppercase font-bold opacity-60">{format(date, 'EEE')}</span>
                <span className="text-lg font-bold tracking-tighter">{format(date, 'dd')}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {selectedDate && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block mb-3">Select Time Slot</label>
              <div className="grid grid-cols-3 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedTime(slot)}
                    className={`p-3 rounded-xl border text-[10px] font-bold transition-all ${
                      selectedTime === slot
                        ? 'bg-orange-500 border-orange-500 text-white shadow-lg'
                        : 'bg-gray-50 border-gray-100 text-gray-600 hover:border-orange-500'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={handleBooking}
          disabled={!selectedDate || !selectedTime || loading}
          className="w-full bg-black text-white font-bold py-4 rounded-xl hover:bg-orange-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xl shadow-black/10"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Clock className="w-4 h-4" />
              Confirm Booking
            </>
          )}
        </button>
      </div>
    </div>
  );
};
