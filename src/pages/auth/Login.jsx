import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { useAuthStore } from '../../store/useAuthStore';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login } = useAuthStore();
  
  const meshRef = useRef(null);

  useEffect(() => {
    if (meshRef.current) {
      gsap.to(meshRef.current, {
        backgroundPosition: '100% 100%',
        ease: 'none',
        duration: 20,
        repeat: -1,
        yoyo: true,
      });
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email && password) {
      login(email, password);
      const role = useAuthStore.getState().role;
      if (role === 'Admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/registrar/dashboard');
      }
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-surface">
      {/* Left Panel (55%) */}
      <div className="hidden lg:flex flex-col relative lg:w-[55%] overflow-hidden bg-gradient-to-br from-[#2974B7] to-[#1a4f8a] text-white p-12 justify-center items-center">
        {/* Animated Background Mesh */}
        <div 
          ref={meshRef}
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 8%), radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 8%)',
            backgroundSize: '40px 40px',
            backgroundPosition: '0 0, 20px 20px'
          }}
        />

        <div className="z-10 flex flex-col items-center max-w-md text-center">
          {/* Logo */}
        <div className="mb-12">
          <img src="/logo-branding.png" alt="Temuco Salud Logo" className="h-32 w-auto drop-shadow-lg" />
        </div>
          
          <h1 className="text-4xl font-bold mb-4">Operational Management System</h1>
          <p className="text-xl text-white/80">CESFAM Milano</p>
        </div>
      </div>

      {/* Right Panel (45%) */}
      <div className="flex flex-1 lg:w-[45%] bg-white items-center justify-center p-6 sm:p-8 lg:p-12 relative shadow-[-20px_0_40px_rgba(0,0,0,0.05)] z-10 w-full overflow-y-auto">
        <div className="w-full max-w-md flex flex-col min-h-[400px]">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-8 sm:mb-10 lg:mb-12">
              <div className="lg:hidden mb-8 self-center">
                <img src="/logo-branding.png" alt="Temuco Salud Logo" className="h-20 w-auto" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-primary mb-2 hidden lg:block border-b-2 border-primary/20 pb-2 w-fit">Salud360</h2>
              <p className="text-muted text-sm sm:text-base">Enter your credentials to continue.</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-text">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. admin@test.com"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text placeholder-muted placeholder:font-sans"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-text">Password</label>
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text placeholder-muted"
                />
                <div className="flex justify-end mt-1">
                  <a href="#" className="text-sm text-primary hover:text-primary/80 transition-colors font-medium">Forgot your password?</a>
                </div>
              </div>

              <motion.button 
                whileHover={{ y: -2, boxShadow: '0 10px 25px -5px rgba(41, 116, 183, 0.4)' }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full bg-primary text-white font-bold py-3.5 rounded-xl shadow-sm transition-all mt-4 hover:bg-[#20639B]"
              >
                Sign In
              </motion.button>
            </form>
          </motion.div>

          <div className="mt-auto pt-16 text-center">
            <p className="text-xs text-muted font-medium">Municipality of Temuco — Department of Health</p>
          </div>
        </div>
      </div>
    </div>
  );
}
