import { ChartJSNodeCanvas } from "chartjs-node-canvas";

const GOLD = "#C89B3C";
const GOLD_LIGHT = "#E6C77A";
const TEAL = "#2F6F5E";
const PALETTE = ["#2F6F5E", "#C89B3C", "#6D3FA8", "#3A6EA5", "#B85C5C", "#4C9A8F"];

const chartCanvas = new ChartJSNodeCanvas({
  width: 640,
  height: 340,
  backgroundColour: "#FFFFFF",
  chartCallback: (ChartJS) => {
    ChartJS.defaults.font.family = "Calibri, Arial, sans-serif";
    ChartJS.defaults.color = "#333333";
  },
});

export async function renderRevenueTrendChart(monthly) {
  return chartCanvas.renderToBuffer({
    type: "bar",
    data: {
      labels: monthly.map((m) => m.label),
      datasets: [{
        label: "Revenue (₹)",
        data: monthly.map((m) => m.revenue),
        backgroundColor: TEAL,
        borderRadius: 3,
      }],
    },
    options: {
      plugins: { title: { display: true, text: "Monthly Revenue Trend" }, legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { callback: (v) => `₹${(v / 1000).toFixed(0)}k` } } },
    },
  });
}

export async function renderSpaceTypeDonut(bookingsBySpaceType) {
  return chartCanvas.renderToBuffer({
    type: "doughnut",
    data: {
      labels: bookingsBySpaceType.map((s) => `${s.type} (${s.percent}%)`),
      datasets: [{ data: bookingsBySpaceType.map((s) => s.count), backgroundColor: PALETTE }],
    },
    options: {
      plugins: {
        title: { display: true, text: "Bookings by Space Type" },
        legend: { position: "right", labels: { boxWidth: 14, font: { size: 11 } } },
      },
    },
  });
}

export async function renderEnquiryFunnelChart(enquiryFunnel) {
  return chartCanvas.renderToBuffer({
    type: "bar",
    data: {
      labels: enquiryFunnel.map((f) => f.label),
      datasets: [{
        label: "Enquiries",
        data: enquiryFunnel.map((f) => f.count),
        backgroundColor: [GOLD, GOLD_LIGHT, TEAL, "#4C9A8F"],
        borderRadius: 3,
      }],
    },
    options: {
      indexAxis: "y",
      plugins: { title: { display: true, text: "Enquiry Funnel" }, legend: { display: false } },
      scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
    },
  });
}

export async function renderSpaceUtilizationChart(spaceAnalytics) {
  const top = spaceAnalytics.slice(0, 8);
  return chartCanvas.renderToBuffer({
    type: "bar",
    data: {
      labels: top.map((s) => s.name),
      datasets: [{
        label: "Utilization %",
        data: top.map((s) => s.utilization),
        backgroundColor: GOLD,
        borderRadius: 3,
      }],
    },
    options: {
      plugins: { title: { display: true, text: "Space Utilization" }, legend: { display: false } },
      scales: { y: { beginAtZero: true, max: 100, ticks: { callback: (v) => `${v}%` } } },
    },
  });
}
