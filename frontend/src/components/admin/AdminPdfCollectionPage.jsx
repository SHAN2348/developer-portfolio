import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";
import "../../styles/dashboard.css";

// Let the browser set the multipart boundary; the shared client defaults to JSON
const UPLOAD_HEADERS = { "Content-Type": undefined };

function emptyForm(fields) {
  return Object.fromEntries(fields.map((field) => [field.name, field.defaultValue ?? ""]));
}

function formFromRecord(fields, record) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = record[field.name];
      return [field.name, value === null || value === undefined ? "" : String(value)];
    })
  );
}

function getErrorText(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) return detail[0].msg;
  return "Something went wrong. Check the fields and try again.";
}

// Editor for records that have a PDF: list, upload, edit text fields, replace PDF, delete
function AdminPdfCollectionPage({ config }) {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(() => emptyForm(config.fields));
  const [file, setFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Always read the selected record from the list so PDF links stay current
  const selectedRecord = records.find((record) => record.id === selectedId) || null;

  useEffect(() => {
    async function loadRecords() {
      try {
        const response = await api.get(`${config.basePath}/admin`);
        setRecords(response.data[config.listKey]);
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("adminToken");
          navigate("/admin/login");
          return;
        }
        setNotice({
          type: "error",
          text: "Could not load records. Check that the backend is running.",
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadRecords();
  }, [config, navigate, reloadKey]);

  function redirectIfUnauthorized(error) {
    if (error.response?.status === 401) {
      localStorage.removeItem("adminToken");
      navigate("/admin/login");
      return true;
    }
    return false;
  }

  function resetFileInput() {
    setFile(null);
    setFileInputKey((key) => key + 1);
  }

  function startNew() {
    setSelectedId(null);
    setForm(emptyForm(config.fields));
    resetFileInput();
    setNotice(null);
  }

  function selectRecord(record) {
    setSelectedId(record.id);
    setForm(formFromRecord(config.fields, record));
    resetFileInput();
    setNotice(null);
  }

  // Empty optional fields become null; text and numbers are converted
  function jsonPayload() {
    const payload = {};
    for (const field of config.fields) {
      const raw = String(form[field.name] ?? "").trim();
      if (raw === "") {
        if (field.optional) payload[field.name] = null;
        continue;
      }
      payload[field.name] = field.type === "number" ? Number(raw) : raw;
    }
    return payload;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const isNew = !selectedRecord;

    if (isNew && !file) {
      setNotice({ type: "error", text: "Choose a PDF file to upload." });
      return;
    }

    setIsSaving(true);
    setNotice(null);

    try {
      if (isNew) {
        const data = new FormData();
        for (const field of config.fields) {
          data.append(field.name, String(form[field.name] ?? "").trim());
        }
        data.append("file", file);
        await api.post(`${config.basePath}/`, data, { headers: UPLOAD_HEADERS });
        startNew();
        setNotice({ type: "success", text: "Uploaded." });
      } else {
        await api.patch(`${config.basePath}/${selectedRecord.id}`, jsonPayload());

        if (file) {
          const data = new FormData();
          data.append("file", file);
          await api.put(`${config.basePath}/${selectedRecord.id}/pdf`, data, {
            headers: UPLOAD_HEADERS,
          });
        }

        resetFileInput();
        setNotice({ type: "success", text: "Saved." });
      }

      setReloadKey((key) => key + 1);
    } catch (error) {
      if (!redirectIfUnauthorized(error)) {
        setNotice({ type: "error", text: getErrorText(error) });
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedRecord) return;
    if (!window.confirm("Delete this record and its PDF? This cannot be undone.")) return;

    setIsSaving(true);
    setNotice(null);

    try {
      await api.delete(`${config.basePath}/${selectedRecord.id}`);
      startNew();
      setNotice({ type: "success", text: "Deleted." });
      setReloadKey((key) => key + 1);
    } catch (error) {
      if (!redirectIfUnauthorized(error)) {
        setNotice({ type: "error", text: getErrorText(error) });
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AdminLayout title={config.title} subtitle={config.subtitle}>
      <section className="messages-layout">
        <div className="glass-panel dash-panel">
          <div className="visitor-toolbar">
            <h2 className="dash-panel-title">Records</h2>
            <button type="button" className="welcome-button" onClick={startNew}>
              Add new
            </button>
          </div>

          {isLoading && <p className="dash-empty">Loading...</p>}
          {!isLoading && records.length === 0 && (
            <p className="dash-empty">No records yet.</p>
          )}

          <ul className="dash-list">
            {records.map((record) => (
              <li
                key={record.id}
                className={`dash-list-item message-row ${
                  selectedId === record.id ? "message-row-selected" : ""
                }`}
                onClick={() => selectRecord(record)}
              >
                <div>
                  <strong>{config.primaryLabel(record)}</strong>
                  <div className="dash-list-meta">{config.secondaryLabel(record)}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-panel dash-panel">
          <h2 className="dash-panel-title">
            {selectedRecord ? "Edit record" : "New record"}
          </h2>

          {notice && (
            <p className={notice.type === "error" ? "form-error" : "form-success"}>
              {notice.text}
            </p>
          )}

          <form className="editor-form" onSubmit={handleSubmit}>
            {config.fields.map((field) => (
              <label key={field.name} className="form-field">
                <span>
                  {field.label}
                  {field.optional ? "" : " *"}
                </span>
                <input
                  type={field.type === "number" ? "number" : "text"}
                  value={form[field.name] ?? ""}
                  required={!field.optional}
                  min={field.min}
                  minLength={field.minLength}
                  maxLength={field.maxLength}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      [field.name]: event.target.value,
                    }))
                  }
                />
              </label>
            ))}

            <label className="form-field">
              <span>{selectedRecord ? "Replace PDF (optional)" : "PDF file *"}</span>
              <input
                key={fileInputKey}
                type="file"
                accept="application/pdf"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
              />
            </label>

            {selectedRecord?.pdf_url && (
              <a
                className="pdf-link"
                href={selectedRecord.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                View current PDF
              </a>
            )}

            <div className="message-actions">
              <button type="submit" className="welcome-button" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save"}
              </button>
              {selectedRecord && (
                <button
                  type="button"
                  className="danger-button"
                  onClick={handleDelete}
                  disabled={isSaving}
                >
                  Delete
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    </AdminLayout>
  );
}

export default AdminPdfCollectionPage;