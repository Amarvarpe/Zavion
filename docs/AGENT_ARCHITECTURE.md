# Zavion AI Agent Architecture

```text
Customer
  -> React Chatbot
  -> POST /api/chatbot/message
  -> Zavion Agent
  -> Gemini Developer API
  -> Controlled function tools
      - search_spaces
      - get_space_details
      - get_pricing
      - create_enquiry
  -> MongoDB
  -> Agent response
  -> Customer
```

The agent can take multiple tool steps before replying. It is intentionally prevented from directly writing arbitrary database queries.

The existing `/api/chatbot/enquiry` endpoint remains available for the current lead form.
