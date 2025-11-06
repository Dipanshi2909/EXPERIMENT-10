import React, { useEffect, useRef, useState } from "react";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import QuillCursors from "quill-cursors";
import { socket } from "../socket";

Quill.register("modules/cursors", QuillCursors);

const TOOLBAR_OPTIONS = [
  [{ header: [1, 2, 3, false] }],
  ["bold", "italic", "underline"],
  [{ list: "ordered" }, { list: "bullet" }],
  ["clean"]
];

export default function Editor({ docId, username }) {
  const editorRef = useRef();
  const [quill, setQuill] = useState();

  useEffect(() => {
    const q = new Quill(editorRef.current, {
      theme: "snow",
      modules: { toolbar: TOOLBAR_OPTIONS, cursors: true }
    });
    q.disable();
    setQuill(q);
  }, []);

  useEffect(() => {
    if (!quill) return;
    socket.emit("join-document", docId);
    quill.enable();

    socket.on("document-content", (content) => {
      quill.root.innerHTML = content;
    });

    socket.on("receive-changes", ({ content }) => {
      const sel = quill.getSelection();
      quill.root.innerHTML = content;
      if (sel) quill.setSelection(sel);
    });

    socket.on("user-cursor", ({ user, range, color }) => {
      const cursors = quill.getModule("cursors");
      cursors.createCursor(user, user, color);
      cursors.moveCursor(user, range);
    });

    return () => {
      socket.off("document-content");
      socket.off("receive-changes");
      socket.off("user-cursor");
    };
  }, [quill, docId]);

  useEffect(() => {
    if (!quill || !username) return;

    quill.on("text-change", () => {
      const content = quill.root.innerHTML;
      socket.emit("send-changes", { docId, content });
    });

    quill.on("selection-change", (range) => {
      socket.emit("cursor-change", { docId, user: username, range });
    });
  }, [quill, username]);

  return <div ref={editorRef} style={{ height: "500px" }}></div>;
}
