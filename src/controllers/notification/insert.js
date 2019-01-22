import UserNotification from '../../models/user_notifications';
import Notification from '../../models/notification';

const createNotification = async ({ text, url }) =>
  await Notification.create({
    text,
    url
  });

const notifyUsers = async ({ userIds, notificationId }) =>
  await UserNotification.bulkCreate(userIds.map((userId) => ({ userId, notificationId })));

const newNotification = async ( { text, url, userIds }) =>
  await createNotification({ text, url })
  .then(async (notification) =>
    await notifyUsers({
      userIds,
      notificationId: notification.id
    })
  );

export default {
  new: newNotification
};
