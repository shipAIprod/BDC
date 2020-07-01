import PlanLimits from '../../models/plan_limit';
import connection from '../../modules/DDBConnection';
import Sequelize from 'sequelize';
import database from '../../lib/database.js';
import { getCountryCallingCode } from 'libphonenumber-js';
import * as userInfoDDBLib from '../../lib/userInfo';
import BallotError from '../../lib/errors/BallotError';


let getPlanLimit = async (planId) => {
  try {
    const planLimit = await PlanLimits.findOne({
      where: {
        planId
      },
      attributes: ['value'],
      raw: true
    });
    return (planLimit || {}).value || 0;
  } catch (e) {
    throw new BallotError({ message: 'Failed to get plan limit', id: 'GET_PLAN_LIMIT', status: 500 });
  }
};

let insertInitialPlanResponseLimit = async (req, res, next) => {
  try {
    const {
      planId
    } = req;
    const planLimit = await getPlanLimit(planId);
    if (planLimit) {
      await userInfoDDBLib.add(planLimit, req.body);
      next();
    } else {
      throw new BallotError({ message: 'No plan limit found', id: 'GET_PLAN_LIMIT', status: 404 });
    }
  } catch (e) {
    next(e);
  }
};

const updateLimit = (plan, userId) => {
  const params = {
    TableName: 'user-info',
    Key: {
      userId
    },
    UpdateExpression: 'set notification = :notificationObj, planLimit = planLimit + :pL',
    ExpressionAttributeValues: {
      ':pL': plan.responses,
      ':notificationObj': {}
    },
    ReturnValues: 'ALL_NEW'
  };

  if (plan.clearUsedResponses) {
    params.UpdateExpression += ', responseCount = :rC';
    params.ExpressionAttributeValues[':rC'] = 0;
  }

  connection.update(params, (err, data) => {
    if (err) {
      console.error('Unable to update item. Error JSON:', JSON.stringify(err, null, 2));
    } else {
      console.log('UpdateItem succeeded:', JSON.stringify(data, null, 2));
    }
  });
};

let insertResponseLimitsForExistingUsers = (req, res) => {
  connection.scan({ TableName: 'user-info' }, (err, data) => {
    if (!data.Count) {
      database.query(`SELECT u.userId, u.email, 0 as responseCount, pl.value, u.phoneNumber, u.countryCode FROM auth_user as u
            INNER JOIN plan_limits as pl ON u.planId=pl.id`, { type: Sequelize.QueryTypes.SELECT })
        .then(users => {
          let count = 0;
          users.forEach(item => {
            const countryCode = !item.countryCode ? '1' : getCountryCallingCode(item.countryCode);
            const phoneNumber = !item.phoneNumber ? 0 : +`${countryCode}${item.phoneNumber}`;
            let params = {
              TableName: 'user-info',
              Item: {
                "userId": item.userId,
                "responseCount": 0,
                "planLimit": item.value,
                "phoneNumber": phoneNumber,
                "email": item.email,
                "notification": {}
              }
            };

            connection.put(params, (err, data) => {
              if (err || !data) {
                console.log("error in putting data into user-info table", err);
              }
              count++;
              if (count === users.length) {
                res.send({ message: 'successfully inserted' });
              }
            });
          });
        });
    } else {
      res.send({ message: "You can't run this script multiple times" });
    }
  });
};


let getPlanInfo = (userId, clb) => {
  if (userId) {
    let params = {
      TableName: 'user-info',
      Key: {
        "userId": userId
      }
    };
    connection.get(params, (err, data) => {
      if (err || !data || !data.Item) {
        clb(true);
      } else {
        const responseCount = data.Item.responseCount;
        const planLimit = data.Item.planLimit;
        clb({ responseCount, planLimit });
      }
    });
  }
};

const getUserInfo = (req, res, next) => {
  getPlanInfo(req.user.id, (plan) => {
    if (plan) {
      req.planLimit = plan.planLimit;
      req.responseCount = plan.responseCount;
      next();
    } else {
      res.status(400).json({ error: 'error when getting user responses' });
    }
  });
};

let getResponseCount = (req, res) => {
  if (typeof req.planLimit !== 'undefined' && typeof req.responseCount !== 'undefined') {
    res.send({
      responseCount: req.responseCount,
      planLimit: req.planLimit
    });
  } else {
    res.send({
      responseCount: 0,
      planLimit: 0
    });
  }
};

let checkResponseLimit = (req, res, next) => {
  if (!req.body.isActive || (typeof req.responseCount !== 'undefined' && typeof req.planLimit !== 'undefined' && req.responseCount < req.planLimit)) {
    next();
  } else {
    res.status(400).json({ error: 'User response Limit reached!' });
  }
};

let updatePhoneNumber = (userId, phoneNumber, countryCode) => {
  countryCode = !countryCode ? '1' : getCountryCallingCode(countryCode);
  phoneNumber = !phoneNumber ? 0 : +`${countryCode}${phoneNumber}`;
  let params = {
    TableName: 'user-info',
    Key: {
      userId
    },
    UpdateExpression: "set phoneNumber = :phone",
    ExpressionAttributeValues: {
      ":phone": phoneNumber
    },
    ReturnValues: "ALL_NEW"
  };
  connection.update(params, (err, data) => {
    if (err) {
      console.error("Unable to update item. Error JSON:", JSON.stringify(err, null, 2));
    } else {
      console.log("UpdateItem succeeded:", JSON.stringify(data, null, 2));
    }
  });
};

export default {
  insertInitialPlanResponseLimit,
  updateLimit,
  getPlanInfo,
  insertResponseLimitsForExistingUsers,
  getResponseCount: function() {
    return [getUserInfo, getResponseCount];
  },
  checkResponseLimit: function() {
    return [getUserInfo, checkResponseLimit];
  },
  updatePhoneNumber
};
