const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const GLOSSARY_FILE = path.join(__dirname, '..', 'data', 'glossary.json');

router.get('/', (req, res) => {
  try {
    if (fs.existsSync(GLOSSARY_FILE)) {
      const data = JSON.parse(fs.readFileSync(GLOSSARY_FILE, 'utf8'));
      return res.json({ success: true, count: data.length, glossary: data });
    }
    res.json({ success: true, count: 0, glossary: [] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
