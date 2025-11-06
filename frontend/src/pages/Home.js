import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const [docId, setDocId] = useState("");
  const navigate = useNavigate();

  const handleCreate = () => {
    if (!docId.trim()) return alert("Enter a document ID");
    navigate(`/doc/${docId}`);
  };

  return (
    <div className="home-container">
      <h1 className="app-title">📄 CollabEdit</h1>
      <p className="tagline">Real-time collaborative editor built with MERN + Socket.io</p>

      <div className="home-actions">
        <input
          className="doc-input"
          placeholder="Enter or create document ID..."
          value={docId}
          onChange={(e) => setDocId(e.target.value)}
        />
        <button className="btn" onClick={handleCreate}>Open Document</button>
      </div>

      <button className="btn-secondary" onClick={() => navigate("/documents")}>
        View All Documents 📚
      </button>
    </div>
  );
}
