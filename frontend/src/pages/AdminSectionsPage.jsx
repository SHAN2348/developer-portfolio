import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import api from "../services/api";
import "../styles/dashboard.css";

// Public sections in page order. Hero has its own editor.
const SECTION_TYPES = [
  { type: "about", defaultTitle: "About" },
  { type: "projects", defaultTitle: "Projects" },
  { type: "skills", defaultTitle: "Skills" },
  { type: "education", defaultTitle: "Education" },
  { type: "experience", defaultTitle: "Experience" },
  { type: "certifications", defaultTitle: "Certifications" },
  { type: "achievements", defaultTitle: "Achievements" },
  { type: "resume", defaultTitle: "Resume" },
  { type: "contact", defaultTitle: "Contact" },
];

function getErrorText(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) return detail[0].msg;
  return "Something went wrong. Check the fields and try again.";
}

function SectionRow({ entry, record, isSaving, onCreate, onSave }) {
  const [title, setTitle] = useState(record?.title ?? entry.defaultTitle);
  const [isPublished, setIsPublished] = useState(record?.is_published ?? true);

  if (!record) {
    return (
      <div className="section-status-card">
        <span className="section-type-label">{entry.type}</span>
        <button
          type="button"
          className="welcome-button"
          onClick={() => onCreate(entry)}
          disabled={isSaving}
        >
          Create
        </button>
      </div>
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave(record.id, { title: title.trim(), is_published: isPublished });
  }

  return (
    <form className="section-edit-row" onSubmit={handleSubmit}>
      <span className="section-type-label">{entry.type}</span>
      <input
        type="text"
        value={title}
        minLength={2}
        maxLength={100}
        required
        onChange={(event) => setTitle(event.target.value)}
      />
      <label className="checkbox-inline">
        <input
          type="checkbox"
          checked={isPublished}
          onChange={(event) => setIsPublished(event.target.checked)}
        />
        Show
      </label>
      <button type="submit" className="welcome-button" disabled={isSaving}>
        Save
      </button>
    </form>
  );
}

function AdminSectionsPage() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    async function loadSections() {
      try {
        const response = await api.get("/portfolio-sections/admin");
        setRecords(response.data.sections);
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("adminToken");
          navigate("/admin/login");
          return;
        }
        setNotice({
          type: "error",
          text: "Could not load sections. Check that the backend is running.",
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadSections();
  }, [navigate, reloadKey]);

  async function runChange(action, successText) {
    setIsSaving(true);
    setNotice(null);

    try {
      await action();
      setNotice({ type: "success", text: successText });
      setReloadKey((key) => key + 1);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("adminToken");
        navigate("/admin/login");
        return;
      }
      setNotice({ type: "error", text: getErrorText(error) });
    } finally {
      setIsSaving(false);
    }
  }

  function handleCreate(entry) {
    return runChange(
      () =>
        api.post("/portfolio-sections/", {
          section_type: entry.type,
          title: entry.defaultTitle,
          content: {},
          is_published: true,
          display_order: 0,
        }),
      "Section created."
    );
  }

  function handleSave(recordId, data) {
    return runChange(
      () => api.patch(`/portfolio-sections/${recordId}`, data),
      "Saved."
    );
  }

  return (
    <AdminLayout
      title="Sections"
      subtitle="Section titles and visibility. Titles appear in page headings and the navigation bar."
    >
      <section className="glass-panel dash-panel">
        {notice && (
          <p className={notice.type === "error" ? "form-error" : "form-success"}>
            {notice.text}
          </p>
        )}

        {isLoading && <p className="dash-empty">Loading...</p>}

        {!isLoading && (
          <div className="editor-form">
            {SECTION_TYPES.map((entry) => {
              const record =
                records.find((item) => item.section_type === entry.type) || null;
              return (
                <SectionRow
                  key={`${entry.type}-${record?.id ?? "new"}`}
                  entry={entry}
                  record={record}
                  isSaving={isSaving}
                  onCreate={handleCreate}
                  onSave={handleSave}
                />
              );
            })}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}

export default AdminSectionsPage;