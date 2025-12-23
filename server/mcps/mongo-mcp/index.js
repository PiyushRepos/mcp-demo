import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import TodoModel from "../../db/models/todo.model.js";
import { connectToDatabase } from "../../db/db.js";

const server = new McpServer({
  name: "mongo-todo-mcp",
  description: `
Fetches all todo items from MongoDB.

Use this ONLY for:
- retrieving structured todo data
- listing tasks

Do NOT use this tool for:
- document or PDF questions
- semantic search
- weather or external data`,
  version: "1.0.0",
});

server.registerTool(
  "getAllTodos",
  {
    title: "Get All Todos",
    description: "Fetch all todo items from the MongoDB database",
    inputSchema: {},
  },
  async () => {
    try {
      const todos = await TodoModel.find({}).limit(50);

      return {
        content: todos.map((todo) => ({
          type: "text",
          text: `- [${todo.completed ? "x" : " "}] ${todo.title}: ${
            todo.description || ""
          }`,
        })),
      };
    } catch (error) {
      console.error("Error fetching todos:", error);
      return {
        content: [
          {
            type: "text",
            text: `Error fetching todos: ${error.message}`,
          },
        ],
      };
    }
  }
);

server.registerTool(
  "addTodo",
  {
    title: "Add Todo",
    description: "Add a new todo item to the MongoDB database",
    inputSchema: {
      title: z.string().describe("Title of the todo item"),
      description: z
        .string()
        .optional()
        .describe("Description of the todo item"),
    },
  },
  async ({ title, description }) => {
    if (!title.trim()) {
      return {
        content: [
          {
            type: "text",
            text: "Title is required.",
          },
        ],
      };
    }

    try {
      const newTodo = new TodoModel({ title, description });
      await newTodo.save();

      return {
        content: [
          {
            type: "text",
            text: `Todo item "${title}" added successfully.`,
          },
        ],
      };
    } catch (error) {
      console.error("Error adding todos:", error);

      return {
        content: [
          {
            type: "text",
            text: `Error adding todo: ${error.message}`,
          },
        ],
      };
    }
  }
);

server.registerTool(
  "getAllCompletedTodos",
  {
    title: "Get All Completed Todos",
    description: "Fetch all completed todo items from the MongoDB database",
    inputSchema: {},
  },
  async () => {
    try {
      const todos = await TodoModel.find({ completed: true }).limit(50);
      return {
        content: todos.map((todo) => ({
          type: "text",
          text: `- [x] ${todo.title}: ${todo.description || ""}`,
        })),
      };
    } catch (error) {
      console.error("Error fetching completed todos:", error);

      return {
        content: [
          {
            type: "text",
            text: `Error fetching completed todos: ${error.message}`,
          },
        ],
      };
    }
  }
);

server.registerTool(
  "getAllPendingTodos",
  {
    title: "Get All Pending Todos",
    description:
      "Fetch all pending or not completed todo items from the MongoDB database",
    inputSchema: {},
  },
  async () => {
    try {
      const todos = await TodoModel.find({ completed: false }).limit(50);
      return {
        content: todos.map((todo) => ({
          type: "text",
          text: `- [ ] ${todo.title}: ${todo.description || ""}`,
        })),
      };
    } catch (error) {
      console.error("Error fetching pending todos:", error);
      return {
        content: [
          {
            type: "text",
            text: `Error fetching pending todos: ${error.message}`,
          },
        ],
      };
    }
  }
);

async function main() {
  await connectToDatabase();

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("mongo-todo-mcp server is running...");
}

main().catch((error) => {
  console.error("Error starting mongo-todo-mcp server:", error);
  process.exit(1);
});
