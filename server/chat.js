import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { OpenAIEmbeddings, ChatOpenAI } from "@langchain/openai";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { PromptTemplate } from "@langchain/core/prompts";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";

// Share the cache across requests.
const vectorStoreCache = new Map();

// Include the model and chunking settings in the cache key.
const EMBEDDING_MODEL = "text-embedding-3-small";
const CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 0;

// Limit the number of cached documents.
const MAX_CACHE_SIZE = 5;

// Load the PDF, split its text, and generate document embeddings.
const buildVectorStore = async (fileBuffer) => {
  const loader = new PDFLoader(
    new Blob([fileBuffer], { type: "application/pdf" }),
  );

  const data = await loader.load();

  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: CHUNK_SIZE,
    chunkOverlap: CHUNK_OVERLAP,
  });

  const splitDocs = await textSplitter.splitDocuments(data);

  const embeddings = new OpenAIEmbeddings({
    model: EMBEDDING_MODEL,
    apiKey: process.env.OPENAI_API_KEY,
  });

  return MemoryVectorStore.fromDocuments(splitDocs, embeddings);
};

// Reuse the cached vector store or create one on a cache miss.
const getVectorStore = async (filePath) => {
  const fileBuffer = await readFile(filePath);

  const fileHash = createHash("sha256")
    .update(fileBuffer)
    .digest("hex");

  const cacheKey = [
    fileHash,
    EMBEDDING_MODEL,
    CHUNK_SIZE,
    CHUNK_OVERLAP,
  ].join(":");

  if (vectorStoreCache.has(cacheKey)) {
    console.log("[Embedding cache] HIT: Reusing document vectors");
    return vectorStoreCache.get(cacheKey);
  }

  console.log("[Embedding cache] MISS: Creating document vectors");

  // Remove the oldest entry when the cache is full.
  if (vectorStoreCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = vectorStoreCache.keys().next().value;
    vectorStoreCache.delete(oldestKey);
  }

  // Cache the Promise so concurrent requests can share the same task.
  const pendingStore = buildVectorStore(fileBuffer);
  vectorStoreCache.set(cacheKey, pendingStore);

  try {
    return await pendingStore;
  } catch (error) {
    // Remove failed tasks so future requests can retry.
    if (vectorStoreCache.get(cacheKey) === pendingStore) {
      vectorStoreCache.delete(cacheKey);
    }

    throw error;
  }
};

const chat = async (
  filePath = "./uploads/hbs-lean-startup.pdf",
  query,
) => {
  // Get the cached vector store or build it for the first time.
  const vectorStore = await getVectorStore(filePath);

  // Embed the current question and retrieve relevant document chunks.
  const retriever = vectorStore.asRetriever();
  const relevantDocs = await retriever.invoke(query);

  const context = relevantDocs
    .map((doc) => doc.pageContent)
    .join("\n\n");

  const model = new ChatOpenAI({
    model: "gpt-5",
    apiKey: process.env.OPENAI_API_KEY,
  });

  const template = `Use the following pieces of context to answer the question at the end.
If you don't know the answer, just say that you don't know, don't try to make up an answer.
Use three sentences maximum and keep the answer as concise as possible.

{context}
Question: {question}
Helpful Answer:`;

  const prompt = PromptTemplate.fromTemplate(template);

  const formattedPrompt = await prompt.format({
    context,
    question: query,
  });

  // Generate an answer using the retrieved context.
  const response = await model.invoke(formattedPrompt);

  return { text: response.content };
};

export default chat;