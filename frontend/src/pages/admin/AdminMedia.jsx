import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";

const galleryItems = [
  ["office", "Office"],
  ["classroom", "Classroom"],
  ["podcast", "Podcast Studio"],
  ["meeting-room", "Meeting Room"],
];

const emptyManifest = {
  spaces: {},
  gallery: {},
};

const normalizeImages = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  return value ? [value] : [];
};

const normalizeManifest = (value = {}) => ({
  spaces: Object.fromEntries(
    Object.entries(value.spaces || {}).map(([key, images]) => [
      key,
      normalizeImages(images),
    ])
  ),
  gallery: Object.fromEntries(
    Object.entries(value.gallery || {}).map(([key, images]) => [
      key,
      normalizeImages(images),
    ])
  ),
});

export default function AdminMedia() {
  const [spaces, setSpaces] = useState([]);
  const [manifest, setManifest] = useState(emptyManifest);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setError("");

        const [spacesResponse, manifestResponse, libraryResponse] =
          await Promise.all([
            api.get("/spaces"),
            fetch("/media-manifest.json", { cache: "no-store" }),
            api.get("/media/library"),
          ]);

        if (!manifestResponse.ok) {
          throw new Error("Could not load the media manifest.");
        }

        const loadedManifest = await manifestResponse.json();

        setSpaces(spacesResponse.data?.spaces || []);
        setManifest(normalizeManifest(loadedManifest));
        setFiles(libraryResponse.data?.files || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Could not load Media Manager."
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const imageOptions = useMemo(() => {
    const assignedImages = [
      ...Object.values(manifest.spaces).flat(),
      ...Object.values(manifest.gallery).flat(),
    ];

    const allImages = [
      ...files,
      ...assignedImages.map((url) => ({
        url,
        filename: url.split("/").pop(),
        originalName: url.split("/").pop(),
      })),
    ];

    return allImages.filter(
      (item, index, all) =>
        item.url &&
        all.findIndex((other) => other.url === item.url) === index
    );
  }, [files, manifest]);

  const uploadImages = async (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (!selectedFiles.length) return;

    const formData = new FormData();
    selectedFiles.forEach((file) => formData.append("images", file));

    try {
      setUploading(true);
      setError("");
      setNotice("");

      const response = await api.post("/media/upload", formData);
      const uploaded = response.data?.files || [];

      setFiles((current) => [...uploaded, ...current]);
      setNotice(`${uploaded.length} image(s) uploaded successfully.`);
      event.target.value = "";
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not upload images."
      );
    } finally {
      setUploading(false);
    }
  };

  const addImage = (section, key, url) => {
    if (!url) return;

    setManifest((current) => {
      const existing = normalizeImages(current[section][key]);

      if (existing.includes(url)) return current;

      return {
        ...current,
        [section]: {
          ...current[section],
          [key]: [...existing, url],
        },
      };
    });
  };

  const removeAssignment = (section, key, url) => {
    setManifest((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [key]: normalizeImages(current[section][key]).filter(
          (image) => image !== url
        ),
      },
    }));
  };

  const saveAssignments = async () => {
    try {
      setSaving(true);
      setError("");
      setNotice("");

      const response = await api.put("/media/manifest", manifest);

      setManifest(normalizeManifest(response.data?.manifest || manifest));
      setNotice("Image assignments saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not save image assignments."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteImage = async (file) => {
    const filename = file.filename || file.url?.split("/").pop();

    if (!filename) return;

    const confirmed = window.confirm(
      `Permanently delete "${file.originalName || filename}"? This will also remove it from every Space and Gallery assignment.`
    );

    if (!confirmed) return;

    try {
      setDeleting(filename);
      setError("");
      setNotice("");

      const response = await api.delete(
        `/media/upload/${encodeURIComponent(filename)}`
      );

      setFiles((current) =>
        current.filter((item) => item.filename !== filename)
      );

      setManifest(normalizeManifest(response.data?.manifest || manifest));
      setNotice("Image permanently deleted and removed from its assignments.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not delete this image."
      );
    } finally {
      setDeleting("");
    }
  };

  const renderAssignments = (section, key, label) => {
    const assignedImages = normalizeImages(manifest[section][key]);

    return (
      <div className="mt-4">
        <label className="text-xs font-medium text-white/55">
          Add an image to {label}
        </label>

        <select
          value=""
          onChange={(event) => addImage(section, key, event.target.value)}
          className="zavion-input mt-2 w-full"
        >
          <option value="">Choose an uploaded image…</option>
          {imageOptions.map((item) => (
            <option key={item.url} value={item.url}>
              {item.originalName || item.filename || item.url}
            </option>
          ))}
        </select>

        {assignedImages.length === 0 ? (
          <p className="mt-3 rounded-lg bg-white/5 p-3 text-xs text-white/40">
            No uploaded images assigned. The existing default image will be used.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {assignedImages.map((url, index) => (
              <div
                key={`${url}-${index}`}
                className="overflow-hidden rounded-lg border border-white/10"
              >
                <img
                  src={url}
                  alt={`${label} image ${index + 1}`}
                  className="h-28 w-full object-cover"
                />
                <div className="flex items-center justify-between gap-2 p-2">
                  <span className="min-w-0 truncate text-[11px] text-white/50">
                    Photo {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAssignment(section, key, url)}
                    className="shrink-0 text-xs font-medium text-amber-300 hover:text-amber-200"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <AdminLayout title="Media Manager">
      <div className="mb-6 rounded-2xl border border-[#C89B3C]/20 bg-[#110D18] p-5">
        <h2 className="text-lg font-semibold text-white">
          Local image library
        </h2>

        <p className="mt-2 text-sm leading-6 text-white/50">
          Upload photos from your computer, then assign multiple photos to
          each Space or Gallery card. Assigned photos can be removed without
          deleting the original file.
        </p>

        <p className="mt-2 text-xs text-[#E6C77A]/80">
          Local development only. Commit uploaded files and
          media-manifest.json before deploying.
        </p>

        <label className="mt-5 inline-flex cursor-pointer items-center rounded-full bg-gradient-to-r from-[#C89B3C] to-[#E6C77A] px-5 py-3 text-sm font-semibold text-[#08070A]">
          {uploading ? "Uploading…" : "Choose images"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            disabled={uploading}
            onChange={uploadImages}
            className="hidden"
          />
        </label>

        {error && (
          <p className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-200">
            {error}
          </p>
        )}

        {notice && (
          <p className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-200">
            {notice}
          </p>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-white/45">
          Loading media…
        </div>
      ) : (
        <>
          <section className="mb-8">
            <h2 className="mb-2 text-lg font-semibold text-white">
              Uploaded images
            </h2>
            <p className="mb-4 text-sm text-white/45">
              Use Remove to unassign a photo. Use Delete permanently to erase
              the uploaded file from the project.
            </p>

            {imageOptions.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-[#110D18] p-5 text-sm text-white/45">
                No uploaded images yet. Choose images above to begin.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {imageOptions.map((item) => {
                  const filename =
                    item.filename || item.url?.split("/").pop();

                  return (
                    <div
                      key={item.url}
                      className="overflow-hidden rounded-xl border border-white/10 bg-[#110D18]"
                    >
                      <img
                        src={item.url}
                        alt={item.originalName || filename}
                        className="h-32 w-full object-cover"
                      />
                      <div className="p-3">
                        <p className="truncate text-xs text-white/65">
                          {item.originalName || filename}
                        </p>
                        <button
                          type="button"
                          onClick={() => deleteImage(item)}
                          disabled={deleting === filename}
                          className="mt-3 w-full rounded-lg border border-red-400/25 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-400/10 disabled:opacity-50"
                        >
                          {deleting === filename
                            ? "Deleting…"
                            : "Delete permanently"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="mb-8 rounded-2xl border border-white/10 bg-[#110D18] p-5">
            <h2 className="text-lg font-semibold text-white">
              Assign to Spaces
            </h2>
            <p className="mt-1 text-sm text-white/45">
              Add multiple photos to a Space. The first assigned photo will
              be used on the public Spaces card.
            </p>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {spaces.map((space) => (
                <div
                  key={space.catalogId}
                  className="rounded-xl border border-white/10 p-4"
                >
                  <p className="font-medium text-white">{space.name}</p>
                  <p className="mt-1 text-xs text-white/35">
                    {space.catalogId}
                  </p>
                  {renderAssignments(
                    "spaces",
                    space.catalogId,
                    space.name
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#110D18] p-5">
            <h2 className="text-lg font-semibold text-white">
              Assign to Gallery
            </h2>
            <p className="mt-1 text-sm text-white/45">
              Add multiple photos to each Gallery card. Visitors will be able
              to move through them using slider arrows.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {galleryItems.map(([key, label]) => (
                <div
                  key={key}
                  className="rounded-xl border border-white/10 p-4"
                >
                  <p className="font-medium text-white">{label}</p>
                  {renderAssignments("gallery", key, label)}
                </div>
              ))}
            </div>
          </section>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-white/40">
              Remember to save your assignment changes.
            </p>
            <button
              type="button"
              onClick={saveAssignments}
              disabled={saving}
              className="rounded-full bg-gradient-to-r from-[#C89B3C] to-[#E6C77A] px-6 py-3 text-sm font-semibold text-[#08070A] disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save assignments"}
            </button>
          </div>
        </>
      )}
    </AdminLayout>
  );
}