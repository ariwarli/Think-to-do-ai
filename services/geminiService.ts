import { NoteType } from '../types';

// Helper to convert Blob to Base64
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g., "data:audio/wav;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const processAudioWithGemini = async (
  audioBlob: Blob,
  type: NoteType,
  customPrompt?: string
): Promise<{ title: string; content: string; tags: string[] }> => {
  try {
    const base64Audio = await blobToBase64(audioBlob);

    const response = await fetch('/api/process-audio', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        audioBase64: base64Audio,
        mimeType: audioBlob.type || 'audio/webm',
        type,
        customPrompt,
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.error ||
          'Gagal memproses audio. Silakan periksa koneksi internet atau coba lagi nanti.'
      );
    }

    return {
      title: data.title,
      content: data.content,
      tags: data.tags,
    };
  } catch (error) {
    console.error('Audio Processing Error:', error);
    throw new Error(
      error instanceof Error
        ? error.message
        : 'Gagal memproses audio. Silakan periksa koneksi internet atau coba lagi nanti.'
    );
  }
};