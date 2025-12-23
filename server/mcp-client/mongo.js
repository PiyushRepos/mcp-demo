import { MCPServerStdio } from "@openai/agents";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mcpPath = path.join(__dirname, "..", "mcps", "mongo-mcp", "index.js");
// console.log("mongo mcp path", mcpPath);

const mongoMcp = new MCPServerStdio({
  name: "mongo-mcp",
  version: "1.0.0",
  command: "node",
  args: [mcpPath],
});

await mongoMcp.connect();

// mongoMcp.listTools().then((tools) => {
//   console.log("Mongo MCP Tools:", tools);
// });

export { mongoMcp };
