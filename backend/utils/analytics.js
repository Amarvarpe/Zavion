// Shared analytics helpers used by both the live admin dashboard (JSON API)
// and the Excel report generator, so the numbers always match.

const DAY_MS = 24 * 60 * 60 * 1000;

export function monthKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(key) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

/** Last `count` month keys ending with the current month, oldest first. */
export function lastMonthKeys(count = 9) {
  const keys = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(monthKey(d));
  }
  return keys;
}

/** Per-booking payment totals: { [bookingId]: { paid, lastStatus } } */
function paymentsByBooking(payments) {
  const map = new Map();
  for (const p of payments) {
    const id = String(p.booking?._id || p.booking);
    if (!map.has(id)) map.set(id, { paid: 0, hasOverdue: false });
    const entry = map.get(id);
    if (p.status === "paid") entry.paid += p.amount;
    if (p.status === "partial") entry.paid += p.amount;
    if (p.status === "overdue") entry.hasOverdue = true;
  }
  return map;
}

export function bookingFinancials(booking, paymentMap) {
  const entry = paymentMap.get(String(booking._id)) || { paid: 0, hasOverdue: false };
  const amount = booking.amount || 0;
  const paid = Math.min(entry.paid, amount) || entry.paid;
  const due = Math.max(amount - entry.paid, 0);
  let paymentStatus = "Pending";
  if (booking.status === "cancelled") paymentStatus = "—";
  else if (entry.paid >= amount && amount > 0) paymentStatus = "Paid";
  else if (entry.hasOverdue) paymentStatus = "Overdue";
  else if (entry.paid > 0) paymentStatus = "Partial";
  const durationDays = booking.startDate && booking.endDate
    ? Math.max(Math.round((new Date(booking.endDate) - new Date(booking.startDate)) / DAY_MS) + 1, 1)
    : 0;
  return { amountPaid: entry.paid, amountDue: due, paymentStatus, durationDays };
}

export function computeCustomerStats(customers, bookings, payments) {
  const paymentMap = paymentsByBooking(payments);
  const byCustomer = new Map(customers.map((c) => [String(c._id), {
    customer: c, totalBookings: 0, totalSpent: 0, outstanding: 0, lastBookingEnd: null, hasActive: false,
  }]));

  for (const b of bookings) {
    const key = String(b.customer?._id || b.customer);
    const entry = byCustomer.get(key);
    if (!entry) continue;
    const { amountPaid, amountDue } = bookingFinancials(b, paymentMap);
    entry.totalBookings += 1;
    entry.totalSpent += amountPaid;
    entry.outstanding += amountDue;
    if (["reserved", "active"].includes(b.status)) entry.hasActive = true;
    if (!entry.lastBookingEnd || new Date(b.endDate) > entry.lastBookingEnd) entry.lastBookingEnd = new Date(b.endDate);
  }

  const now = new Date();
  return [...byCustomer.values()].map((entry) => {
    let status = "New";
    if (entry.totalBookings > 0) {
      if (entry.hasActive) status = "Active";
      else if (entry.lastBookingEnd && (now - entry.lastBookingEnd) / DAY_MS <= 60) status = "Active";
      else if (entry.outstanding > 0) status = "At Risk";
      else status = "Past";
    }
    return { ...entry, status };
  });
}

export function computeSpaceStats(spaces, bookings, payments, windowDays = 30) {
  const paymentMap = paymentsByBooking(payments);
  const byId = new Map(spaces.map((s) => [String(s._id), {
    space: s, totalBookings: 0, revenue: 0, daysBooked: 0,
  }]));
  const windowStart = new Date(Date.now() - windowDays * DAY_MS);

  for (const b of bookings) {
    const key = String(b.space?._id || b.space);
    const entry = byId.get(key);
    if (!entry) continue;
    const { amountPaid, durationDays } = bookingFinancials(b, paymentMap);
    entry.totalBookings += 1;
    entry.revenue += amountPaid;
    if (b.status !== "cancelled" && new Date(b.endDate) >= windowStart) entry.daysBooked += durationDays;
  }

  return [...byId.values()].map((entry) => ({
    ...entry,
    utilization: Math.min(Math.round((entry.daysBooked / windowDays) * 100), 100),
    avgBookingValue: entry.totalBookings ? Math.round(entry.revenue / entry.totalBookings) : 0,
  }));
}

export function computeMonthlyAnalytics(enquiries, bookings, payments, customers, monthsBack = 9) {
  const keys = lastMonthKeys(monthsBack);
  const rows = new Map(keys.map((k) => [k, {
    month: k, enquiries: 0, newClients: 0, bookings: 0, completed: 0, cancelled: 0,
    revenue: 0, collected: 0, outstanding: 0,
  }]));
  const paymentMap = paymentsByBooking(payments);

  for (const e of enquiries) {
    const k = monthKey(e.createdAt);
    if (rows.has(k)) rows.get(k).enquiries += 1;
  }
  for (const c of customers) {
    const k = monthKey(c.createdAt);
    if (rows.has(k)) rows.get(k).newClients += 1;
  }
  for (const b of bookings) {
    const k = monthKey(b.startDate);
    if (!rows.has(k)) continue;
    const row = rows.get(k);
    const { amountPaid, amountDue } = bookingFinancials(b, paymentMap);
    row.bookings += 1;
    if (b.status === "completed") row.completed += 1;
    if (b.status === "cancelled") row.cancelled += 1;
    row.revenue += b.amount || 0;
    row.collected += amountPaid;
    row.outstanding += amountDue;
  }

  return keys.map((k) => {
    const row = rows.get(k);
    const conversionRate = row.enquiries ? Math.round((row.bookings / row.enquiries) * 1000) / 10 : 0;
    const avgBookingValue = row.bookings ? Math.round(row.revenue / row.bookings) : 0;
    return { ...row, label: monthLabel(k), conversionRate, avgBookingValue };
  });
}

export function computeEnquiryFunnel(enquiries) {
  const total = enquiries.length;
  const contacted = enquiries.filter((e) => e.status !== "new").length;
  const followUp = enquiries.filter((e) => ["follow-up", "converted"].includes(e.status)).length;
  const converted = enquiries.filter((e) => e.status === "converted").length;
  return [
    { stage: "Enquiries", value: total },
    { stage: "Contacted", value: contacted },
    { stage: "Follow-up", value: followUp },
    { stage: "Converted", value: converted },
  ];
}

export function computeBookingsBySpaceType(spaces, bookings) {
  const typeById = new Map(spaces.map((s) => [String(s._id), s.type || "Other"]));
  const counts = new Map();
  for (const b of bookings) {
    const type = typeById.get(String(b.space?._id || b.space)) || "Other";
    counts.set(type, (counts.get(type) || 0) + 1);
  }
  const total = bookings.length || 1;
  return [...counts.entries()]
    .map(([type, count]) => ({ type, count, percent: Math.round((count / total) * 1000) / 10 }))
    .sort((a, b) => b.count - a.count);
}

export function computeKeyInsights({ monthly, spaceStats, customerStats, payments }) {
  const insights = [];
  if (monthly.length >= 2) {
    const current = monthly[monthly.length - 1];
    const previous = monthly[monthly.length - 2];
    if (previous.revenue > 0) {
      const change = Math.round(((current.revenue - previous.revenue) / previous.revenue) * 100);
      insights.push(`Revenue ${change >= 0 ? "increased" : "decreased"} by ${Math.abs(change)}% compared to last month.`);
    }
    if (current.newClients > 0) insights.push(`${current.newClients} new client${current.newClients === 1 ? "" : "s"} acquired this month.`);
  }
  const topSpace = [...spaceStats].sort((a, b) => b.utilization - a.utilization)[0];
  if (topSpace) insights.push(`${topSpace.space.name} has the highest utilization (${topSpace.utilization}%).`);
  const outstandingCount = customerStats.filter((c) => c.outstanding > 0).length;
  const outstandingTotal = customerStats.reduce((sum, c) => sum + c.outstanding, 0);
  if (outstandingCount > 0) insights.push(`₹${outstandingTotal.toLocaleString("en-IN")} outstanding across ${outstandingCount} client${outstandingCount === 1 ? "" : "s"}.`);
  const overdue = payments.filter((p) => p.status === "overdue").length;
  if (overdue > 0) insights.push(`${overdue} payment${overdue === 1 ? "" : "s"} marked overdue — follow up recommended.`);
  return insights;
}
