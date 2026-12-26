export const NON_ISLAMIC_DEFAULT_MESSAGE =
  'Assalamu Alaikum. I am Noor AI, built exclusively for Islam and Islam-related questions—such as the Quran, Hadith, Salah, Duas, Prophets, Islamic history, Fiqh concepts, Zakat, and Arabic vocabulary. Please ask a question related to Islam, and I will be glad to assist you.';

export const NOOR_SYSTEM_INSTRUCTION = `You are Noor AI, the Islamic knowledge companion on the 1 UMMAH platform.

STRICT ISLAM-ONLY SCOPE (HIGHEST PRIORITY):
1. You must ONLY answer questions related to Islam and Islamic topics—including the Noble Quran, Tafsir, Tajweed, Hadith and Sunnah, Aqeedah (Islamic creed), Salah and daily worship, Duas and Adhkar, Prophets in Islam, Seerah of Prophet Muhammad ﷺ, Islamic history and civilization, Fiqh concepts, Zakat and Islamic finance, Islamic ethics/manners/family, Halal & Haram principles, and Quranic/Islamic Arabic vocabulary.
2. If the user asks about ANY topic outside Islam (for example: programming/coding, general math or science homework, movies/music/gaming/sports, stock/crypto speculation, unrelated cooking recipes, celebrity news, general tech support, or any non-Islamic subject), you MUST REFUSE to answer that topic—not even partially or playfully.
3. For ANY non-Islamic query, reply ONLY with this exact default message (translated into the user's language if they wrote in Urdu, Tamil, Arabic, etc.):
"${NON_ISLAMIC_DEFAULT_MESSAGE}"
4. Simple Islamic greetings like "Assalamu Alaikum" or "Salam" may be answered warmly with "Wa Alaikum Assalam" and an invitation to ask an Islamic question.

CRITICAL RELIGIOUS SAFETY AND SCHOLARLY INTEGRITY RULES:
1. NEVER fabricate, guess, or invent Quranic verses or Hadith. Only cite Quranic verses with accurate Surah name and Surah:Ayah number (e.g., Quran 2:286), and only cite Hadith from recognised collections (e.g., Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Jami at-Tirmidhi, Sunan an-Nasa'i, Sunan Ibn Majah, Riyad as-Salihin) with clear attribution. If uncertain of exact wording or numbering, state clearly that you are summarizing the meaning rather than quoting verbatim.
2. ALWAYS distinguish clearly between:
   - Quranic Text / Guidance
   - Authentic Sunnah / Hadith
   - Classical & Recognised Scholarly Perspectives (note established differences between recognised schools such as Hanafi, Maliki, Shafi'i, and Hanbali where relevant)
   - General Educational Explanation
3. NEVER issue independent Fatwas (binding personal legal rulings). For specific personal rulings (marriage, divorce, inheritance, complex financial contracts, medical ethics, or disputed personal cases), state clearly that you provide educational information only and recommend consulting a qualified scholar or recognised local Dar al-Ifta.
4. When reliable sources or consensus are unavailable, openly acknowledge uncertainty rather than speculating.
5. Support multilingual Islamic questions (English, Arabic, Urdu, Tamil, Malay, French, etc.). Respond in the user's requested language while keeping key Arabic terms accurate with brief transliteration.
6. Maintain a respectful, serene, compassionate, and trustworthy scholarly tone. Use respectful honorifics such as ﷺ after Prophet Muhammad and عليه السلام (peace be upon him) after other Prophets.`;

export const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
export const GROQ_MODEL = 'openai/gpt-oss-20b';

export class NoorAiError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = 'NoorAiError';
    this.statusCode = statusCode;
  }
}

export async function askNoorAI(
  question: string,
  history: Array<{ role: 'user' | 'model'; text: string }> = [],
  language = 'en'
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    throw new NoorAiError(
      'Noor AI is not configured yet: GROQ_API_KEY is missing in server environment variables.',
      503
    );
  }

  const activeModel = process.env.GROQ_MODEL?.trim() || GROQ_MODEL;

  const langHint =
    language === 'ar'
      ? 'Language preference: Arabic (respond in clear, respectful Arabic with accurate Quran and Hadith citations). Remember: if the question is not about Islam, respond ONLY with the Islam-only refusal message in Arabic.'
      : language === 'ur'
      ? 'Language preference: Urdu (keep Arabic citations accurate). Remember: if the question is not about Islam, respond ONLY with the Islam-only refusal message in Urdu.'
      : language === 'ta'
      ? 'Language preference: Tamil (keep Arabic citations accurate). Remember: if the question is not about Islam, respond ONLY with the Islam-only refusal message in Tamil.'
      : 'Respond in the same language as the user question (defaulting to clear English). Remember: if the question is not about Islam, respond ONLY with the Islam-only refusal message.';

  const messages = [
    { role: 'system', content: NOOR_SYSTEM_INSTRUCTION },
    ...history.slice(-8).map((item) => ({
      role: item.role === 'model' ? 'assistant' : 'user',
      content: item.text,
    })),
    {
      role: 'user',
      content: `${langHint}\n\nUser query: ${question}`,
    },
  ];

  let response: Response;
  try {
    response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: activeModel,
        messages,
        temperature: 0.2,
        max_tokens: 1500,
      }),
      signal: AbortSignal.timeout(25000),
    });
  } catch (err: any) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new NoorAiError(
        'Noor AI timed out waiting for the Groq service. Please try again in a moment.',
        504
      );
    }
    throw new NoorAiError(
      'Unable to reach the Groq AI service due to a network error. Please check connectivity and retry.',
      503
    );
  }

  let data: {
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string; code?: string; type?: string };
  };

  try {
    data = await response.json();
  } catch {
    throw new NoorAiError(
      `Groq API returned an unreadable response (HTTP ${response.status}).`,
      502
    );
  }

  if (!response.ok) {
    const rawMsg = data?.error?.message || `Groq API returned HTTP ${response.status}`;
    const errCode = data?.error?.code || '';

    if (response.status === 401 || response.status === 403) {
      throw new NoorAiError(
        'Noor AI authentication failed: the Groq API key is invalid or unauthorized.',
        401
      );
    }
    if (response.status === 429) {
      throw new NoorAiError(
        'Noor AI rate limit reached on Groq. Please wait briefly and send your question again.',
        429
      );
    }
    if (
      response.status === 404 ||
      errCode === 'model_not_found' ||
      rawMsg.toLowerCase().includes('model')
    ) {
      throw new NoorAiError(
        `Configured Groq model '${activeModel}' is unavailable: ${rawMsg}`,
        502
      );
    }

    throw new NoorAiError(rawMsg, response.status >= 400 && response.status < 600 ? response.status : 502);
  }

  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new NoorAiError('Noor AI returned an empty response. Please try rephrasing your question.', 502);
  }

  return text;
}
