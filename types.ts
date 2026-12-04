export enum NoteType {
  EXECUTIVE_SUMMARY = 'Executive Summary',
  TODO_LIST = 'Think-to-Do List',
  MEETING_MINUTES = 'Meeting Minutes',
  CUSTOM = 'Custom'
}

export interface User {
  id: string;
  email: string;
  name: string;
  isGuest: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string; // HTML or Markdown formatted string
  createdAt: number;
  type: NoteType;
  rawAudioBlob?: Blob; // Not persisted in localStorage, but useful for runtime
  tags: string[];
  userId?: string;
}

export interface ProcessingState {
  isRecording: boolean;
  isProcessing: boolean;
  error: string | null;
}

export type Screen = 'AUTH' | 'HOME' | 'RECORDING' | 'RESULT' | 'HISTORY_DETAIL' | 'PROFILE';