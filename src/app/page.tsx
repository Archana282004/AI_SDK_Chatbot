"use client";
import { useState } from "react";

type Message = {
  id: number;
  role: "user" | "ai";
  text: string;
};

export default function Page() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  async function ask() {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      text: input,
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage.text }),
      });

      const data = await res.json();

      const aiMessage: Message = {
        id: Date.now() + 1,
        role: "ai",
        text:
          data.answer ||
          "I don’t have information about that yet. You can ask about shipping, refunds, or delivery timelines.",
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 2,
          role: "ai",
          text: "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col w-full max-w-md h-screen mx-auto">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map(message => (
          <div key={message.id} className="whitespace-pre-wrap">
            <strong
              className={
                message.role === "user"
                  ? "text-blue-500"
                  : "text-green-400"
              }
            >
              {message.role === "user" ? "You: " : "AI: "}
            </strong>
            {message.text}
          </div>
        ))}

        {loading && (
          <div className="text-gray-500 italic">AI is thinking…</div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={e => {
          e.preventDefault();
          ask();
        }}
      >
       <input
          className="fixed dark:bg-blue-900 bottom-0 w-full max-w-md p-2 mb-8 border border-blue-300 dark:border-blue-800 rounded shadow-xl"
          value={input}
          placeholder="How can I help you today?"
          onChange={e => setInput(e.currentTarget.value)}
        />
      </form>
    </div>
  );
}
