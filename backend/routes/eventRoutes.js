const express = require('express');
const router = express.Router();

const { createEvent, getEvents, toggleEventStatus } = require('../controllers/eventController');
const { verifyAdmin } = require('../middleware/adminAuth');

router.post('/crear', verifyAdmin, createEvent);
router.get('/', getEvents);
router.put('/:id/estado', verifyAdmin, toggleEventStatus); 

module.exports = router;