import { NoteType } from './types';

export const TEMPLATES = [
  {
    id: NoteType.EXECUTIVE_SUMMARY,
    label: 'Executive Summary',
    description: 'Condense thoughts into a concise paragraph.',
    icon: 'FileText'
  },
  {
    id: NoteType.TODO_LIST,
    label: 'Think-to-Do List',
    description: 'Extract action items with owners.',
    icon: 'CheckSquare'
  },
  {
    id: NoteType.MEETING_MINUTES,
    label: 'Meeting Minutes',
    description: 'Attendees, points, and decisions.',
    icon: 'Users'
  },
  {
    id: NoteType.CUSTOM,
    label: 'Custom Instruction',
    description: 'Tell the AI what to do.',
    icon: 'Sparkles'
  }
];

export const MOCK_NOTES = []; // Start empty for clean state