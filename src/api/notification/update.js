import UserNotification from '../../models/user_notifications';

export function markAsRead(req, res) {
  const userId = req.user.id;
  if (!req.body.notificationId) {
    return res.status(400).json({error: 'missing parameters'});
  }
  UserNotification.update({
    state: 1
  }, {
    where: {
      userId,
      notificationId: req.body.notificationId
    },
  })
  .then(notifications => {
    res.status(200).json(notifications);
  })
  .catch(err => {
    console.log('error', err);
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
  .then(notifications => {
    res.status(200).json(notifications);
  })
  .catch(err => {
    console.log('error', err);
    res.status(400).end();
  });
}
