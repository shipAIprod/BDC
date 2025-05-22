import BallotError from '../../errors/BallotError';
import Poll from '../../../models/poll';
import WebPoll from '../../../models/web_poll';

const textReply = async function (pollId, textReply = '') {
  if (!pollId || isNaN(Number(pollId))) {
    return false;
  }

  try {
    // Perform the update
    await Poll.update(
      { textReply },
      {
        where: { id: +pollId },
      }
    );

    // Fetch the updated record
    const updatedPoll = await Poll.findByPk(+pollId, {
      raw: true,
    });

    return updatedPoll;
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'UPDATE_TEXT_REPLY_DYNAMODB',
      statusCode: 500,
    });
  }
};

/**
 * Update stay tuned templates for list of poll_settings ids in dynamodb
 * @param params
 * @param {number} params.id poll id
 * @param {StayTunedTemplate} params.stayTunedTemplate
 * @param {string} params.stayTunedBackground
 * @returns {Promise}
 */
const updateStayTunedTemplateByIdInDDB = async ({
  id,
  stayTunedTemplate,
  stayTunedBackground = 'none',
}) => {
  try {
    // Perform the update
    await WebPoll.update(
      {
        stayTunedTemplate,
        stayTunedBackground,
      },
      {
        where: { pollId: +id },
        returning: false,
      }
    );

    // Fetch the updated record
    const updatedWebPoll = await WebPoll.findOne({
      where: { pollId: +id },
      raw: true,
    });

    return updatedWebPoll;
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'UPDATE_STAY_TEMPLATES_BY_ID_DYNAMODB',
      statusCode: 500,
    });
  }
};

/**
 * Update stay tuned templates for list of poll_settings ids in mysql
 * @param params
 * @param {number[]} params.ids list of poll ids
 * @param {StayTunedTemplate} params.stayTunedTemplate
 * @param {string} params.stayTunedBackground
 * @returns {Promise}
 */
const updateStayTunedTemplatesInDDB = ({
  ids,
  stayTunedTemplate,
  stayTunedBackground = 'none',
}) =>
  Promise.all(
    ids.map((id) =>
      updateStayTunedTemplateByIdInDDB({
        id,
        stayTunedTemplate,
        stayTunedBackground,
      })
    )
  );

export default {
  textReply,
  updateStayTunedTemplatesInDDB,
};
