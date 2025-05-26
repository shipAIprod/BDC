import WebPoll from '../../models/web_poll';
import BallotError from '../../lib/errors/BallotError';

export const getByPollId = async (pollId) => {
  try {
    const data = await WebPoll.findOne({
      where: {
        pollId: +pollId,
      },
    });
    return data ? data.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_WEB_POLL_BY_ID',
      statusCode: 400,
    });
  }
};

export const stopPoll = async (pollId) => {
  try {
    await WebPoll.update(
      {
        isActive: false,
        stopTimeStamp: new Date().getTime(),
      },
      {
        where: {
          pollId: +pollId,
        },
      }
    );

    const updatedPoll = await WebPoll.findOne({
      where: {
        pollId: +pollId,
      },
    });

    if (!updatedPoll) {
      throw new BallotError({
        message: `Web Poll with ID ${pollId} not found`,
        id: 'STOP_DDB_POLL',
        statusCode: 404,
      });
    }

    return {
      Attributes: updatedPoll.get({ plain: true }),
    };
  } catch (e) {
    throw new BallotError({ message: e, id: 'STOP_DDB_POLL', statusCode: 400 });
  }
};

export const setPollStreamStart = async (pollId) => {
  try {
    await WebPoll.update(
      {
        streamingStart: new Date().getTime(),
      },
      {
        where: {
          pollId: +pollId,
        },
      }
    );

    const updatedPoll = await WebPoll.findOne({
      where: {
        pollId: +pollId,
      },
    });

    if (!updatedPoll) {
      throw new BallotError({
        message: `Web Poll with ID ${pollId} not found`,
        id: 'SET_POLL_STREAM_START',
        statusCode: 404,
      });
    }

    return {
      Attributes: updatedPoll.get({ plain: true }),
    };
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SET_POLL_STREAM_START',
      statusCode: 500,
    });
  }
};
