const express = require('express');
const router = express.Router();
const storageService = require('../services/storageService');

router.get('/profile', (req, res) => {
  const profile = storageService.getProfile();
  res.json({ success: true, profile });
});

router.post('/login', (req, res) => {
  const { username, displayName } = req.body;
  if (!username || !username.trim()) {
    return res.status(400).json({ success: false, error: "Username is required" });
  }

  const updated = storageService.updateProfile(username, displayName || username);
  storageService.addAuditLog({
    actionType: "ANALYST_LOGIN",
    description: `Analyst session initialized: ${updated.displayName} (${updated.username})`
  });

  res.json({ success: true, profile: updated });
});

module.exports = router;
