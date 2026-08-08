const express = require('express');
const { matchSchemes } = require('../controllers/matchController');

const router = express.Router();

router.post('/', matchSchemes);

module.exports = router;
