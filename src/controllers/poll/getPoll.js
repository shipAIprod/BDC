import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings';
import Template from '../../models/template';

let getActive =  (userId, clb) => {
  Poll.findOne({where: {isActive: true, userId}, include: [
    {model: PollQuestion, include: PollOption}, PollSettings]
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

let hasActivePoll = (userId, clb) => {
  Poll.findOne({where: {isActive: true, userId}}).then(poll => {
    if (poll) {
      typeof clb === 'function' && clb({id: poll.id});
    } else {
      typeof clb === 'function' && clb(false);
    }
  }).catch(err => {
    console.log('error while getting active poll by user id', err);
    typeof clb === 'function' && clb(false);
  });
};

let getPollById = (pollId, userId, successClb, errorClb) => {
  if (!pollId || !userId) {
    return errorClb && errorClb({message: 'missing parameter'});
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
            return typeof errorClb === 'function' && errorClb(err);
          }
          poll.poll_setting.WEBTemplateType = type;
          typeof successClb === 'function' && successClb(poll);
        });
      }
      typeof successClb === 'function' && successClb(poll);
    } else {
      typeof errorClb === 'function' && errorClb();
    }
  }).catch(err => {
    console.error('Error when getPollById:', err);
    typeof errorClb === 'function' && errorClb(err);
  });

};

export default {
  getActive,
  getPollById,
  hasActivePoll
};
