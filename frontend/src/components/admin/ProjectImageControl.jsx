import { useState } from "react";
import api from "../../services/api";
import "../../styles/dashboard.css";

// Let the browser set the multipart boundary; the shared client defaults to JSON
const UPLOAD_HEADERS = { "Content-Type": undefined };

function ProjectImageControl({ record, onChanged }) {
  const [file, setFile] = useState(null);
  const [inputKey, setInputKey] = useState(0);
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function handleUpload(event) {
    event.preventDefault();
    if (!file) {
      setMessage({ type: "error", text: "Choose an image first." });
      return;
    }

    setIsBusy(true);
    setMessage(null);

    try {
      const data = new FormData();
      data.append("file", file);
      await api.put(`/projects/${record.id}/image`, data, { headers: UPLOAD_HEADERS });
      setFile(null);
      setInputKey((key) => key + 1);
      setMessage({ type: "success", text: "Screenshot uploaded." });
      onChanged();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.detail || "Upload failed. Try again.",
      });
    } finally {
      setIsBusy(false);
    }
  }

  async function handleRemove() {
    if (!window.confirm("Remove this screenshot?")) return;

    setIsBusy(true);
    setMessage(null);

    try {
      await api.delete(`/projects/${record.id}/image`);
      setMessage({ type: "success", text: "Screenshot removed." });
      onChanged();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.detail || "Could not remove the screenshot.",
      });
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="glass-panel image-control">
      <h3 className="dash-panel-title">Screenshot</h3>

      {record.image_url ? (
        <img
          className="image-preview"
          src={record.image_url}
          alt={`${record.title} screenshot`}
        />
      ) : (
        <p className="dash-empty">No screenshot yet.</p>
      )}

      <form className="image-control-form" onSubmit={handleUpload}>
        <input
          key={inputKey}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => setFile(event.target.files?.[0] || null)}
        />

        <div className="message-actions">
          <button type="submit" className="welcome-button" disabled={isBusy || !file}>
            {isBusy ? "Uploading..." : record.image_url ? "Replace" : "Upload"}
          </button>
          {record.image_url && (
            <button
              type="button"
              className="danger-button"
              onClick={handleRemove}
              disabled={isBusy}
            >
              Remove
            </button>
          )}
        </div>
      </form>

      {message && (
        <p className={message.type === "error" ? "form-error" : "form-success"}>
          {message.text}
        </p>
      )}
    </div>
  );
}

export default ProjectImageControl;