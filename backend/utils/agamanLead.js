import { randomUUID } from "node:crypto";

export const INDUSTRIES = ["Corporate / IT", "Business park", "Coworking", "Manufacturing", "Healthcare", "Education", "Other"];
export const STATUSES = ["New", "Contacted", "Demo scheduled", "Proposal sent", "Converted", "Closed"];
export const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
export const CONSENT_VERSION = "agaman-launch-v1";

const fail = (message) => { const error = new Error(message); error.statusCode = 400; throw error; };
function clean(value, label, max, required = false) {
  if (value == null) value = "";
  if (typeof value !== "string") fail(label + " must be text.");
  const result = value.trim();
  if (required && !result) fail(label + " is required.");
  if (result.length > max) fail(label + " is too long.");
  return result;
}
function validDate(value, label) {
  const text = clean(value, label, 10);
  if (!text) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) fail(label + " must be a valid date.");
  const date = new Date(text + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== text) fail(label + " must be a valid date.");
  return text;
}
export function parseLead(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) fail("Invalid enquiry.");
  if (body.website) fail("Unable to submit enquiry. Please try again.");
  if (body.consent !== true) fail("Please agree to be contacted about Agaman.");
  const name = clean(body.name, "Name", 100, true);
  const company = clean(body.company, "Company", 150, true);
  let phone = clean(body.phone, "Mobile number", 30, true).replace(/[\s()-]/g, "");
  if (/^(?:\+91|91)[6-9]\d{9}$/.test(phone)) phone = phone.slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) fail("Enter a valid 10-digit Indian mobile number.");
  const email = clean(body.email, "Email", 254).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Enter a valid email address.");
  const industry = clean(body.industry, "Industry", 50, true);
  if (!INDUSTRIES.includes(industry)) fail("Choose a valid industry.");
  const city = clean(body.city, "City", 100, true);
  const designation = clean(body.designation, "Designation", 100);
  const entrances = clean(body.entrances, "Entrances", 20);
  if (entrances && !["1", "2–5", "6+", "Not sure"].includes(entrances)) fail("Choose a valid entrance count.");
  const message = clean(body.message, "Requirements", 1500);
  const attribution = {};
  for (const key of ATTRIBUTION_KEYS) attribution[key] = clean(body.attribution?.[key], key, 150);
  const source = attribution.utm_source || "direct";
  return { name, company, phone, email, industry, city, designation, entrances, message, attribution, source, consent: true, consentVersion: CONSENT_VERSION, consentAt: new Date(), status: "New" };
}
export function leadReference() { return "AGA-" + new Date().toISOString().slice(0,10).replaceAll("-", "") + "-" + randomUUID().split("-")[0].toUpperCase(); }
export function parseUpdate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) fail("Invalid update.");
  const update = {};
  if ("status" in body) {
    if (!STATUSES.includes(body.status)) fail("Choose a valid status.");
    update.status = body.status;
  }
  if ("notes" in body) update.notes = clean(body.notes, "Sales notes", 3000);
  if ("followUp" in body) update.followUp = validDate(body.followUp, "Follow-up date");
  if (!Object.keys(update).length) fail("No changes supplied.");
  return update;
}
export function leadFilter(query) {
  const filter = {};
  if (query.status && query.status !== "All") {
    if (!STATUSES.includes(query.status)) fail("Invalid status filter.");
    filter.status = query.status;
  }
  const search = clean(query.q, "Search", 100);
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = ["reference", "name", "company", "phone", "email", "city", "source"].map(key => ({ [key]: { $regex: escaped, $options: "i" } }));
  }
  return filter;
}
