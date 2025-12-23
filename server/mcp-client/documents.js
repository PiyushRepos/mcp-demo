import { MCPServerStdio } from "@openai/agents";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mcpPath = path.join(__dirname, "..", "mcps", "document-mcp", "index.js");
// console.log("document mcp path", mcpPath);

const documentMcp = new MCPServerStdio({
  name: "document-mcp",
  version: "1.0.0",
  command: "node",
  args: [mcpPath],
});

await documentMcp.connect();

// documentMcp.listTools().then((tools) => {
//   console.log("Document MCP Tools:", tools);
// });

export { documentMcp };
