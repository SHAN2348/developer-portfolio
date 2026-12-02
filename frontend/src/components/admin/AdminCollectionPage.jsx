import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import { createCollectionApi } from "../../services/collectionService";
import "../../styles/dashboard.css";

function emptyForm(fields) {
  return Object.fromEntries(
    fields.map((field) => [field.name, field.defaultValue ?? ""])
  );
}

function formFromRecord(fields, record) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = record[field.name];
      if (field.type === "checkbox") return [field.name, Boolean(value)];
      if (field.type === "list") {
        return [field.name, Array.isArray(value) ? value.join(", ") : ""];
      }
      return [field.name, value === null || value === undefined ? "" : String(value)];
    })
  );
}

// Empty optional fields become null; empty required fields are left out
function payloadFromForm(fields, form) {
  const payload = {};
  for (const field of fields) {
    const raw = form[field.name];
    if (field.type === "checkbox") {
      payload[field.name] = Boolean(raw);
      continue;
    }
    if (field.type === "list") {
      payload[field.name] = String(raw ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      continue;
    }
    const isEmpty = raw === undefined || raw === null || String(raw).trim() === "";
    if (isEmpty) {
      if (field.optional) payload[field.name] = null;
      continue;
    }
    payload[field.name] = field.type === "number" ? Number(raw) : String(raw).trim();
  }
  return payload;
}

function getErrorText(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) return detail[0].msg;
  return "Something went wrong. Check the fields and try again.";
}

function AdminCollectionPage({ config }) {
  const navigate = useNavigate();
  const api = useMemo(
    () => createCollectionApi(config.basePath, config.listKey, config.listPath),
    [config]
  );

  const [records, setRecords] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(() => emptyForm(config.fields));
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
    const selectedRecord = records.find((record) => record.id === selectedId) || null;

  useEffect(() => {
    async function loadRecords() {
      try {
        setRecords(await api.list());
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
  }, [api, navigate, reloadKey]);

  function redirectIfUnauthorized(error) {
    if (error.response?.status === 401) {
      localStorage.removeItem("adminToken");
      navigate("/admin/login");
      return true;
    }
    return false;
  }

  function startNew() {
    setSelectedId(null);
    setForm(emptyForm(config.fields));
    setNotice(null);
  }

  function selectRecord(record) {
    setSelectedId(record[config.idKey]);
    setForm(formFromRecord(config.fields, record));
    setNotice(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setNotice(null);

    try {
      const payload = payloadFromForm(config.fields, form);

      if (selectedId) {
        await api.update(selectedId, payload);
        setNotice({ type: "success", text: "Saved." });
      } else {
        await api.create(payload);
        setSelectedId(null);
        setForm(emptyForm(config.fields));
        setNotice({ type: "success", text: "Added." });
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
    if (!selectedId) return;
    if (!window.confirm("Delete this record? This cannot be undone.")) return;

    try {
      await api.remove(selectedId);
      startNew();
      setNotice({ type: "success", text: "Deleted." });
      setReloadKey((key) => key + 1);
    } catch (error) {
      if (!redirectIfUnauthorized(error)) {
        setNotice({ type: "error", text: getErrorText(error) });
      }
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
            {records.map((record) => {
              const id = record[config.idKey];
              return (
                <li
                  key={id}
                  className={`dash-list-item message-row ${
                    selectedId === id ? "message-row-selected" : ""
                  }`}
                  onClick={() => selectRecord(record)}
                >
                  <div>
                    <strong>{config.primaryLabel(record)}</strong>
                    <div className="dash-list-meta">{config.secondaryLabel(record)}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="glass-panel dash-panel">
          <h2 className="dash-panel-title">
            {selectedId ? "Edit record" : "New record"}
          </h2>

          {notice && (
            <p className={notice.type === "error" ? "form-error" : "form-success"}>
              {notice.text}
            </p>
          )}

          <form className="editor-form" onSubmit={handleSubmit}>
            {config.fields.map((field) => {
              const value = form[field.name] ?? "";
              const onChange = (event) =>
                setForm((previous) => ({
                  ...previous,
                  [field.name]: event.target.value,
                }));

              return (
                <label key={field.name} className="form-field">
                  <span>
                    {field.label}
                    {field.optional ? "" : " *"}
                  </span>
                  {field.type === "checkbox" ? (
                    <input
                      type="checkbox"
                      checked={Boolean(form[field.name])}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          [field.name]: event.target.checked,
                        }))
                      }
                    />
                  ) : field.type === "textarea" ? (
                    <textarea
                      rows={4}
                      value={value}
                      required={!field.optional}
                      maxLength={field.maxLength}
                      onChange={onChange}
                    />
                  ) : (
                    <input
                      type={
                        ["number", "date", "url"].includes(field.type)
                          ? field.type
                          : "text"
                      }
                      value={value}
                      required={!field.optional}
                      min={field.min}
                      max={field.max}
                      minLength={field.minLength}
                      maxLength={field.maxLength}
                      onChange={onChange}
                    />
                  )}
                </label>
              );
            })}

            <div className="message-actions">
              <button type="submit" className="welcome-button" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save"}
              </button>
              {selectedId && (
                <button type="button" className="danger-button" onClick={handleDelete}>
                  Delete
                </button>
              )}
            </div>
                   </form>

          {config.ExtraControl && selectedRecord && (
            <config.ExtraControl
              record={selectedRecord}
              onChanged={() => setReloadKey((key) => key + 1)}
            />
          )}
        </div>
      </section>
    </AdminLayout>
  );
}

export default AdminCollectionPage;