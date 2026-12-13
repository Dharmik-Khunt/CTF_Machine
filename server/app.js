const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Ensure caseLoader and storage are initialized on startup
require('./services/storageService');
require('./services/caseLoader');

const authRoutes = require('./routes/authRoutes');
const casesRoutes = require('./routes/casesRoutes');
const investigationRoutes = require('./routes/investigationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const flagsRoutes = require('./routes/flagsRoutes');
const reportRoutes = require('./routes/reportRoutes');
const instructorRoutes = require('./routes/instructorRoutes');
const glossaryRoutes = require('./routes/glossaryRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/cases', casesRoutes);
app.use('/api/cases', investigationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/flags', flagsRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/instructor', instructorRoutes);
app.use('/api/glossary', glossaryRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: "ok",
    app: "Defensive CTF Machine SOC Analyst IR Lab",
    time: new Date().toISOString()
  });
});

// Serve static frontend build if available
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.originalUrl.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, error: `API endpoint ${req.method} ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled Server Error:", err);
  res.status(500).json({ success: false, error: err.message || "Internal Server Error" });
});

module.exports = app;
