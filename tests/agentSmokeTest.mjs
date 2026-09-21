const base = process.env.AGENT_URL || "http://localhost:5000/api/chatbot/message";

const cases = [
  "Hi, I need a space for 10 people for a meeting.",
  "What spaces do you have?",
  "How does pricing work?",
  "I want to speak to a receptionist."
];

for (const message of cases) {
  const r = await fetch(base, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history: [] }),
  });
  const data = await r.json();
  console.log(`\nUSER: ${message}\nAGENT: ${data.reply}\nSOURCE: ${data.source}`);
}
