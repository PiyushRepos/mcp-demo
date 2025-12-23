import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAIEmbeddings } from "@langchain/openai";

import { fileURLToPath } from "url";
import path from "path";
import config from "../config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pdfPath = path.join(__dirname, "..", "resources", "nodejs.pdf");
console.log("pdf path", pdfPath);

const creatVectorSaveToDB = async () => {
  try {
    const loader = new PDFLoader(pdfPath);
    const docs = await loader.load();

    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    const splitDocs = await textSplitter.splitDocuments(docs);

    const embedder = new OpenAIEmbeddings({
      model: "text-embedding-3-small",
    });

    const vectorStore = await QdrantVectorStore.fromExistingCollection(
      embedder,
      {
        url: config.QDRANT_URL,
        apiKey: config.QDRANT_API_KEY,
        collectionName: "doc-knowledge-base",
      }
    );

    await vectorStore.addDocuments(splitDocs);

    console.log("Documents added to vector store successfully");
  } catch (error) {
    console.error("Error loading PDF:", error);
  }
};

creatVectorSaveToDB();
