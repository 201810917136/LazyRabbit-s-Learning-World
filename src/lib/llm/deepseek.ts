import { dailySentenceSchema, type DailySentence } from "@/lib/llm/types";

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
const REQUEST_TIMEOUT_MS = 15_000;

type GenerateDailySentenceInput = {
  dateString: string;
  level: string;
  promptConfig: string;
  recentSentences: string[];
};

export async function generateDailySentence({
  dateString,
  level,
  promptConfig,
  recentSentences,
}: GenerateDailySentenceInput): Promise<DailySentence> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY 未配置");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const configHint =
    promptConfig && promptConfig !== "{}" ? `\n课程配置：${promptConfig}` : "";

  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        temperature: 1.0,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "你是面向中文初学者的英语口语老师。每次只教一句真正地道的日常英语表达，句子要短、常用、适合 A1 初级学习者。只输出 JSON，不要输出任何其他文字。",
          },
          {
            role: "user",
            content: `今天是 ${dateString}，学生水平：${level}。${configHint}\n请生成一句新的英语日常表达，不要重复这些近期句子：${recentSentences.join("；") || "（暂无）"}。\nJSON 格式：{"sentence":"英文句子","phonetic":"音标","translation":"中文翻译","usage":"什么场景使用"}。\n要求：句子不超过 12 个单词，翻译要口语化，场景用一句话说清楚。`,
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`DeepSeek 请求失败：HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content ?? "";
    const jsonText = content
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    let parsed;
    try {
      parsed = dailySentenceSchema.safeParse(JSON.parse(jsonText));
    } catch {
      throw new Error("DeepSeek 返回内容不是合法 JSON");
    }

    if (!parsed.success) {
      throw new Error("DeepSeek 返回内容缺少必要字段");
    }

    return parsed.data;
  } finally {
    clearTimeout(timer);
  }
}
