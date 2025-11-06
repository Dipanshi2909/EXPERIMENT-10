import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import DocumentPage from "./pages/DocumentPage";
import DocumentsList from "./pages/DocumentsList";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/doc/:id" element={<DocumentPage />} />
        <Route path="/documents" element={<DocumentsList />} />
      </Routes>
    </Router>
  );
}

export default App;
