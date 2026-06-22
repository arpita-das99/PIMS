// DemandForecast.jsx

import React, { useEffect, useState } from "react";
import "./DemandForecast.css";
import { getMedicines } from "../../../services/inventoryService";
import { getAIDemoData } from "../../../services/aiService";
import { Sparkles } from "lucide-react";
import { Line as ProgressLine } from "rc-progress";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const suggestions = [
  "Increase stock before weekend",
  "Reorder insulin immediately",
  "Flu medicine demand expected to rise",
];

const hardcodedDemandByMedicineLabels = ["Amoxicillin", "Insulin", "Vitamin C", "Pain Relief Gel", "Metformin"];
const hardcodedDemandByMedicineData = [320, 280, 240, 190, 150];
const demandByMedicineColors = [
  "rgba(13, 148, 136, 0.85)",
  "rgba(16, 185, 129, 0.80)",
  "rgba(20, 184, 166, 0.75)",
  "rgba(52, 211, 153, 0.70)",
  "rgba(110, 231, 183, 0.70)",
];

const hardcodedSeasonalLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const hardcodedSeasonalFlu = [320, 280, 200, 140, 110, 100, 120, 130, 160, 240, 310, 360];
const hardcodedSeasonalAllergy = [110, 130, 180, 240, 280, 260, 200, 190, 170, 150, 120, 100];
const hardcodedSeasonalSupplements = [180, 185, 190, 200, 195, 190, 185, 195, 200, 210, 200, 195];

// const validAreas = ["Guwahati","Tezpur","Jorhat","Dibrugarh","Silchar","Nagaon","Lakhimpur","Bongaigaon","Dhubri","Diphu","Goalpara","Golaghat","Karimganj","Sivasagar","Tinsukia"];

const DemandForecast = () => {
  const [inventory, setInventory] = useState([]);
  const [aiData, setAiData] = useState(null);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const data = await getMedicines();
        setInventory(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchInventory();
  }, []);

  useEffect(() => {
    const fetchAI = async () => {
      try {
        const result = await getAIDemoData();
        setAiData(result.demand);
      } catch (error) {
        console.error(error);
      }
    };
    fetchAI();
  }, []);

  const demandByMedicineData = {
    labels: aiData?.by_medicine?.map(d => d.medicine) ?? hardcodedDemandByMedicineLabels,
    datasets: [
      {
        label: "Units Demanded",
        data: aiData?.by_medicine?.map(d => d.predicted_demand) ?? hardcodedDemandByMedicineData,
        backgroundColor: demandByMedicineColors.slice(0, (aiData?.by_medicine?.length ?? hardcodedDemandByMedicineLabels.length)),
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  // Percentage computations for display
  const medicinePercentItems = (() => {
    const meds = aiData?.by_medicine ?? hardcodedDemandByMedicineLabels.map((m, i) => ({ medicine: m, predicted_demand: hardcodedDemandByMedicineData[i] }));
    const total = meds.reduce((sum, m) => sum + m.predicted_demand, 0);
    return meds.map((m, i) => ({
      medicine: m.medicine,
      value: m.predicted_demand,
      percent: total > 0 ? parseFloat(((m.predicted_demand / total) * 100).toFixed(1)) : 0,
      color: demandByMedicineColors[i % demandByMedicineColors.length],
    }));
  })();

  const predictionPercentItems = (() => {
    const labels = aiData?.prediction_series?.labels ?? ["Wk 21", "Wk 22", "Wk 23", "Wk 24", "Wk 25", "Wk 26"];
    const actual = aiData?.prediction_series?.actual ?? [180, 240, 200, 280, null, null];
    const predicted = aiData?.prediction_series?.predicted ?? [null, null, null, 280, 320, 350];
    const nonNullActuals = actual.filter(v => v !== null);
    const baseline = nonNullActuals.length > 0
      ? nonNullActuals.reduce((a, b) => a + b, 0) / nonNullActuals.length
      : 1;
    return labels
      .map((label, i) => ({
        label,
        predicted: predicted[i],
        change: predicted[i] !== null ? (() => {
          const raw = ((predicted[i] - baseline) / baseline) * 100;
          if (raw === 0) return 0;
          const clamped = raw > 0
            ? Math.min(100, Math.max(1, raw))
            : Math.max(-100, Math.min(-1, raw));
          return parseFloat(clamped.toFixed(1));
        })() : null,
      }))
      .filter(item => item.predicted !== null && item.change !== null);
  })();

  const seasonalPercentItems = (() => {
    const labels = aiData?.seasonal_trends?.labels ?? hardcodedSeasonalLabels;
    const flu = aiData?.seasonal_trends?.flu ?? hardcodedSeasonalFlu;
    const allergy = aiData?.seasonal_trends?.allergy ?? hardcodedSeasonalAllergy;
    const supplements = aiData?.seasonal_trends?.supplements ?? hardcodedSeasonalSupplements;
    const calcPeak = (data) => {
      const maxVal = Math.max(...data);
      const total = data.reduce((a, b) => a + b, 0);
      return { peakMonth: labels[data.indexOf(maxVal)], peakPercent: ((maxVal / total) * 100).toFixed(1) };
    };
    return [
      { label: "Flu Medicines", color: "rgba(244, 63, 94, 1)", ...calcPeak(flu) },
      { label: "Allergy Medicines", color: "rgba(251, 191, 36, 1)", ...calcPeak(allergy) },
      { label: "Supplements", color: "rgba(13, 148, 136, 1)", ...calcPeak(supplements) },
    ];
  })();

  const seasonalTrendsData = {
    labels: aiData?.seasonal_trends?.labels ?? hardcodedSeasonalLabels,
    datasets: [
      {
        label: "Flu Medicines",
        data: aiData?.seasonal_trends?.flu ?? hardcodedSeasonalFlu,
        borderColor: "rgba(244, 63, 94, 1)",
        backgroundColor: "rgba(244, 63, 94, 0.05)",
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.4,
        fill: false,
      },
      {
        label: "Allergy Medicines",
        data: aiData?.seasonal_trends?.allergy ?? hardcodedSeasonalAllergy,
        borderColor: "rgba(251, 191, 36, 1)",
        backgroundColor: "rgba(251, 191, 36, 0.05)",
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.4,
        fill: false,
      },
      {
        label: "Supplements",
        data: aiData?.seasonal_trends?.supplements ?? hardcodedSeasonalSupplements,
        borderColor: "rgba(13, 148, 136, 1)",
        backgroundColor: "rgba(13, 148, 136, 0.05)",
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.4,
        fill: false,
      },
    ],
  };

  const lowStock = inventory.filter((item) => item.stock <= 20);
  const liveStats = [
    { title: "Predicted Orders", value: Math.max(inventory.length * 3, 0) },
    { title: "High Demand Medicines", value: lowStock.length },
    { title: "Low Stock Risks", value: lowStock.length },
    { title: "Forecast Accuracy", value: "Live" },
  ];

  // Wk 24 is the handoff point — actual and predicted share that data point
  const demandPredictionData = {
    labels: aiData?.prediction_series?.labels ?? ["Wk 21", "Wk 22", "Wk 23", "Wk 24", "Wk 25", "Wk 26"],
    datasets: [
      {
        label: "Actual Demand",
        data: aiData?.prediction_series?.actual ?? [180, 240, 200, 280, null, null],
        borderColor: "rgba(13, 148, 136, 1)",
        backgroundColor: "rgba(13, 148, 136, 0.08)",
        borderWidth: 2.5,
        pointBackgroundColor: "rgba(13, 148, 136, 1)",
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        fill: true,
        spanGaps: false,
      },
      {
        label: "Predicted Demand",
        data: aiData?.prediction_series?.predicted ?? [null, null, null, 280, 320, 350],
        borderColor: "rgba(16, 185, 129, 1)",
        backgroundColor: "rgba(16, 185, 129, 0.06)",
        borderWidth: 2.5,
        borderDash: [6, 4],
        pointBackgroundColor: "rgba(16, 185, 129, 1)",
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        fill: false,
        spanGaps: false,
      },
    ],
  };

  const demandPredictionOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          boxWidth: 10,
          boxHeight: 10,
          borderRadius: 5,
          useBorderRadius: true,
          font: { size: 12, weight: "600" },
          color: "#64748b",
          padding: 16,
        },
      },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            ctx.raw !== null ? ` ${ctx.dataset.label}: ${ctx.raw} units` : null,
        },
        filter: (item) => item.raw !== null,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11, weight: "600" }, color: "#94a3b8" },
      },
      y: {
        beginAtZero: true,
        max: 400,
        grid: { color: "rgba(148, 163, 184, 0.12)", drawBorder: false },
        ticks: { font: { size: 11, weight: "600" }, color: "#94a3b8", stepSize: 100 },
      },
    },
  };

  const demandByMedicineOptions = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.raw} units`,
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: "rgba(148, 163, 184, 0.12)", drawBorder: false },
        ticks: { font: { size: 11, weight: "600" }, color: "#94a3b8" },
      },
      y: {
        grid: { display: false },
        ticks: { font: { size: 11, weight: "600" }, color: "#64748b" },
      },
    },
  };

  const seasonalTrendsOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          boxWidth: 10,
          boxHeight: 10,
          borderRadius: 5,
          useBorderRadius: true,
          font: { size: 12, weight: "600" },
          color: "#64748b",
          padding: 16,
        },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${ctx.raw} units`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11, weight: "600" }, color: "#94a3b8" },
      },
      y: {
        beginAtZero: true,
        grid: { color: "rgba(148, 163, 184, 0.12)", drawBorder: false },
        ticks: { font: { size: 11, weight: "600" }, color: "#94a3b8" },
      },
    },
  };

  return (
    <div className="demand-forecast-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <p>Predict medicine demand and prevent stock shortages.</p>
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

      {/* Demand Prediction Line Chart + Demand by Medicine Horizontal Bar */}
      <div className="main-grid">
        <div className="chart-card large-card">
          <div className="card-header">
            <h3>Demand Prediction</h3>
          </div>
          <div className="forecast-chart-body">
            {/* <Line data={demandPredictionData} options={demandPredictionOptions} /> */}
            <div className="percent-prediction-list">
              {predictionPercentItems.map((item, i) => (
                <div className="percent-prediction-row" key={i}>
                  <span className="percent-week-label">{item.label}</span>
                  <div style={{ flex: 1 }}>
                    <ProgressLine
                      percent={Math.min(Math.abs(item.change), 100)}
                      strokeColor={item.change >= 0 ? "rgba(16,185,129,0.85)" : "rgba(244,63,94,0.85)"}
                      trailColor="#e8f0fe"
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                  </div>
                  <span className={`percent-change-badge ${item.change >= 0 ? "up" : "down"}`}>
                    {item.change >= 0 ? "+" : ""}{item.change}%
                  </span>
                  <span className="percent-units-note">{item.predicted} units</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="chart-card">
          <div className="card-header">
            <h3>Demand by Medicine</h3>
          </div>
          <div className="forecast-chart-body">
            {/* <Bar data={demandByMedicineData} options={demandByMedicineOptions} /> */}
            <div className="percent-medicine-list">
              {medicinePercentItems.map((item, i) => (
                <div className="percent-medicine-row" key={i}>
                  <div className="percent-medicine-label-row">
                    <span className="percent-medicine-name">{item.medicine}</span>
                    <span className="percent-medicine-value">{item.percent}%</span>
                  </div>
                  <ProgressLine
                    percent={item.percent}
                    strokeColor={item.color}
                    trailColor="#e8f0fe"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Seasonal Trends Line Chart + AI Smart Suggestions */}
      <div className="bottom-grid">
        <div className="chart-card">
          <div className="card-header">
            <h3>Seasonal Trends</h3>
          </div>
          <div className="forecast-chart-body">
            {/* <Line data={seasonalTrendsData} options={seasonalTrendsOptions} /> */}
            <div className="percent-seasonal-list">
              {seasonalPercentItems.map((item, i) => (
                <div className="percent-seasonal-row" key={i}>
                  <div className="percent-seasonal-left">
                    <span className="percent-seasonal-dot" style={{ background: item.color }} />
                    <span className="percent-seasonal-label">{item.label}</span>
                  </div>
                  <div className="percent-seasonal-right">
                    <span className="percent-seasonal-peak">Peak: {item.peakMonth}</span>
                    <span className="percent-seasonal-badge">{item.peakPercent}% of annual</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="insight-card">
          <div className="card-header">
            <h3>AI Smart Suggestions</h3>
          </div>
          <ul>
            {(aiData?.suggestions ?? suggestions).map((item, index) => (
              <li key={index}><Sparkles size={14} className="insight-icon" />{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DemandForecast;
