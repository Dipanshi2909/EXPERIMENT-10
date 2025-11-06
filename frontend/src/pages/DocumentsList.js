import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./DocumentsList.css";

export default function DocumentsList() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch all docs
  const fetchDocs = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/documents");
      const data = await res.json();
      setDocs(data);
    } catch (err) {
      console.error(err);
      alert("Error loading documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  // ✅ Delete a document
  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete document '${id}'?`)) return;

    try {
      const res = await fetch(`http://localhost:5000/api/documents/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();

      if (res.ok) {
        alert(`✅ ${result.message}`);
        setDocs((prev) => prev.filter((d) => d._id !== id));
      } else {
        alert("❌ Error deleting document: " + (result.error || "Unknown error"));
      }
    } catch (err) {
      console.error(err);
      alert("❌ Failed to delete document");
    }
  };

  return (
    <div className="docs-container">
      <h1>📚 All Documents</h1>
      <p className="subtitle">Click to open or delete documents below</p>

      {loading ? (
        <p>Loading...</p>
      ) : docs.length === 0 ? (
        <p>No documents yet. Create one from the home page!</p>
      ) : (
        <ul className="doc-list">
          {docs.map((doc) => (
            <li key={doc._id}>
              <Link to={`/doc/${doc._id}`} className="doc-link">
                <strong>{doc._id}</strong>
                <span>{new Date(doc.updatedAt).toLocaleString()}</span>
              </Link>
              <button
                className="delete-btn"
                onClick={() => handleDelete(doc._id)}
              >
                🗑 Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <Link to="/" className="back-home">⬅ Back to Home</Link>
    </div>
  );
}
