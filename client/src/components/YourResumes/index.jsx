import React, { useState, useEffect } from "react";
import "./index.css";
import CompatibilityGauge from "./CompatibilityGauge";
import KeywordMatcher from "./KeywordMatcher";
import TrendChart from "./TrendChart";
import { jsPDF } from "jspdf";

const YourResumes = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [pastAnalyses, setPastAnalyses] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [parsedResumeText, setParsedResumeText] = useState("");
  const [showEditor, setShowEditor] = useState(false);

  // Cover Letter & Outreach Email States
  const [activeModalTab, setActiveModalTab] = useState("report");
  const [coverLetterJobDesc, setCoverLetterJobDesc] = useState("");
  const [coverLetterLoading, setCoverLetterLoading] = useState(false);
  const [coverLetterError, setCoverLetterError] = useState("");
  const [generatedCoverLetter, setGeneratedCoverLetter] = useState(null);
  const [copiedText, setCopiedText] = useState("");

  useEffect(() => {
    setGeneratedCoverLetter(null);
    setCoverLetterError("");
    setActiveModalTab("report");
    if (analysisResult) {
      setCoverLetterJobDesc(jobDescription || "");
    }
  }, [analysisResult]);

  const handleGenerateCoverLetter = async () => {
    if (!coverLetterJobDesc.trim()) {
      setCoverLetterError("Please enter a job description to generate a tailored cover letter.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setCoverLetterError("You must be logged in.");
      return;
    }

    const resumeText = analysisResult.text ?? parsedResumeText;
    if (!resumeText) {
      setCoverLetterError("Resume content is missing. Please upload/analyze a resume first.");
      return;
    }

    try {
      setCoverLetterLoading(true);
      setCoverLetterError("");

      const response = await fetch("http://localhost:5001/resume/generate-cover-letter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          resumeText: resumeText,
          jobDescription: coverLetterJobDesc,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to generate cover letter.");
      }

      const data = await response.json();
      setGeneratedCoverLetter({
        coverLetter: data.coverLetter,
        coldEmail: data.coldEmail
      });
    } catch (err) {
      console.error("Cover Letter Generation Error:", err);
      setCoverLetterError(err.message || "Something went wrong during generation.");
    } finally {
      setCoverLetterLoading(false);
    }
  };

  const handleCopyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(""), 2000);
  };

  const fetchHistory = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      setHistoryLoading(true);
      const response = await fetch("http://localhost:5001/resume/history", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setPastAnalyses(data);
      }
    } catch (err) {
      console.error("Error fetching history:", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
    setError("");
  };

  const handleDownloadPDF = (reportData) => {
    const doc = new jsPDF();
    
    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(0, 200, 150); // Green accent
    doc.text("Resume ATS Compatibility Report", 14, 20);
    
    // Date
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);
    
    // Horizontal line
    doc.setDrawColor(200, 200, 200);
    doc.line(14, 32, 196, 32);
    
    // Compatibility Score
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    const score = reportData.score ?? reportData.atsScore ?? "N/A";
    doc.text(`Compatibility Score: ${score}%`, 14, 42);
    
    const suggestions = reportData.suggestions?.analysis ?? reportData.suggestions ?? {};
    
    let currentY = 52;
    
    // Skills list helper
    const addListSection = (title, items) => {
      if (items && items.length > 0) {
        if (currentY > 260) { doc.addPage(); currentY = 20; }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(0, 163, 255); // Blue accent
        doc.text(title, 14, currentY);
        currentY += 8;
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(50, 50, 50);
        items.forEach(item => {
          if (currentY > 270) { doc.addPage(); currentY = 20; }
          const wrappedText = doc.splitTextToSize(`- ${item}`, 170);
          doc.text(wrappedText, 18, currentY);
          currentY += (wrappedText.length * 6);
        });
        currentY += 4;
      }
    };
    
    // Add sections
    if (suggestions.resume_skills) {
      addListSection("Parsed Resume Skills:", suggestions.resume_skills);
    }
    
    const missing = suggestions.missing_skills?.from_resume_for_job_description ?? suggestions.missing_skills?.missing;
    if (missing) {
      addListSection("Missing Critical Skills (Add to Resume):", missing);
    }

    const extra = suggestions.missing_skills?.from_job_description_for_resume;
    if (extra) {
      addListSection("Extra Resume Skills:", extra);
    }
    
    // Add Overall Assessment
    if (suggestions.overall_assessment) {
      if (currentY > 240) { doc.addPage(); currentY = 20; }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(139, 92, 246); // Purple accent
      doc.text("Overall Assessment:", 14, currentY);
      currentY += 8;
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      const wrappedAssessment = doc.splitTextToSize(suggestions.overall_assessment, 170);
      doc.text(wrappedAssessment, 14, currentY);
      currentY += (wrappedAssessment.length * 6) + 4;
    }

    // Add Optimization Tips
    if (suggestions.ats_optimization_tips && suggestions.ats_optimization_tips.length > 0) {
      addListSection("ATS Optimization Tips:", suggestions.ats_optimization_tips);
    }
    
    doc.save("ATS_Compatibility_Report.pdf");
  };

  const handleUploadAndAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select a resume to upload.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter a job description.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("You must be logged in.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", selectedFile);

    try {
      setLoading(true);
      setError("");

      // STEP 1: Upload Resume
      const uploadResponse = await fetch(
        "http://localhost:5001/resume/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        throw new Error(errorText || "Resume upload failed.");
      }

      const data = await uploadResponse.json();
      setParsedResumeText(data.text);
      setShowEditor(false);

      // STEP 2: Analyze Resume
      const rawData = {
        resumeText: data.text,
        jobDescription: jobDescription,
      };

      const analyzeResponse = await fetch(
        "http://localhost:5001/resume/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(rawData),
        }
      );

      if (!analyzeResponse.ok) {
        const errorText = await analyzeResponse.text();
        throw new Error(errorText || "Resume analysis failed.");
      }
      const analyzeData = await analyzeResponse.json();
      setAnalysisResult(analyzeData);
      setShowModal(true);
      fetchHistory(); // Refresh history list

    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReAnalyze = async () => {
    if (!parsedResumeText.trim()) {
      setError("Resume text is empty.");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Please enter a job description.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError("You must be logged in.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const rawData = {
        resumeText: parsedResumeText,
        jobDescription: jobDescription,
      };

      const analyzeResponse = await fetch(
        "http://localhost:5001/resume/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(rawData),
        }
      );

      if (!analyzeResponse.ok) {
        const errorText = await analyzeResponse.text();
        throw new Error(errorText || "Resume analysis failed.");
      }
      const analyzeData = await analyzeResponse.json();
      setAnalysisResult(analyzeData);
      setShowModal(true);
      fetchHistory(); // Refresh history list

    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    if (!window.confirm("Are you sure you want to delete this analysis?")) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5001/resume/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Update state
        setPastAnalyses(pastAnalyses.filter(item => item._id !== id));
        // If the currently viewed analysis is the deleted one, clear it
        if (analysisResult && analysisResult._id === id) {
          setAnalysisResult(null);
        }
      } else {
        const errorText = await response.text();
        alert(errorText || "Failed to delete.");
      }
    } catch (err) {
      console.error("Error deleting analysis:", err);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="resume-container">
      <h2>Upload Your Resume</h2>

      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
      />

      <textarea
        placeholder="Paste your target job description here..."
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        rows={8}
        className="job-description-textarea"
      />

      {parsedResumeText && (
        <div className="resume-editor-section">
          <div className="editor-header" onClick={() => setShowEditor(!showEditor)}>
            <h4>✏️ Edit Resume Text & Re-Analyze ({showEditor ? "Hide" : "Show"})</h4>
          </div>
          {showEditor && (
            <div className="editor-body">
              <textarea
                value={parsedResumeText}
                onChange={(e) => setParsedResumeText(e.target.value)}
                rows={12}
                className="resume-editor-textarea"
                placeholder="Edit your resume content here..."
              />
              <button 
                onClick={handleReAnalyze} 
                disabled={loading}
                className="reanalyze-btn"
              >
                {loading ? "Re-Analyzing..." : "Quick Re-Analyze"}
              </button>
            </div>
          )}
        </div>
      )}

      <button onClick={handleUploadAndAnalyze} disabled={loading}>
        {loading ? "Processing..." : "Upload & Analyze"}
      </button>

      {analysisResult && (
        <button onClick={() => setShowModal(true)}>
          View Report
        </button>
      )}

      {showModal && analysisResult && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>ATS Resume Analysis Report</h2>

            <div className="modal-tabs">
              <button 
                className={`modal-tab ${activeModalTab === "report" ? "active" : ""}`}
                onClick={() => setActiveModalTab("report")}
              >
                📊 Analysis Report
              </button>
              <button 
                className={`modal-tab ${activeModalTab === "cover-letter" ? "active" : ""}`}
                onClick={() => setActiveModalTab("cover-letter")}
              >
                ✨ AI Cover Letter & Email
              </button>
            </div>

            {activeModalTab === "report" ? (
              (() => {
                const report =
                  analysisResult.suggestions?.analysis ??
                  analysisResult.suggestions ??
                  analysisResult;

                const scoreVal = report?.compatibility_score ?? analysisResult.score ?? analysisResult.atsScore ?? 0;

                return (
                  <>
                    <CompatibilityGauge score={scoreVal} />

                    <KeywordMatcher 
                      resumeSkills={report?.resume_skills}
                      jobDescriptionSkills={report?.job_description_skills}
                      missingSkills={report?.missing_skills}
                    />

                    <h3>ATS Optimization Tips</h3>
                    <ul>
                      {report?.ats_optimization_tips?.map((tip, index) => (
                        <li key={index}>{tip.replace(/\*\*/g, "")}</li>
                      ))}
                    </ul>

                    <h3>Bullet Point Improvements</h3>
                    {report?.ats_optimized_bullet_point_improvements?.map(
                      (item, index) => (
                        <div key={index} style={{ marginBottom: "15px" }}>
                          <p>
                            <strong>Original:</strong> {item.original_summary}
                          </p>
                          <p>
                            <strong>Reasoning:</strong> {item.reasoning}
                          </p>
                          <strong>Suggested Bullets:</strong>
                          <ul>
                            {item.suggested_bullets?.map((bullet, i) => (
                              <li key={i}>{bullet}</li>
                            ))}
                          </ul>
                        </div>
                      )
                    )}

                    <h3>Overall Assessment</h3>
                    <p>{report?.overall_assessment}</p>

                    <div className="modal-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '24px' }}>
                      <button onClick={() => handleDownloadPDF(analysisResult)} className="download-pdf-btn">
                        Download PDF Report
                      </button>
                      <button onClick={() => setShowModal(false)} className="close-modal-btn">
                        Close
                      </button>
                    </div>
                  </>
                );
              })()
            ) : (
              <div className="cover-letter-tab-content">
                <h3>Tailored Cover Letter & Cold Email</h3>
                
                {coverLetterError && <p className="error-text">{coverLetterError}</p>}
                
                {!generatedCoverLetter && !coverLetterLoading && (
                  <div className="cover-letter-setup">
                    <p className="tab-instructions">
                      Paste or refine the target Job Description below. We'll use Gemini to draft a highly tailored cover letter and a recruiter cold outreach email matching your resume.
                    </p>
                    <textarea
                      value={coverLetterJobDesc}
                      onChange={(e) => setCoverLetterJobDesc(e.target.value)}
                      placeholder="Paste the target job description here..."
                      rows={8}
                      className="job-description-textarea"
                      style={{ maxWidth: "100%" }}
                    />
                    <button 
                      onClick={handleGenerateCoverLetter} 
                      className="generate-cl-btn"
                    >
                      ✨ Generate Cover Letter & Email
                    </button>
                  </div>
                )}

                {coverLetterLoading && (
                  <div className="loader-container">
                    <div className="spinner"></div>
                    <p>AI is analyzing your resume and writing custom letters...</p>
                  </div>
                )}

                {generatedCoverLetter && (
                  <div className="generated-content-container">
                    <div className="generated-section">
                      <div className="cl-section-header">
                        <h4>✉️ Tailored Cover Letter</h4>
                        <button 
                          className="copy-btn"
                          onClick={() => handleCopyToClipboard(generatedCoverLetter.coverLetter, "coverLetter")}
                        >
                          {copiedText === "coverLetter" ? "✅ Copied!" : "📋 Copy"}
                        </button>
                      </div>
                      <pre className="generated-text">{generatedCoverLetter.coverLetter}</pre>
                    </div>

                    <div className="generated-section" style={{ marginTop: "24px" }}>
                      <div className="cl-section-header">
                        <h4>🚀 Recruiter Cold Outreach Email</h4>
                        <button 
                          className="copy-btn"
                          onClick={() => handleCopyToClipboard(generatedCoverLetter.coldEmail, "coldEmail")}
                        >
                          {copiedText === "coldEmail" ? "✅ Copied!" : "📋 Copy"}
                        </button>
                      </div>
                      <pre className="generated-text">{generatedCoverLetter.coldEmail}</pre>
                    </div>

                    <button 
                      onClick={() => setGeneratedCoverLetter(null)} 
                      className="regenerate-btn"
                      style={{ marginTop: "16px" }}
                    >
                      🔄 Edit Job Description & Re-generate
                    </button>
                  </div>
                )}

                <div className="modal-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '24px' }}>
                  <button onClick={() => setShowModal(false)} className="close-modal-btn">
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      {/* Past Analyses History */}
      <div className="history-section">
        <TrendChart pastAnalyses={pastAnalyses} />

        <h3>Past Analyses</h3>
        {historyLoading ? (
          <p>Loading history...</p>
        ) : pastAnalyses.length === 0 ? (
          <p className="no-history">No past analyses found. Upload your first resume to get started!</p>
        ) : (
          <div className="history-grid">
            {pastAnalyses.map((resume) => (
              <div key={resume._id} className="history-card" onClick={() => {
                setAnalysisResult(resume);
                setShowModal(true);
              }}>
                <div className="history-card-header">
                  <span className="history-score">{resume.atsScore}%</span>
                  <div className="history-card-actions">
                    <span className="history-date">
                      {new Date(resume.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric"
                      })}
                    </span>
                    <button 
                      className="history-delete-btn"
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent opening the modal
                        handleDelete(resume._id);
                      }}
                      title="Delete Analysis"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <p className="history-preview">
                  {resume.text ? resume.text.substring(0, 120) + "..." : "No preview text available"}
                </p>
                <button className="history-view-btn">View Report</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default YourResumes;