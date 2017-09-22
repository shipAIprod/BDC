import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings';
import Template from '../../models/template';

let getActive =  (userId, cb) => {
  Poll.findOne({where: {isActive: true, userId}
  }).then(poll => {
    if (poll) {
      typeof cb === 'function' && cb(poll);
    } else {
      typeof cb === 'function' && cb(false);
    }
  }).catch(err => {
    console.log('error while getting active poll by user id', err);
    typeof cb === 'function' && cb(false);
  });
};

let getWebTemplateType = (poll, cb) => {
  Template.findOne({
    where: {
      title: poll.poll_setting.WEBTemplateName
    },
    attributes: ['type']
  }).then((template) => {
    cb(false, template.type);
  }).catch((err) => {
    cb(err);
  });
};

let getPollById = (pollId, userId, successClb, errClb) => {
  if (!pollId || !userId) {
    return errClb && errClb();
  }
  Poll.findOne({
    where: {
      id: pollId,
      userId,
      isDeleted: false
    }, include: [
    {
      model: PollQuestion,
      include: PollOption
    },
    PollSettings
  ]}).then(poll => {
    if (poll) {
      if(!!poll.poll_setting.WEBVotingEnabled) {
        return getWebTemplateType(poll, (err, type) => {
          if(err) {
            return errClb && errClb(err);
          }
          poll.poll_setting.WEBTemplateType = type;
          successClb && successClb(poll);
        });
      }
      return successClb && successClb(poll);
    }
    errClb && errClb();
  }).catch(err => {
    console.error('Error getPollById:', err);
    errClb && errClb(err);
  });

};

export default {
  getActive,
  getPollById
}
