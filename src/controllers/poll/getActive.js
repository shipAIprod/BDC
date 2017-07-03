import Poll from '../../models/poll';

let getActivePollByUserId = (userId, clb) => {
  Poll.findOne({where: {isActive: true, userId}
  }).then(poll => {
    if (poll) {
      typeof clb === 'function' && clb(poll);
    } else {
      typeof clb === 'function' && clb(false);
    }
  }).catch(err => {
    console.log('error while getting active poll by user id', err);
    typeof clb === 'function' && clb(false);
  });
};

export default getActivePollByUserId;
