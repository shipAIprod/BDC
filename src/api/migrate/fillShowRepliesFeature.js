import Sequelize from 'sequelize';
import database from '../../lib/database.js';
import User from '../../models/user';

const dataToInsert = [];
let submittedJobs = false;
let processerHandle;
const processLimit = {
  local: 30,
  staging: 10,
  prod: 30,
  preprod: 30
};

const processUpdates = async () => {
  let i = 0;
  while (dataToInsert.length && i++ < processLimit[process.env.NODE_ENV]) {
    const { userId, featureId, enabled } = dataToInsert.pop();
    const data = await database.query(`
        INSERT INTO user_features (userId, featureId) VALUES (${userId}, ${featureId})
    `, { type: Sequelize.QueryTypes.INSERT });
    await database.query(`
      INSERT INTO user_feature_properties (
        user_feature_properties.userFeatureId,
        user_feature_properties.key,
        user_feature_properties.value
      )
      VALUES (${data[0]}, 'enabled', '${enabled}')
    `, { type: Sequelize.QueryTypes.INSERT });
  }
  console.log('FillShowRepliesFeature: Remaining', dataToInsert.length);
  if (submittedJobs && !dataToInsert.length) {
    clearInterval(processerHandle);
    console.log('FillShowRepliesFeatures: Processed user updates');
  }
};

export default async (req, res, next) => {
  try {
    const users = await User.findAll();
    if (!users) {
      res.sendStatus(404);
    }
    const features = await database.query(`
      SELECT id, name FROM features WHERE name IN ('autoShowRepliesEnabled')
    `, { type: Sequelize.QueryTypes.SELECT });

    if (!features) {
      res.sendStatus(404);
    }
    processerHandle = setInterval(processUpdates, 1000);
    users.forEach((user) => {
      dataToInsert.push({
        userId: user.userId,
        featureId: features[0].id,
        enabled: false
      });
    });
    submittedJobs = true;
    next();
  } catch (error) {
    console.log('FillShowRepliesFeature Failed', error);
    res.sendStatus(400);
  }
};
