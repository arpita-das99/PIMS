import React, { useEffect, useState } from "react";
import "./BusinessGrowth.css";
import { getDashboardStats } from "../../../services/dashboardService";
import { getAIDemoData } from "../../../services/aiService";
import { Sparkles, Activity } from "lucide-react";
import { Line as ProgressLine } from "rc-progress";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const fallbackTopMedicines = [
  { name: "Paracetamol", sales: "741 Units", revenue: "₹3,705" },
  { name: "Alprazolam",  sales: "270 Units", revenue: "₹3,707" },
  { name: "Salbutamol",  sales: "226 Units", revenue: "₹2,640" },
];

const fallbackRecommendations = [
  "Increase stock for high-demand medicines",
  "Focus on fast-moving products",
  "Track seasonal medicine trends",
];

const categoryStrokeColors = ["#0d9488", "#059669", "#4f46e5", "#d97706"];

const BusinessGrowth = () => {
  const [dashboard, setDashboard] = useState({
    totalRevenue: 0,
    currentMonthRevenue: 0,
    totalOrders: 0,
    totalMedicines: 0,
    revenueGrowth: 0,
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
        setAiData(result.business);
      } catch (error) {
        console.error(error);
      }
    };
    fetchAI();
  }, []);

  const liveStats = [
    { title: "Total Revenue", value: `₹${dashboard.totalRevenue}`, growth: `${dashboard.revenueGrowth >= 0 ? "+" : ""}${dashboard.revenueGrowth}%` },
    { title: "Monthly Orders", value: dashboard.totalOrders, growth: "Live" },
    { title: "Active Items", value: dashboard.totalMedicines, growth: "Tracked" },
    { title: "Current Month", value: `₹${dashboard.currentMonthRevenue}`, growth: "Revenue" },
  ];

  const revenueSeries = aiData?.revenue_series ?? [];

  // Category data from demo data
  const categoryData = aiData?.sales_by_category ?? [
    { category: "Tablets & Capsules",   percentage: 45 },
    { category: "Syrups & Suspensions", percentage: 25 },
    { category: "Injections & IVs",     percentage: 18 },
    { category: "Others",               percentage: 12 },
  ];

  return (
    <div className="business-growth-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <p>Track sales performance, revenue trends, and business expansion.</p>
        </div>
        <div className="header-actions">
          <select>
            <option>Last 30 Days</option>
            <option>Last 6 Months</option>
            <option>Last Year</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {liveStats.map((item, index) => (
          <div className="stat-card" key={index}>
            <h4>{item.title}</h4>
            <h2>{item.value}</h2>
            <span>{item.growth}</span>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="main-grid">
        {/* Revenue Growth — percentage bar rows replacing the line chart */}
        <div className="chart-card large-card">
          <div className="card-header">
            <h3>Revenue Growth</h3>
            <span className="card-badge"><Activity size={12} /> Live Data</span>
          </div>
          <div className="revenue-line-chart-wrap">
            <Bar
              data={{
                labels: revenueSeries.map(d => d.type === "predicted" ? `${d.month} (AI)` : d.month),
                datasets: [
                  {
                    label: "Actual",
                    data: revenueSeries.map(d => d.type !== "predicted" ? d.revenue : null),
                    backgroundColor: "rgba(13,148,136,0.85)",
                    borderRadius: 6,
                    borderSkipped: false,
                  },
                  {
                    label: "Predicted (AI)",
                    data: revenueSeries.map(d => d.type === "predicted" ? d.revenue : null),
                    backgroundColor: "rgba(52,211,153,0.75)",
                    borderRadius: 6,
                    borderSkipped: false,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "top",
                    align: "end",
                    labels: { boxWidth: 10, boxHeight: 10, borderRadius: 5, useBorderRadius: true, font: { size: 11, weight: "600" }, color: "#64748b", padding: 12 },
                  },
                  tooltip: {
                    callbacks: { label: ctx => ctx.raw !== null ? ` ${ctx.dataset.label}: ₹${ctx.raw.toLocaleString()}` : null },
                    filter: item => item.raw !== null,
                  },
                },
                scales: {
                  x: { grid: { display: false }, ticks: { font: { size: 11, weight: "600" }, color: "#94a3b8" } },
                  y: {
                    beginAtZero: true,
                    grid: { color: "rgba(148,163,184,0.12)" },
                    ticks: { font: { size: 11, weight: "600" }, color: "#94a3b8", callback: v => `₹${(v / 1000).toFixed(0)}K` },
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Top Selling Medicines */}
        <div className="table-card">
          <div className="card-header">
            <h3>Top Selling Medicines</h3>
            <span className="card-badge"><Sparkles size={12} /> AI Data</span>
          </div>
          <div className="medicine-list">
            {(aiData?.top_medicines ?? fallbackTopMedicines).map((item, index) => (
              <div className="medicine-item" key={index}>
                <div>
                  <h4>{item.name}</h4>
                  <p>{item.sales}</p>
                </div>
                <span>{item.revenue}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="bottom-grid">
        {/* Sales By Category — percentage bar rows replacing the bar chart */}
        <div className="chart-card">
          <div className="card-header">
            <h3>Sales By Category</h3>
          </div>
          <div className="category-sales-list">
            {categoryData.map((item, i) => (
              <div className="category-sale-row" key={i}>
                <div className="category-sale-info">
                  <span>{item.category}</span>
                  <strong>{item.percentage}%</strong>
                </div>
                <ProgressLine
                  percent={item.percentage}
                  strokeColor={categoryStrokeColors[i % categoryStrokeColors.length]}
                  trailColor="#e8f0fe"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </div>
            ))}
          </div>

          {/* Commented out — restore when real category data is available
          <div className="bg-chartjs-wrap">
            <Bar data={...} options={...} />
          </div> */}
        </div>

        {/* AI Recommendations */}
        <div className="insight-card">
          <div className="card-header">
            <h3>AI Recommendations</h3>
          </div>
          <ul>
            {(aiData?.recommendations ?? fallbackRecommendations).map((item, index) => (
              <li key={index}><Sparkles size={14} className="insight-icon" />{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BusinessGrowth;
