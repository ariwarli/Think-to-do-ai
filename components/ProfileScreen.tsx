import React from 'react';
import { User } from '../types';
import { Icon } from './Icon';

interface ProfileScreenProps {
  user: User | null;
  onLogout: () => void;
  onBack: () => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, onLogout, onBack }) => {
  if (!user) return null;

  return (
    <div className="flex flex-col h-full bg-background relative overflow-hidden">
      {/* Background Blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-[10%] -left-[10%] h-[60vh] w-[60vh] rounded-full bg-accent/10 blur-3xl animate-clay-float"></div>
        <div className="absolute top-[20%] -right-[10%] h-[60vh] w-[60vh] rounded-full bg-tertiary/10 blur-3xl animate-clay-float-delayed animation-delay-2000"></div>
      </div>

      <header className="flex items-center p-6 bg-transparent z-10">
        <button
          onClick={onBack}
          className="p-3 text-foreground bg-white rounded-full shadow-clayButton hover:-translate-y-1 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed transition-all"
        >
          <Icon name="ArrowLeft" size={24} />
        </button>
        <h1 className="ml-4 text-3xl font-black text-foreground font-heading tracking-tight">Profil Saya</h1>
      </header>

      <main className="flex-1 p-6 space-y-8 overflow-y-auto z-10">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-28 h-28 bg-gradient-to-br from-purple-400 to-accent shadow-clayButton rounded-full flex items-center justify-center text-white text-5xl font-black font-heading animate-clay-breathe">
            {user.name.substring(0, 1).toUpperCase()}
          </div>
          <div className="text-center">
            <h2 className="text-3xl font-black text-foreground font-heading tracking-tight">{user.name}</h2>
            <p className="text-muted font-medium text-lg">{user.isGuest ? 'Sesi Tamu' : user.email}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-muted uppercase tracking-wide px-2">Akun</h3>
          <div className="bg-clay-cardBg rounded-[32px] overflow-hidden shadow-clayCard backdrop-blur-xl">
            <div className="p-6 flex items-center justify-between border-b border-muted/10">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-400 to-tertiary flex items-center justify-center shadow-clayButton text-white"><Icon name="Mail" size={24} /></div>
                <div>
                  <p className="text-xs font-bold text-muted uppercase tracking-wide">Email</p>
                  <p className="text-base font-bold text-foreground">{user.isGuest ? 'Tidak tertaut' : user.email}</p>
                </div>
              </div>
            </div>
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-400 to-success flex items-center justify-center shadow-clayButton text-white"><Icon name="ShieldCheck" size={24} /></div>
                <div>
                  <p className="text-xs font-bold text-muted uppercase tracking-wide">Status Akun</p>
                  <p className="text-base font-bold text-foreground">{user.isGuest ? 'Akses Terbatas' : 'Profesional'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4">
           {user.isGuest && (
             <div className="p-6 bg-white/80 backdrop-blur-xl shadow-clayCard rounded-[24px] flex items-start space-x-4">
               <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-warning flex items-center justify-center shadow-clayButton text-white shrink-0"><Icon name="AlertCircle" size={20} /></div>
               <p className="text-sm font-medium text-foreground leading-relaxed">
                 Catatan Anda saat ini hanya disimpan secara lokal. Daftar akun untuk mencadangkan data ke cloud.
               </p>
             </div>
           )}

          <button
            onClick={onLogout}
            className="w-full h-14 bg-white text-accent-secondary rounded-[20px] font-bold shadow-clayButton hover:-translate-y-1 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed transition-all duration-200 flex items-center justify-center space-x-2 tracking-wide"
          >
            <Icon name="LogOut" size={20} />
            <span>Keluar dari Sesi</span>
          </button>
        </div>
      </main>

      <footer className="p-6 text-center z-10">
        <p className="text-sm font-bold text-muted">Think-to-Do AI v1.0.0</p>
      </footer>
    </div>
  );
};

export default ProfileScreen;