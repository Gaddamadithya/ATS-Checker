import React, { useEffect, useState } from "react";
import "./CompatibilityGauge.css";

const CompatibilityGauge = ({ score }) => {
  const [offset, setOffset] = useState(213.6);
  const radius = 34;
  const circumference = 2 * Math.PI * radius; // ~213.6

  useEffect(() => {
    const progressOffset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
    // Tiny delay to trigger CSS transition animation on mount
    const timer = setTimeout(() => {
      setOffset(progressOffset);
    }, 100);
    return () => clearTimeout(timer);
  }, [score, circumference]);

  // Determine color theme based on score
  let strokeColor = "#ef4444"; // Red
  let label = "Weak Match";
  let themeClass = "gauge-weak";

  if (score >= 75) {
    strokeColor = "#10b981"; // Green
    label = "Excellent Match";
    themeClass = "gauge-excellent";
  } else if (score >= 50) {
    strokeColor = "#f59e0b"; // Orange
    label = "Good Match";
    themeClass = "gauge-good";
  }

  return (
    <div className={`compatibility-gauge-container ${themeClass}`}>
      <div className="gauge-svg-wrapper">
        <svg viewBox="0 0 80 80" className="gauge-svg">
          <circle cx="40" cy="40" r={radius} className="gauge-bg" />
          <circle
            cx="40"
            cy="40"
            r={radius}
            className="gauge-fill"
            stroke={strokeColor}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="gauge-value">{score}%</div>
      </div>
      <div className="gauge-label" style={{ color: strokeColor }}>{label}</div>
    </div>
  );
};

export default CompatibilityGauge;
