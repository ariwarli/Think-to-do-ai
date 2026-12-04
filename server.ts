import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Request, type Response } from "express";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const NOTE_TYPES = {
  EXECUTIVE_SUMMARY: "Executive Summary",
  TODO_LIST: "Think-to-Do List",
  MEETING_MINUTES: "Meeting Minutes",
  CUSTOM: "Custom",
} as const;

type NoteTypeValue = (typeof NOTE_TYPES)[keyof typeof NOTE_TYPES];
const VALID_NOTE_TYPES = new Set<string>(Object.values(NOTE_TYPES));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const getSystemInstruction = (
  type: NoteTypeValue,
  customPrompt?: string
): string => {
  const today = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const baseInstruction = `
    You are an expert AI secretary for Indonesian professionals. 
    Your goal is to process audio input (which may be mixed Indonesian/English or "Bahasa Gaul") 
    and output strictly formal/semi-formal Bahasa Indonesia unless instructed otherwise.
    
    Synthesize, restructure, and format the content into valid Markdown.
    
    Konteks: Hari ini adalah ${today}. Gunakan informasi tanggal ini jika diperlukan dalam format output.
  `;

  const transcriptSection = `
    ## Transkrip
    [Sertakan transkrip lengkap (verbatim) dari rekaman audio. Jangan diringkas atau diedit secara signifikan.]
  `;

  switch (type) {
    case NOTE_TYPES.EXECUTIVE_SUMMARY:
      return `${baseInstruction}
      Output Format:
      ## Ringkasan Eksekutif
      [Satu paragraf ringkas yang merangkum ide-ide utama dari rekaman tersebut]
      
      ## Poin Utama
      - [Poin kunci 1]
      - [Poin kunci 2]
      ${transcriptSection}`;

    case NOTE_TYPES.TODO_LIST:
      return `${baseInstruction}
      Ekstrak semua tugas yang dapat ditindaklanjuti. 
      KRITIS: Analisis percakapan untuk mengidentifikasi siapa yang bertanggung jawab atas setiap tugas. Tetapkan pemilik spesifik (misalnya, "Budi", "Siti", "Tim Marketing", "Saya") berdasarkan konteks. Jika tidak jelas, gunakan "Belum Ditentukan".
      
      Output Format:
      ## Daftar Tugas (Think-to-Do List)
      - [ ] **[Nama Pemilik]**: [Item Tindakan/Tugas]
      - [ ] **[Nama Pemilik]**: [Item Tindakan/Tugas]
      ${transcriptSection}`;

    case NOTE_TYPES.MEETING_MINUTES:
      return `${baseInstruction}
      Output Format:
      ## Notulen Rapat
      Tanggal: [Tanggal Hari Ini]
      **Peserta (Disimpulkan):** [Daftar nama atau peran yang teridentifikasi dalam rekaman]
      
      ### Poin Diskusi
      - [Topik 1]: [Detail diskusi ringkas]
      
      ### Keputusan & Tindak Lanjut
      - [Keputusan atau tindakan nyata yang disepakati]
      ${transcriptSection}`;

    case NOTE_TYPES.CUSTOM:
      return `${baseInstruction}
      Ikuti instruksi khusus ini untuk pemformatan dan gaya bahasa: "${customPrompt || "Ringkas dengan baik"}"
      ${transcriptSection}`;

    default:
      return baseInstruction + transcriptSection;
  }
};

const extractTitle = (fullText: string): string => {
  const lines = fullText.split("\n").filter((line) => line.trim() !== "");
  let title = "Catatan Baru";

  if (lines.length > 0) {
    const headingLine = lines.find((l) => l.startsWith("#"));
    if (headingLine) {
      title = headingLine.replace(/^#+\s*/, "").trim();
    } else {
      const firstLine = lines[0].trim();
      if (firstLine.length < 50) {
        title = firstLine;
      }
    }
  }

  return title;
};

async function startServer() {
  const app = express();

  app.use(express.json({ limit: "50mb" }));

  app.post("/api/process-audio", async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            "GEMINI_API_KEY belum dikonfigurasi di server. Silakan periksa Settings > Secrets.",
        });
        return;
      }

      const { audioBase64, mimeType, type, customPrompt } = req.body ?? {};

      if (typeof audioBase64 !== "string" || audioBase64.trim().length === 0) {
        res.status(400).json({ error: "Data audio tidak valid atau kosong." });
        return;
      }

      if (typeof type !== "string" || !VALID_NOTE_TYPES.has(type)) {
        res.status(400).json({ error: "Tipe template catatan tidak valid." });
        return;
      }

      if (customPrompt !== undefined && typeof customPrompt !== "string") {
        res.status(400).json({ error: "Instruksi kustom tidak valid." });
        return;
      }

      const sanitizedCustomPrompt =
        typeof customPrompt === "string"
          ? customPrompt.slice(0, 4000)
          : undefined;

      let resolvedMimeType = "audio/webm";
      if (typeof mimeType === "string" && mimeType.trim().length > 0) {
        const baseMime = mimeType.split(";")[0].trim().toLowerCase();
        if (!/^audio\/[a-z0-9.+-]+$/.test(baseMime)) {
          res.status(400).json({ error: "Format MIME audio tidak didukung." });
          return;
        }
        resolvedMimeType = baseMime;
      }

      const noteType = type as NoteTypeValue;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: resolvedMimeType,
                data: audioBase64,
              },
            },
            {
              text: `Please listen to this recording and process it according to the system instructions for a ${noteType}. Ensure the output starts with a high-level title, followed by the requested structured format. Also, suggest 2-3 short relevant tags for categorization.`,
            },
          ],
        },
        config: {
          systemInstruction: getSystemInstruction(
            noteType,
            sanitizedCustomPrompt
          ),
        },
      });

      const fullText = response.text || "";
      const title = extractTitle(fullText);

      res.json({
        title,
        content: fullText,
        tags: ["AI Generated", noteType],
      });
    } catch (error) {
      console.error("Server Gemini API Error:", error);
      const status =
        typeof (error as { status?: number })?.status === "number"
          ? (error as { status: number }).status
          : 500;
      const message =
        status === 429
          ? "Kuota API terlampaui. Silakan coba lagi nanti atau periksa pengaturan kunci API Anda."
          : status === 400 || status === 403
            ? "Gagal mengautentikasi permintaan ke Gemini API. Periksa GEMINI_API_KEY di Settings > Secrets."
            : "Gagal memproses audio. Silakan periksa koneksi internet atau coba lagi nanti.";
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.use((req: Request, res: Response, next) => {
      if (req.method === "GET" && !req.path.startsWith("/api/")) {
        res.sendFile(path.join(distPath, "index.html"));
        return;
      }
      next();
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
