import React, { useState, useEffect, useRef } from 'react';
import { Note, NoteType, Screen, ProcessingState, User } from './types';
import { TEMPLATES } from './constants';
import { Icon } from './components/Icon';
import AudioVisualizer from './components/AudioVisualizer';
import NoteList from './components/NoteList';
import AuthScreen from './components/AuthScreen';
import ProfileScreen from './components/ProfileScreen';
import { processAudioWithGemini } from './services/geminiService';
import ReactMarkdown from 'react-markdown';

export default function App() {
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Application State
  const [screen, setScreen] = useState<Screen>('AUTH');
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<NoteType>(NoteType.EXECUTIVE_SUMMARY);
  const [customPrompt, setCustomPrompt] = useState('');
  
  // Recording State
  const [stream, setStream] = useState<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [processingState, setProcessingState] = useState<ProcessingState>({
    isRecording: false,
    isProcessing: false,
    error: null,
  });
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<number | null>(null);

  // Load user and notes from local storage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('think-to-do-user');
    const savedNotes = localStorage.getItem('think-to-do-notes');
    
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setScreen('HOME');
    }
    
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes));
      } catch (e) {
        console.error("Failed to parse notes", e);
      }
    }
    setIsLoading(false);
  }, []);

  // Save notes whenever they change
  useEffect(() => {
    localStorage.setItem('think-to-do-notes', JSON.stringify(notes));
  }, [notes]);

  const handleLogin = (email: string, name: string) => {
    const newUser = { id: Date.now().toString(), email, name, isGuest: false };
    setUser(newUser);
    localStorage.setItem('think-to-do-user', JSON.stringify(newUser));
    setScreen('HOME');
  };

  const handleGuest = () => {
    const guestUser = { id: 'guest', email: '', name: 'Tamu', isGuest: true };
    setUser(guestUser);
    localStorage.setItem('think-to-do-user', JSON.stringify(guestUser));
    setScreen('HOME');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('think-to-do-user');
    setScreen('AUTH');
  };

  const startRecording = async () => {
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(audioStream);
      
      const mediaRecorder = new MediaRecorder(audioStream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.start();
      setProcessingState(prev => ({ ...prev, isRecording: true, error: null }));
      setScreen('RECORDING');

      // Timer
      setElapsedTime(0);
      timerRef.current = window.setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      setProcessingState(prev => ({ ...prev, error: "Tidak dapat mengakses mikrofon. Pastikan izin diberikan." }));
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && processingState.isRecording) {
      mediaRecorderRef.current.onstop = async () => {
        // Stop all tracks
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
        }

        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        await handleProcessing(audioBlob);
      };
      
      mediaRecorderRef.current.stop();
      setProcessingState(prev => ({ ...prev, isRecording: false }));
    }
  };

  const handleProcessing = async (audioBlob: Blob) => {
    setProcessingState(prev => ({ ...prev, isProcessing: true }));
    
    try {
      const result = await processAudioWithGemini(audioBlob, selectedTemplate, customPrompt);
      
      const newNote: Note = {
        id: Date.now().toString(),
        title: result.title,
        content: result.content,
        createdAt: Date.now(),
        type: selectedTemplate,
        tags: result.tags,
        userId: user?.id
      };

      setNotes(prev => [newNote, ...prev]);
      setSelectedNote(newNote);
      setScreen('RESULT');
    } catch (error) {
      setProcessingState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : "Terjadi kesalahan saat memproses." 
      }));
    } finally {
      setProcessingState(prev => ({ ...prev, isProcessing: false }));
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Disalin ke clipboard!');
  };

  const handleExportPDF = () => {
    window.print();
  };

  // --- RENDER HELPERS ---

  const renderHome = () => (
    <div className="flex flex-col h-full relative bg-background overflow-hidden">
      {/* Background Blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-[10%] -left-[10%] h-[60vh] w-[60vh] rounded-full bg-accent/10 blur-3xl animate-clay-float"></div>
        <div className="absolute top-[20%] -right-[10%] h-[60vh] w-[60vh] rounded-full bg-tertiary/10 blur-3xl animate-clay-float-delayed animation-delay-2000"></div>
      </div>

      <header className="flex justify-between items-center p-6 bg-white/80 backdrop-blur-xl sticky top-0 z-10 border-b border-muted/10">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">Think-to-Do AI</h1>
          <p className="text-base font-medium text-muted">Halo, {user?.name.split(' ')[0]}!</p>
        </div>
        <button 
          onClick={() => setScreen('PROFILE')}
          className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-accent shadow-clayButton flex items-center justify-center text-white font-black text-xl transition-all duration-200 hover:-translate-y-1 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed"
        >
          {user?.name.substring(0, 1).toUpperCase() || 'JD'}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-6 space-y-8 z-10">
        {/* Template Selector */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-muted uppercase tracking-wide flex items-center gap-2 px-2">
            <span className="w-2 h-2 rounded-full bg-secondary inline-block"></span>
            Pilih Template Output
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {TEMPLATES.map(t => (
              <button
                key={t.id}
                onClick={() => setSelectedTemplate(t.id)}
                className={`p-5 rounded-[24px] text-left transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                  selectedTemplate === t.id 
                  ? 'bg-gradient-to-br from-[#A78BFA] to-accent text-white shadow-clayButtonHover -translate-y-1' 
                  : 'bg-clay-cardBg text-foreground shadow-clayCard hover:-translate-y-1 hover:shadow-clayCardHover active:scale-[0.96] active:shadow-clayPressed backdrop-blur-xl'
                }`}
              >
                <div className={`mb-4 w-12 h-12 rounded-2xl flex items-center justify-center shadow-clayButton ${selectedTemplate === t.id ? 'bg-white text-accent' : 'bg-gradient-to-br from-gray-100 to-gray-200 text-foreground'}`}>
                  <Icon name={t.icon} size={24} />
                </div>
                <div className="text-lg font-black font-heading tracking-tight">{t.label}</div>
                <div className={`text-xs mt-1 line-clamp-2 font-medium leading-relaxed ${selectedTemplate === t.id ? 'text-white/90' : 'text-muted'}`}>{t.description}</div>
              </button>
            ))}
          </div>
          
          {selectedTemplate === NoteType.CUSTOM && (
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Contoh: Terjemahkan ke Bahasa Inggris formal..."
              className="w-full p-5 text-base border-0 bg-[#EFEBF5] text-foreground shadow-clayPressed rounded-[24px] focus:bg-white focus:ring-4 focus:ring-accent/20 outline-none transition-all duration-200 font-medium placeholder:text-muted/50"
              rows={3}
            />
          )}
        </div>

        {/* Note List */}
        <NoteList notes={notes} onSelectNote={(note) => {
          setSelectedNote(note);
          setScreen('HISTORY_DETAIL');
        }} />
      </main>

      {/* Floating Action Button for Recording */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center z-20 pointer-events-none">
        <button
          onClick={startRecording}
          disabled={processingState.isProcessing}
          className="pointer-events-auto w-20 h-20 bg-gradient-to-br from-purple-400 to-accent rounded-full shadow-clayButton flex items-center justify-center text-white transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
            <Icon name="Mic" size={28} />
          </div>
        </button>
      </div>
    </div>
  );

  const renderRecording = () => (
    <div className="flex flex-col h-full bg-foreground text-background p-6 relative overflow-hidden">
      {/* Dark background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-[10%] -left-[10%] h-[60vh] w-[60vh] rounded-full bg-accent/20 blur-[100px] animate-clay-float"></div>
        <div className="absolute top-[20%] -right-[10%] h-[60vh] w-[60vh] rounded-full bg-secondary/20 blur-[100px] animate-clay-float-delayed animation-delay-2000"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center space-y-12 z-10">
        <div className="text-center space-y-4">
          <div className="text-secondary animate-pulse text-sm font-bold uppercase tracking-widest bg-secondary/10 px-4 py-2 rounded-full inline-block">
            {processingState.isRecording ? 'Merekam...' : 'Memproses...'}
          </div>
          <div className="text-7xl font-mono font-black tracking-tighter text-white drop-shadow-lg">
            {formatTime(elapsedTime)}
          </div>
        </div>

        <div className="w-full max-w-sm p-6 bg-white/10 backdrop-blur-2xl rounded-[32px] shadow-clayCard border border-white/10">
          <AudioVisualizer stream={stream} isRecording={processingState.isRecording} />
        </div>

        {processingState.isProcessing && (
          <div className="text-center text-white/80 animate-pulse">
            <p className="font-bold text-lg">Sedang mengubah suara menjadi teks...</p>
            <p className="text-sm mt-2">Ini mungkin memakan waktu beberapa saat.</p>
          </div>
        )}
      </div>

      <div className="pb-12 flex justify-center z-10">
        {!processingState.isProcessing && (
           <button
           onClick={stopRecording}
           className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-secondary transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] shadow-clayButton hover:-translate-y-2 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed group"
         >
           <div className="w-10 h-10 bg-secondary rounded-xl shadow-inner transition-transform duration-300 group-hover:scale-90" />
         </button>
        )}
      </div>
    </div>
  );

  const renderDetail = (isHistory = false) => {
    if (!selectedNote) return null;

    return (
      <div className="flex flex-col h-full bg-background relative overflow-hidden">
        {/* Background Blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
          <div className="absolute -top-[10%] -left-[10%] h-[60vh] w-[60vh] rounded-full bg-accent/10 blur-3xl animate-clay-float"></div>
        </div>

        <header className="flex items-center justify-between p-6 sticky top-0 bg-white/80 backdrop-blur-xl z-20 border-b border-muted/10">
          <button 
            onClick={() => setScreen('HOME')}
            className="p-3 text-foreground bg-white rounded-full shadow-clayButton hover:-translate-y-1 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed transition-all"
          >
            <Icon name="ArrowLeft" size={24} />
          </button>
          <div className="flex gap-3">
            <button 
              onClick={handleExportPDF}
              className="p-3 text-foreground bg-white rounded-full shadow-clayButton hover:-translate-y-1 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed transition-all"
              title="Print/PDF"
            >
               <Icon name="Printer" size={20} />
            </button>
            <button 
              onClick={() => handleCopyToClipboard(selectedNote.content)}
              className="p-3 text-foreground bg-white rounded-full shadow-clayButton hover:-translate-y-1 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed transition-all"
              title="Copy"
            >
               <Icon name="Copy" size={20} />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 max-w-2xl mx-auto w-full z-10">
          <div className="bg-clay-cardBg rounded-[32px] shadow-clayCard backdrop-blur-xl p-8 mb-8">
            <div className="mb-8 border-b border-muted/20 pb-6">
              <span className="inline-block px-4 py-2 rounded-xl bg-gradient-to-br from-purple-400 to-accent text-white text-xs font-bold tracking-widest uppercase mb-6 shadow-clayButton">
                {selectedNote.type}
              </span>
              <h1 className="text-3xl font-black text-foreground leading-tight mb-4 font-heading tracking-tight">
                {selectedNote.title}
              </h1>
              <p className="text-sm font-medium text-muted">
                {new Date(selectedNote.createdAt).toLocaleString('id-ID')}
              </p>
            </div>

            <div className="prose prose-slate prose-sm sm:prose-base max-w-none text-foreground font-medium leading-relaxed">
              <ReactMarkdown>{selectedNote.content}</ReactMarkdown>
            </div>
          </div>
        </main>
        
        {!isHistory && (
           <div className="p-6 bg-white/80 backdrop-blur-xl border-t border-muted/10 z-20">
             <button 
              onClick={() => setScreen('HOME')}
              className="w-full h-14 bg-gradient-to-br from-[#A78BFA] to-accent text-white rounded-[20px] font-bold tracking-wide shadow-clayButton transition-all duration-200 hover:-translate-y-1 hover:shadow-clayButtonHover active:scale-[0.92] active:shadow-clayPressed"
             >
               Selesai
             </button>
           </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto h-screen bg-background flex items-center justify-center relative overflow-hidden">
        {/* Background Blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
          <div className="absolute -top-[10%] -left-[10%] h-[60vh] w-[60vh] rounded-full bg-accent/20 blur-3xl animate-clay-float"></div>
          <div className="absolute top-[20%] -right-[10%] h-[60vh] w-[60vh] rounded-full bg-tertiary/20 blur-3xl animate-clay-float-delayed animation-delay-2000"></div>
        </div>
        
        <div className="text-foreground text-center space-y-8 relative z-10 bg-clay-cardBg backdrop-blur-xl p-10 rounded-[40px] shadow-clayCard">
          <div className="animate-spin inline-block bg-gradient-to-br from-purple-400 to-accent text-white p-5 rounded-[24px] shadow-clayButton">
            <Icon name="Loader2" size={48} />
          </div>
          <p className="font-black tracking-widest uppercase text-sm font-heading text-muted">Menyiapkan Think-to-Do...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto h-screen bg-background sm:rounded-[40px] sm:shadow-claySurface sm:my-8 sm:h-[calc(100vh-64px)] overflow-hidden relative">
      {processingState.error && (
        <div className="absolute top-6 left-6 right-6 bg-white text-foreground p-5 rounded-[24px] shadow-clayCard z-50 flex justify-between items-center animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-400 to-warning flex items-center justify-center text-white shadow-clayButton shrink-0">
              <Icon name="AlertCircle" size={20} />
            </div>
            <span className="font-bold text-sm leading-tight">{processingState.error}</span>
          </div>
          <button 
            onClick={() => setProcessingState(prev => ({...prev, error: null}))}
            className="w-10 h-10 rounded-full hover:bg-muted/50 flex items-center justify-center transition-colors shrink-0 text-muted"
          >
            <Icon name="X" size={20} />
          </button>
        </div>
      )}

      {screen === 'AUTH' && <AuthScreen onLogin={handleLogin} onGuest={handleGuest} />}
      {screen === 'HOME' && renderHome()}
      {screen === 'RECORDING' && renderRecording()}
      {screen === 'PROFILE' && <ProfileScreen user={user} onLogout={handleLogout} onBack={() => setScreen('HOME')} />}
      {(screen === 'RESULT' || screen === 'HISTORY_DETAIL') && renderDetail(screen === 'HISTORY_DETAIL')}
    </div>
  );
}