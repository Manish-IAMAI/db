'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import { 
  User, 
  Building2, 
  Calendar, 
  Download, 
  ShieldCheck, 
  ExternalLink,
  Award,
  Clock,
  ArrowRight,
  LogOut,
  Mail,
  Phone
} from 'lucide-react';
import Link from 'next/link';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function MembershipDashboard() {
  const [memberData, setMemberData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMemberData = async () => {
      try {
        const userId = localStorage.getItem('arifac_user_id');
        if (!userId) {
          setLoading(false);
          return;
        }

        const { data: dataList, error } = await supabase
          .from('users')
          .select(`
            full_name,
            designation,
            email,
            mobile,
            username,
            organisations (
              name
            ),
            membership_applications (
              id,
              status,
              created_at,
              application_type
            )
          `)
          .eq('id', userId);

        if (error) throw error;
        const data = dataList?.[0];

        if (data) {
          console.log('User identity confirmed for:', data.username);
          const org = Array.isArray(data.organisations) ? data.organisations[0] : data.organisations;
          const apps = data.membership_applications || [];
          
          setMemberData({
            name: data.full_name,
            organisation: org?.name || 'N/A',
            email: data.email,
            mobile: data.mobile || 'N/A',
            designation: data.designation || 'Member',
            membershipId: apps[0]?.id?.split('-')[0].toUpperCase() || 'PENDING',
            memberSince: data.membership_applications?.[0]?.created_at 
              ? new Date(data.membership_applications[0].created_at).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })
              : 'N/A',
            expiryDate: data.membership_applications?.[0]?.created_at
              ? new Date(new Date(data.membership_applications[0].created_at).setFullYear(new Date(data.membership_applications[0].created_at).getFullYear() + 1)).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })
              : 'N/A',
            status: data.membership_applications?.[0]?.status || 'Pending',
            type: data.membership_applications?.[0]?.application_type || 'Industry Member',
            daysLeft: data.membership_applications?.[0]?.created_at
              ? Math.ceil((new Date(new Date(data.membership_applications[0].created_at).setFullYear(new Date(data.membership_applications[0].created_at).getFullYear() + 1)).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
              : 0
          });
        }
      } catch (err) {
        // Silently fail or handle UI state
      } finally {
        setLoading(false);
      }
    };

    fetchMemberData();
  }, []);

  if (loading) {
    return (
      <main className="bg-[#050505] min-h-screen font-sans text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 font-medium animate-pulse">Loading Member Profile...</p>
        </div>
      </main>
    );
  }

  if (!memberData) {
    return (
      <main className="bg-[#050505] min-h-screen font-sans text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">No Membership Found</h1>
          <p className="text-gray-400 mb-8">Please complete your registration to access the dashboard.</p>
          <Link href="/membership/register/form-a" className="px-8 py-3 rounded-xl bg-blue-600 font-bold">
            Complete Registration
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#050505] min-h-screen font-sans text-white overflow-x-hidden">
      <Navbar />

      {/* Decorative Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          
          {/* Welcome Header */}
          <div className="mb-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-4"
            >
              <ShieldCheck className="w-4 h-4" />
              {memberData.status === 'approved' ? 'Verified ARIFAC Member' : 'Application Status: ' + memberData.status}
            </motion.div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 tracking-tight">
                  Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">{memberData.name.split(' ')[0]}</span>
                </h1>
                <p className="text-gray-400 text-lg max-w-2xl">
                  Manage your ARIFAC membership, access certificates, and stay updated with the latest AML/CFT standards.
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="flex gap-4"
              >
                <button className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center gap-2 text-sm font-semibold">
                  <ExternalLink className="w-4 h-4" />
                  View Public Profile
                </button>
                <Link href="/login" onClick={() => localStorage.removeItem('arifac_user_id')} className="px-6 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-colors flex items-center gap-2 text-sm font-semibold">
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </Link>
              </motion.div>
            </div>
          </div>

          {/* Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Profile Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-1"
            >
              <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="relative z-10">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  
                  <h2 className="text-2xl font-bold mb-2">{memberData.name}</h2>
                  <p className="text-blue-400 font-medium mb-8">{memberData.designation}</p>
                  
                  <div className="space-y-6">
                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                      <div className="p-2 bg-white/5 rounded-lg text-gray-400">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Organisation</p>
                        <p className="font-semibold">{memberData.organisation}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                      <div className="p-2 bg-white/5 rounded-lg text-gray-400">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Email Address</p>
                        <p className="font-semibold">{memberData.email}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                      <div className="p-2 bg-white/5 rounded-lg text-gray-400">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Mobile Number</p>
                        <p className="font-semibold">{memberData.mobile}</p>
                      </div>
                    </div>
                  </div>

                  <button className="w-full mt-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 font-bold hover:shadow-lg hover:shadow-blue-500/25 transition-all flex items-center justify-center gap-2 group">
                    Edit Profile Details
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Certificate & Info */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Certificate Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-xl border border-white/10 rounded-3xl p-8 px-10 relative overflow-hidden group"
              >
                <div className="absolute -right-20 -top-20 w-64 h-64 bg-indigo-500/10 blur-3xl opacity-50 group-hover:opacity-80 transition-opacity" />
                
                <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
                  {/* Certificate Preview Mockup */}
                  <div className="w-full md:w-1/3 aspect-[1.41] bg-white text-black rounded-lg shadow-2xl p-4 flex flex-col items-center justify-center text-center border-4 border-[#c5a059]">
                    <div className="w-12 h-12 bg-[#c5a059]/20 rounded-full flex items-center justify-center mb-3">
                      <Award className="w-6 h-6 text-[#c5a059]" />
                    </div>
                    <div className="text-[8px] font-bold uppercase tracking-widest text-[#c5a059] mb-1">ARIFAC Membership</div>
                    <div className="text-[12px] font-serif font-bold mb-1">{memberData.name}</div>
                    <div className="text-[6px] text-gray-400 mb-2">Has successfully registered as an <br/> Industry Member for the year 2024-25</div>
                    <div className="w-full h-px bg-gray-100 mb-2" />
                    <div className="text-[5px] text-gray-500 uppercase">{memberData.membershipId}</div>
                  </div>

                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                        <Award className="w-6 h-6" />
                      </div>
                      <h2 className="text-2xl font-bold">Membership Certificate</h2>
                    </div>
                    <p className="text-gray-400 mb-8 leading-relaxed">
                      Download your official ARIFAC membership certificate. This document verifies your institution's commitment to AML/CFT standards.
                    </p>
                    
                    <div className="flex wrap gap-4">
                      <button className="px-8 py-3 rounded-xl bg-white text-black font-bold hover:bg-gray-100 transition-colors flex items-center gap-2">
                        <Download className="w-5 h-5" />
                        Download PDF
                      </button>
                      <button className="px-8 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center gap-2">
                        <ExternalLink className="w-5 h-5" />
                        Verification Link
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Status & Expiry Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Expiry Info */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                      <Clock className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold">Renewal & Expiry</h3>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-gray-400">Renewal Progress</span>
                      <span className="text-sm font-bold text-blue-400">{memberData.daysLeft} Days Left</span>
                    </div>
                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="w-full h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full" style={{ width: `${Math.min(100, Math.max(0, (memberData.daysLeft / 365) * 100))}%` }} />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mt-8">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Registered On</p>
                        <p className="font-semibold text-gray-300">{memberData.memberSince}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Valid Until</p>
                        <p className="font-semibold text-gray-300">{memberData.expiryDate}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Membership Status */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-green-500/10 rounded-lg text-green-500">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold">Account Status</h3>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Current Membership Type</p>
                      <p className="font-semibold text-lg">{memberData.type}</p>
                    </div>
                    
                    <div className={`p-4 rounded-2xl ${memberData.status === 'approved' ? 'bg-green-500/5 border-green-500/10' : 'bg-amber-500/5 border-amber-500/10'} border flex items-center justify-between`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${memberData.status === 'approved' ? 'bg-green-500' : 'bg-amber-500'} animate-pulse`} />
                        <span className={`font-bold ${memberData.status === 'approved' ? 'text-green-500' : 'text-amber-500'}`}>
                          {memberData.status === 'approved' ? 'Active Membership' : 'Under Review'}
                        </span>
                      </div>
                      <span className={`text-xs ${memberData.status === 'approved' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'} px-2 py-1 rounded-md border uppercase`}>
                        {memberData.status}
                      </span>
                    </div>
                  </div>
                </motion.div>

              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
