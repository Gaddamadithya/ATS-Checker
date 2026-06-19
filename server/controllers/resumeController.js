// Write your code here
import { parseResume } from "../utils/resumeParser.js";
import { extractKeywords } from "../utils/keywordExtractor.js";
import { calculateATSScore } from "../utils/atsScore.js";
import { analyzeWithGemini, generateCoverLetterWithGemini } from "../utils/aiAnalyzer.js";
import Resume from "../models/Resume.js";

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Convert Buffer → Uint8Array
    const uint8Array = new Uint8Array(req.file.buffer);

    // Parse PDF
    const text = await parseResume(uint8Array);

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "No text extracted from PDF" });
    }

    console.log("Resume parsed. Length:", text.length);

    res.json({
      success: true,
      preview: text.substring(0, 500),
      text
    });

  } catch (err) {
    console.error("Upload Resume Error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const analyzeResume = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: "Missing resumeText or jobDescription" });
    }

    // Keyword extraction
    const jdKeywords = extractKeywords(jobDescription);
    const resumeKeywords = extractKeywords(resumeText);

    // ATS Score
    const score = calculateATSScore(jdKeywords, resumeKeywords);

    console.log("ATS Score:", score);

    // Gemini AI analysis
    const suggestions = await analyzeWithGemini(resumeText, jobDescription);

    // Save to MongoDB
    const savedResume = await Resume.create({
      userId: req.user.id,
      text: resumeText,
      atsScore: score,
      suggestions: suggestions
    });

    res.json({
      success: true,
      score,
      suggestions,
      _id: savedResume._id
    });

  } catch (err) {
    console.error("Analyze Resume Error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getPastAnalyses = async (req, res) => {
  try {
    const history = await Resume.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    console.error("Get Past Analyses Error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Resume.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!deleted) {
      return res.status(404).json({ error: "Resume analysis not found" });
    }
    res.json({ success: true, message: "Analysis deleted successfully" });
  } catch (err) {
    console.error("Delete Resume Error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const createCoverLetter = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;
    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: "Missing resumeText or jobDescription" });
    }
    console.log("[createCoverLetter] Generating cover letter & cold email...");
    const result = await generateCoverLetterWithGemini(resumeText, jobDescription);
    res.json({
      success: true,
      ...result
    });
  } catch (err) {
    console.error("Create Cover Letter Error:", err);
    res.status(500).json({ error: err.message });
  }
};