const express = require('express');
const { createCitizen } = require('../controllers/citizensController');

const router = express.Router();

router.post('/', createCitizen);

module.exports = router;
