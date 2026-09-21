import Enquiry from "../models/Enquiry.js";
import Booking from "../models/Booking.js";
import Customer from "../models/Customer.js";
import Payment from "../models/Payment.js";
import Space from "../models/Space.js";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const REPORTING_WINDOW_DAYS = 365;

function monthKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function daysBetween(a, b) {
  return Math.max(1, Math.round((new Date(b) - new Date(a)) / 86400000) + 1);
}

function pctChange(current, previous) {
  if (!previous) return current ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

/**
 * Builds every number the admin dashboard charts and the Excel reports need,
 * from a single pass over the data, so the two never disagree with each other.
 */
export async function buildAnalytics() {
  const [enquiries, bookings, customers, payments, spaces] = await Promise.all([
    Enquiry.find().sort({ createdAt: 1 }),
    Booking.find().populate("customer").populate("space").sort({ createdAt: 1 }),
    Customer.find().sort({ createdAt: 1 }),
    Payment.find().populate({ path: "booking", populate: [{ path: "customer" }, { path: "space" }] }).sort({ createdAt: 1 }),
    Space.find().sort({ name: 1 }),
  ]);

  const now = new Date();
  const windowStart = new Date(now.getTime() - REPORTING_WINDOW_DAYS * 86400000);

  // ---------- Monthly analytics (trailing 12 months) ----------
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: `${MONTH_LABELS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}` });
  }
  const monthlyMap = Object.fromEntries(months.map((m) => [m.key, {
    ...m, enquiries: 0, newClients: 0, bookings: 0, completed: 0, cancelled: 0,
    revenue: 0, collected: 0,
  }]));

  enquiries.forEach((e) => { const k = monthKey(e.createdAt); if (monthlyMap[k]) monthlyMap[k].enquiries += 1; });
  customers.forEach((c) => { const k = monthKey(c.createdAt); if (monthlyMap[k]) monthlyMap[k].newClients += 1; });
  bookings.forEach((b) => {
    const k = monthKey(b.createdAt);
    if (monthlyMap[k]) {
      monthlyMap[k].bookings += 1;
      monthlyMap[k].revenue += b.amount || 0;
    }
    if (b.status === "completed") { const ek = monthKey(b.endDate); if (monthlyMap[ek]) monthlyMap[ek].completed += 1; }
    if (b.status === "cancelled") { const uk = monthKey(b.updatedAt); if (monthlyMap[uk]) monthlyMap[uk].cancelled += 1; }
  });
  payments.forEach((p) => {
    if (p.status !== "paid") return;
    const k = monthKey(p.paidAt || p.createdAt);
    if (monthlyMap[k]) monthlyMap[k].collected += p.amount || 0;
  });
  const convertedByMonth = {};
  enquiries.forEach((e) => { if (e.status === "converted") { const k = monthKey(e.updatedAt); convertedByMonth[k] = (convertedByMonth[k] || 0) + 1; } });

  const monthly = months.map((m) => {
    const row = monthlyMap[m.key];
    const outstanding = Math.max(0, row.revenue - row.collected);
    const conversion = row.enquiries ? Math.round(((convertedByMonth[m.key] || 0) / row.enquiries) * 1000) / 10 : 0;
    const avgBookingValue = row.bookings ? Math.round(row.revenue / row.bookings) : 0;
    return { ...row, outstanding, conversion, avgBookingValue };
  });

  // ---------- KPI totals + month-over-month deltas ----------
  const thisMonth = monthly[monthly.length - 1];
  const lastMonth = monthly[monthly.length - 2] || { revenue: 0, bookings: 0, newClients: 0, enquiries: 0, collected: 0 };

  const totalRevenue = bookings.reduce((sum, b) => sum + (b.amount || 0), 0);
  const amountCollected = payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0);
  const outstanding = payments.filter((p) => ["pending", "partial", "overdue"].includes(p.status)).reduce((sum, p) => sum + p.amount, 0);
  const convertedCount = enquiries.filter((e) => e.status === "converted").length;
  const conversionRate = enquiries.length ? Math.round((convertedCount / enquiries.length) * 1000) / 10 : 0;

  // ---------- Bookings by space type ----------
  const typeCounts = {};
  bookings.forEach((b) => { const t = b.space?.type || "Other"; typeCounts[t] = (typeCounts[t] || 0) + 1; });
  const totalTypedBookings = Object.values(typeCounts).reduce((a, b) => a + b, 0) || 1;
  const bookingsBySpaceType = Object.entries(typeCounts)
    .map(([type, count]) => ({ type, count, percent: Math.round((count / totalTypedBookings) * 1000) / 10 }))
    .sort((a, b) => b.count - a.count);

  // ---------- Enquiry funnel ----------
  const funnelStages = ["new", "contacted", "follow-up", "converted"];
  const enquiryFunnel = funnelStages.map((status) => ({
    status,
    label: status === "follow-up" ? "Follow-up" : status[0].toUpperCase() + status.slice(1),
    count: enquiries.filter((e) => e.status === status).length,
  }));

  // ---------- Space analytics ----------
  const spaceAnalytics = spaces.map((s) => {
    const spaceBookings = bookings.filter((b) => String(b.space?._id) === String(s._id) && new Date(b.startDate) >= windowStart);
    const totalDaysBooked = spaceBookings.reduce((sum, b) => sum + daysBetween(b.startDate, b.endDate), 0);
    const revenue = spaceBookings.reduce((sum, b) => sum + (b.amount || 0), 0);
    const utilization = Math.round((Math.min(totalDaysBooked, REPORTING_WINDOW_DAYS) / REPORTING_WINDOW_DAYS) * 1000) / 10;
    return {
      id: s._id, name: s.name, type: s.type, bookings: spaceBookings.length,
      totalDaysBooked, availableDays: REPORTING_WINDOW_DAYS, utilization, revenue,
      avgBookingValue: spaceBookings.length ? Math.round(revenue / spaceBookings.length) : 0,
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // ---------- Client analytics ----------
  const spentByClient = {};
  const bookingsByClient = {};
  const lastBookingByClient = {};
  bookings.forEach((b) => {
    const id = String(b.customer?._id || "");
    if (!id) return;
    spentByClient[id] = (spentByClient[id] || 0) + (b.amount || 0);
    bookingsByClient[id] = (bookingsByClient[id] || 0) + 1;
    const d = new Date(b.startDate);
    if (!lastBookingByClient[id] || d > lastBookingByClient[id]) lastBookingByClient[id] = d;
  });
  const spentValues = Object.values(spentByClient).sort((a, b) => b - a);
  const highValueThreshold = spentValues[Math.floor(spentValues.length * 0.2)] ?? Infinity;

  const clientAnalytics = customers.map((c) => {
    const id = String(c._id);
    const totalSpent = spentByClient[id] || 0;
    const bookingCount = bookingsByClient[id] || 0;
    const lastBooking = lastBookingByClient[id];
    const daysSince = lastBooking ? Math.round((now - lastBooking) / 86400000) : null;
    let value = "New";
    if (bookingCount > 0) {
      if (daysSince !== null && daysSince > 90) value = "At Risk";
      else if (totalSpent >= highValueThreshold && totalSpent > 0) value = "High";
      else value = "Regular";
    }
    return {
      id: c._id, name: c.name, company: c.company || "", bookings: bookingCount,
      totalSpent, avgBooking: bookingCount ? Math.round(totalSpent / bookingCount) : 0,
      daysSinceLastBooking: daysSince, value,
    };
  }).sort((a, b) => b.totalSpent - a.totalSpent);

  // ---------- Simple auto-generated insight lines ----------
  const insights = [];
  const revenueDelta = pctChange(thisMonth.revenue, lastMonth.revenue);
  insights.push(`Revenue ${revenueDelta >= 0 ? "increased" : "decreased"} by ${Math.abs(revenueDelta)}% compared to last month.`);
  if (spaceAnalytics[0]) insights.push(`${spaceAnalytics[0].name} has the highest utilization at ${spaceAnalytics[0].utilization}%.`);
  const newClientsThisMonth = thisMonth.newClients;
  if (newClientsThisMonth) insights.push(`${newClientsThisMonth} new client${newClientsThisMonth === 1 ? "" : "s"} acquired this month.`);
  if (outstanding > 0) insights.push(`₹${outstanding.toLocaleString("en-IN")} outstanding across pending, partial and overdue payments.`);

  return {
    generatedAt: now,
    kpis: {
      totalRevenue, totalBookings: bookings.length, totalClients: customers.length, totalEnquiries: enquiries.length,
      amountCollected, outstanding, conversionRate,
      spaceUtilization: spaceAnalytics.length ? Math.round(spaceAnalytics.reduce((s, x) => s + x.utilization, 0) / spaceAnalytics.length * 10) / 10 : 0,
      deltas: {
        revenue: pctChange(thisMonth.revenue, lastMonth.revenue),
        bookings: pctChange(thisMonth.bookings, lastMonth.bookings),
        clients: pctChange(thisMonth.newClients, lastMonth.newClients),
        enquiries: pctChange(thisMonth.enquiries, lastMonth.enquiries),
        collected: pctChange(thisMonth.collected, lastMonth.collected),
      },
    },
    monthly,
    bookingsBySpaceType,
    enquiryFunnel,
    spaceAnalytics,
    clientAnalytics,
    insights,
  };
}
