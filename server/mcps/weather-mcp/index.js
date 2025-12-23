import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "weather-mcp",
  description: `
Fetches real-time weather information for a given city.

Tools Description:
getWeatherInfo: Fetches current weather details for a specified city.

This tool should ONLY be used for:
- current weather conditions
- temperature or climate-related questions
- city or location-based weather queries

It should NOT be used for:
- document-based questions
- employee or CSV data
- PDFs or internal knowledge`,
  version: "1.0.0",
});

server.registerTool(
  "getWeatherInfo",
  {
    title: "Get Weather Information",
    description: "Get weather information for a city",
    inputSchema: {
      city: z.string().describe("city name (e.g. delhi, noida)"),
    },
  },
  async ({ city }) => {
    const url = `https://wttr.in/${city}?format=%c+%t`;

    try {
      const response = await fetch(url);
      // console.log("weather api response", JSON.stringify(response, null, 2));
      // console.log("weather api response text", await response.text());

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const weatherInfo = await response.text();
      console.error("weather info", weatherInfo);

      return {
        content: [
          {
            type: "text",
            text: `Weather information for ${city}: ${weatherInfo}`,
          },
        ],
      };
    } catch (error) {
      console.error("Error fetching weather information:", error);
      return {
        content: [
          {
            type: "text",
            text: `Failed to fetch weather information for ${city}: ${error?.message}`,
          },
        ],
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Weather MCP server running...");
}

main().catch((error) => {
  console.error("Error while running weather mcp", error);
});
