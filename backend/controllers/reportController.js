import ExcelJS from "exceljs";
import Enquiry from "../models/Enquiry.js";
import Booking from "../models/Booking.js";
import Customer from "../models/Customer.js";
import Payment from "../models/Payment.js";
import Space from "../models/Space.js";
import {
  bookingFinancials, computeCustomerStats, computeSpaceStats, computeMonthlyAnalytics,
  computeEnquiryFunnel, computeBookingsBySpaceType, computeKeyInsights,
} from "../utils/analytics.js";

const GOLD = "FFC89B3C";
const DARK = "FF08070A";
const HEADER_FILL = { type: "pattern", pattern: "solid", fgColor: { argb: GOLD } };
const HEADER_FONT = { bold: true, color: { argb: DARK } };
const TITLE_FILL = { type: "pattern", pattern: "solid", fgColor: { argb: DARK } };
const TITLE_FONT = { bold: true, color: { argb: "FFE6C77A" }, size: 16 };

function styleHeaderRow(sheet, rowNumber = 1) {
  const header = sheet.getRow(rowNumber);
  header.eachCell((cell) => {
    cell.fill = HEADER_FILL;
    cell.font = HEADER_FONT;
    cell.alignment = { vertical: "middle" };
  });
  header.height = 20;
}

function autoFitColumns(sheet, minWidth = 12, maxWidth = 45) {
  sheet.columns.forEach((column) => {
    let longest = minWidth;
    column.eachCell?.({ includeEmpty: true }, (cell) => {
      const length = cell.value ? String(cell.value).length : 0;
      if (length > longest) longest = length;
    });
    column.width = Math.min(longest + 2, maxWidth);
  });
}

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN") : "");
const fmtDateTime = (d) => (d ? new Date(d).toLocaleString("en-IN") : "");
const money = (n) => Number(n || 0);

async function loadAll() {
  const [enquiries, bookings, customers, payments, spaces] = await Promise.all([
    Enquiry.find().populate("convertedBooking").sort({ createdAt: -1 }),
    Booking.find().populate("customer").populate("space").sort({ startDate: -1 }),
    Customer.find().sort({ createdAt: -1 }),
    Payment.find().populate({ path: "booking", populate: [{ path: "customer" }, { path: "space" }] }).sort({ createdAt: -1 }),
    Space.find().sort({ name: 1 }),
  ]);
  return { enquiries, bookings, customers, payments, spaces };
}

function sendWorkbook(res, workbook, filenamePrefix) {
  const filename = `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  return workbook.xlsx.write(res).then(() => res.end());
}

function buildPaymentMap(payments) {
  const map = new Map();
  payments.forEach((p) => {
    const id = String(p.booking?._id || p.booking);
    if (!map.has(id)) map.set(id, { paid: 0, hasOverdue: false });
    const entry = map.get(id);
    if (p.status === "paid" || p.status === "partial") entry.paid += p.amount;
    if (p.status === "overdue") entry.hasOverdue = true;
  });
  return map;
}

// ---------- Individual sheet builders (reused by both the full dashboard
// workbook and the single-section exports) ----------

function buildEnquiriesSheet(workbook, enquiries) {
  const sheet = workbook.addWorksheet("Enquiries");
  sheet.columns = [
    { header: "Enquiry ID", key: "id", width: 12 },
    { header: "Date", key: "date", width: 14 },
    { header: "Name", key: "name", width: 20 },
    { header: "Phone", key: "phone", width: 16 },
    { header: "Email", key: "email", width: 24 },
    { header: "Purpose", key: "purpose", width: 20 },
    { header: "Message", key: "message", width: 34 },
    { header: "Source", key: "source", width: 14 },
    { header: "Status", key: "status", width: 14 },
    { header: "Follow-up Date", key: "followUpDate", width: 16 },
    { header: "Converted Booking", key: "convertedBooking", width: 18 },
  ];
  enquiries.forEach((e, i) => sheet.addRow({
    id: `ENQ-${String(i + 1).padStart(3, "0")}`,
    date: fmtDate(e.createdAt), name: e.name, phone: e.phone, email: e.email || "",
    purpose: e.purpose || "", message: e.message || "", source: e.source || "Website",
    status: e.status, followUpDate: fmtDate(e.followUpDate),
    convertedBooking: e.convertedBooking ? `BK-${String(e.convertedBooking._id).slice(-4)}` : "—",
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

function buildBookingsSheet(workbook, bookings, paymentMap) {
  const sheet = workbook.addWorksheet("Bookings");
  sheet.columns = [
    { header: "Booking ID", key: "id", width: 12 },
    { header: "Client", key: "client", width: 20 },
    { header: "Phone", key: "phone", width: 16 },
    { header: "Space", key: "space", width: 18 },
    { header: "Space Type", key: "spaceType", width: 14 },
    { header: "Start Date", key: "startDate", width: 13 },
    { header: "End Date", key: "endDate", width: 13 },
    { header: "Duration (Days)", key: "duration", width: 14 },
    { header: "Total Amount", key: "amount", width: 14 },
    { header: "Amount Paid", key: "amountPaid", width: 14 },
    { header: "Amount Due", key: "amountDue", width: 14 },
    { header: "Payment Status", key: "paymentStatus", width: 15 },
    { header: "Status", key: "status", width: 12 },
    { header: "Notes", key: "notes", width: 26 },
  ];
  bookings.forEach((b, i) => {
    const { amountPaid, amountDue, paymentStatus, durationDays } = bookingFinancials(b, paymentMap);
    sheet.addRow({
      id: `BK-${String(i + 1).padStart(3, "0")}`,
      client: b.customer?.name || "Unknown", phone: b.customer?.phone || "",
      space: b.space?.name || "", spaceType: b.space?.type || "",
      startDate: fmtDate(b.startDate), endDate: fmtDate(b.endDate), duration: durationDays,
      amount: money(b.amount), amountPaid: money(amountPaid), amountDue: money(amountDue),
      paymentStatus, status: b.status, notes: b.notes || "",
    });
  });
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

function buildClientsSheet(workbook, customerStats) {
  const sheet = workbook.addWorksheet("Clients");
  sheet.columns = [
    { header: "Client ID", key: "id", width: 12 },
    { header: "Name", key: "name", width: 20 },
    { header: "Company", key: "company", width: 20 },
    { header: "Phone", key: "phone", width: 16 },
    { header: "Email", key: "email", width: 24 },
    { header: "Total Bookings", key: "totalBookings", width: 14 },
    { header: "Total Spent", key: "totalSpent", width: 14 },
    { header: "Outstanding", key: "outstanding", width: 14 },
    { header: "Status", key: "status", width: 12 },
    { header: "Added", key: "createdAt", width: 16 },
  ];
  customerStats.forEach((s, i) => sheet.addRow({
    id: `CL-${String(i + 1).padStart(3, "0")}`, name: s.customer.name, company: s.customer.company || "",
    phone: s.customer.phone, email: s.customer.email || "", totalBookings: s.totalBookings,
    totalSpent: money(s.totalSpent), outstanding: money(s.outstanding), status: s.status,
    createdAt: fmtDate(s.customer.createdAt),
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

function buildPaymentsSheet(workbook, payments) {
  const sheet = workbook.addWorksheet("Payments");
  sheet.columns = [
    { header: "Payment ID", key: "id", width: 12 },
    { header: "Booking", key: "booking", width: 12 },
    { header: "Client", key: "client", width: 20 },
    { header: "Space", key: "space", width: 18 },
    { header: "Amount", key: "amount", width: 13 },
    { header: "Method", key: "method", width: 14 },
    { header: "Transaction ID", key: "reference", width: 18 },
    { header: "Status", key: "status", width: 12 },
    { header: "Paid On", key: "paidAt", width: 14 },
    { header: "Recorded", key: "createdAt", width: 16 },
    { header: "Notes", key: "notes", width: 24 },
  ];
  payments.forEach((p, i) => sheet.addRow({
    id: `PAY-${String(i + 1).padStart(3, "0")}`,
    booking: p.booking ? `BK-${String(p.booking._id).slice(-4)}` : "—",
    client: p.booking?.customer?.name || "", space: p.booking?.space?.name || "",
    amount: money(p.amount), method: (p.method || "").replace("_", " "), reference: p.reference || "",
    status: p.status, paidAt: fmtDate(p.paidAt), createdAt: fmtDateTime(p.createdAt), notes: p.notes || "",
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

function buildSpacesSheet(workbook, spaceStats) {
  const sheet = workbook.addWorksheet("Spaces");
  sheet.columns = [
    { header: "Space ID", key: "id", width: 12 },
    { header: "Space Name", key: "name", width: 20 },
    { header: "Type", key: "type", width: 14 },
    { header: "Location", key: "location", width: 18 },
    { header: "Capacity", key: "capacity", width: 12 },
    { header: "Rate (₹)", key: "price", width: 12 },
    { header: "Status", key: "available", width: 12 },
    { header: "Total Bookings", key: "totalBookings", width: 14 },
    { header: "Revenue", key: "revenue", width: 14 },
    { header: "Utilization %", key: "utilization", width: 14 },
    { header: "Avg Booking Value", key: "avgBookingValue", width: 16 },
  ];
  spaceStats.forEach((s, i) => sheet.addRow({
    id: `SP-${String(i + 1).padStart(3, "0")}`, name: s.space.name, type: s.space.type,
    location: s.space.location || "", capacity: s.space.capacity, price: money(s.space.price),
    available: s.space.available ? "Available" : "Occupied", totalBookings: s.totalBookings,
    revenue: money(s.revenue), utilization: `${s.utilization}%`, avgBookingValue: money(s.avgBookingValue),
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

function buildMonthlyAnalyticsSheet(workbook, monthly) {
  const sheet = workbook.addWorksheet("Monthly Analytics");
  sheet.columns = [
    { header: "Month", key: "label", width: 12 },
    { header: "Enquiries", key: "enquiries", width: 12 },
    { header: "New Clients", key: "newClients", width: 12 },
    { header: "Bookings", key: "bookings", width: 12 },
    { header: "Completed", key: "completed", width: 12 },
    { header: "Cancelled", key: "cancelled", width: 12 },
    { header: "Revenue", key: "revenue", width: 13 },
    { header: "Collected", key: "collected", width: 13 },
    { header: "Outstanding", key: "outstanding", width: 13 },
    { header: "Conversion %", key: "conversionRate", width: 13 },
    { header: "Avg Booking Value", key: "avgBookingValue", width: 16 },
  ];
  monthly.forEach((m) => sheet.addRow({
    label: m.label, enquiries: m.enquiries, newClients: m.newClients, bookings: m.bookings,
    completed: m.completed, cancelled: m.cancelled, revenue: money(m.revenue), collected: money(m.collected),
    outstanding: money(m.outstanding), conversionRate: `${m.conversionRate}%`, avgBookingValue: money(m.avgBookingValue),
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

function buildSpaceAnalyticsSheet(workbook, spaceStats) {
  const sheet = workbook.addWorksheet("Space Analytics");
  sheet.columns = [
    { header: "Space", key: "name", width: 20 },
    { header: "Type", key: "type", width: 14 },
    { header: "Bookings", key: "totalBookings", width: 12 },
    { header: "Days Booked (30d)", key: "daysBooked", width: 16 },
    { header: "Utilization %", key: "utilization", width: 14 },
    { header: "Revenue", key: "revenue", width: 14 },
    { header: "Avg Booking Value", key: "avgBookingValue", width: 16 },
  ];
  spaceStats.forEach((s) => sheet.addRow({
    name: s.space.name, type: s.space.type, totalBookings: s.totalBookings, daysBooked: s.daysBooked,
    utilization: `${s.utilization}%`, revenue: money(s.revenue), avgBookingValue: money(s.avgBookingValue),
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

function buildClientAnalyticsSheet(workbook, customerStats) {
  const sheet = workbook.addWorksheet("Client Analytics");
  sheet.columns = [
    { header: "Client", key: "name", width: 20 },
    { header: "Company", key: "company", width: 20 },
    { header: "Bookings", key: "totalBookings", width: 12 },
    { header: "Total Spent", key: "totalSpent", width: 14 },
    { header: "Outstanding", key: "outstanding", width: 14 },
    { header: "Status", key: "status", width: 12 },
  ];
  [...customerStats].sort((a, b) => b.totalSpent - a.totalSpent).forEach((s) => sheet.addRow({
    name: s.customer.name, company: s.customer.company || "", totalBookings: s.totalBookings,
    totalSpent: money(s.totalSpent), outstanding: money(s.outstanding), status: s.status,
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

function buildListsSheet(workbook) {
  const sheet = workbook.addWorksheet("Lists & Settings");
  sheet.columns = [{ header: "Category", key: "category", width: 20 }, { header: "Values", key: "values", width: 60 }];
  const lists = [
    ["Booking Status", "reserved, active, completed, cancelled"],
    ["Payment Status", "pending, partial, paid, overdue, refunded"],
    ["Enquiry Status", "new, contacted, follow-up, converted, closed"],
    ["Enquiry Source", "Website, Referral, Walk-in, Call, Social Media, Other"],
    ["Payment Method", "cash, upi, bank_transfer, card, other"],
  ];
  lists.forEach((row) => sheet.addRow({ category: row[0], values: row[1] }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

function buildDashboardSheet(workbook, { monthly, bookingsBySpaceType, enquiryFunnel, keyInsights, totals }) {
  const sheet = workbook.addWorksheet("Dashboard");
  sheet.properties.defaultColWidth = 16;

  sheet.mergeCells("A1:H1");
  sheet.getCell("A1").value = "ZAVION — Admin Excel Report";
  sheet.getCell("A1").font = TITLE_FONT;
  sheet.getCell("A1").fill = TITLE_FILL;
  sheet.getCell("A1").alignment = { vertical: "middle", indent: 1 };
  sheet.getRow(1).height = 32;

  sheet.mergeCells("A2:H2");
  sheet.getCell("A2").value = `Generated ${fmtDateTime(new Date())}`;
  sheet.getCell("A2").font = { italic: true, color: { argb: "FF888888" } };

  const kpis = [
    ["Total Revenue", `₹${totals.revenue.toLocaleString("en-IN")}`],
    ["Total Bookings", totals.bookings],
    ["Total Clients", totals.clients],
    ["Total Enquiries", totals.enquiries],
    ["Amount Collected", `₹${totals.collected.toLocaleString("en-IN")}`],
    ["Outstanding", `₹${totals.outstanding.toLocaleString("en-IN")}`],
    ["Conversion Rate", `${totals.conversionRate}%`],
    ["Avg Booking Value", `₹${totals.avgBookingValue.toLocaleString("en-IN")}`],
  ];
  let row = 4, col = 1;
  kpis.forEach(([label, value]) => {
    const startCol = String.fromCharCode(64 + col);
    const cellRef = `${startCol}${row}`;
    sheet.getCell(cellRef).value = value;
    sheet.getCell(cellRef).font = { bold: true, size: 14, color: { argb: DARK } };
    sheet.getCell(cellRef).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF3E7C9" } };
    sheet.getCell(cellRef).alignment = { horizontal: "center", vertical: "middle" };
    const labelRef = `${startCol}${row + 1}`;
    sheet.getCell(labelRef).value = label;
    sheet.getCell(labelRef).font = { size: 9, color: { argb: "FF555555" } };
    sheet.getCell(labelRef).alignment = { horizontal: "center" };
    sheet.getColumn(col).width = 16;
    col += 1;
    if (col > 4) { col = 1; row += 3; }
  });

  let nextRow = row + 4;

  sheet.getCell(`A${nextRow}`).value = "Monthly Revenue Trend";
  sheet.getCell(`A${nextRow}`).font = { bold: true, size: 12, color: { argb: GOLD } };
  nextRow += 1;
  styleHeaderRow(sheet, nextRow);
  sheet.getCell(`A${nextRow}`).value = "Month";
  sheet.getCell(`B${nextRow}`).value = "Revenue (₹)";
  sheet.getCell(`C${nextRow}`).value = "Collected (₹)";
  nextRow += 1;
  monthly.forEach((m) => {
    sheet.getCell(`A${nextRow}`).value = m.label;
    sheet.getCell(`B${nextRow}`).value = m.revenue;
    sheet.getCell(`C${nextRow}`).value = m.collected;
    nextRow += 1;
  });

  nextRow += 2;
  sheet.getCell(`A${nextRow}`).value = "Bookings by Space Type";
  sheet.getCell(`A${nextRow}`).font = { bold: true, size: 12, color: { argb: GOLD } };
  nextRow += 1;
  styleHeaderRow(sheet, nextRow);
  sheet.getCell(`A${nextRow}`).value = "Type";
  sheet.getCell(`B${nextRow}`).value = "Bookings";
  sheet.getCell(`C${nextRow}`).value = "Share %";
  nextRow += 1;
  bookingsBySpaceType.forEach((t) => {
    sheet.getCell(`A${nextRow}`).value = t.type;
    sheet.getCell(`B${nextRow}`).value = t.count;
    sheet.getCell(`C${nextRow}`).value = `${t.percent}%`;
    nextRow += 1;
  });

  nextRow += 2;
  sheet.getCell(`A${nextRow}`).value = "Enquiry Funnel";
  sheet.getCell(`A${nextRow}`).font = { bold: true, size: 12, color: { argb: GOLD } };
  nextRow += 1;
  styleHeaderRow(sheet, nextRow);
  sheet.getCell(`A${nextRow}`).value = "Stage";
  sheet.getCell(`B${nextRow}`).value = "Count";
  nextRow += 1;
  enquiryFunnel.forEach((f) => {
    sheet.getCell(`A${nextRow}`).value = f.stage;
    sheet.getCell(`B${nextRow}`).value = f.value;
    nextRow += 1;
  });

  nextRow += 2;
  sheet.getCell(`A${nextRow}`).value = "Key Insights";
  sheet.getCell(`A${nextRow}`).font = { bold: true, size: 12, color: { argb: GOLD } };
  nextRow += 1;
  keyInsights.forEach((text) => {
    sheet.mergeCells(`A${nextRow}:H${nextRow}`);
    sheet.getCell(`A${nextRow}`).value = `•  ${text}`;
    sheet.getCell(`A${nextRow}`).font = { color: { argb: "FF333333" } };
    nextRow += 1;
  });

  nextRow += 2;
  sheet.mergeCells(`A${nextRow}:H${nextRow}`);
  sheet.getCell(`A${nextRow}`).value = "Tip: select any table above and use Insert → Recommended Charts to visualize it.";
  sheet.getCell(`A${nextRow}`).font = { italic: true, size: 9, color: { argb: "FF888888" } };

  return sheet;
}

// ---------- Route handlers ----------

export async function generateDashboardReport(req, res) {
  const { enquiries, bookings, customers, payments, spaces } = await loadAll();
  const paymentMap = buildPaymentMap(payments);

  const monthly = computeMonthlyAnalytics(enquiries, bookings, payments, customers);
  const spaceStats = computeSpaceStats(spaces, bookings, payments);
  const customerStats = computeCustomerStats(customers, bookings, payments);
  const enquiryFunnel = computeEnquiryFunnel(enquiries);
  const bookingsBySpaceType = computeBookingsBySpaceType(spaces, bookings);
  const keyInsights = computeKeyInsights({ monthly, spaceStats, customerStats, payments });

  const totalRevenue = bookings.reduce((sum, b) => sum + (b.amount || 0), 0);
  const totalCollected = payments.filter((p) => ["paid", "partial"].includes(p.status)).reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = Math.max(totalRevenue - totalCollected, 0);
  const totals = {
    revenue: totalRevenue, bookings: bookings.length, clients: customers.length, enquiries: enquiries.length,
    collected: totalCollected, outstanding: totalOutstanding,
    conversionRate: enquiries.length ? Math.round((enquiryFunnel[3].value / enquiries.length) * 1000) / 10 : 0,
    avgBookingValue: bookings.length ? Math.round(totalRevenue / bookings.length) : 0,
  };

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Zavion";
  workbook.created = new Date();

  buildDashboardSheet(workbook, { monthly, spaceStats, customerStats, bookingsBySpaceType, enquiryFunnel, keyInsights, totals });
  buildBookingsSheet(workbook, bookings, paymentMap);
  buildClientsSheet(workbook, customerStats);
  buildSpacesSheet(workbook, spaceStats);
  buildEnquiriesSheet(workbook, enquiries);
  buildPaymentsSheet(workbook, payments);
  buildMonthlyAnalyticsSheet(workbook, monthly);
  buildSpaceAnalyticsSheet(workbook, spaceStats);
  buildClientAnalyticsSheet(workbook, customerStats);
  buildListsSheet(workbook);

  await sendWorkbook(res, workbook, "zavion-admin-report");
}

export async function generateEnquiriesReport(req, res) {
  const enquiries = await Enquiry.find().populate("convertedBooking").sort({ createdAt: -1 });
  const workbook = new ExcelJS.Workbook();
  buildEnquiriesSheet(workbook, enquiries);
  await sendWorkbook(res, workbook, "zavion-enquiries-report");
}

export async function generateBookingsReport(req, res) {
  const [bookings, payments] = await Promise.all([
    Booking.find().populate("customer").populate("space").sort({ startDate: -1 }),
    Payment.find(),
  ]);
  const paymentMap = buildPaymentMap(payments);
  const workbook = new ExcelJS.Workbook();
  buildBookingsSheet(workbook, bookings, paymentMap);
  await sendWorkbook(res, workbook, "zavion-bookings-report");
}

export async function generateClientsReport(req, res) {
  const [customers, bookings, payments] = await Promise.all([
    Customer.find().sort({ createdAt: -1 }),
    Booking.find().populate("customer").populate("space"),
    Payment.find().populate({ path: "booking", populate: [{ path: "customer" }, { path: "space" }] }),
  ]);
  const customerStats = computeCustomerStats(customers, bookings, payments);
  const workbook = new ExcelJS.Workbook();
  buildClientsSheet(workbook, customerStats);
  await sendWorkbook(res, workbook, "zavion-clients-report");
}

export async function generatePaymentsReport(req, res) {
  const payments = await Payment.find().populate({ path: "booking", populate: [{ path: "customer" }, { path: "space" }] }).sort({ createdAt: -1 });
  const workbook = new ExcelJS.Workbook();
  buildPaymentsSheet(workbook, payments);
  await sendWorkbook(res, workbook, "zavion-payments-report");
}

export async function generateSpacesReport(req, res) {
  const [spaces, bookings, payments] = await Promise.all([
    Space.find().sort({ name: 1 }),
    Booking.find().populate("customer").populate("space"),
    Payment.find().populate({ path: "booking", populate: [{ path: "customer" }, { path: "space" }] }),
  ]);
  const spaceStats = computeSpaceStats(spaces, bookings, payments);
  const workbook = new ExcelJS.Workbook();
  buildSpacesSheet(workbook, spaceStats);
  await sendWorkbook(res, workbook, "zavion-spaces-report");
}
