import React from "react";
import "./KeywordMatcher.css";

const KeywordMatcher = ({ resumeSkills = [], jobDescriptionSkills = [], missingSkills = {}, extraSkills = [] }) => {
  // Normalize arrays to avoid undefined crashes
  const rSkills = resumeSkills || [];
  const jdSkills = jobDescriptionSkills || [];
  const mSkills = missingSkills?.from_resume_for_job_description || missingSkills?.missing || [];
  const eSkills = extraSkills || missingSkills?.from_job_description_for_resume || [];

  // Compute matched skills: present in both resume and JD
  // Case-insensitive match check
  const matchedSkills = jdSkills.filter(jdSkill => 
    rSkills.some(rSkill => 
      rSkill.toLowerCase().trim() === jdSkill.toLowerCase().trim() ||
      jdSkill.toLowerCase().includes(rSkill.toLowerCase()) ||
      rSkill.toLowerCase().includes(jdSkill.toLowerCase())
    )
  );

  // Filter missing skills to make sure they are indeed listed as missing
  const uniqueMissing = mSkills.filter(skill => !matchedSkills.some(m => m.toLowerCase() === skill.toLowerCase()));

  return (
    <div className="keyword-matcher-container">
      <div className="matcher-column matched-column">
        <h4>Matched & Extra Skills ({matchedSkills.length + eSkills.length})</h4>
        
        {matchedSkills.length > 0 && (
          <div className="matcher-subgroup">
            <h5>✓ Match Found ({matchedSkills.length})</h5>
            <div className="skills-grid">
              {matchedSkills.map((skill, index) => (
                <span key={`matched-${index}`} className="skill-pill matched-pill">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {eSkills.length > 0 && (
          <div className="matcher-subgroup">
            <h5>★ Additional Resume Skills ({eSkills.length})</h5>
            <div className="skills-grid">
              {eSkills.map((skill, index) => (
                <span key={`extra-${index}`} className="skill-pill extra-pill">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {matchedSkills.length === 0 && eSkills.length === 0 && (
          <p className="no-skills-msg">No skills matched.</p>
        )}
      </div>

      <div className="matcher-column missing-column">
        <h4>Missing Skills ({uniqueMissing.length})</h4>
        <p className="column-desc">Add these keywords to your resume to match the job description better.</p>
        
        {uniqueMissing.length > 0 ? (
          <div className="skills-grid">
            {uniqueMissing.map((skill, index) => (
              <span key={`missing-${index}`} className="skill-pill missing-pill">
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="success-skills-msg">🎉 Awesome! No missing keywords found.</p>
        )}
      </div>
    </div>
  );
};

export default KeywordMatcher;
