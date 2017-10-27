import Winner from '../../models/winners';
import connection from '../../modules/DDBConnection';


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
        userId = req.user.id,
        env = process.env.NODE_ENV === 'prod' ? 'dev' : process.env.NODE_ENV;

  if (!winnerId || !userId) {
    return res.status(400).json({error: 'Missing parameter'});
  }
  connection.get({
    Key: {
      userId: winnerId,
    },
    TableName: `serverless-authentication-users-${env}`
  }, (err, data) => {
    if (err || !data || !data.Item) {
      return res.status(400).json({error: 'There is no user with this ID'});
    } else {
      Winner.create({
        winnerId,
        userId,
        email: data.Item.email,
        name: data.Item.name
      }).then(winner => {
        res.json({winnerId: winner.id});
      });
    }
  });
}

export default {
  getWinners,
  saveWinner
}
