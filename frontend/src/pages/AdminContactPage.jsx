import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import api from "../services/api";
import "../styles/dashboard.css";

const FIELDS = [
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone", type: "text", maxLength: 20 },
  { name: "location", label: "Location", type: "text", maxLength: 150 },
  { name: "linkedin", label: "LinkedIn URL", type: "url" },
  { name: "github", label: "GitHub URL", type: "url" },
];

function getErrorText(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) return detail[0].msg;
  return "Something went wrong. Check the fields and try again.";
}

function AdminContactPage() {
  const navigate = useNavigate();
  const [section, setSection] = useState(null);
  const [isMissing, setIsMissing] = useState(false);
  const [form, setForm] = useState({});
  const [isPublished, setIsPublished] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    async function loadContact() {
      try {
        const response = await api.get("/portfolio-sections/admin");
        const found =
          response.data.sections.find((item) => item.section_type === "contact") || null;

        setSection(found);
        setIsMissing(found === null);
        if (found) {
          setIsPublished(found.is_published);
          setForm(
            Object.fromEntries(
              FIELDS.map((field) => [field.name, found.content?.[field.name] ?? ""])
            )
          );
        }
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("adminToken");
          navigate("/admin/login");
          return;
        }
        setNotice({
          type: "error",
          text: "Could not load contact details. Check that the backend is running.",
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadContact();
  }, [navigate]);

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
      // Empty fields are sent as null so the saved value is cleared
      const payload = Object.fromEntries(
        FIELDS.map((field) => {
          const value = String(form[field.name] ?? "").trim();
          return [field.name, value === "" ? null : value];
        })
      );

      await api.patch("/contact/", payload);
      await api.patch(`/portfolio-sections/${section.id}`, { is_published: isPublished });
      setNotice({ type: "success", text: "Saved." });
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
        section_type: "contact",
        title: "Contact",
        content: {},
        is_published: true,
        display_order: 0,
      });
      setNotice({ type: "success", text: "Section created. Reload this page to edit it." });
    } catch (error) {
      if (!redirectIfUnauthorized(error)) {
        setNotice({ type: "error", text: getErrorText(error) });
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AdminLayout title="Contact" subtitle="Contact details shown in your Contact section.">
      <section className="glass-panel dash-panel">
        {notice && (
          <p className={notice.type === "error" ? "form-error" : "form-success"}>
            {notice.text}
          </p>
        )}

        {isLoading && <p className="dash-empty">Loading...</p>}

        {!isLoading && isMissing && (
          <div className="editor-form">
            <p className="dash-empty">This section does not exist in the database yet.</p>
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
            {FIELDS.map((field) => (
              <label key={field.name} className="form-field">
                <span>
                  {field.label}
                  {field.required ? " *" : ""}
                </span>
                <input
                  type={field.type}
                  value={form[field.name] ?? ""}
                  required={field.required}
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

export default AdminContactPage;