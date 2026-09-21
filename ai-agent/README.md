# Zavion AI Agent

The agent lives in `backend/services/zavionAgent.js`.

It uses Gemini function calling to decide when it needs Zavion's own tools. Google documents function calling as a way for Gemini to return structured function calls that the application executes and then feeds back to the model.

Current tools:

1. `search_spaces`
2. `get_space_details`
3. `get_pricing`
4. `create_enquiry`

The business logic is provider-independent; the model transport is the Gemini Developer API.
