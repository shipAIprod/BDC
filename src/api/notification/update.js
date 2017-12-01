import UserNotification from '../../models/user_notifications';

export function markAsRead(req, res) {
  const userId = req.user.id;
  if (!req.body.notificationId) {
    return res.status(400).json({error: 'missing parameters'});
  }
  if (isNaN(parseInt(req.body.notificationId))) {
    return res.status(400).json({error: 'incorrect notificationId type'});
  }

  UserNotification.update({
    state: 1
  }, {
    where: {
      userId,
      notificationId: req.body.notificationId
    },
  })
    .then(() => {
      res.status(200).json({});
    })
    .catch(err => {
      res.status(400).end();
    });
}

export function markAllRead(req, res) {
  const userId = req.user.id;
  UserNotification.update({
    state: 1
  }, {
    where: {
      userId
    },
  })
    .then(() => {
      res.status(200).json({});
    })
    .catch(err => {
      res.status(400).end();
    });
}
