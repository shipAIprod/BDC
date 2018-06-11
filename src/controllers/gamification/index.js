import endpointSetting from '../../models/endpoint_setting';

const enable = (gamify, userId, cb) => {
  endpointSetting.update({
    gamify,
  }, {
    where: {
      userId,
    }
  })
  .then(() => {
    cb(null);
  })
  .catch((err) => {
    cb(err);
  });
};

const activate = (canGamify, userId, cb) => {
  endpointSetting.update({
    canGamify,
  }, {
    where: {
      userId,
    }
  })
  .then(() => {
    cb(null);
  })
  .catch((err) => {
    cb(err);
  });
};

const leaderboardEnable = (leaderboardEnabled, userId, cb) => {
  endpointSetting.update({
    leaderboardEnabled,
  }, {
    where: {
      userId,
    }
  })
  .then(() => {
    cb(null);
  })
  .catch((err) => {
    cb(err);
  });
};

const getSettings = (userId, cb) => {
  endpointSetting.findOne({
    where: {
      userId
    }
  })
  .then((data) => {
    cb(null, data);
  })
  .catch((err) => {
    cb(err);
  });
};

export default {
  activate,
  enable,
  leaderboardEnable,
  getSettings,
};