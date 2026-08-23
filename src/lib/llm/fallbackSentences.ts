import type { DailySentence } from "@/lib/llm/types";

export const fallbackSentences: DailySentence[] = [
  {
    sentence: "I'm all ears.",
    phonetic: "/aɪm ɔːl ɪərz/",
    translation: "我洗耳恭听。",
    usage: "别人要告诉你秘密时",
  },
  {
    sentence: "It's not my cup of tea.",
    phonetic: "/ɪts nɒt maɪ kʌp əv tiː/",
    translation: "这不是我喜欢的。",
    usage: "委婉表达不喜欢时",
  },
  {
    sentence: "Break the ice.",
    phonetic: "/breɪk ðə aɪs/",
    translation: "打破沉默。",
    usage: "初次见面时",
  },
  {
    sentence: "Take your time.",
    phonetic: "/teɪk jɔː taɪm/",
    translation: "慢慢来。",
    usage: "安慰别人不要着急时",
  },
  {
    sentence: "Sounds good to me.",
    phonetic: "/saʊndz ɡʊd tə miː/",
    translation: "我觉得不错。",
    usage: "同意提议时",
  },
  {
    sentence: "I'll keep that in mind.",
    phonetic: "/aɪl kiːp ðæt ɪn maɪnd/",
    translation: "我会记住的。",
    usage: "收到建议时",
  },
  {
    sentence: "Let's call it a day.",
    phonetic: "/lets kɔːl ɪt ə deɪ/",
    translation: "今天就到这吧。",
    usage: "结束工作或学习时",
  },
  {
    sentence: "I'm on my way.",
    phonetic: "/aɪm ɒn maɪ weɪ/",
    translation: "我马上到。",
    usage: "赶路时",
  },
  {
    sentence: "It's up to you.",
    phonetic: "/ɪts ʌp tə juː/",
    translation: "你决定。",
    usage: "让对方做选择时",
  },
  {
    sentence: "I can't agree more.",
    phonetic: "/aɪ kɑːnt əˈɡriː mɔː/",
    translation: "我非常同意。",
    usage: "强烈赞同别人时",
  },
  {
    sentence: "No pain, no gain.",
    phonetic: "/nəʊ peɪn nəʊ ɡeɪn/",
    translation: "没有付出就没有收获。",
    usage: "鼓励别人努力时",
  },
  {
    sentence: "Practice makes perfect.",
    phonetic: "/ˈpræktɪs meɪks ˈpɜːfɪkt/",
    translation: "熟能生巧。",
    usage: "鼓励练习时",
  },
  {
    sentence: "Better late than never.",
    phonetic: "/ˈbetə leɪt ðæn ˈnevə/",
    translation: "迟做总比不做好。",
    usage: "鼓励别人开始行动时",
  },
  {
    sentence: "Every little helps.",
    phonetic: "/ˈevri ˈlɪtl helps/",
    translation: "积少成多。",
    usage: "强调小努力也有用时",
  },
  {
    sentence: "Hang in there.",
    phonetic: "/hæŋ ɪn ðeə/",
    translation: "坚持住。",
    usage: "鼓励别人撑过困难时",
  },
  {
    sentence: "Keep it up.",
    phonetic: "/kiːp ɪt ʌp/",
    translation: "继续保持。",
    usage: "夸奖别人有进展时",
  },
  {
    sentence: "It's a piece of cake.",
    phonetic: "/ɪts ə piːs əv keɪk/",
    translation: "小菜一碟。",
    usage: "形容事情很简单时",
  },
  {
    sentence: "I'm working on it.",
    phonetic: "/aɪm ˈwɜːkɪŋ ɒn ɪt/",
    translation: "我正在努力。",
    usage: "还没完成但不想放弃时",
  },
  {
    sentence: "Let me think about it.",
    phonetic: "/let miː θɪŋk əˈbaʊt ɪt/",
    translation: "让我想想。",
    usage: "需要时间考虑时",
  },
  {
    sentence: "That makes sense.",
    phonetic: "/ðæt meɪks sens/",
    translation: "有道理。",
    usage: "理解对方的解释时",
  },
];

export function pickFallbackSentence(dateString: string): DailySentence {
  const hash = [...dateString].reduce(
    (total, char) => (total * 31 + char.charCodeAt(0)) >>> 0,
    0,
  );
  return fallbackSentences[hash % fallbackSentences.length];
}
