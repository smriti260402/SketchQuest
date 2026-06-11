const friendService = require('../services/friendService');
const friendChallengeService = require('../services/friendChallengeService');
const activityService = require('../services/activityService');

async function listFriends(req, res, next) {
  try {
    const friends = await friendService.getFriends(req.user.userId);
    res.json({ friends });
  } catch (err) {
    next(err);
  }
}

async function search(req, res, next) {
  try {
    const { q } = req.query;
    const users = await friendService.searchUsers(req.user.userId, q);
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

async function sendRequest(req, res, next) {
  try {
    const { receiverId } = req.body;
    const request = await friendService.sendRequest(req.user.userId, receiverId);
    res.status(201).json({ message: 'Friend request sent', request });
  } catch (err) {
    next(err);
  }
}

async function incomingRequests(req, res, next) {
  try {
    const requests = await friendService.getIncomingRequests(req.user.userId);
    res.json({ requests });
  } catch (err) {
    next(err);
  }
}

async function acceptRequest(req, res, next) {
  try {
    const { requestId } = req.body;
    const result = await friendService.acceptRequest(req.user.userId, requestId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function rejectRequest(req, res, next) {
  try {
    const { requestId } = req.body;
    const result = await friendService.rejectRequest(req.user.userId, requestId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function removeFriend(req, res, next) {
  try {
    const { friendId } = req.body;
    const result = await friendService.removeFriend(req.user.userId, friendId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function friendProfile(req, res, next) {
  try {
    const profile = await friendService.getFriendProfile(req.user.userId, req.params.userId);
    res.json({ profile });
  } catch (err) {
    next(err);
  }
}

async function socialStats(req, res, next) {
  try {
    const stats = await friendService.getSocialStats(req.user.userId);
    const activity = await activityService.getFriendsActivity(req.user.userId, 10);
    res.json({ stats, recentActivity: activity });
  } catch (err) {
    next(err);
  }
}

async function activityFeed(req, res, next) {
  try {
    const activity = await activityService.getFriendsActivity(req.user.userId);
    res.json({ activity });
  } catch (err) {
    next(err);
  }
}

async function notifications(req, res, next) {
  try {
    const data = await friendService.getNotifications(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function createChallenge(req, res, next) {
  try {
    const { opponentId, levelId } = req.body;
    const challenge = await friendChallengeService.createChallenge(req.user.userId, {
      opponentId,
      levelId,
    });
    res.status(201).json({ message: 'Challenge created', challenge });
  } catch (err) {
    next(err);
  }
}

async function acceptChallenge(req, res, next) {
  try {
    const { challengeId } = req.body;
    const result = await friendChallengeService.acceptChallenge(req.user.userId, challengeId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function declineChallenge(req, res, next) {
  try {
    const { challengeId } = req.body;
    const result = await friendChallengeService.declineChallenge(req.user.userId, challengeId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getChallenge(req, res, next) {
  try {
    const challenge = await friendChallengeService.getChallenge(req.user.userId, req.params.id);
    res.json({ challenge });
  } catch (err) {
    next(err);
  }
}

async function startChallenge(req, res, next) {
  try {
    const session = await friendChallengeService.startChallengePlay(
      req.user.userId,
      req.params.id
    );
    res.json(session);
  } catch (err) {
    next(err);
  }
}

async function submitChallenge(req, res, next) {
  try {
    const result = await friendChallengeService.submitChallengeResult(req.user.userId, {
      challengeId: req.params.id,
      ...req.body,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function challengeHistory(req, res, next) {
  try {
    const history = await friendChallengeService.getChallengeHistory(req.user.userId);
    res.json({ history });
  } catch (err) {
    next(err);
  }
}

async function activeChallenges(req, res, next) {
  try {
    const challenges = await friendChallengeService.getActiveChallenges(req.user.userId);
    res.json({ challenges });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listFriends,
  search,
  sendRequest,
  incomingRequests,
  acceptRequest,
  rejectRequest,
  removeFriend,
  friendProfile,
  socialStats,
  activityFeed,
  notifications,
  createChallenge,
  acceptChallenge,
  declineChallenge,
  getChallenge,
  startChallenge,
  submitChallenge,
  challengeHistory,
  activeChallenges,
};
