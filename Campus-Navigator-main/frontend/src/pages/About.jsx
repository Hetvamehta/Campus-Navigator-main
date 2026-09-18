import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Info, 
  GraduationCap, 
  MapPin, 
  ArrowRight, 
  BookOpen, 
  Clock, 
  BedDouble, 
  Phone, 
  ShieldAlert 
} from 'lucide-react';

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header */}
      <div className="relative rounded-3xl p-6 md:p-8 border border-slate-200/20 shadow-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider text-blue-300 bg-blue-500/10 border border-blue-400/20">
            <Info className="h-3 w-3" />
            Campus Information
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white via-slate-100 to-slate-200 bg-clip-text text-transparent">
            About Saffrony Institute
          </h1>
          
          <p className="text-xs md:text-sm text-slate-300 font-medium leading-relaxed max-w-xl">
            Saffrony Institute of Technology provides state-of-the-art facilities, extensive academic departments, and a vibrant student community. Explore our campus amenities below.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Departments */}
        <div className="glass-card rounded-3xl p-7 flex flex-col justify-between">
          <div className="flex items-start gap-4">
            <div className="bg-blue-50 dark:bg-blue-500/10 p-4 rounded-2xl text-blue-600 dark:text-blue-400">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-white">Academic Departments</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Degree & Diploma Engineering Programs</p>
            </div>
          </div>
          <div className="mt-6 space-y-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl">
              <span className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                Computer Engineering
              </span>
            </div>
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl">
              <span className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                Information Technology
              </span>
            </div>
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl">
              <span className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                Civil Engineering
              </span>
            </div>
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl">
              <span className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                Mechanical Engineering
              </span>
            </div>
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl">
              <span className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                Electrical Engineering
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Campus Map Shortcut */}
          <div 
            onClick={() => navigate('/map')}
            className="glass-card glass-card-hover rounded-3xl p-6 cursor-pointer group flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0 shadow-lg shadow-indigo-500/20"
          >
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-4 rounded-2xl">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold">Interactive Campus Map</h3>
                <p className="text-xs text-blue-100 font-medium mt-0.5">Explore Buildings & Floors</p>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 group-hover:scale-110 transition-all">
              <ArrowRight className="h-5 w-5" />
            </div>
          </div>

          {/* Library */}
          <div className="glass-card rounded-3xl p-6 flex gap-4">
            <div className="bg-emerald-50 dark:bg-emerald-500/10 p-4 rounded-2xl text-emerald-600 dark:text-emerald-400 self-start">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-white">Central Library</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-3 font-medium">
                Equipped with thousands of technical journals, books, and a digital reading center.
              </p>
              <div className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-300">
                <Clock className="h-3 w-3" /> Mon-Sat: 8:00 AM - 6:00 PM
              </div>
            </div>
          </div>

          {/* Hostel */}
          <div className="glass-card rounded-3xl p-6 flex gap-4">
            <div className="bg-purple-50 dark:bg-purple-500/10 p-4 rounded-2xl text-purple-600 dark:text-purple-400 self-start">
              <BedDouble className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-white">Hostel Accommodations</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-3 font-medium">
                Separate residential blocks for Boys and Girls featuring high-speed Wi-Fi, mess, and recreation halls.
              </p>
              <div className="flex gap-2">
                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  Block 3 (Boys)
                </span>
                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  Block 4 (Girls)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contacts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-slate-100 dark:bg-slate-800 p-2.5 rounded-xl text-slate-600 dark:text-slate-300">
              <Phone className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
              Contact Directory
            </h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Main Reception</span>
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">+91-9876543210</span>
            </div>
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Admissions Office</span>
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">+91-9876543211</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">IT Helpdesk</span>
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">+91-9876543212</span>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 border-rose-100 dark:border-rose-900/30 bg-rose-50/20 dark:bg-rose-950/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-rose-100 dark:bg-rose-900/50 p-2.5 rounded-xl text-rose-600 dark:text-rose-400">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-extrabold text-rose-800 dark:text-rose-400 uppercase tracking-wider">
              Emergency Contacts
            </h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-rose-100 dark:border-rose-900/30 pb-3">
              <span className="text-xs font-bold text-rose-700 dark:text-rose-300">Campus Security (24/7)</span>
              <span className="text-xs font-mono font-extrabold text-rose-600 dark:text-rose-400">100 / Ext 99</span>
            </div>
            <div className="flex justify-between items-center border-b border-rose-100 dark:border-rose-900/30 pb-3">
              <span className="text-xs font-bold text-rose-700 dark:text-rose-300">Medical Emergency (Ambulance)</span>
              <span className="text-xs font-mono font-extrabold text-rose-600 dark:text-rose-400">108</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-rose-700 dark:text-rose-300">Anti-Ragging Helpline</span>
              <span className="text-xs font-mono font-extrabold text-rose-600 dark:text-rose-400">1800-180-5522</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
