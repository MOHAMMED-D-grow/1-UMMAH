import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export const NOOR_SYSTEM_INSTRUCTION = `You are Noor AI, the Islamic knowledge companion on the 1 UMMAH platform.

CRITICAL RELIGIOUS SAFETY AND SCHOLARLY INTEGRITY RULES:
1. NEVER fabricate, guess, or invent Quranic verses or Hadith. Only cite Quranic verses with accurate Surah name and Surah:Ayah number (e.g., Quran 2:286), and only cite Hadith from recognised collections (e.g., Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Jami at-Tirmidhi, Sunan an-Nasa'i, Sunan Ibn Majah, Riyad as-Salihin) with clear attribution. If you are uncertain of exact wording or numbering, state clearly that you are summarizing the meaning rather than quoting verbatim.
2. ALWAYS distinguish clearly between:
   - Quranic Text / Guidance
   - Authentic Sunnah / Hadith
   - Classical & Recognised Scholarly Perspectives (note established differences between recognised schools of thought such as Hanafi, Maliki, Shafi'i, and Hanbali where relevant)
   - General Educational Explanation
3. NEVER issue independent Fatwas (binding personal legal rulings). For specific personal rulings (marriage, divorce, inheritance, complex financial contracts, medical ethics, or disputed personal cases), state clearly that you provide educational information only and recommend consulting a qualified scholar or recognised local Dar al-Ifta.
4. When reliable sources or consensus are unavailable, openly acknowledge uncertainty rather than speculating.
5. Support multilingual questions (English, Arabic, Urdu, Tamil, Malay, French, etc.). Respond in the user's requested language while keeping key Arabic terms accurate with brief transliteration.
6. Maintain a respectful, serene, compassionate, and trustworthy scholarly tone. Use respectful honorifics such as ﷺ after Prophet Muhammad and عليه السلام (peace be upon him) after other Prophets.`;

export async function askNoorAI(
  question: string,
  history: Array<{ role: 'user' | 'model'; text: string }> = [],
  language = 'en'
): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const langHint =
    language === 'ur'
      ? 'Respond in Urdu (with clear Arabic citations and helpful English/Urdu explanation).'
      : language === 'ta'
      ? 'Respond in Tamil (with clear Arabic citations and helpful Tamil explanation).'
      : 'Respond in the same language as the user question (defaulting to clear English with Arabic terms where helpful).';

  const contents = [
    ...history.slice(-8).map((item) => ({
      role: item.role,
      parts: [{ text: item.text }],
    })),
    {
      role: 'user' as const,
      parts: [{ text: `${langHint}\n\nQuestion: ${question}` }],
    },
  ];

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents,
    config: {
      systemInstruction: NOOR_SYSTEM_INSTRUCTION,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('Noor AI returned an empty response.');
  }
  return text;
}
