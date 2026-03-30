# PearMedia AI Prototype

A clean, responsive React web application that lets users generate and enhance AI images using the free Google Gemini API.

This project is built to work immediately, even without an API key, by using a built-in fallback system.

This project supports real-time AI image generation using Stable Diffusion via Hugging Face, with a fallback system when API keys are not available.

## Features

**1. Creative Studio (Text to Image)**
- Type a simple prompt
- Enhance it into a detailed cinematic prompt
- Generate a real AI image via Stable Diffusion
- Features: Copy prompt, regenerate, and download

**2. Style Lab (Image to Image)**
- Upload any local image
- Automatically extract style, subject, lighting, and colors
- Generate new variations based on the uploaded style

## Tech Stack

- **Frontend**: React (Vite)
- **Styling**: Tailwind CSS
- **API Requests**: Native Fetch API
- **AI Models**: Google Gemini (gemini-1.5-flash) & Hugging Face (Stable Diffusion 2)

## How to Run

1. **Install dependencies**:
```bash
npm install
```

2. **Start the development server**:
```bash
npm run dev
```

*Note: The app is configured with fallback responses. It will work perfectly right out of the box without needing any API setup.*

## Environment Variables (Optional)

If you want to use the live AI Models instead of the fallback responses, create a `.env` file in the root directory:

```env
VITE_GEMINI_KEY=your_gemini_api_key
VITE_HF_KEY=your_huggingface_api_key
```

## Deployment (Vercel)

This project is completely serverless and ready for Vercel.

1. Create a GitHub repo and push your code.
2. Go to Vercel and import the repository.
3. (Optional) Add `VITE_GEMINI_KEY` in the Environment Variables section.
4. Click **Deploy**.
