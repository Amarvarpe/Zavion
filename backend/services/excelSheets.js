import ExcelJS from "exceljs";

const GOLD = "FFC89B3C";
const GOLD_LIGHT = "FFE6C77A";
const DARK = "FF0E0A15";
const HEADER_FILL = { type: "pattern", pattern: "solid", fgColor: { argb: GOLD } };
const HEADER_FONT = { bold: true, color: { argb: "FF08070A" } };

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN") : "");
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString("en-IN") : "");
export const money = (n) => Number(n || 0);

export function styleHeaderRow(sheet) {
  const header = sheet.getRow(1);
  header.eachCell((cell) => {
    cell.fill = HEADER_FILL;
    cell.font = HEADER_FONT;
    cell.alignment = { vertical: "middle" };
  });
  header.height = 20;
  sheet.views = [{ state: "frozen", ySplit: 1 }];
}

export function autoFitColumns(sheet, minWidth = 12, maxWidth = 45) {
  sheet.columns.forEach((column) => {
    let longest = minWidth;
    column.eachCell?.({ includeEmpty: true }, (cell) => {
      const length = cell.value ? String(cell.value).length : 0;
      if (length > longest) longest = length;
    });
    column.width = Math.min(longest + 2, maxWidth);
  });
}

export function newWorkbook() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Zavion";
  workbook.created = new Date();
  return workbook;
}

// ---------------- Individual data sheets ----------------

export function buildEnquiriesSheet(workbook, enquiries) {
  const sheet = workbook.addWorksheet("Enquiries");
  sheet.columns = [
    { header: "Name", key: "name", width: 20 },
    { header: "Phone", key: "phone", width: 16 },
    { header: "Email", key: "email", width: 24 },
    { header: "Purpose", key: "purpose", width: 20 },
    { header: "Message", key: "message", width: 40 },
    { header: "Status", key: "status", width: 14 },
    { header: "Received", key: "createdAt", width: 20 },
  ];
  enquiries.forEach((e) => sheet.addRow({
    name: e.name, phone: e.phone, email: e.email || "", purpose: e.purpose || "",
    message: e.message || "", status: e.status, createdAt: fmtDateTime(e.createdAt),
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

export function buildBookingsSheet(workbook, bookings) {
  const sheet = workbook.addWorksheet("Bookings");
  sheet.columns = [
    { header: "Client", key: "client", width: 22 },
    { header: "Phone", key: "phone", width: 16 },
    { header: "Space", key: "space", width: 20 },
    { header: "Start date", key: "startDate", width: 14 },
    { header: "End date", key: "endDate", width: 14 },
    { header: "Amount (₹)", key: "amount", width: 14 },
    { header: "Status", key: "status", width: 14 },
    { header: "Notes", key: "notes", width: 30 },
  ];
  bookings.forEach((b) => sheet.addRow({
    client: b.customer?.name || "Unknown", phone: b.customer?.phone || "",
    space: b.space?.name || "", startDate: fmtDate(b.startDate), endDate: fmtDate(b.endDate),
    amount: money(b.amount), status: b.status, notes: b.notes || "",
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

export function buildClientsSheet(workbook, customers) {
  const sheet = workbook.addWorksheet("Clients");
  sheet.columns = [
    { header: "Name", key: "name", width: 22 },
    { header: "Phone", key: "phone", width: 16 },
    { header: "Email", key: "email", width: 24 },
    { header: "Company", key: "company", width: 24 },
    { header: "Notes", key: "notes", width: 30 },
    { header: "Added", key: "createdAt", width: 20 },
  ];
  customers.forEach((c) => sheet.addRow({
    name: c.name, phone: c.phone, email: c.email || "", company: c.company || "",
    notes: c.notes || "", createdAt: fmtDateTime(c.createdAt),
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

export function buildPaymentsSheet(workbook, payments) {
  const sheet = workbook.addWorksheet("Payments");
  sheet.columns = [
    { header: "Client", key: "client", width: 22 },
    { header: "Space", key: "space", width: 20 },
    { header: "Amount (₹)", key: "amount", width: 14 },
    { header: "Method", key: "method", width: 14 },
    { header: "Reference", key: "reference", width: 20 },
    { header: "Status", key: "status", width: 14 },
    { header: "Paid on", key: "paidAt", width: 14 },
    { header: "Recorded", key: "createdAt", width: 20 },
  ];
  payments.forEach((p) => sheet.addRow({
    client: p.booking?.customer?.name || "", space: p.booking?.space?.name || "",
    amount: money(p.amount), method: (p.method || "").replace("_", " "), reference: p.reference || "",
    status: p.status, paidAt: fmtDate(p.paidAt), createdAt: fmtDateTime(p.createdAt),
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

export function buildSpacesSheet(workbook, spaces) {
  const sheet = workbook.addWorksheet("Spaces");
  sheet.columns = [
    { header: "Name", key: "name", width: 22 },
    { header: "Type", key: "type", width: 16 },
    { header: "Location", key: "location", width: 20 },
    { header: "Capacity", key: "capacity", width: 12 },
    { header: "Price (₹)", key: "price", width: 14 },
    { header: "Available", key: "available", width: 12 },
  ];
  spaces.forEach((s) => sheet.addRow({
    name: s.name, type: s.type, location: s.location || "", capacity: s.capacity,
    price: money(s.price), available: s.available ? "Yes" : "No",
  }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

// ---------------- Analytics sheets ----------------

export function buildMonthlyAnalyticsSheet(workbook, monthly) {
  const sheet = workbook.addWorksheet("Monthly Analytics");
  sheet.columns = [
    { header: "Month", key: "label", width: 10 },
    { header: "Enquiries", key: "enquiries", width: 12 },
    { header: "New Clients", key: "newClients", width: 13 },
    { header: "Bookings", key: "bookings", width: 11 },
    { header: "Completed", key: "completed", width: 12 },
    { header: "Cancelled", key: "cancelled", width: 12 },
    { header: "Revenue (₹)", key: "revenue", width: 14 },
    { header: "Collected (₹)", key: "collected", width: 14 },
    { header: "Outstanding (₹)", key: "outstanding", width: 15 },
    { header: "Conversion %", key: "conversion", width: 13 },
    { header: "Avg Booking Value (₹)", key: "avgBookingValue", width: 19 },
  ];
  monthly.forEach((m) => sheet.addRow(m));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

export function buildSpaceAnalyticsSheet(workbook, spaceAnalytics) {
  const sheet = workbook.addWorksheet("Space Analytics");
  sheet.columns = [
    { header: "Space Name", key: "name", width: 20 },
    { header: "Type", key: "type", width: 16 },
    { header: "Bookings", key: "bookings", width: 11 },
    { header: "Total Days Booked", key: "totalDaysBooked", width: 16 },
    { header: "Available Days", key: "availableDays", width: 14 },
    { header: "Utilization %", key: "utilization", width: 13 },
    { header: "Revenue (₹)", key: "revenue", width: 14 },
    { header: "Avg Booking Value (₹)", key: "avgBookingValue", width: 19 },
  ];
  spaceAnalytics.forEach((s) => sheet.addRow(s));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

export function buildClientAnalyticsSheet(workbook, clientAnalytics) {
  const sheet = workbook.addWorksheet("Client Analytics");
  sheet.columns = [
    { header: "Client", key: "name", width: 22 },
    { header: "Company", key: "company", width: 22 },
    { header: "Bookings", key: "bookings", width: 11 },
    { header: "Total Spent (₹)", key: "totalSpent", width: 15 },
    { header: "Avg Booking (₹)", key: "avgBooking", width: 15 },
    { header: "Days Since Last Booking", key: "daysSinceLastBooking", width: 20 },
    { header: "Client Value", key: "value", width: 13 },
  ];
  clientAnalytics.forEach((c) => sheet.addRow({ ...c, daysSinceLastBooking: c.daysSinceLastBooking ?? "—" }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

export function buildListsSettingsSheet(workbook) {
  const sheet = workbook.addWorksheet("Lists & Settings");
  sheet.columns = [{ header: "Category", key: "category", width: 20 }, { header: "Values", key: "values", width: 60 }];
  const rows = [
    ["Booking Status", "Reserved, Active, Completed, Cancelled"],
    ["Payment Status", "Pending, Partial, Paid, Overdue, Refunded"],
    ["Enquiry Status", "New, Contacted, Follow-up, Converted, Closed"],
    ["Payment Method", "Cash, UPI, Bank Transfer, Card, Other"],
  ];
  rows.forEach(([category, values]) => sheet.addRow({ category, values }));
  styleHeaderRow(sheet);
  autoFitColumns(sheet);
  return sheet;
}

// ---------------- Dashboard sheet (KPI cards + embedded charts) ----------------

export function buildDashboardSheet(workbook, analytics, chartImages) {
  const { kpis, insights } = analytics;
  const sheet = workbook.addWorksheet("Dashboard", { properties: { tabColor: { argb: GOLD } } });
  sheet.columns = Array.from({ length: 12 }, () => ({ width: 13 }));

  sheet.mergeCells("A1:L1");
  const title = sheet.getCell("A1");
  title.value = "ZAVION — ADMIN DASHBOARD REPORT";
  title.font = { bold: true, size: 18, color: { argb: "FFFFFFFF" } };
  title.alignment = { vertical: "middle", horizontal: "left" };
  title.fill = { type: "pattern", pattern: "solid", fgColor: { argb: DARK } };
  sheet.getRow(1).height = 32;

  sheet.mergeCells("A2:L2");
  const subtitle = sheet.getCell("A2");
  subtitle.value = `Generated ${fmtDateTime(analytics.generatedAt)} · Reporting period: trailing 12 months`;
  subtitle.font = { italic: true, size: 10, color: { argb: "FF666666" } };

  // KPI cards, 4 per row
  const cards = [
    ["Total Revenue", `₹${kpis.totalRevenue.toLocaleString("en-IN")}`, kpis.deltas.revenue],
    ["Total Bookings", kpis.totalBookings, kpis.deltas.bookings],
    ["Total Clients", kpis.totalClients, kpis.deltas.clients],
    ["Total Enquiries", kpis.totalEnquiries, kpis.deltas.enquiries],
    ["Amount Collected", `₹${kpis.amountCollected.toLocaleString("en-IN")}`, kpis.deltas.collected],
    ["Outstanding", `₹${kpis.outstanding.toLocaleString("en-IN")}`, null],
    ["Conversion Rate", `${kpis.conversionRate}%`, null],
    ["Space Utilization", `${kpis.spaceUtilization}%`, null],
  ];

  let cardRow = 4;
  cards.forEach((card, i) => {
    const col = (i % 4) * 3 + 1;
    if (i > 0 && i % 4 === 0) cardRow += 3;
    const startCell = sheet.getCell(cardRow, col);
    const range = `${startCell.address}:${sheet.getCell(cardRow + 1, col + 1).address}`;
    sheet.mergeCells(range);
    const [label, value, delta] = card;
    const cell = sheet.getCell(cardRow, col);
    cell.value = `${value}\n${label}${delta !== null && delta !== undefined ? `  (${delta >= 0 ? "+" : ""}${delta}%)` : ""}`;
    cell.font = { bold: true, size: 13, color: { argb: "FF08070A" } };
    cell.alignment = { wrapText: true, vertical: "middle", horizontal: "left", indent: 1 };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: i % 2 === 0 ? GOLD_LIGHT : GOLD } };
  });

  let row = cardRow + 4;

  // Key insights
  sheet.getCell(`A${row}`).value = "Key Insights";
  sheet.getCell(`A${row}`).font = { bold: true, size: 13 };
  row += 1;
  insights.forEach((line) => {
    sheet.getCell(`A${row}`).value = `•  ${line}`;
    sheet.getCell(`A${row}`).font = { size: 10.5 };
    row += 1;
  });

  row += 2;
  const chartAnchorRow = row;

  // Embed chart images (each roughly spans 6 columns x 16 rows)
  const addChart = (buffer, anchorRow, anchorCol) => {
    const imageId = workbook.addImage({ buffer, extension: "png" });
    sheet.addImage(imageId, { tl: { col: anchorCol, row: anchorRow }, ext: { width: 460, height: 245 } });
  };

  if (chartImages.revenueTrend) addChart(chartImages.revenueTrend, chartAnchorRow, 0);
  if (chartImages.spaceTypeDonut) addChart(chartImages.spaceTypeDonut, chartAnchorRow, 6);
  if (chartImages.enquiryFunnel) addChart(chartImages.enquiryFunnel, chartAnchorRow + 16, 0);
  if (chartImages.spaceUtilization) addChart(chartImages.spaceUtilization, chartAnchorRow + 16, 6);

  return sheet;
}
