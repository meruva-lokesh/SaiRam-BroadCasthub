const express = require('express');
const router = express.Router();
const AccessRequestController = require('../controllers/accessRequestController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.post('/', AccessRequestController.createRequest);
router.get('/mine', AccessRequestController.getMyRequests);
router.get('/', authorize('admin'), AccessRequestController.getRequests);
router.put('/:id/approve', authorize('admin'), AccessRequestController.approveRequest);
router.put('/:id/reject', authorize('admin'), AccessRequestController.rejectRequest);

module.exports = router;
