import Sequelize from 'sequelize';
import database from '../../lib/database.js';
import User from '../../models/user';

const dataToInsert = [];
let submittedJobs = false;
let processerHandle;
const processLimit = {
  local: 30,
  staging: 10,
  prod: 30
};

async function processUpdates() {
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
  console.log('FillChatFeature: Remaining', dataToInsert.length);
  if (submittedJobs && !dataToInsert.length) {
    clearInterval(processerHandle);
    console.log('FillChatFeatures: Processed user updates');
  }
}

export default async (req, res) => {
  try {
    const users = await User.findAll();
    if (!users) {
      res.status(404).end();
    }
    const features = await database.query(`
      SELECT id, name FROM features WHERE name IN ('chatEnabled')
    `, { type: Sequelize.QueryTypes.SELECT });

    if (!features) {
      res.status(404).end();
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
    res.status(200).end();

  } catch (error) {
    console.log('FillChatFeature Failed', error);
    res.status(400).end();
  }
};
