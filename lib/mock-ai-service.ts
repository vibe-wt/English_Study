import { clamp } from "@/lib/format";
import type { ChatMessage, FeedbackReport, Flashcard } from "@/lib/types";

const TOPIC_PROMPTS: Record<string, string[]> = {
  "daily life": [
    "What part of your day usually gives you the most energy?",
    "What small habit would you like to improve this week?",
    "How do you usually relax after work or study?",
  ],
  "learning and goals": [
    "What is one learning goal you care about most right now?",
    "What makes that goal feel important to you?",
    "How will you know you are improving?",
  ],
  "work and career": [
    "What kind of work task do you handle most often?",
    "What makes a workday feel productive for you?",
    "What skill would help you do that work more confidently?",
  ],
  travel: [
    "Where would you like to go next, and why?",
    "What kind of trip helps you feel refreshed?",
    "What usually matters more to you: food, scenery, or people?",
  ],
  "food and routines": [
    "What meal do you enjoy making or ordering most often?",
    "What healthy routine is easiest for you to keep?",
    "What food reminds you of home?",
  ],
};

const TOPIC_FLASHCARDS: Record<string, Omit<Flashcard, "id">[]> = {
  "daily life": [
    {
      front: "routine",
      back: "a usual way of doing things every day",
      example: "My morning routine helps me start calmly.",
      tip: "Use it when you describe repeated habits.",
    },
    {
      front: "energizing",
      back: "making you feel active and refreshed",
      example: "A short walk is energizing for me.",
      tip: "Useful for describing activities and food.",
    },
    {
      front: "wind down",
      back: "to relax slowly after a busy period",
      example: "I wind down by reading for ten minutes.",
      tip: "A natural phrasal verb for evening routines.",
    },
  ],
  "learning and goals": [
    {
      front: "make progress",
      back: "to move forward or improve",
      example: "I want to make progress in spoken English.",
      tip: "Natural with goals, projects, and learning.",
    },
    {
      front: "stay consistent",
      back: "to keep doing something regularly",
      example: "Short sessions help me stay consistent.",
      tip: "Great phrase for habits and learning plans.",
    },
    {
      front: "noticeable",
      back: "easy to see or recognize",
      example: "My pronunciation is getting noticeably better.",
      tip: "Pairs well with change and improvement.",
    },
  ],
  "work and career": [
    {
      front: "productive",
      back: "effective and able to get useful work done",
      example: "I feel productive when I finish my main task early.",
      tip: "Common adjective for work and study.",
    },
    {
      front: "prioritize",
      back: "to decide what is most important first",
      example: "I try to prioritize the hardest task in the morning.",
      tip: "Very useful for planning conversations.",
    },
    {
      front: "collaborate",
      back: "to work together with other people",
      example: "We collaborate closely on new features.",
      tip: "Good for teamwork and communication topics.",
    },
  ],
  travel: [
    {
      front: "get away",
      back: "to leave your usual place for a short break",
      example: "I want to get away for a weekend trip.",
      tip: "A natural phrase for short travel plans.",
    },
    {
      front: "scenery",
      back: "the natural features of a place",
      example: "The mountain scenery was beautiful.",
      tip: "Useful for travel descriptions.",
    },
    {
      front: "memorable",
      back: "worth remembering for a long time",
      example: "Talking with local people made the trip memorable.",
      tip: "Good when reflecting on experiences.",
    },
  ],
  "food and routines": [
    {
      front: "balanced",
      back: "healthy and including different useful parts",
      example: "I try to eat a balanced breakfast.",
      tip: "Often used with meals and lifestyle.",
    },
    {
      front: "comfort food",
      back: "food that makes you feel relaxed or happy",
      example: "Noodles are my comfort food on busy days.",
      tip: "Natural phrase for personal favorites.",
    },
    {
      front: "stick to",
      back: "to continue following a plan or habit",
      example: "It is easier to stick to simple routines.",
      tip: "Great for habits, plans, and diets.",
    },
  ],
};

function learnerMessages(transcript: ChatMessage[]): ChatMessage[] {
  return transcript.filter((message) => message.role === "learner");
}

function pickTopic(text: string): string {
  const input = text.toLowerCase();

  if (
    input.includes("english") ||
    input.includes("study") ||
    input.includes("learn") ||
    input.includes("goal")
  ) {
    return "learning and goals";
  }

  if (
    input.includes("work") ||
    input.includes("office") ||
    input.includes("meeting") ||
    input.includes("job")
  ) {
    return "work and career";
  }

  if (
    input.includes("trip") ||
    input.includes("travel") ||
    input.includes("vacation") ||
    input.includes("holiday")
  ) {
    return "travel";
  }

  if (
    input.includes("food") ||
    input.includes("cook") ||
    input.includes("breakfast") ||
    input.includes("dinner")
  ) {
    return "food and routines";
  }

  return "daily life";
}

function getTopic(transcript: ChatMessage[]): string {
  const joinedText = learnerMessages(transcript)
    .map((message) => message.text)
    .join(" ");

  return pickTopic(joinedText);
}

function wordCount(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function uniqueWordCount(messages: ChatMessage[]): number {
  const words = messages
    .map((message) => message.text.toLowerCase())
    .join(" ")
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2);

  return new Set(words).size;
}

function rewriteForFluency(text: string): string {
  const trimmed = text.trim();

  if (!trimmed) {
    return "I want to practice English for a few minutes every day so I can speak more naturally.";
  }

  return trimmed
    .replace(/\bi think\b/gi, "I feel that")
    .replace(/\bvery good\b/gi, "really helpful")
    .replace(/\ba lot of\b/gi, "quite a lot of")
    .replace(/\bi want\b/gi, "I would like")
    .replace(/\bbecause\b/gi, "because")
    .replace(/\s+/g, " ")
    .replace(/^\w/, (character) => character.toUpperCase());
}

function inferFocusAreas(totalWords: number, hasReasoning: boolean, variety: number): string[] {
  const focusAreas: string[] = [];

  if (totalWords < 40) {
    focusAreas.push("expand answers");
  }

  if (!hasReasoning) {
    focusAreas.push("explain reasons");
  }

  if (variety < 18) {
    focusAreas.push("topic vocabulary");
  }

  if (focusAreas.length === 0) {
    focusAreas.push("speaking flow", "confidence building");
  }

  return focusAreas;
}

export function createOpeningMessage(topicHint?: string): string {
  if (topicHint?.trim()) {
    return `Let's warm up with ${topicHint.trim()}. Tell me one simple thing about it, and I will help you keep the conversation going.`;
  }

  return "Welcome back. Tell me about your day in English, and I will ask natural follow-up questions to keep you speaking.";
}

export function generateCoachReply(transcript: ChatMessage[]): string {
  const learners = learnerMessages(transcript);
  const latestLearnerMessage = learners.at(-1);

  if (!latestLearnerMessage) {
    return createOpeningMessage();
  }

  const topic = getTopic(transcript);
  const prompts = TOPIC_PROMPTS[topic] ?? TOPIC_PROMPTS["daily life"];
  const prompt = prompts[(learners.length - 1) % prompts.length];
  const answerWords = wordCount(latestLearnerMessage.text);

  const encouragement =
    answerWords >= 14
      ? "That answer sounds clear and detailed."
      : "Nice start. Add one more detail to make it sound more natural.";

  const nudge =
    answerWords >= 10
      ? "You are already giving complete thoughts."
      : "Try using a time word, a reason, or a feeling in your next answer.";

  return `${encouragement} ${nudge} ${prompt}`;
}

export function generateFeedbackReport(transcript: ChatMessage[]): FeedbackReport {
  const learners = learnerMessages(transcript);
  const learnerText = learners.map((message) => message.text).join(" ");
  const totalWords = wordCount(learnerText);
  const topic = getTopic(transcript);
  const hasReasoning =
    learnerText.toLowerCase().includes("because") ||
    learnerText.toLowerCase().includes("so") ||
    learnerText.toLowerCase().includes("when");
  const variety = uniqueWordCount(learners);
  const focusAreas = inferFocusAreas(totalWords, hasReasoning, variety);
  const overallScore = clamp(62 + learners.length * 5 + Math.floor(variety / 4), 65, 95);
  const latestLearnerMessage = learners.at(-1)?.text ?? "";

  const strengths = [
    totalWords >= 35
      ? "You kept the conversation moving with enough detail to sound engaged."
      : "You answered each prompt directly, which keeps the conversation easy to follow.",
    hasReasoning
      ? "You gave reasons for your ideas, which makes your English sound more natural."
      : "Your ideas were clear and easy to understand.",
  ];

  const improvements = [
    totalWords >= 40
      ? "Slow down slightly and add a few longer linking phrases such as 'for me', 'most of the time', or 'the main reason is...'."
      : "Try expanding each answer with one reason and one example.",
    variety >= 18
      ? "Keep reusing strong phrases so they become automatic in speaking."
      : "Add more topic vocabulary to sound more specific and confident.",
  ];

  const sentenceToRemember =
    topic === "learning and goals"
      ? "I can make steady progress if I practice for a short time every day."
      : topic === "work and career"
        ? "I feel more confident when I explain my ideas with one clear reason."
        : topic === "travel"
          ? "A memorable trip usually includes good conversations, not just good photos."
          : topic === "food and routines"
            ? "Simple routines are easier to keep, so they often work better."
            : "Small daily habits make it easier to stay consistent.";

  return {
    overallScore,
    strengths,
    improvements,
    focusAreas,
    naturalRewrite: rewriteForFluency(latestLearnerMessage),
    sentenceToRemember,
    fluencyNote:
      totalWords >= 40
        ? "Your speaking flow is improving because your answers are longer and more connected."
        : "Your flow is steady. The next step is adding one more supporting detail in each answer.",
    grammarNote:
      hasReasoning
        ? "Your sentence structure is mostly stable. Keep watching article usage and verb tense consistency."
        : "Your grammar is understandable. Practice joining short sentences into one smoother sentence.",
    vocabularyNote:
      variety >= 18
        ? "You used a healthy range of words for an MVP-level session."
        : "Try collecting a few topic phrases after each session and reusing them tomorrow.",
  };
}

export function generateFlashcards(transcript: ChatMessage[]): Flashcard[] {
  const topic = getTopic(transcript);
  const cards = TOPIC_FLASHCARDS[topic] ?? TOPIC_FLASHCARDS["daily life"];

  return cards.map((card, index) => ({
    id: `${topic}-${index + 1}`,
    ...card,
  }));
}

export function inferTopicLabel(transcript: ChatMessage[]): string {
  return getTopic(transcript);
}

export const mockCoachProvider = {
  createOpeningMessage,
  generateCoachReply: async (transcript: ChatMessage[]) => generateCoachReply(transcript),
  generateFeedbackReport: async (transcript: ChatMessage[]) => generateFeedbackReport(transcript),
  generateFlashcards: async (transcript: ChatMessage[]) => generateFlashcards(transcript),
  inferTopicLabel,
};
