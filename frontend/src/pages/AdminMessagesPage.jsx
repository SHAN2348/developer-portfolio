import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import {
  getContactMessages,
  markMessageAsRead,
  deleteMessage,
} from "../services/adminService";
import "../styles/dashboard.css";

function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

function AdminMessagesPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  function handleAuthError(requestError) {
    if (requestError.response?.status === 401) {
      localStorage.removeItem("adminToken");
      navigate("/admin/login");
      return true;
    }
    return false;
  }

  useEffect(() => {
    async function loadMessages() {
      try {
        setMessages(await getContactMessages());
      } catch (requestError) {
        if (!handleAuthError(requestError)) {
          setError("Could not load messages. Check that the backend is running.");
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadMessages();
    // handleAuthError only uses navigate, which is stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const visibleMessages = useMemo(
    () => (filter === "unread" ? messages.filter((m) => !m.is_read) : messages),
    [messages, filter]
  );

  const selected = messages.find((m) => m.id === selectedId) || null;

  async function handleSelect(message) {
    setSelectedId(message.id);

    if (!message.is_read) {
      try {
        await markMessageAsRead(message.id);
        setMessages((previous) =>
          previous.map((m) => (m.id === message.id ? { ...m, is_read: true } : m))
        );
      } catch (requestError) {
        handleAuthError(requestError);
      }
    }
  }

  async function handleDelete(messageId) {
    if (!window.confirm("Delete this message? This cannot be undone.")) return;

    try {
      await deleteMessage(messageId);
      setMessages((previous) => previous.filter((m) => m.id !== messageId));
      setSelectedId(null);
    } catch (requestError) {
      if (!handleAuthError(requestError)) {
        setError("Could not delete the message. Try again.");
      }
    }
  }

  return (
    <AdminLayout title="Messages" subtitle="Messages sent through your contact form.">
      <section className="messages-layout">
        <div className="glass-panel dash-panel">
          <div className="visitor-toolbar">
            <h2 className="dash-panel-title">Inbox</h2>
            <div className="filter-group">
              <button
                type="button"
                className={`filter-chip ${filter === "all" ? "filter-chip-active" : ""}`}
                onClick={() => setFilter("all")}
              >
                All
              </button>
              <button
                type="button"
                className={`filter-chip ${filter === "unread" ? "filter-chip-active" : ""}`}
                onClick={() => setFilter("unread")}
              >
                Unread
              </button>
            </div>
          </div>

          {error && <p className="dash-empty">{error}</p>}
          {isLoading && <p className="dash-empty">Loading...</p>}
          {!isLoading && !error && visibleMessages.length === 0 && (
            <p className="dash-empty">No messages here.</p>
          )}

          <ul className="dash-list">
            {visibleMessages.map((message) => (
              <li
                key={message.id}
                className={`dash-list-item message-row ${
                  selectedId === message.id ? "message-row-selected" : ""
                }`}
                onClick={() => handleSelect(message)}
              >
                <div>
                  <strong>{message.name}</strong>
                  <div className="dash-list-meta">{message.subject}</div>
                </div>
                <div className="dash-list-side">
                  {!message.is_read && <span className="unread-badge">New</span>}
                  <span className="dash-list-meta">{formatDate(message.created_at)}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-panel dash-panel">
          {!selected && <p className="dash-empty">Select a message to read it.</p>}

          {selected && (
            <>
              <h2 className="dash-panel-title">{selected.subject}</h2>
              <p className="dash-list-meta">
                From {selected.name} &lt;{selected.email}&gt;
              </p>
              <p className="dash-list-meta">{formatDate(selected.created_at)}</p>
              <p className="message-body">{selected.message}</p>

              <div className="message-actions">
                <a className="welcome-button" href={`mailto:${selected.email}`}>
                  Reply by email
                </a>
                <button
                  type="button"
                  className="danger-button"
                  onClick={() => handleDelete(selected.id)}
                >
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </AdminLayout>
  );
}

export default AdminMessagesPage;