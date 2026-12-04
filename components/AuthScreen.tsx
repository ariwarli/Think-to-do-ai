import React, { useState } from 'react';
import { Icon } from './Icon';

interface AuthScreenProps {
  onLogin: (email: string, name: string) => void;
  onGuest: () => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onGuest }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isRegister && !name)) {
      alert('Mohon isi semua field.');
      return;
    }
    // Mock successful login/register
    onLogin(email, isRegister ? name : email.split('@')[0]);
  };

  return (
    <div className="flex flex-col h-full bg-background p-6 justify-center relative overflow-hidden">
      {/* Background Blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-[10%] -left-[10%] h-[60vh] w-[60vh] rounded-full bg-accent/10 blur-3xl animate-clay-float"></div>
        <div className="absolute top-[20%] -right-[10%] h-[60vh] w-[60vh] rounded-full bg-tertiary/10 blur-3xl animate-clay-float-delayed animation-delay-2000"></div>
        <div className="absolute -bottom-[10%] left-[20%] h-[60vh] w-[60vh] rounded-full bg-accent-secondary/10 blur-3xl animate-clay-float-slow animation-delay-4000"></div>
      </div>

      <div className="bg-clay-cardBg rounded-[32px] shadow-clayCard backdrop-blur-xl p-8 space-y-8 relative z-10">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-400 to-accent rounded-2xl text-white mb-2 shadow-clayButton">
            <Icon name="Sparkles" size={32} />
          </div>
          <h1 className="text-3xl font-black text-foreground font-heading tracking-tight">Think-to-Do AI</h1>
          <p className="text-base font-medium text-muted leading-relaxed">
            {isRegister ? 'Buat akun untuk simpan catatan Anda' : 'Selamat datang kembali!'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted uppercase tracking-wide">Nama Lengkap</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex w-full border-0 bg-[#EFEBF5] px-6 py-4 text-foreground text-lg shadow-clayPressed rounded-2xl focus:bg-white focus:ring-4 focus:ring-accent/20 outline-none transition-all duration-200 placeholder:text-muted/50"
                placeholder="John Doe"
              />
            </div>
          )}
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted uppercase tracking-wide">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex w-full border-0 bg-[#EFEBF5] px-6 py-4 text-foreground text-lg shadow-clayPressed rounded-2xl focus:bg-white focus:ring-4 focus:ring-accent/20 outline-none transition-all duration-200 placeholder:text-muted/50"
              placeholder="nama@email.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted uppercase tracking-wide">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="flex w-full border-0 bg-[#EFEBF5] px-6 py-4 text-foreground text-lg shadow-clayPressed rounded-2xl focus:bg-white focus:ring-4 focus:ring-accent/20 outline-none transition-all duration-200 placeholder:text-muted/50"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full h-14 items-center justify-center rounded-[20px] bg-gradient-to-br from-[#A78BFA] to-accent text-white font-bold tracking-wide shadow-clayButton transition-all duration-200 hover:-translate-y-1 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed mt-4"
          >
            {isRegister ? 'Daftar Sekarang' : 'Masuk'}
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-muted/20"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase font-bold tracking-wide">
            <span className="bg-transparent px-4 text-muted">Atau</span>
          </div>
        </div>

        <button
          onClick={onGuest}
          className="inline-flex w-full h-14 items-center justify-center rounded-[20px] bg-white text-foreground font-bold tracking-wide shadow-clayButton transition-all duration-200 hover:-translate-y-1 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed"
        >
          Lanjut sebagai Tamu
        </button>

        <div className="text-center">
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-sm text-accent font-bold hover:text-accent/80 transition-colors"
          >
            {isRegister ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar gratis'}
          </button>
        </div>
      </div>
      
      <p className="text-center text-muted font-medium text-xs mt-8 px-8 relative z-10">
        Dengan melanjutkan, Anda menyetujui Ketentuan Layanan dan Kebijakan Privasi kami.
      </p>
    </div>
  );
};

export default AuthScreen;