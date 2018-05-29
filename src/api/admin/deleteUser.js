import * as controller from '../../controllers/admin/deleteUser.js';
import * as userAccount from './userAccount.js';

const userId = req.body.userId;

const deleteUserView = (req, res, next) => {
  controller.deleteFromViews(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserTour = (req, res, next) => {
  controller.deleteFromUserTours(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserTemplates = userAccount.removeTemplates; //is this valid code?

const deleteUserNotifications = (req, res, next) => {
  controller.deleteFromNotifications(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserGroup = (req, res, next) => {
  controller.deleteFromUserGroups(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserPayments = (req, res, next) => {
  controller.deleteFromPaymentLogs(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserEndpoints = (req, res, next) => {
  controller.deleteFromEndpointSettings(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserPolls = (req, res, next) => {
  controller.deleteFromPolls(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserTokens = (req, res, next) => {
  controller.deleteFromMediumTokens(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteOnAirSchedules = (req, res, next) => {
  controller.deleteFromOnAirSchedules(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deletePasswordResets = (req, res, next) => {
  controller.deleteFromPasswordResets(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserWidgets = (req, res, next) => {
  controller.deleteFromUserWidgets(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserSettings = (req, res, next) => {
  controller.deleteFromUserSettings(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteAccountInfo = (req, res, next) => {
  controller.deleteFromAuthUser(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

// delete from DDB

const deleteUserFeedback = (req, res, next) => {
  controller.deleteFromFeedback(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteActivePolls = (req, res, next) => {
  controller.deleteFromActivePollIds(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};

const deleteUserPolls = (req, res, next) => {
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
  controller.deleteFromUserInfo(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    res.status(200).end();
  });
};

export const deleteUser = () => {
  return [deleteUserView, deleteUserTour, deleteUserTemplates, deleteUserNotifications, deleteUserGroup, deleteUserPayments, deleteUserEndpoints, deleteUserPolls, deleteUserTokens, deleteOnAirSchedules, deletePasswordResets, deleteUserWidgets, deleteUserSettings, deleteAccountInfo, deleteUserFeedback, deleteActivePolls, deleteUserPolls, deleteUserInfo];
};
