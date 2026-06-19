import React from "react";
import "./TrendChart.css";

const TrendChart = ({ pastAnalyses = [] }) => {
  if (!pastAnalyses || pastAnalyses.length < 2) {
    return (
      <div className="trend-chart-empty">
        <p>Upload a few more resumes to view your ATS improvement trendline here.</p>
      </div>
    );
  }

  // Copy and sort by date ascending for chronological order
  const sortedAnalyses = [...pastAnalyses]
    .filter(a => a.createdAt && a.atsScore !== undefined)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  if (sortedAnalyses.length < 2) {
    return (
      <div className="trend-chart-empty">
        <p>Not enough history points to draw a trendline.</p>
      </div>
    );
  }

  // Chart configuration
  const width = 600;
  const height = 200;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Calculate coordinates
  const points = sortedAnalyses.map((analysis, index) => {
    const score = Math.max(0, Math.min(100, analysis.atsScore || 0));
    const x = paddingLeft + (index / (sortedAnalyses.length - 1)) * chartWidth;
    const y = paddingTop + chartHeight - (score / 100) * chartHeight;
    return { x, y, score, date: new Date(analysis.createdAt) };
  });

  // Construct path strings
  let linePath = "";
  let areaPath = "";

  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ");
    areaPath = `${linePath} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`;
  }

  // Y-axis grid markers (0, 25, 50, 75, 100)
  const yGridLines = [25, 50, 75, 100];

  return (
    <div className="trend-chart-container">
      <h4>ATS Score Progress</h4>
      <div className="chart-wrapper">
        <svg viewBox={`0 0 ${width} ${height}`} className="trend-svg">
          <defs>
            {/* Glowing fill gradient */}
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00c896" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#00A3FF" stopOpacity="0.0" />
            </linearGradient>
            {/* Stroke line gradient */}
            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00A3FF" />
              <stop offset="50%" stopColor="#00c896" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>

          {/* Grid Lines */}
          {yGridLines.map((val) => {
            const y = paddingTop + chartHeight - (val / 100) * chartHeight;
            return (
              <g key={`grid-${val}`}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  className="grid-line"
                />
                <text x={paddingLeft - 10} y={y + 4} className="axis-text axis-y-text">
                  {val}%
                </text>
              </g>
            );
          })}

          {/* X Axis Line */}
          <line
            x1={paddingLeft}
            y1={height - paddingBottom}
            x2={width - paddingRight}
            y2={height - paddingBottom}
            className="axis-line"
          />

          {/* Area Path */}
          {areaPath && <path d={areaPath} fill="url(#chartGradient)" />}

          {/* Line Path */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="url(#lineGradient)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="trend-line"
            />
          )}

          {/* Interactive dots and values */}
          {points.map((pt, i) => (
            <g key={`point-${i}`} className="chart-dot-group">
              <circle
                cx={pt.x}
                cy={pt.y}
                r="7"
                className="chart-dot-glow"
                fill={pt.score >= 75 ? "#10b981" : pt.score >= 50 ? "#f59e0b" : "#ef4444"}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r="4"
                className="chart-dot"
                fill="#ffffff"
              />
              {/* Score text label above dot */}
              <text
                x={pt.x}
                y={pt.y - 12}
                textAnchor="middle"
                className="dot-value-text"
              >
                {pt.score}
              </text>
              {/* Date label under x axis */}
              <text
                x={pt.x}
                y={height - paddingBottom + 18}
                textAnchor="middle"
                className="axis-text axis-x-text"
              >
                {pt.date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

export default TrendChart;
