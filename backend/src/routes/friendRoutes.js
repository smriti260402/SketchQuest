const { Router } = require('express');
const friendController = require('../controllers/friendController');
const authMiddleware = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/', friendController.listFriends);
router.get('/search', friendController.search);
router.get('/requests', friendController.incomingRequests);
router.get('/activity', friendController.activityFeed);
router.get('/stats', friendController.socialStats);
router.get('/notifications', friendController.notifications);
router.get('/profile/:userId', friendController.friendProfile);

router.post('/request', friendController.sendRequest);
router.post('/request/accept', friendController.acceptRequest);
router.post('/request/reject', friendController.rejectRequest);
router.delete('/remove', friendController.removeFriend);

router.post('/challenge/create', friendController.createChallenge);
router.post('/challenge/accept', friendController.acceptChallenge);
router.post('/challenge/decline', friendController.declineChallenge);
router.get('/challenge/history', friendController.challengeHistory);
router.get('/challenge/active', friendController.activeChallenges);
router.get('/challenge/:id', friendController.getChallenge);
router.post('/challenge/:id/start', friendController.startChallenge);
router.post('/challenge/:id/submit', friendController.submitChallenge);

module.exports = router;
