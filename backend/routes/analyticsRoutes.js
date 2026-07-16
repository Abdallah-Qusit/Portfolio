const express = require('express');
const { getOverview, getByCountry, getOverTime, getRecent} = require('../controller/analyticsController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);
router.get('/overview', getOverview);
router.get('/countries', getByCountry);
router.get('/timeline', getOverTime);
router.get('/recent', getRecent);

module.exports = router;