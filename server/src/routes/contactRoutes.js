const express = require('express');
const { submitContact } = require('../controllers/contactController');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/', authLimiter, submitContact);

module.exports = router;
