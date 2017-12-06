import UserNotification from '../../models/user_notifications';
import Notification from '../../models/notification';

export default function(req, res) {
  const userId = req.user.id;
  const limit = !isNaN(parseInt(req.query.limit)) ? parseInt(req.query.limit) : 5;

  UserNotification.findAll({where: {userId},
    order: [['createdAt', 'DESC']],
    limit,
    attributes: ['state'],
    include: [
      Notification
    ]
  })
  .then(notifications => {
    res.status(200).json(notifications);
  })
  .catch(err => {
    console.log('error', err);
    res.status(400).end();
  });
}
