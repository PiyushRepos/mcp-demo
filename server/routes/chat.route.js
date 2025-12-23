import { Router } from "express";
import { runAgent } from "../lib/runAgent.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const userQuery = req.body?.message;
    const { result, thread } = await runAgent(userQuery);

    const messageHistory = thread?.map((msg) => ({
      role: msg.role,
      content: msg.role === "assistant" ? msg.content[0]?.text : msg.content,
    }));

    res
      .status(200)
      .json({ answer: result.finalOutput, history: messageHistory });
  } catch (error) {
    console.error("Error in chat route:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
