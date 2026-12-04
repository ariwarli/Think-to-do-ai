import React from 'react';
import { Note } from '../types';
import { Icon } from './Icon';

interface NoteListProps {
  notes: Note[];
  onSelectNote: (note: Note) => void;
}

const NoteList: React.FC<NoteListProps> = ({ notes, onSelectNote }) => {
  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted relative">
        <div className="absolute inset-0 flex items-center justify-center -z-10">
          <div className="w-48 h-48 bg-accent/5 rounded-full blur-2xl animate-clay-breathe"></div>
        </div>
        <div className="w-20 h-20 bg-clay-cardBg rounded-[24px] shadow-clayCard flex items-center justify-center mb-6 backdrop-blur-xl">
          <Icon name="Mic" size={32} className="text-accent" />
        </div>
        <p className="font-black text-foreground text-xl font-heading tracking-tight mb-2">Belum ada catatan.</p>
        <p className="text-base font-medium text-muted">Rekam suara Anda untuk memulai.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <h2 className="text-xl font-black text-foreground px-1 font-heading tracking-tight">Riwayat Catatan</h2>
      {notes.map((note, index) => (
        <div 
          key={note.id}
          onClick={() => onSelectNote(note)}
          className={`bg-clay-cardBg p-6 rounded-[32px] shadow-clayCard backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:shadow-clayCardHover active:scale-[0.96] active:shadow-clayPressed cursor-pointer relative overflow-hidden group`}
        >
          {/* Decorative background shape */}
          <div className={`absolute -right-8 -bottom-8 w-32 h-32 rounded-full opacity-30 blur-2xl transition-transform duration-500 group-hover:scale-150 ${index % 2 === 0 ? 'bg-secondary' : 'bg-tertiary'}`}></div>

          <div className="flex justify-between items-start mb-3 relative z-10">
            <h3 className="font-black text-foreground line-clamp-1 font-heading text-xl pr-4 tracking-tight">{note.title}</h3>
            <span className="text-xs font-bold text-muted whitespace-nowrap bg-white/50 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-sm">
              {new Date(note.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
            </span>
          </div>
          <div className="flex items-center gap-2 mb-3 relative z-10">
            <span className="bg-gradient-to-br from-purple-400 to-accent text-white text-[10px] px-3 py-1.5 rounded-xl font-bold uppercase tracking-widest shadow-clayButton">
              {note.type}
            </span>
          </div>
          <p className="text-base text-muted line-clamp-2 font-medium relative z-10 leading-relaxed">
            {note.content.replace(/#|[*]/g, '')}
          </p>
        </div>
      ))}
    </div>
  );
};

export default NoteList;