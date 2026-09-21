import api from "../services/api";

/**
 * Calls a report endpoint and triggers a browser download of the returned
 * .xlsx file. Used by every "Export to Excel" button across the admin area.
 */
export async function downloadReport(path, filenamePrefix) {
  const response = await api.get(path, { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.xlsx`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
