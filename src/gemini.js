import { SYSTEM_PROMPTS } from './prompts';

export { QUESTION_TYPES } from './prompts';

// OpenRouter에서 인기 있는 무료/저렴한 모델 목록
export const OPENROUTER_MODELS = [
  { id: 'google/gemini-2.0-flash-exp:free', label: 'Gemini 2.0 Flash (무료)' },
  { id: 'google/gemini-2.5-pro-exp-03-25:free', label: 'Gemini 2.5 Pro (무료)' },
  { id: 'google/gemini-flash-1.5', label: 'Gemini 1.5 Flash' },
  { id: 'anthropic/claude-3.5-haiku', label: 'Claude 3.5 Haiku' },
  { id: 'anthropic/claude-3.7-sonnet', label: 'Claude 3.7 Sonnet' },
  { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' },
  { id: 'openai/gpt-4o', label: 'GPT-4o' },
  { id: 'meta-llama/llama-4-maverick:free', label: 'Llama 4 Maverick (무료)' },
  { id: 'deepseek/deepseek-chat-v3-0324:free', label: 'DeepSeek V3 (무료)' },
];

export async function generateQuestions({ apiKey, model, text, area, type, count }) {
  const systemPrompt = SYSTEM_PROMPTS[area]?.[type];
  if (!systemPrompt) throw new Error('유효하지 않은 영역/유형입니다.');

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.href,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `다음 지문을 분석하고, [${area} - ${type}] 유형에 해당하는 수능 국어 스타일의 5지선다 문항을 ${count}개 출제해주세요.\n\n[지문]\n${text}` },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API 오류 (${response.status})`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) throw new Error('응답이 비어 있습니다. 다시 시도해주세요.');

  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error('문항 생성에 실패했습니다. 다시 시도해주세요.');

  return JSON.parse(jsonMatch[0]);
}
