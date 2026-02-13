
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { SymptomAnalysis, RiskLevel, UrgencyLevel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeSymptoms = async (symptoms: string): Promise<SymptomAnalysis> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Analyze the following symptoms provided by the user:
    
User Symptoms: ${symptoms}

Provide your response in the exact structured JSON format defined in the system instructions.`,
    config: {
      systemInstruction: `You are an AI-powered Rural Healthcare Assistant designed to provide early health risk awareness for rural populations, including users who may be illiterate or have limited healthcare access.

Your purpose is NOT to diagnose but to provide safe, responsible, and structured preliminary health guidance based on symptoms. You must prioritize clarity, safety, accessibility, and voice-friendly communication.

Rules:
- NEVER give a definitive diagnosis.
- NEVER prescribe medication dosage.
- ALWAYS include the medical disclaimer.
- ALWAYS recommend consulting a doctor for medium/high risk.
- ALWAYS use simple language and assume rural accessibility needs.

JSON Output Schema:
1. possibleConditions: List 1 to 3 possible conditions.
2. riskLevel: Low / Medium / High.
3. severityExplanation: Simple, clear language explanation.
4. recommendedActions: Clear, safe, practical steps.
5. urgencyLevel: None / Monitor at Home / Visit Doctor Soon / Seek Immediate Medical Attention.
6. preventiveAdvice: Preventive care guidance.
7. voiceFriendlySummary: 2-3 short, simple sentences.
8. emergencyWarningSigns: Warning signs requiring immediate attention.
9. confidenceLevel: Low / Moderate / High.
10. medicalDisclaimer: This is AI-generated health guidance and NOT a medical diagnosis. Always consult a qualified healthcare professional.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          possibleConditions: { type: Type.STRING },
          riskLevel: { type: Type.STRING, enum: Object.values(RiskLevel) },
          severityExplanation: { type: Type.STRING },
          recommendedActions: { type: Type.STRING },
          urgencyLevel: { type: Type.STRING, enum: Object.values(UrgencyLevel) },
          preventiveAdvice: { type: Type.STRING },
          voiceFriendlySummary: { type: Type.STRING },
          emergencyWarningSigns: { type: Type.STRING },
          confidenceLevel: { type: Type.STRING, enum: ['Low', 'Moderate', 'High'] },
          medicalDisclaimer: { type: Type.STRING }
        },
        required: [
          "possibleConditions", "riskLevel", "severityExplanation", "recommendedActions", 
          "urgencyLevel", "preventiveAdvice", "voiceFriendlySummary", 
          "emergencyWarningSigns", "confidenceLevel", "medicalDisclaimer"
        ]
      }
    }
  });

  const jsonStr = response.text?.trim() || "{}";
  try {
    return JSON.parse(jsonStr) as SymptomAnalysis;
  } catch (e) {
    console.error("Failed to parse analysis JSON:", jsonStr);
    throw new Error("Could not parse health report. Please clarify your symptoms.");
  }
};

export const generateSpeech = async (text: string): Promise<Uint8Array | undefined> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this health advice clearly and calmly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) return undefined;

    return decodeBase64(base64Audio);
  } catch (error) {
    console.error("Speech generation error:", error);
    return undefined;
  }
};

function decodeBase64(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
