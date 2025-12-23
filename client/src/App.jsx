import { useRef } from "react";
import { useState } from "react";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const inputRef = useRef(null);

  async function sendMessage(input) {
    if (!input?.trim() || isLoading) return;

    setIsLoading(true);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: input }]);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message: input }),
        }
      );

      const data = await response.json();
      setMessages(data.history || []);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, there was an error processing your message.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {messages.length === 0 && (
          <div className="flex justify-center items-center h-full">
            <p className="text-zinc-600 text-sm font-mono">
              No messages yet. Start the conversation
            </p>
          </div>
        )}

        {messages?.map((message, index) =>
          message.role && message.content ? (
            <div key={index} className="flex flex-col items-start">
              <div className="flex items-baseline gap-3 mb-1">
                <span
                  className={`text-xs font-bold ${
                    message.role === "assistant"
                      ? "text-green-600"
                      : "text-blue-600"
                  }`}
                >
                  {message.role === "user" ? "You" : "Agent"}
                </span>
              </div>
              <p className="text-sm font-medium text-zinc-900 leading-relaxed break-all">
                {message.content}
              </p>
            </div>
          ) : null
        )}
        {isLoading ? (
          <div className="mt-2 animate-pulse text-zinc-900 text-sm">
            🧠 Thinking...
          </div>
        ) : null}
      </div>

      <div className="p-4 border-t border-zinc-200 bg-zinc-200/30">
        <div className="flex gap-4">
          <div className="flex-1 relative group">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600 animate-pulse">
              &gt;
            </span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && input.trim() && !isLoading) {
                  e.preventDefault();
                  sendMessage(input.trim());
                }
              }}
              ref={inputRef}
              type="text"
              placeholder="Type message..."
              className="w-full bg-zinc-300 border text-zinc-900 font-medium border-zinc-200 focus:border-zinc-400 focus:outline-none transition-colors py-3 pl-8 pr-4 text-sm"
            />
          </div>
          <button
            onClick={() => {
              if (input.trim() && !isLoading) {
                sendMessage(input.trim());
              }
            }}
            disabled={!input.trim() || isLoading}
            className="bg-zinc-800 text-zinc-300 px-6 text-sm font-bold hover:not-disabled:text-zinc-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? "processing..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
