# Zavion AI Agent

Zavion's customer-facing AI Concierge is a tool-using agent powered by Gemini.

## Agent capabilities

- Natural conversational understanding
- Conversation context
- Space recommendations
- Live MongoDB-backed space lookup
- Pricing lookup
- Confirmed enquiry creation
- Receptionist handoff guidance
- Indian 10-digit phone validation
- Protection against invented pricing/details

## Gemini integration

The backend calls the Gemini Developer API directly using Node's built-in `fetch`, so no additional AI SDK dependency is required.

Environment variables:

```env
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.7-flash
```

Never expose the Gemini API key in the frontend.
