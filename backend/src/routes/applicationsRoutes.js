const express = require('express');
const {
  createApplication,
  getApplicationsByCitizenId,
  updateApplicationStatus,
} = require('../controllers/applicationsController');

const router = express.Router();

router.post('/', createApplication);
router.get('/:citizenId', getApplicationsByCitizenId);
router.patch('/:id/status', updateApplicationStatus);

module.exports = router;
