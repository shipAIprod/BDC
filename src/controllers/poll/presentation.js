import Poll from '../../models/poll';
import PresentationPageLink from '../../models/poll_presentation_link';

Date.prototype.addDays = function(days) {
  const dat = new Date(this.valueOf());
  dat.setDate(dat.getDate() + days);
  return dat;
};

export const getUserIdByLink = (link, cb) => {
  if (typeof link !== 'string' || link.length !== 64) {
    return cb(true);
  }
  PresentationPageLink.findOne({
    attributes: ['link', 'updatedAt', 'expirationDays'],
    include: [{
      model: Poll,
      attributes: ['userId'],
    }],
    where: {
      link,
    },
  })
  .then((linkData) => {
    linkData = linkData.dataValues;
    return isActive(linkData, (err) => {
      if (err) {
        return cb(true);
      }
      return cb(false, linkData.poll.userId);
    });
  })
  .catch(err => cb(err));
};

export const upsertPresentationPageLink = ({id, canStartStopPolls, restrictToCurrentPoll, expirationDays, link}, cb) => {
  PresentationPageLink.upsert({
    pollId: id,
    canStartStopPolls: canStartStopPolls,
    restrictToCurrentPoll: restrictToCurrentPoll,
    expirationDays: expirationDays,
    link: link,
  })
  .then((data) => {
    cb(null);
  })
  .catch((err) => {
    cb(err);
  });
};

export const getLinkInfo = (where, cb) => {
  PresentationPageLink.findOne({
    where,
    attributes: [['pollId', 'selectedPollId'], ['link', 'hash'], 'canStartStopPolls', 'restrictToCurrentPoll', 'expirationDays', 'updatedAt'],
  })
  .then((linkData) => {
    linkData = linkData.dataValues;
    linkData.link = `${process.env.API_ROOT}presentation/poll?eId=${linkData.hash}`;
    return isActive(linkData, (err) => {
      if (err) {
        return cb(true);
      }
      return cb(null, linkData);
    });
  })
  .catch(err => cb(err));
};

export const isActive = (linkData, cb) => {
  if (linkData.updatedAt > new Date().addDays(-linkData.expirationDays)) {
    cb(false);
  } else {
    expireLink(linkData.hash, (err) => {
      cb(true);
    });
  }
};

export const expireLink = (link, cb) => {
  PresentationPageLink.destroy({
    where: {
      link,
    },
  })
  .then((done) => {
    cb(true);
  })
  .catch((err) => {
    cb(true);
  });
};
