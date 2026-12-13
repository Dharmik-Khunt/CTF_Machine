require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🛡️  DEFENSIVE CTF MACHINE — SOC ANALYST IR LAB`);
  console.log(`🚀 Server listening on http://localhost:${PORT}`);
  console.log(`📁 API root available at http://localhost:${PORT}/api`);
  console.log(`====================================================`);
});
