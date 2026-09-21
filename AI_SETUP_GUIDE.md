# Zavion AI Agent Setup — Gemini

The Zavion agent now uses Google's Gemini Developer API instead of OpenAI.

## Why Gemini?

Google currently lists a free tier for selected Gemini API models, including Gemini 3.7 Flash. The free tier has usage limits, so it is intended for development/testing rather than unlimited production traffic.

## 1. Create a Gemini API key

Create a key in Google AI Studio. Keep the key private and server-side.

## 2. Configure the backend

Open:

`backend/.env`

Add:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.7-flash
```

Do not put the key in React/frontend code.

## 3. Start the backend

```bash
cd backend
npm install
npm run dev
```

The backend should run on `http://localhost:5000`.

## 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## 5. Test the agent

Try a natural conversation:

- "Hi, I need a workspace for 4 people."
- "What options do you recommend?"
- "How much is that?"
- "I need it next Monday."
- "I'd like to enquire."

The agent uses Gemini function calling to connect the model to Zavion's MongoDB-backed tools for spaces, pricing and enquiries.

## Important

The `available` field currently represents the current database flag. It is not a real future date/time booking check. Future availability should not be represented as confirmed until a real availability/booking tool is added.
