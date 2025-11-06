import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import Editor from "../components/Editor";
import "./DocumentPage.css";

export default function DocumentPage() {
  const { id } = useParams();
  const [username, setUsername] = useState(localStorage.getItem("username") || "");

  const handleUsername = () => {
    const name = prompt("Enter your name:");
    if (name) {
      setUsername(name);
      localStorage.setItem("username", name);
    }
  };

  return (
    <div className="doc-page">
      <nav className="navbar">
        <h2>✏️ Editing: {id}</h2>
        <div>
          <Link to="/" className="back-link">🏠 Home</Link>
          <button className="user-btn" onClick={handleUsername}>
            {username ? `👤 ${username}` : "Set Name"}
          </button>
        </div>
      </nav>
      <div className="editor-container">
        <Editor docId={id} username={username} />
      </div>
    </div>
  );
}
