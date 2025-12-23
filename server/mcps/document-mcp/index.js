import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAIEmbeddings } from "@langchain/openai";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import config from "../../config.js";

const server = new McpServer({
  name: "documents-mcp",
  description: `
This tool is the ONLY source of truth for internal knowledge.

Tools Description:
queryVectorDB: Answers questions based on internal documents stored in a vector database.

It MUST be used for any question related to:
- employees
- CSV data
- PDF documents
- internal records
- stored or historical information

The agent is NOT allowed to answer these questions without calling this tool.
If relevant information is not found, the agent must say it is unavailable.`,
  version: "1.0.0",
});

server.registerTool(
  "queryVectorDB",
  {
    title: "Get Answer from Vector Database",
    description:
      "Get answers from internal documents like CSV files (e.g. employees, tables, company employee data), PDFs (e.g. nodejs, product manuals), audio transcripts (e.g. podcast transcripts, meeting recordings transcripts), and text documents stored in a vector database",
    inputSchema: {
      question: z
        .string()
        .describe("The question to answer from the documents"),
    },
  },
  async ({ question }) => {
    const embedder = new OpenAIEmbeddings({
      model: "text-embedding-3-small",
    });

    console.error("document question", question);

    const vectorStore = await QdrantVectorStore.fromExistingCollection(
      embedder,
      {
        url: config.QDRANT_URL,
        apiKey: config.QDRANT_API_KEY,
        collectionName: "doc-knowledge-base",
      }
    );

    const results = await vectorStore.similaritySearch(question, 3);
    const answers = results.map((res, index) => {
      return `Answer ${index + 1}:\n${res.pageContent}\n`;
    });

    console.error("document answers", answers);

    return {
      content: [
        {
          type: "text",
          text: `Here are the top answers from the documents:\n\n${answers.join(
            "\n"
          )}`,
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("documents-mcp server is running...");
}

main().catch((error) => {
  console.error("Error starting documents-mcp server:", error);
  process.exit(1);
});
