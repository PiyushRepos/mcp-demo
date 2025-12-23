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
                      ? "text-green-500"
                      : "text-blue-500"
                  }`}
                >
                  {message.role === "user" ? "You" : "Assistant"}
                </span>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed break-all">
                {message.content}
              </p>
            </div>
          ) : null
        )}
        {isLoading ? (
          <div className="mt-2 animate-pulse text-zinc-500 text-sm">
            🤯 Thinking...
          </div>
        ) : null}
      </div>

      <div className="p-4 border-t border-zinc-800 bg-zinc-900/30">
        <div className="flex gap-4">
          <div className="flex-1 relative group">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-500 animate-pulse">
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
              className="w-full bg-black border border-zinc-800 focus:border-zinc-700 focus:outline-none transition-colors text-zinc-100 placeholder:text-zinc-700 py-3 pl-8 pr-4 text-sm"
            />
          </div>
          <button
            onClick={() => {
              if (input.trim() && !isLoading) {
                sendMessage(input.trim());
              }
            }}
            disabled={!input.trim() || isLoading}
            className="bg-zinc-800 text-zinc-400 px-6 text-sm font-bold hover:text-zinc-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
