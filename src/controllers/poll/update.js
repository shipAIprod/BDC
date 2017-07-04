import Poll from '../../models/poll';

let updateByKeyValues = (pollId, userId, keys, values, successClb, errorClb) => {
  if (!pollId || !userId || !keys || !keys.length || !values || !values.length
    || keys.length !== values.length) {
    typeof errorClb === 'function' && errorClb('missing parameter');
    return;
  }
  Poll.findOne({where: {id: pollId, userId}})
    .then(poll => {
      if(!poll) {
        typeof errorClb === 'function' && errorClb('poll is not found');
      }
      const data = {};
      for (let i = 0; i < keys.length; i++) {
        data[keys[i]] = values[i];
      }

      poll.updateAttributes(data).then(() => {
          typeof successClb === 'function' && successClb();
        }).catch(() => {
          typeof errorClb === 'function' && errorClb('poll is not updated');
        });

    }).catch(err => {
    typeof errorClb === 'function' && errorClb('poll is not found');
  });

};


export default {
  updateByKeyValues: updateByKeyValues
}
