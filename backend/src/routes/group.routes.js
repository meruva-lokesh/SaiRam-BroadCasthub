const express = require('express');
const router = express.Router();
const GroupController = require('../controllers/groupController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', GroupController.getGroups);
router.get('/:id', GroupController.getGroup);

router.post('/', authorize('admin'), GroupController.createGroup);
router.put('/:id', authorize('admin'), GroupController.updateGroup);
router.delete('/:id', authorize('admin'), GroupController.deleteGroup);
router.get('/:id/members', authorize('admin'), GroupController.getMembers);
router.post('/:id/members', authorize('admin'), GroupController.addMember);
router.delete('/:id/members', authorize('admin'), GroupController.removeMember);

module.exports = router;
