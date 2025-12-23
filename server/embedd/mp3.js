import { OpenAIWhisperAudio } from "@langchain/community/document_loaders/fs/openai_whisper_audio";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAIEmbeddings } from "@langchain/openai";

import { fileURLToPath } from "url";
import path from "path";
import config from "../config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mp3Path = path.join(__dirname, "..", "resources", "barack.mp3");
console.log("mp3 path", mp3Path);

const creatVectorSaveToDB = async () => {
  try {
    const loader = new OpenAIWhisperAudio(mp3Path, {
      transcriptionCreateParams: {
        language: "en",
        model: "gpt-4o-mini-transcribe-2025-12-15",
      },
    });

    const docs = await loader.load();

    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    const splitDocs = await textSplitter.splitDocuments(docs);

    const embedder = new OpenAIEmbeddings({
      model: "text-embedding-3-small",
    });

    const vectorStore = await QdrantVectorStore.fromDocuments(
      splitDocs,
      embedder,
      {
        url: config.QDRANT_URL,
        apiKey: config.QDRANT_API_KEY,
        collectionName: "doc-knowledge-base",
      }
    );

    console.log("MP3 loaded and saved to vector DB successfully.");
  } catch (error) {
    console.error("Error loading MP3:", error);
  }
};

creatVectorSaveToDB();
