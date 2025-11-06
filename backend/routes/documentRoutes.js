const express = require('express');
const router = express.Router();
const Document = require('../models/Document');

// ✅ Get all documents
router.get('/', async (req, res) => {
  try {
    const docs = await Document.find({}, '_id updatedAt').sort({ updatedAt: -1 });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: 'server error' });
  }
});

// ✅ Get a single document by ID
router.get('/:id', async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'not found' });
    res.json(doc);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

// ✅ Create new document (or return existing)
router.post('/', async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) return res.status(400).json({ error: 'id required' });
    let doc = await Document.findById(id);
    if (!doc) {
      doc = new Document({ _id: id, content: '' });
      await doc.save();
    }
    res.json(doc);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

// ✅ Delete a document
router.delete('/:id', async (req, res) => {
  try {
    const result = await Document.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ error: 'not found' });
    res.json({ success: true, message: `Document '${req.params.id}' deleted.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

module.exports = router;
