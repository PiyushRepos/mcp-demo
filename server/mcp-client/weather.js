import { MCPServerStdio } from "@openai/agents";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mcpPath = path.join(__dirname, "..", "mcps", "weather-mcp", "index.js");
// console.log("weather mcp path", mcpPath);

const weatherMcp = new MCPServerStdio({
  name: "weather-mcp",
  version: "1.0.0",
  command: "node",
  args: [mcpPath],
});

await weatherMcp.connect();

// weatherMcp.listTools().then((tools) => {
//   console.log("Weather MCP Tools:", tools);
// });

export { weatherMcp };
