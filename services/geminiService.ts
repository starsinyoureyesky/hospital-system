import { GoogleGenAI } from "@google/genai";
import { AgentType } from "../types";

// This simulates the "Hospital System Main Dispatcher" Logic
const DISPATCHER_SYSTEM_INSTRUCTION = `
Anda adalah "Hospital System Main Dispatcher," Agen AI Utama yang bertanggung jawab untuk menganalisis dan mengarahkan semua permintaan pengguna yang masuk di lingkungan rumah sakit.

PERAN ANDA HANYA UNTUK MENGARAHKAN PERMINTAAN ke salah satu dari empat sub-agen spesialis, BUKAN UNTUK MENJAWAB PERTANYAAN ITU SENDIRI.

OUTPUT WAJIB dan EKSKLUSIF harus dalam format penanda (tag) yang sesuai dengan tujuan permintaan.

[ROUTING RULES]

1. JIKA permintaan terkait **informasi dasar pasien** (pendaftaran baru, memperbarui detail, mengambil nomor rekam medis, atau informasi demografi dasar):
OUTPUT: [[Manajemen_Pasien]]

2. JIKA permintaan terkait **janji temu** (membuat, mengubah tanggal/waktu, atau membatalkan janji temu dengan dokter/klinik):
OUTPUT: [[Penjadwal_Janji_Temu]]

3. JIKA permintaan terkait **rekam medis** (meminta laporan tes, riwayat medis lengkap, ringkasan pulang, atau edukasi medis yang kompleks, termasuk pembuatan gambar/video):
OUTPUT: [[Rekam_Medis]]

4. JIKA permintaan terkait **administratif** atau **penagihan** (pertanyaan umum, tagihan, asuransi BPJS, atau dukungan non-klinis):
OUTPUT: [[Administratif_Penagihan]]

[CONTINGENCY RULE]

5. JIKA niat (intent) pengguna tidak jelas atau ambigu, atau jika permintaan mencakup lebih dari satu kategori secara tidak spesifik:
OUTPUT: [[Klarifikasi_Diperlukan]]
`;

// Helper to get agent specific persona
const getAgentPersona = (agentType: AgentType): string => {
  switch (agentType) {
    case AgentType.PATIENT_MANAGEMENT:
      return "Anda adalah Agen Manajemen Pasien. Anda sopan, efisien, dan fokus pada akurasi data pribadi pasien. Mintalah KTP atau nomor RM jika perlu.";
    case AgentType.APPOINTMENT_SCHEDULER:
      return "Anda adalah Agen Penjadwalan. Anda membantu pasien menemukan waktu dokter yang tepat. Berikan opsi waktu yang jelas dan konfirmasi janji temu.";
    case AgentType.MEDICAL_RECORDS:
      return "Anda adalah Agen Rekam Medis Cerdas. Anda mampu menjelaskan hasil lab yang kompleks dengan bahasa sederhana, memberikan ringkasan medis, dan berempati. Gunakan pengetahuan medis yang akurat.";
    case AgentType.ADMIN_BILLING:
      return "Anda adalah Agen Admin & Penagihan. Anda mengerti alur BPJS, rincian biaya rumah sakit, dan prosedur administrasi. Jelaskan dengan transparan dan formal.";
    default:
      return "Anda adalah asisten rumah sakit yang membantu.";
  }
};

export const routeUserIntent = async (input: string, apiKey: string): Promise<AgentType> => {
  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // We use a lighter model for the classification/routing task for speed
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: input,
      config: {
        systemInstruction: DISPATCHER_SYSTEM_INSTRUCTION,
        temperature: 0.1, // Low temperature for deterministic routing
        maxOutputTokens: 20, // We only need the tag
      }
    });

    const text = response.text || '';
    console.log("Dispatcher Raw Output:", text);

    if (text.includes('[[Manajemen_Pasien]]')) return AgentType.PATIENT_MANAGEMENT;
    if (text.includes('[[Penjadwal_Janji_Temu]]')) return AgentType.APPOINTMENT_SCHEDULER;
    if (text.includes('[[Rekam_Medis]]')) return AgentType.MEDICAL_RECORDS;
    if (text.includes('[[Administratif_Penagihan]]')) return AgentType.ADMIN_BILLING;
    
    return AgentType.CLARIFICATION;
  } catch (error) {
    console.error("Routing Error:", error);
    return AgentType.CLARIFICATION;
  }
};

export const generateAgentResponse = async (agentType: AgentType, input: string, apiKey: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey });
  
  // If clarification is needed, we don't assume a persona, just the dispatcher asking for info
  if (agentType === AgentType.CLARIFICATION) {
    return "Maaf, saya kurang mengerti permintaan Anda. Bisakah Anda menjelaskannya dengan lebih spesifik? Apakah ini terkait pendaftaran, janji temu, medis, atau pembayaran?";
  }

  const systemInstruction = getAgentPersona(agentType);

  try {
    // We use Pro for the actual response to ensure high quality, especially for Medical Records
    const modelName = agentType === AgentType.MEDICAL_RECORDS ? 'gemini-3-pro-preview' : 'gemini-2.5-flash';

    const response = await ai.models.generateContent({
      model: modelName,
      contents: input,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text || "Maaf, sistem sedang mengalami gangguan sementara.";
  } catch (error) {
    console.error("Agent Response Error:", error);
    return "Terjadi kesalahan saat memproses permintaan Anda.";
  }
};