import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { upload } from "../middleware/upload.js";
import { uploadResume, analyzeResume, getPastAnalyses, deleteResume, createCoverLetter } from "../controllers/resumeController.js";

const router = express.Router();

router.post("/upload", authMiddleware, upload.single("resume"), uploadResume);
router.post("/analyze", authMiddleware, analyzeResume);
router.get("/history", authMiddleware, getPastAnalyses);
router.delete("/:id", authMiddleware, deleteResume);
router.post("/generate-cover-letter", authMiddleware, createCoverLetter);

export default router;