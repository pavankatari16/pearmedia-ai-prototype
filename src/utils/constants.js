export const SYSTEM_PROMPTS = {
  ENHANCE_IMAGE: `Rewrite ONLY this input into a clear image description.
Rules:
- Keep same subject
- Do NOT invent new scenes
- Max 25 words
- One sentence only`,
  ANALYZE_IMAGE: `Analyze this image and return ONLY JSON:
{
"subject": "",
"style": "",
"lighting": "",
"palette": ""
}`
};

export const API_MODELS = {
  GEMINI_VISION: "gemini-1.5-flash",
};

export const ERROR_MESSAGES = {
  MISSING_KEYS: "API key missing. Using fallback mode.",
  API_FAILED: "Something went wrong. Try again.",
  EMPTY_INPUT: "Please enter a prompt.",
  IMAGE_UPLOAD: "Failed to upload image. Try again.",
};
