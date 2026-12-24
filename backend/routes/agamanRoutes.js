import express from "express";
import { rateLimit } from "express-rate-limit";
import ExcelJS from "exceljs";
import mongoose from "mongoose";
import AgamanLead from "../models/AgamanLead.js";
import { protectAdmin, requireAdmin } from "../middleware/authMiddleware.js";
import { parseLead, parseUpdate, leadReference, leadFilter, STATUSES } from "../utils/agamanLead.js";
const safe = (fn) => async (req, res, next) => {
  try { await fn(req, res); }
  catch (error) {
    if (error.statusCode === 400 || error.name === "ValidationError") return res.status(400).json({ message: error.statusCode === 400 ? error.message : "Please check the supplied information." });
    next(error);
  }
};
const leadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, limit: 15, standardHeaders: true, legacyHeaders: false,
  message: { message: "Too many demo requests. Please try again later or contact Zavion directly." }
});
export function createAgamanRouter({ Lead = AgamanLead, authenticate = protectAdmin, administrator = requireAdmin } = {}) {
  const router = express.Router();
  router.post("/leads", leadLimiter, safe(async (req, res) => {
    const fields = parseLead(req.body);
    let lead;
    // A reference collision is exceptionally unlikely, but retry once.
    for (let i = 0; i < 2; i++) {
      try { lead = await Lead.create({ ...fields, reference: leadReference() }); break; }
      catch (error) { if (error.code !== 11000 || i === 1) throw error; }
    }
    res.status(201).json({ reference: lead.reference, message: "Your demo request has been received." });
  }));
  router.use("/admin", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  }, authenticate);
  router.get("/admin/stats", safe(async (req, res) => {
    const [counts, sources] = await Promise.all([
      Lead.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Lead.aggregate([{ $group: { _id: "$source", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }])
    ]);
    const byStatus = Object.fromEntries(STATUSES.map(status => [status, 0]));
    for (const item of counts) if (STATUSES.includes(item._id)) byStatus[item._id] = item.count;
    res.json({ total: Object.values(byStatus).reduce((a,b)=>a+b, 0), byStatus, sources: sources.map(({ _id, count }) => ({ source: _id, count })) });
  }));
  router.get("/admin/leads", safe(async (req, res) => {
    const filter = leadFilter(req.query);
    const page = Math.max(1, Math.min(10000, parseInt(req.query.page, 10) || 1));
    const pageSize = 20;
    const [items, total] = await Promise.all([
      Lead.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page-1)*pageSize).limit(pageSize).lean(),
      Lead.countDocuments(filter)
    ]);
    res.json({ items, total, page, pageSize });
  }));
  router.get("/admin/export", administrator, safe(async (req, res) => {
    const filter = leadFilter(req.query);
    const total = await Lead.countDocuments(filter);
    if (total > 10000) return res.status(400).json({ message: "Too many records. Filter leads before exporting (maximum 10,000)." });
    const rows = await Lead.find(filter).sort({ createdAt: -1 }).limit(10000).lean();
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Agaman leads");
    const columns = [
      ["Reference", "reference", 24], ["Name", "name", 24], ["Company", "company", 30], ["Designation", "designation", 22],
      ["Mobile", "phone", 19], ["Email", "email", 32], ["City", "city", 20], ["Industry", "industry", 22],
      ["Entrances", "entrances", 14], ["Requirements", "message", 45], ["Status", "status", 20],
      ["Follow-up", "followUp", 17], ["Sales notes", "notes", 45], ["Source", "source", 22],
      ["Campaign", "campaign", 28], ["Medium", "medium", 20], ["Content", "content", 20], ["Term", "term", 20],
      ["Received (UTC)", "createdAt", 26], ["Consent at (UTC)", "consentAt", 26], ["Consent version", "consentVersion", 22]
    ];
    sheet.columns = columns.map(([header,key,width]) => ({ header,key,width }));
    for (const row of rows) {
      const values = { ...row, campaign: row.attribution?.utm_campaign, medium: row.attribution?.utm_medium, content: row.attribution?.utm_content, term: row.attribution?.utm_term, createdAt: row.createdAt?.toISOString(), consentAt: row.consentAt?.toISOString() };
      // ExcelJS writes these as literal string cells, never as executable formulas.
      sheet.addRow(Object.fromEntries(columns.map(([,key]) => [key, String(values[key] ?? "")])));
    }
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF40245C" } };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = { from: "A1", to: { row: 1, column: columns.length } };
    const buffer = await workbook.xlsx.writeBuffer();
    res.type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.attachment("Agaman-leads.xlsx").send(Buffer.from(buffer));
  }));
  router.patch("/admin/leads/:id", safe(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid lead ID." });
    const update = parseUpdate(req.body);
    const item = await Lead.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true }).lean();
    if (!item) return res.status(404).json({ message: "Lead not found." });
    res.json({ item });
  }));
  router.delete("/admin/leads/:id", administrator, safe(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid lead ID." });
    const item = await Lead.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Lead not found." });
    res.status(204).end();
  }));
  return router;
}
export default createAgamanRouter();
