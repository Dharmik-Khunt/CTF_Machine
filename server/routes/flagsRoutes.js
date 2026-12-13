const express = require('express');
const router = express.Router();
const flagsController = require('../controllers/flagsController');

router.get('/', flagsController.getFlags);

module.exports = router;
