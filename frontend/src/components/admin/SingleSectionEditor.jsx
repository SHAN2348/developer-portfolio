import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";
import "../../styles/dashboard.css";

function formFromContent(fields, content = {}) {
  return Object.fromEntries(
    fields.map((field) => [
      field.name,
      content[field.name] ?? field.defaultValue ?? "",
    ])
  );
}

function getErrorText(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) return detail[0].msg;
  return "Something went wrong. Check the fields and try again.";
}

// Edits one portfolio section whose content has a fixed set of fields
function SingleSectionEditor({ config }) {
  const navigate = useNavigate();
  const [section, setSection] = useState(null);
  const [isMissing, setIsMissing] = useState(false);
  const [form, setForm] = useState({});
  const [isPublished, setIsPublished] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    async function loadSection() {
      try {
        const response = await api.get("/portfolio-sections/admin");
        const found =
          response.data.sections.find(
            (item) => item.section_type === config.sectionType
          ) || null;

        setSection(found);
        setIsMissing(found === null);
        if (found) {
          setForm(formFromContent(config.fields, found.content));
          setIsPublished(found.is_published);
        }
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("adminToken");
          navigate("/admin/login");
          return;
        }
        setNotice({
          type: "error",
          text: "Could not load this section. Check that the backend is running.",
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadSection();
  }, [config, navigate, reloadKey]);

  function redirectIfUnauthorized(error) {
    if (error.response?.status === 401) {
      localStorage.removeItem("adminToken");
      navigate("/admin/login");
      return true;
    }
    return false;
  }

  async function handleSave(event) {
    event.preventDefault();
    setIsSaving(true);
    setNotice(null);

    try {
      // Keep any content keys this editor doesn't manage
      const content = { ...(section?.content || {}), ...form };
      await api.patch(`/portfolio-sections/${section.id}`, {
        content,
        is_published: isPublished,
      });
      setNotice({ type: "success", text: "Saved." });
      setReloadKey((key) => key + 1);
    } catch (error) {
      if (!redirectIfUnauthorized(error)) {
        setNotice({ type: "error", text: getErrorText(error) });
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCreate() {
    setIsSaving(true);
    setNotice(null);

    try {
      await api.post("/portfolio-sections/", {
        section_type: config.sectionType,
        title: config.defaultTitle,
        content: formFromContent(config.fields),
        is_published: true,
        display_order: 0,
      });
      setNotice({ type: "success", text: "Section created. Edit the fields below." });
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
      <section className="glass-panel dash-panel">
        {notice && (
          <p className={notice.type === "error" ? "form-error" : "form-success"}>
            {notice.text}
          </p>
        )}

        {isLoading && <p className="dash-empty">Loading...</p>}

        {!isLoading && isMissing && (
          <div className="editor-form">
            <p className="dash-empty">
              This section does not exist in the database yet.
            </p>
            <div>
              <button
                type="button"
                className="welcome-button"
                onClick={handleCreate}
                disabled={isSaving}
              >
                Create section
              </button>
            </div>
          </div>
        )}

        {section && (
          <form className="editor-form" onSubmit={handleSave}>
            {config.fields.map((field) => {
              const value = form[field.name] ?? "";
              const onChange = (event) =>
                setForm((previous) => ({
                  ...previous,
                  [field.name]: event.target.value,
                }));

              return (
                <label key={field.name} className="form-field">
                  <span>{field.label}</span>
                  {field.type === "textarea" ? (
                    <textarea rows={5} value={value} onChange={onChange} />
                  ) : (
                    <input type="text" value={value} onChange={onChange} />
                  )}
                </label>
              );
            })}

            <label className="form-field checkbox-row">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(event) => setIsPublished(event.target.checked)}
              />
              <span>Show on portfolio</span>
            </label>

            <div>
              <button type="submit" className="welcome-button" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        )}
      </section>
    </AdminLayout>
  );
}

export default SingleSectionEditor;