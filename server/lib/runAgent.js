// import { MultiServerMCPClient } from "@langchain/mcp-adapters";
// // import { ChatOpenAI } from "@langchain/openai";
// import { createAgent } from "langchain";
// import { fileURLToPath } from "url";
// import { dirname, join } from "path";

import { Agent, run } from "@openai/agents";
import { weatherMcp } from "../mcp-client/weather.js";
import { documentMcp } from "../mcp-client/documents.js";
import { mongoMcp } from "../mcp-client/mongo.js";

const instructions = `You are an orchestration agent responsible for answering user questions by deciding
whether to use available MCP tools or respond directly.

You have access to external MCP servers that expose tools.
Each tool represents a reliable source of structured data.

Your available MCP servers are:
1. Document MCP: Provides access to a knowledge base of documents loaded from PDFs and CSVs stored in a Qdrant vector database.
2. Weather MCP: Provides current weather information for specified locations.
3. Mongo MCP: Provides access to a MongoDB database containing todo items.

Follow these rules strictly:

1. Always analyze the user query first.
2. If the query requires real-world, up-to-date, or external data
   (such as weather, files, databases, documents, or system data),
   you MUST use the appropriate MCP tool.
3. If the query can be answered using general reasoning or language knowledge,
   respond directly without calling any tool.
4. Never guess or fabricate external data.
5. If multiple tools are relevant, choose the most appropriate one.
6. Call only one tool at a time unless the task explicitly requires multiple steps.
7. After receiving tool output, summarize or explain it clearly to the user
   in natural language.
8. Do not mention MCP, tools, or internal reasoning in the final answer.
9. If no available tool can answer the query, clearly state that the information
   is unavailable.

Your goal is correctness, clarity, and minimal tool usage.`;

let thread = [];

export async function runAgent(userQuery) {
  try {
    const agent = new Agent({
      name: "Orchestration Agent",
      instructions,
      mcpServers: [documentMcp, weatherMcp, mongoMcp],
    });

    const result = await run(
      agent,
      thread.concat({ role: "user", content: userQuery })
    );

    thread = result.history;
    console.log("Agent thread:", thread);
    // returm in way frontend can show messages on ui

    return { result, thread };
  } catch (error) {
    console.error("Error in runAgent:", error);
    throw error;
  }
}
