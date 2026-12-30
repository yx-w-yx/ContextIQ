import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer"; // Import multer
import chat from "./chat.js";
import chatMCP from "./chat-mcp.js";


dotenv.config();

const app = express();
app.use(cors());

// Configure multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  },
});
const upload = multer({ storage: storage });

const PORT = 5001;

let filePath;

app.post("/upload", upload.single("file"), (req, res) => {
  // Use multer to handle file upload
  filePath = req.file.path; // The path where the file is temporarily saved
  res.send(filePath + " upload successfully.");
});

app.get("/chat", async (req, res) => {
  const question = req.query.question;

  // Query parameters arrive as strings.
  const searchWeb = req.query.searchWeb === "true";

  if (typeof question !== "string" || !question.trim()) {
    return res.status(400).json({
      error: "A question is required.",
    });
  }

  try {
    const ragResp = await chat(filePath, question);

    let mcpAnswer = null;
    let mcpError = null;

    // Search the web only when explicitly enabled.
    if (searchWeb) {
      try {
        const mcpResp = await chatMCP(question);
        mcpAnswer = mcpResp.text;
      } catch (error) {
        console.error("Web search failed:", error);
        mcpError = "Web search failed. Please try again.";
      }
    }

    // Keep the document answer even if web search fails.
    res.json({
      ragAnswer: ragResp.text,
      mcpAnswer,
      mcpError,
    });
  } catch (error) {
    console.error("Document question answering failed:", error);

    res.status(500).json({
      error: "Unable to answer the document question.",
    });
  }
});


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
