import Poll from '../../models/poll';
import PresentationPageLink from '../../models/poll_presentation_link';

Date.prototype.addDays = function(days) {
  let dat = new Date(this.valueOf());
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

export const isActive = (linkData, cb) => {
  if (linkData.updatedAt > new Date().addDays(-linkData.expirationDays)) {
    cb(false);
  } else {
    expireLink(linkData.link, (err) => {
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
