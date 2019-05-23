import connection from '../../modules/DDBConnection';
import controller from '../../controllers/responseLimit';
import UserSettingsController from '../../controllers/user/settings';
import PlanController from '../../controllers/plan/index';
import User from '../../api/users/user.model';
import Group from '../../models/group';
import Plan from '../../models/plan';
import EndpointSetting from '../../models/endpoint_setting';
import UserSettings from '../../models/user_settings';
import UserTemplate from '../../models/user_template';
import PlanLimits from '../../models/plan_limit';
import Template from '../../models/template';

export function checkGroupsForAdmin(groups = []) {
  let isAdmin = false;
  for (let i = 0; i < groups.length; ++i) {
    if (['admin'].indexOf(groups[i].dataValues.name.toLowerCase().trim()) !== -1) {
      isAdmin = true;
      break;
    }
  }
  return isAdmin;
}

export const findUserByEmail = (email, callback) => {
  const userData = {
    user: null,
    userTemplates: null,
    templates: null,
    plans: []
  };

  User.findOne({
    where: {
      email,
    },
    include: [
      Group,
      EndpointSetting,
      UserSettings
    ],
  })
  .then((user) => {
    if (!user) {
      console.log('no user found');
      return callback({ status: 500, text: 'User not found' });
    }
    userData.user = user.dataValues;
    const userId = user.id;
    UserTemplate.findAll({
      where: {
        userId,
      },
    })
    .then((userTemplates) => {
      if (!userTemplates) {
        return callback({ status: 500, text: 'User templates not found' });
      }
      userData.userTemplates = userTemplates;
      Template.findAll()
      .then((templates) => {
        if (!templates) {
          return callback({ status: 500, text: 'Error while getting template list' });
        }
        userData.templates = templates;
        PlanController.getPlans((plans) => {
          userData.plans = plans;
          PlanController.getPlanById(userData.user.planId, (plan) => {
            userData.user.plan = plan;
            controller.getPlanInfo(userId, (data) => {
              userData.user.plan.latest = data;
              callback(null, userData);
            });
          }, (err) => {
            callback({ status: 500, text: 'Error while getting user plan info' });
          });
        }, (err) => {
          callback({ status: 500, text: 'Error while getting plans info' });
        }, true);
      })
      .catch((err) => {
        console.log('Error getting templates from database', err);
        callback({ status: 500, text: 'Error while getting template list' });
      });
    })
    .catch((err) => {
      console.log('Error getting user templates from database', err);
      callback({ status: 500, text: 'Error while getting user template list' });
    });
  })
  .catch((err) => {
    console.log('Error getting user from database', err);
    callback({ status: 500, text: 'Error while getting user' });
  });
};

export const updateAccountName = (newAccountName, userId, callback) => {
  const pattern = /^[a-zA-Z0-9]*$/;
  if (!pattern.test(newAccountName)) {
    return callback({ status: 400, text: 'Invalid account name' });
  }
  User.count({
      where: {
        accountName: newAccountName,
      },
    })
    .then((userCount) => {
      if (userCount) {
        return callback({ status: 409, text: 'Account name already taken' });
      }
      User.update({
          accountName: newAccountName,
        }, {
          where: {
            userId,
          },
        })
        .then(() => {
          console.log('Updated account name');
          callback(null);
        })
        .catch((err) => {
          console.log('Error updating account name', err);
          callback({ status: 500, text: 'Error while updating account name' });
        });
    })
    .catch((err) => {
      console.log("Couldn't update account name", err);
      callback({ status: 500, text: 'Error while updating account name' });
    });
};

export const updateUserLogo = (newLogo, userId, callback) => {
  User.update({
      logo: newLogo,
    }, {
      where: {
        userId,
      },
    })
    .then(() => {
      console.log('Changed user logo');
      callback(null);
    })
    .catch((err) => {
      console.log('Could not update logo', err);
      callback({ status: 500, text: 'Could not update logo' });
    });
};

export const removeTemplates = (userId, callback) => {
  UserTemplate.destroy({
      where: {
        userId,
      },
    })
    .then((data) => {
      console.log('Templates deleted:', data);
      callback(null);
    })
    .catch((err) => {
      console.log("Couldn't delete templates", err);
      callback({ status: 500, text: 'Couldn\'t delete templates' });
    });
};

export const addTemplates = (newTemplates, userId, callback) => {
  const templates = [];
  for (let i = 0; i < newTemplates.length; i++) {
    templates.push({
      userId,
      templateId: +newTemplates[i],
    });
  }
  UserTemplate.bulkCreate(templates)
    .then(() => {
      console.log('Created new templates');
      callback(null);
    }).catch((err) => {
      console.log('Error adding new templates', err);
      callback({ status: 500, text: 'Error while creating user templates' });
    });
};

export const deleteStripeCustId = (userId, callback) => {
  UserSettings.update({
    stripeCustomerId: null,
  }, {
    where: {
      userId,
    },
  })
  .then(() => {
    console.log('Deleted StripeCustomerId');
    callback(null);
  })
  .catch((err) => {
    console.log('Could not delete StripeCustomerId', err);
    callback({ status: 500, text: 'Error when deleting Stripe customerId' });
  });
};

export const updateActivatingDate = (newActivateDate, userId, callback) => {
  const activatingDate = new Date(newActivateDate);
  UserSettings.update({
      activatingDate: activatingDate.toISOString(),
    }, {
      where: {
        userId,
      },
    })
    .then((userSettings) => {
      console.log('Updated account expiry date');
      callback(null);
    }).catch((err) => {
      console.log('Error when changing activating date', err);
      callback({ status: 500, text: 'Error when changing activating date' });
    });
};

export const updateResponses = (newResponses, userId, callback) => {
  const params = {
    TableName: 'user-info',
    Key: {
      userId: +userId,
    },
    UpdateExpression: 'set planLimit = :limit',
    ExpressionAttributeValues: {
      ':limit': +newResponses,
    },
    ReturnValues: 'ALL_NEW',
  };

  connection.update(params, (err, data) => {
    if (err) {
      console.log('Error when updating responses', err);
      return callback({ status: 500, text: 'Error when updating responses' });
    }
    callback(null);
  });
};

export const updatePhoneNumber = ({ newPhoneNumber, newFullPhoneNumber, newCountryCode, newPhoneSID, userId }, callback) => {
  const params = {
    TableName: 'user-info',
    Key: {
      userId: +userId,
    },
    UpdateExpression: 'set phoneNumber = :number',
    ExpressionAttributeValues: {
      ':number': +newFullPhoneNumber,
    },
    ReturnValues: 'ALL_NEW',
  };

  UserSettings.update({
      phoneSID: newPhoneSID,
    }, {
      where: {
        userId,
      },
    })
    .then(() => {
      User.update({
          phoneNumber: newPhoneNumber,
          countryCode: newCountryCode || null,
        }, {
          where: {
            userId,
          },
        })
        .then(() => {
          console.log('Updated phone number in auth_user');
          connection.update(params, (err, data) => {
            if (err) {
              console.log('Error when updating phone number', err);
              return callback({ status: 500, text: 'Error when updating phone number' });
            }
            callback(null);
          });
        })
        .catch((err) => {
          console.log('Could not update auth_user', err);
          callback({ status: 500, text: 'Error when updating phone number' });
        });
    })
    .catch((err) => {
      console.log('Could not update user_settings', err);
      callback({ status: 500, text: 'Error when updating phone SID' });
    });
};

export const updateTimeZone = (newTimeZone, userId, callback) => {
  const params = {
    TableName: 'user-info',
    Key: {
      userId: +userId,
    },
    UpdateExpression: 'set #timeZone = :timeZone',
    ExpressionAttributeNames: {
      "#timeZone": "timeZone"
    },
    ExpressionAttributeValues: {
      ':timeZone': newTimeZone,
    },
    ReturnValues: 'ALL_NEW',
  };

  UserSettings.update({
      timeZone: newTimeZone,
    }, {
      where: {
        userId,
      },
    })
    .then(() => {
      console.log('Updated timeZone in auth_user');
      connection.update(params, (err, data) => {
        if (err) {
          console.log('Error when updating timeZone', err);
          return callback({ status: 500, text: 'Error when updating timeZone' });
        }
        callback(null);
      });
    })
    .catch((err) => {
      console.log('Could not update timeZone @ auth_user', err);
      callback({ status: 500, text: 'Error when updating timeZone' });
    });
};

export const updateEmail = (newEmail, userId, callback) => {
  const params = {
    TableName: 'user-info',
    Key: {
      userId: +userId,
    },
    UpdateExpression: 'set email = :email',
    ExpressionAttributeValues: {
      ':email': newEmail,
    },
    ReturnValues: 'ALL_NEW',
  };

  User.count({
      where: {
        email: newEmail,
      },
    })
    .then((userCount) => {
      if (userCount) {
        return callback({ status: 409, text: 'Email is already taken' });
      }
      User.update({
          email: newEmail,
        }, {
          where: {
            userId,
          },
        })
        .then(() => {
          console.log('Updated email in auth_user');
          connection.update(params, (err, data) => {
            if (err) {
              console.log('Error when updating email', err);
              return callback({ status: 500, text: 'Error when updating email' });
            }
            callback(null);
          });
        })
        .catch((err) => {
          console.log('Could not update auth_user', err);
          callback({ status: 500, text: 'Error when updating email' });
        });
    })
    .catch((err) => {
      console.log("Couldn't update email", err);
      callback({ status: 500, text: 'Error while updating email' });
    });
};

export const updatePlan = (planId, userId, callback) => {
  PlanController.getPlanById(planId, (plan) => {
    if (!plan) {
      return callback({ status: 500, text: 'Error when getting plan' });
    }
    updatePlanId(planId, userId, async (err) => {
      if(err) {
        return callback({ status: 500, text: 'Error when updating planId' });
      }
      console.log(`Updated plan for user(${userId}) to planId(${planId})`);
      const responses = (plan.length === 'year' ? 12 : 1) * +plan.responses;
      await UserSettingsController.updateActivatingDate(userId, plan.length, true);
      updateResponses(responses, userId, (output) => callback(output));
    });
  }, (err) => {
    callback({ status: 500, text: 'Error getting plan info' });
  });
};

const updatePlanId = (planId, userId, cb) => {
  User.update({
    planId,
  }, {
    where: {
      userId,
    },
  })
  .then(() => {
    cb(null);
  })
  .catch((err) => {
    console.log('Could not update auth_user', err);
    cb(err);
  });
};

export const addFakeSubscription = async (userId) =>
  await UserSettings.update({
    stripeSubscriptionId: 'exm_test'
  }, {
    where: {
      userId,
      stripeSubscriptionId: null
    }
  });

export const removeFakeSubscription = async (userId) =>
  await UserSettings.update({
    stripeSubscriptionId: null
  }, {
    where: {
      userId,
      stripeSubscriptionId: 'exm_test'
    }
  });

export const updateCTAString = (ctaString, userId, callback) => {
  UserSettings.update({
    ctaString
  }, {
    where: {
      userId,
    },
  })
  .then((userSettings) => {
    console.log('Updated account CTA String');
    callback(null);
  }).catch((err) => {
    console.log('Error when changing CTA String', err);
    callback({ status: 500, text: 'Error when changing CTA String' });
  });
};
