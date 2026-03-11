import Winner from '../../models/winners';
import AuthenticationUser from '../../models/authentication_user';
import { getDisplayName } from '../../ballot-api-core/lib/displayName';

function getWinners(req, res, next) {
  Winner.findAll({
    where: { userId: req.user.id },
    order: [['id', 'DESC']],
  })
    .then((winners) => {
      res.status(200).json(winners);
    })
    .catch((err) => {
      res.status(400).end();
    });
}

function saveWinner(req, res, next) {
  const winnerId = req.body.winnerId,
    userId = req.user.id;

  if (!winnerId || !userId) {
    return res.status(400).json({ error: 'Missing parameter' });
  }

  AuthenticationUser.findOne({
    where: { userId: winnerId },
  })
    .then((user) => {
      if (!user) {
        return res.status(400).json({ error: 'There is no user with this ID' });
      }

      return Winner.create({
        winnerId,
        userId,
        email: user.email,
        name: getDisplayName(user.get ? user.get({ plain: true }) : user),
      });
    })
    .then((winner) => {
      if (winner) {
        res.json({ winnerId: winner.id });
      }
    })
    .catch((err) => {
      res.status(400).json({ error: 'Error saving winner' });
    });
}

export default {
  getWinners,
  saveWinner,
};
