import * as controller from '../../controllers/admin/deleteUser.js';
import * as userAccount from './userAccount.js';
import * as userController from '../../controllers/admin/userControls';

// const deleteUserTour = (req, res, next) => {
//   const userId = req.body.userId;
//   controller.deleteFromUserTours(userId, (error) => {
//     if (error) {
//       return userAccount.errorResponse(res, error);
//     }
//     next();
//   });
// };

const deleteUserTemplates = (req, res, next) => {
  let userId = req.body.userId;
  userController.removeTemplates(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserNotifications = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromNotifications(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserGroup = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromUserGroups(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserPayments = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromPaymentLogs(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserEndpoints = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromEndpointSettings(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserPollsRDS = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromPolls(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserTokens = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromMediumTokens(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteOnAirSchedules = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromOnAirSchedules(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deletePasswordResets = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromPasswordResets(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserWidgets = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromUserWidgets(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserSettings = (req, res, next) => {
  const userId = req.body.userId;
  console.log(req.body);
  controller.deleteFromUserSettings(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteAccountInfo = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromAuthUser(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

// delete from DDB

const deleteUserFeedback = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromFeedback(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteActivePolls = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromActivePollIds(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserPollsDDB = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromDDBPolls(userId, (error) => {
    // this function will be chained to ones deleting from
    // {
    //  active-twitter-polls,
    //  analytics-option-source,
    //  vote-logs, // get voterid from here, chain to voter-points,
    //  web-poll
    // }
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserInfo = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteFromUserInfo(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    res.status(200).end();
  });
};

export const deleteUser = () => {
  return [concurrentOperations];
};


//deleteUserTemplates, deleteUserEndpoints, deleteUserPolls, deleteUserWidgets, deleteAccountInfo, deleteUserFeedback, deleteActivePolls, deleteUserPolls, deleteUserInfo, deleteUserSettings,

function concurrentOperations(req, res) {
  const operations = [deleteUserTokens, deleteUserPayments, deletePasswordResets, deleteOnAirSchedules, deleteUserNotifications, deleteUserGroup, deleteUserEndpoints, deleteUserTemplates];
  let numOperations = operations.length;
  let errorStatus = false;
  for(let i = 0; i < numOperations; ++i) {
    operations[i](req, res, finishedOperation);
  }

  function finishedOperation(err) {
    if(errorStatus) return;
    if(err) {
      errorStatus = true;
      return res.status(400).end();
    }
    if(--numOperations > 0) return;
    res.status(200).end();
  }
}
