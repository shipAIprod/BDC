import PlanLimits from '../../models/plan_limit';
import connection from '../../modules/DDBConnection';
import Sequelize from 'sequelize';
import database from '../../lib/database.js';
const AWS = require('aws-sdk');
import config from '../../config/environment';

let getPlanLimit = (planId, clb) => {
  PlanLimits.findOne({where: {planId}}).then(planLimit => {
    typeof clb === 'function' && typeof planLimit.dataValues === 'object' && clb(planLimit.dataValues);
  });
};

let insertInitialPlanResponseLimit = (req, res, next) => {
  let planId = req.planId;
  getPlanLimit(planId, (planLimit) => {
    if (planLimit) {
      let params = {
        TableName: 'user-info',
        Item: {
          "userId": req.body.userId,
          "responseCount": 0,
          "planLimit": planLimit.value,
          "phoneNumber": null,
        }
      };

      connection.put(params, (err, data) => {
        if (err || !data) {
          console.log('err', err);
          res.status(400).json({ error: 'error in putting data into user-info table' });
        } else {
          next();
        }
      });
    } else {
      res.status(400).json({error: 'error getting planLimit' });
    }
  });
};

let updateLimit = (planId=1, userId) => {
  getPlanLimit(planId, (planLimit) => {
    if (planLimit) {
      let params = {
        TableName: 'user-info',
        Key: {
          userId
        },
        UpdateExpression: "set planLimit = :l",
        ExpressionAttributeValues:{
          ":l": planLimit.value
        },
        ReturnValues:"UPDATED_NEW"
      };
      connection.update(params, (err, data) => {
        if (err) {
          console.error("Unable to update item. Error JSON:", JSON.stringify(err, null, 2));
        } else {
          console.log("UpdateItem succeeded:", JSON.stringify(data, null, 2));
        }
      });
    } else {
      console.log('error getting PlanLimit');
    }
  });
};

let insertResponseLimitsForExistingUsers = (req, res) => {
  connection.scan({TableName: 'user-info'}, (err, data) => {
    if (!data.Count) {
      database.query(`SELECT u.userId, 0 as responseCount, pl.value, u.phoneNumber FROM ballot.auth_user as u
            INNER JOIN plan_limits as pl ON u.planId=pl.id`, { type: Sequelize.QueryTypes.SELECT})
        .then(users => {
          let count = 0;
          users.forEach(item => {
            let params = {
              TableName: 'user-info',
              Item: {
                "userId": item.userId,
                "responseCount": 0,
                "planLimit": item.value,
                "phoneNumber": item.phoneNumber,
              }
            };

            connection.put(params, (err, data) => {
              if (err || !data) {
                console.log("error in putting data into user-info table", err);
              }
              count++;
              if (count === users.length) {
                res.send({message: 'successfully inserted'});
              }
            });
          });
        });
    } else {
      res.send({message: "You can't run this script multiple times" });
    }
  });
};


let getResponseCount = (req, res) => {
  let userId = req.user.id;
  if (userId) {
    let params = {
      TableName: 'user-info',
      Key: {
        "userId": userId
      }
    };
    connection.get(params, (err, data) => {
      if (err || !data || !data.Item) {
        res.status(400).json({ error: 'error when getting user responses' });
      } else {
        res.send({
          responseCount: data.Item.responseCount,
          limit: data.Item.limit
        });
      }
    });
  }
};

export default {
  insertInitialPlanResponseLimit,
  updateLimit,
  insertResponseLimitsForExistingUsers,
  getResponseCount,
}
