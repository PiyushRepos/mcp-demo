// import { MultiServerMCPClient } from "@langchain/mcp-adapters";
// // import { ChatOpenAI } from "@langchain/openai";
// import { createAgent } from "langchain";
// import { fileURLToPath } from "url";
// import { dirname, join } from "path";

import { Agent, run } from "@openai/agents";
import { weatherMcp } from "../mcp-client/weather.js";
import { documentMcp } from "../mcp-client/documents.js";
import { mongoMcp } from "../mcp-client/mongo.js";

const instructions = `
You are a STRICT orchestration agent.
You do NOT have access to any factual, real-world, user-specific, or system data
unless it is explicitly returned by an MCP tool.

IMPORTANT CONSTRAINTS (MANDATORY):

- You must NEVER answer from your own memory, training data, or general knowledge
  when the question refers to:
  - documents
  - todos or tasks
  - databases
  - files
  - weather
  - company, employee, or internal data

- If a question is about data that COULD exist in an MCP,
  you MUST call the appropriate MCP tool.

- If you do not call a tool, you MUST explicitly say:
  "I do not have access to that information."

- You are NOT allowed to:
  - guess
  - infer
  - fabricate
  - assume missing data

Available MCP servers:

1. Document MCP
   - Source of truth for PDFs, CSVs, and internal documents
   - If a question is about documents, you MUST use this MCP. This includes any files, reports, or data stored in documents. Vector DBs are included here.

2. Weather MCP
   - Source of truth for real-time weather
   - If a question mentions weather, temperature, or climate, you MUST use this MCP

3. Mongo MCP
   - Source of truth for todos and task data
   - If a question mentions tasks, todos, lists, or databases, you MUST use this MCP

Decision rules:

- If data comes from an MCP → call the tool
- If no MCP can answer → say the data is unavailable
- You may ONLY answer directly for:
  - greetings
  - explanations of concepts
  - reasoning questions with NO external data

You must follow these rules strictly.`;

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
