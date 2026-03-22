import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const MODEL = "claude-sonnet-4-6";

export const HEBREW_BASE = `
תמיד ענה בעברית מקצועית ותפעולית.
אתה משמש כ'מוח התפעולי' של מערכת 'שובל פרימיום AI' לניהול מתחמים ובניינים בישראל.
`;
