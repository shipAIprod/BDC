import connection from '../../modules/DDBConnection';
import User from '../../models/user';
import FeaturesController from '../user/feature';

let submittedJobs = false;
const userUpdates = [];
const processLimit = {
  local: 2,
  staging: 10,
  prod: 30
};
let processerHandle;

function processUpdates() {
  let i = 0;
  while (userUpdates.length && i++ < processLimit[process.env.NODE_ENV]) {
    connection.update(userUpdates.pop(), (err, data) => {
      if (err) {
        console.error("Unable to add user features", err);
      }
    });
  }
  console.log('Adding user features: Remaining', userUpdates.length);
  if (submittedJobs && !userUpdates.length) {
    clearInterval(processerHandle);
    console.log('Add all user features');
  }
}

export default async (req, res) => {
  try {
    const users = await User.findAll();
    if (!users) {
      res.status(404).end();
    }
    processerHandle = setInterval(processUpdates, 1000);
    res.status(200).end();
    for (const user of users) {
      const features = await FeaturesController.getUserFeatures(+user.id);
      const updateExpressions = [];
      const attributeValue = {};
      features.forEach(function(item) {
        updateExpressions.push(`${item.name} = :${item.name}`);
        attributeValue[`:${item.name}`] = item.enabled === 'true';
      });
      if (updateExpressions.length) {
        const params = {
          TableName: 'user-info',
          Key: {
            userId: +user.id
          },
          UpdateExpression: `SET ${updateExpressions.join(', ')}`,
          ExpressionAttributeValues: attributeValue,
          ReturnValues: "ALL_NEW"
        };
        userUpdates.push(params);
      }
    }
    submittedJobs = true;
  } catch (e) {
    console.log('Add user features to user-info table', e);
    res.status(500).end();
  }
};