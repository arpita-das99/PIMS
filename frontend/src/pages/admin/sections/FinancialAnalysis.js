// FinancialAnalysis.jsx

import React, { useEffect, useState } from "react";
import "./FinancialAnalysis.css";
import { getDashboardStats } from "../../../services/dashboardService";
import { getAIDemoData } from "../../../services/aiService";
import { Sparkles } from "lucide-react";
import { Line as ProgressLine } from "rc-progress";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Filler);

const fallbackInsights = [
  "Expenses increased 12% this month",
  "Supplier costs are rising",
  "Profit margins remain stable",
];

const fallbackTopRevenueMedicines = [
  { name: "Amoxicillin", revenue: 42000, units: 840 },
  { name: "Insulin",     revenue: 38000, units: 760 },
  { name: "Vitamin C",   revenue: 29000, units: 580 },
  { name: "Pain Relief", revenue: 21000, units: 420 },
  { name: "Metformin",   revenue: 17000, units: 340 },
];

const FinancialAnalysis = () => {
  const [dashboard, setDashboard] = useState({
    totalRevenue: 0,
    currentMonthRevenue: 0,
    chartData: [],
  });
  const [aiData, setAiData] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getDashboardStats();
        setDashboard(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchDashboard();
  }, []);

  useEffect(() => {
    const fetchAI = async () => {
      try {
        const result = await getAIDemoData();
        setAiData(result.financial);
      } catch (error) {
        console.error(error);
      }
    };
    fetchAI();
  }, []);

  const estimatedExpense = Math.round((dashboard.currentMonthRevenue || 0) * 0.45);
  const liveStats = [
    { title: "Net Profit",        value: `₹${Math.max((dashboard.currentMonthRevenue || 0) - estimatedExpense, 0)}` },
    { title: "Expenses",          value: `₹${estimatedExpense}` },
    { title: "Pending Payments",  value: "₹0" },
    { title: "Cash Flow",         value: dashboard.currentMonthRevenue > estimatedExpense ? "Positive" : "Stable" },
  ];

  // Revenue trend line chart
  const revTrendData = aiData?.revenue_trend ?? { labels: [], revenue: [] };

  // Revenue vs expenses bars — use last month from monthly_summary
  const monthlyData = aiData?.monthly_summary ?? [];
  const lastMonth = monthlyData[monthlyData.length - 1] ?? { revenue: 0, expense: 0, profit: 0 };
  const revVsExpRows = lastMonth.revenue > 0
    ? [
        { label: "Revenue",  value: lastMonth.revenue, pct: 100,                                              color: "#0d9488" },
        { label: "Expenses", value: lastMonth.expense, pct: Math.round(lastMonth.expense / lastMonth.revenue * 100), color: "#f43f5e" },
        { label: "Profit",   value: lastMonth.profit,  pct: Math.round(lastMonth.profit  / lastMonth.revenue * 100), color: "#10b981" },
      ]
    : [
        { label: "Revenue",  value: 22373, pct: 100, color: "#0d9488" },
        { label: "Expenses", value: 14543, pct: 65,  color: "#f43f5e" },
        { label: "Profit",   value: 7830,  pct: 35,  color: "#10b981" },
      ];

  const topMeds = aiData?.top_revenue_medicines ?? fallbackTopRevenueMedicines;

  return (
    <div className="financial-analysis-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <p>Monitor financial performance and operational expenses.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {liveStats.map((item, index) => (
          <div className="stat-card" key={index}>
            <h4>{item.title}</h4>
            <h2>{item.value}</h2>
          </div>
        ))}
      </div>

      {/* Revenue Trend + Revenue vs Expenses */}
      <div className="main-grid" style={{ gridTemplateColumns: "1fr 2fr" }}>

        {/* Revenue Trend — line chart */}
        <div className="chart-card">
          <div className="card-header">
            <h3>Revenue Trend</h3>
          </div>
          <div className="financial-chart-body">
            <Line
              data={{
                labels: revTrendData.labels,
                datasets: [{
                  label: "Revenue",
                  data: revTrendData.revenue,
                  fill: true,
                  borderColor: "#0d9488",
                  backgroundColor: "rgba(13,148,136,0.08)",
                  tension: 0.4,
                  pointRadius: 4,
                  pointBackgroundColor: "#0d9488",
                  borderWidth: 2,
                }],
              }}
              options={{
                responsive: true,
                plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `₹${ctx.parsed.y.toLocaleString()}` } } },
                scales: {
                  x: { grid: { display: false }, ticks: { font: { size: 11 } } },
                  y: { grid: { color: "rgba(0,0,0,0.05)" }, ticks: { font: { size: 11 }, callback: v => `₹${(v/1000).toFixed(0)}K` } },
                },
              }}
            />
          </div>
        </div>

        {/* Revenue vs Expenses — expense bar rows replacing the dual line chart */}
        <div className="chart-card large-card">
          <div className="card-header">
            <h3>Revenue vs Expenses</h3>
            <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>
              {lastMonth.month ? `Based on ${lastMonth.month}` : "Demo data"}
            </span>
          </div>
          <div className="financial-chart-body">
            <div className="rev-vs-exp-list">
              {revVsExpRows.map((row, i) => (
                <div className="rev-vs-exp-row" key={i}>
                  <span className="rev-vs-exp-label">{row.label}</span>
                  <ProgressLine
                    percent={row.pct}
                    strokeColor={row.color}
                    trailColor="#e8f0fe"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <span
                    className="rev-vs-exp-badge"
                    style={{ color: row.color, background: `${row.color}1a` }}
                  >
                    {row.pct}%
                  </span>
                  <span className="rev-vs-exp-value">₹{row.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Commented out — restore when real multi-month revenue/expense data is available
          <div className="financial-chart-body">
            <Line data={revenueVsExpenseData} options={sharedLineOptions} />
          </div> */}
        </div>
      </div>

      {/* Top Revenue Medicines + Monthly Summary + Insights */}
      <div className="bottom-grid">

        {/* Top Revenue Medicines */}
        <div className="chart-card">
          <div className="card-header">
            <h3>Top Revenue Medicines</h3>
            <span className="ai-data-badge"><Sparkles size={12} /> AI Data</span>
          </div>
          <div className="financial-chart-body">
            <div className="medicine-list">
              {topMeds.map((m, i) => (
                <div className="medicine-item" key={i}>
                  <div>
                    <h4>{m.name}</h4>
                    {m.units != null && <p>{m.units} Units</p>}
                  </div>
                  <span>₹{m.revenue.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Monthly Summary table */}
          <div className="summary-card">
            <div className="card-header">
              <h3>Monthly Summary</h3>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Revenue</th>
                  <th>Expense</th>
                  <th>Profit</th>
                </tr>
              </thead>
              <tbody>
                {(aiData?.monthly_summary ?? [
                  { month: "Jan", revenue: "₹1.2L", expense: "₹62K", profit: "₹58K" },
                  { month: "Feb", revenue: "₹1.4L", expense: "₹70K", profit: "₹68K" },
                  { month: "Mar", revenue: "₹1.6L", expense: "₹76K", profit: "₹84K" },
                ]).map((row, index) => {
                  const fmt = (v) => typeof v === "number" ? `₹${(v / 1000).toFixed(0)}K` : v;
                  return (
                    <tr key={index}>
                      <td>{row.month}</td>
                      <td>{fmt(row.revenue)}</td>
                      <td>{fmt(row.expense)}</td>
                      <td>{fmt(row.profit)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* AI Financial Insights */}
          <div className="insight-card">
            <div className="card-header">
              <h3>AI Financial Insights</h3>
            </div>
            <ul>
              {(aiData?.insights ?? fallbackInsights).map((item, index) => (
                <li key={index}><Sparkles size={14} className="insight-icon" />{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialAnalysis;
