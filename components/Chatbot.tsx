'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User, Bot, Car, Calculator, Calendar, Sparkles } from 'lucide-react';
import { getCarRecommendation, getLeadScore } from '@/lib/gemini';
import { db } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { EMICalculator, TestDriveScheduler, CarCard } from '@/components';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  type?: 'text' | 'recommendation' | 'emi' | 'scheduler';
  data?: any;
}

export const Chatbot = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hello! I'm your AutoFlow Agent. What kind of driving experience are you looking for today?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [step, setStep] = useState(0);
  const [userData, setUserData] = useState({
    interest: '', budget: '', city: '', purpose: '', name: '', email: '', phone: ''
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const addMessage = (text: string, sender: 'user' | 'bot', type: Message['type'] = 'text', data?: any) => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    setMessages(prev => [...prev, { id, text, sender, type, data }]);
  };

  const handleSend = async (overrideText?: string) => {
    const userMessage = (overrideText || input).trim();
    if (!userMessage) return;

    if (!overrideText) setInput('');
    addMessage(userMessage, 'user');
    setIsTyping(true);

    try {
      if (step === 0) {
        setUserData(prev => ({ ...prev, interest: userMessage }));
        setTimeout(() => addMessage("Got it. To refine my search, what is your comfortable budget range? (e.g., 10-15 Lakhs)", 'bot'), 1000);
        setStep(1);
      } else if (step === 1) {
        setUserData(prev => ({ ...prev, budget: userMessage }));
        setTimeout(() => addMessage("Awesome. Which city are you currently located in?", 'bot'), 800);
        setStep(2);
      } else if (step === 2) {
        setUserData(prev => ({ ...prev, city: userMessage }));
        setTimeout(() => addMessage("And what will be the primary purpose of this car? (e.g., Daily commute, Off-roading, Family trips)", 'bot'), 900);
        setStep(3);
      } else if (step === 3) {
        setUserData(prev => ({ ...prev, purpose: userMessage }));
        setTimeout(() => addMessage("Perfect! Just to send your personalized brochure, could you quickly share your Name, Email, and Phone number? (Comma separated)", 'bot'), 1000);
        setStep(4);
      } else if (step === 4) {
        const parts = userMessage.split(',');
        const finalUserData = { 
          ...userData, 
          name: parts[0]?.trim() || 'Valued User', 
          email: parts[1]?.trim() || 'user@example.com', 
          phone: parts[2]?.trim() || '0000000000' 
        };
        setUserData(finalUserData);

        const recommendations = await getCarRecommendation(userData.interest, userData.budget, userData.city, userData.purpose);
        addMessage("Here are the top matches perfectly curated for your lifestyle:", 'bot', 'recommendation', recommendations);

        const interactions = [userData.interest, userData.budget, userData.city, userData.purpose, finalUserData.email];
        const { score, status } = await getLeadScore(interactions);

        await addDoc(collection(db, 'leads'), { ...finalUserData, score, status, createdAt: serverTimestamp() });

        setTimeout(() => addMessage("Would you like to instantly schedule a Test Drive or calculate your expected EMI?", 'bot'), 2500);
        setStep(5);
      } else {
        if (userMessage.toLowerCase().includes('emi')) {
          setTimeout(() => addMessage("Let's crunch the numbers. Here is your EMI Calculator:", 'bot', 'emi'), 600);
        } else if (userMessage.toLowerCase().includes('test drive') || userMessage.toLowerCase().includes('schedule')) {
          setTimeout(() => addMessage("Let's get you behind the wheel. Select a slot below:", 'bot', 'scheduler'), 600);
        } else {
          setTimeout(() => addMessage("I'm trained to help you discover cars, calculate EMIs, and book test drives! What's next?", 'bot'), 800);
        }
      }
    } catch {
      setTimeout(() => addMessage("Oops, I lost my connection for a second. Can we try that again?", 'bot'), 500);
    } finally {
      setTimeout(() => setIsTyping(false), 1000);
    }
  };

  return (
    <div className="flex flex-col h-[700px] w-full max-w-3xl mx-auto bg-white/90 backdrop-blur-2xl rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden border border-white/50 ring-1 ring-black/5">
      {/* Premium Header */}
      <div className="bg-gradient-to-r from-gray-900 to-black p-5 flex items-center justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1605810230434-7631ac76ec81?q=80&w=1200&auto=format&fit=crop')] opacity-10 bg-cover bg-center" />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 bg-gradient-to-tr from-orange-500 to-orange-400 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/30 overflow-hidden relative group">
            <div className="absolute inset-0 bg-white/20 translate-y-[100%] group-hover:translate-y-[0%] transition-transform duration-500" />
            <Car className="text-white w-6 h-6 relative z-10" />
          </div>
          <div>
            <h2 className="text-white font-black text-xl tracking-tight flex items-center gap-2">
              AutoFlow AI <Sparkles className="w-4 h-4 text-orange-400" />
            </h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <p className="text-gray-400 text-xs font-medium tracking-wide">Online & Ready to assist</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 bg-gray-50/50 scroll-smooth">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.sender === 'user' ? 'bg-gradient-to-tr from-gray-800 to-black' : 'bg-gradient-to-tr from-orange-500 to-orange-400'}`}>
                  {msg.sender === 'user' ? <User className="text-white w-4 h-4" /> : <Bot className="text-white w-4 h-4" />}
                </div>
                
                <div className="space-y-3">
                  <div className={`p-4 text-[15px] shadow-sm border ${
                    msg.sender === 'user' 
                      ? 'bg-black text-white rounded-[1.5rem] rounded-tr-sm border-black' 
                      : 'bg-white text-gray-800 rounded-[1.5rem] rounded-tl-sm border-gray-100'
                  }`}>
                    {msg.text}
                  </div>
                  
                  {msg.type === 'recommendation' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                      {msg.data.map((car: any, idx: number) => (
                        <CarCard key={idx} car={car} />
                      ))}
                    </motion.div>
                  )}

                  {msg.type === 'emi' && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full sm:w-[400px] mt-2">
                      <EMICalculator />
                    </motion.div>
                  )}

                  {msg.type === 'scheduler' && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full sm:w-[400px] mt-2">
                      <TestDriveScheduler leadId={userData.email} />
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
          
          {isTyping && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-start">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-500 to-orange-400 flex items-center justify-center shrink-0">
                  <Bot className="text-white w-4 h-4" />
                </div>
                <div className="bg-white px-5 py-4 rounded-[1.5rem] rounded-tl-sm border border-gray-100 shadow-sm flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Area with Quick Actions */}
      <div className="p-5 bg-white border-t border-gray-100 space-y-4">
        {step >= 5 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2 pb-2 overflow-x-auto hide-scrollbar">
            {['Calculate EMI', 'Schedule Test Drive', 'Show more cars'].map((preset) => (
              <button
                key={preset}
                onClick={() => handleSend(preset)}
                className="whitespace-nowrap px-4 py-2 bg-gray-50 border border-gray-100 hover:border-orange-500 text-gray-600 hover:text-orange-600 rounded-full text-[13px] font-semibold transition-all hover:shadow-md hover:-translate-y-0.5"
              >
                {preset}
              </button>
            ))}
          </motion.div>
        )}

        <div className="flex gap-3 items-center bg-gray-50/80 p-2 rounded-2xl border border-gray-200 focus-within:border-black focus-within:bg-white focus-within:shadow-lg transition-all duration-300">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your reply here..."
            className="flex-1 bg-transparent border-0 focus:border-transparent focus:ring-0 outline-none shadow-none text-[15px] px-4 font-medium text-gray-800 placeholder:text-gray-400"
          />
          <button
            onClick={() => handleSend()}
            disabled={isTyping || !input.trim()}
            className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center hover:bg-orange-500 hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:hover:bg-black disabled:hover:scale-100"
          >
            <Send className="w-5 h-5 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
