import Winner from '../../models/winners';


function getWinners(req, res, next) {
  Winner.findAll({where: {userId: req.user.id},
    order: [['id', 'DESC']]
  })
  .then(winners => {
    res.status(200).json(winners);
  })
  .catch(err => {
    res.status(400).end();
  });
}

function saveWinner(req, res, next) {
  const winnerId = req.body.winnerId,
        email = req.body.email,
        name = req.body.name,
        userId = req.user.id;

  if (!winnerId || !email || !name || !userId) {
    return res.status(400).json({error: 'Missing parameter'});
  }
  Winner.create({
    winnerId,
    userId,
    email,
    name
  }).then(winner => {
    res.json({winnerId: winner.id});
  });
}

export default {
  getWinners,
  saveWinner
}
