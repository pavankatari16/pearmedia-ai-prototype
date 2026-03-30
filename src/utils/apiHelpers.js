import { ERROR_MESSAGES, SYSTEM_PROMPTS } from './constants.js';

const getGeminiKey = () => import.meta.env.VITE_GEMINI_KEY;

const extractText = (data) => data?.candidates?.[0]?.content?.parts?.[0]?.text;

export const enhancePrompt = async (input) => {
  const apiKey = getGeminiKey();
  
  if (!apiKey) {
    return `${input}, highly detailed, realistic`;
  }

  const url = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: `User input: "${input}"\n\n${SYSTEM_PROMPTS.ENHANCE_IMAGE}` }]
        }]
      })
    });

    if (!res.ok) throw new Error(ERROR_MESSAGES.API_FAILED);

    const data = await res.json();
    let text = extractText(data);
    
    if (!text) return input;

    // Clean response (Anti-hallucination)
    // Remove "cinematic" repetitions (just replace all and maybe we add one at the end if we wanted, but prompt said remove repetitions)
    text = text.replace(/cinematic/gi, '').trim();
    // Normalize whitespace
    text = text.replace(/\s+/g, ' ');

    // Validation: Check if output contains at least one meaningful keyword from the input
    // To keep it simple, checking if any word longer than 3 chars from input is in the output
    const inputWords = input.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const textLower = text.toLowerCase();
    const hasKeyword = inputWords.length === 0 || inputWords.some(w => textLower.includes(w));

    if (!hasKeyword) {
      console.warn("Hallucination detected. Output did not match input subject.");
      return input;
    }

    return text || input;
  } catch (err) {
    console.error(err);
    return input;
  }
};

export const analyzeImage = async (base64) => {
  const apiKey = getGeminiKey();
  
  const fallbackResponse = {
    subject: "object",
    style: "realistic",
    lighting: "natural",
    palette: "balanced colors"
  };

  if (!apiKey) {
    return fallbackResponse;
  }

  const url = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: SYSTEM_PROMPTS.ANALYZE_IMAGE },
            {
              inlineData: {
                mimeType: "image/png",
                data: base64.includes(",") ? base64.split(",")[1] : base64
              }
            }
          ]
        }]
      })
    });

    if (!res.ok) throw new Error(ERROR_MESSAGES.API_FAILED);

    const data = await res.json();
    const rawText = extractText(data);
    
    if (!rawText) return fallbackResponse;
    
    const cleaned = rawText.replace(/```json|```/g, '').trim();
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return fallbackResponse;
    }

    // Normalize analysis output
    return {
      subject: parsed.subject || fallbackResponse.subject,
      style: parsed.style || fallbackResponse.style,
      lighting: parsed.lighting || fallbackResponse.lighting,
      palette: parsed.palette || fallbackResponse.palette
    };

  } catch (err) {
    console.error(err);
    return fallbackResponse;
  }
};

export const generateImage = async (prompt) => {
  if (!prompt || !prompt.trim()) {
    throw new Error("Please enter a valid prompt to generate an image.");
  }

  const hfKey = import.meta.env.VITE_HF_KEY;
  const fallbackUrl = `https://picsum.photos/seed/${encodeURIComponent(prompt)}-${Date.now()}/1024/1024`;
  const fallbackVariationUrl = `https://picsum.photos/seed/${encodeURIComponent(prompt)}-${Date.now() + 1}/1024/1024`;

  if (!hfKey) {
    return [fallbackUrl, fallbackVariationUrl];
  }

  const finalPrompt = `${prompt}, highly detailed, realistic, sharp focus`;
  console.log("HF Prompt:", finalPrompt);

  const fetchImage = async (retryCount = 0) => {
    const res = await fetch("https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-2", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${hfKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ 
        inputs: finalPrompt,
        options: { wait_for_model: true }
      })
    });

    if (res.status === 503 && retryCount < 2) {
      await new Promise(r => setTimeout(r, 3000));
      return fetchImage(retryCount + 1);
    }
    
    if (!res.ok) throw new Error("Hugging Face API failed");
    
    const contentType = res.headers.get("content-type");
    if (!contentType || !contentType.includes("image")) {
      throw new Error(`Invalid image response: ${contentType}`);
    }
    
    return res;
  };

  try {
    const res = await fetchImage();
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    
    return [url, fallbackUrl];
  } catch (err) {
    console.error(err);
    return [fallbackUrl, fallbackVariationUrl];
  }
};
