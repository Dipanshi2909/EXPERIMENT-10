const Document = require("./models/Document");

module.exports = function (io) {
  const autosaveInterval = Number(process.env.AUTOSAVE_INTERVAL_MS) || 2000;

  io.on("connection", (socket) => {
    console.log("🟢 New socket connected:", socket.id);

    // Join document room
    socket.on("join-document", async (docId) => {
      if (!docId) return;

      socket.join(docId);
      socket.data.docId = docId;

      console.log(`📄 Socket ${socket.id} joined document: ${docId}`);

      try {
        let doc = await Document.findById(docId);
        if (!doc) {
          doc = new Document({ _id: docId, content: "" });
          await doc.save();
        }
        // Send existing document content to the new client
        socket.emit("document-content", doc.content);
      } catch (err) {
        console.error("❌ Error joining document:", err);
      }
    });

    // Handle incoming text changes from one client and broadcast to others
    socket.on("send-changes", async ({ docId, content }) => {
      if (!docId || typeof content !== "string") return;
      socket.to(docId).emit("receive-changes", { content });
      socket.data.lastContent = content;
    });

    // Handle cursor updates (for colored cursors)
    socket.on("cursor-change", ({ docId, user, range }) => {
      if (!docId || !user) return;
      const color =
        socket.data.color ||
        "#" + ((Math.random() * 0xffffff) << 0).toString(16).padStart(6, "0");
      socket.data.color = color;
      socket.to(docId).emit("user-cursor", { user, range, color });
    });

    // Manual save (triggered from frontend or autosave)
    socket.on("save-document", async ({ docId, content }) => {
      if (!docId) return;
      try {
        await Document.findByIdAndUpdate(
          docId,
          { content, updatedAt: new Date() },
          { upsert: true }
        );
        socket.emit("saved", { ok: true });
      } catch (err) {
        console.error("❌ Error saving document:", err);
      }
    });

    // Auto-save at fixed interval while user is connected
    const timer = setInterval(async () => {
      const docId = socket.data.docId;
      const content = socket.data.lastContent;
      if (docId && typeof content === "string") {
        try {
          await Document.findByIdAndUpdate(
            docId,
            { content, updatedAt: new Date() },
            { upsert: true }
          );
          socket.emit("autosaved", { ok: true, at: new Date() });
        } catch (err) {
          console.error("❌ Autosave error:", err);
        }
      }
    }, autosaveInterval);

    // Handle user disconnect
    socket.on("disconnect", () => {
      console.log("🔴 Socket disconnected:", socket.id);
      clearInterval(timer);
    });
  });
};
