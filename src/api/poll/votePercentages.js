import BallotError from '../../lib/errors/BallotError';
import * as analyticsLib from '../../lib/analytics';
import * as votePercentagesLib from '../../lib/votePercentages';

export const calcVotePercentages = (votes, getSum) => {
  const options = votePercentagesLib.collectAnswers(votes);
  const percentages = votePercentagesLib.getPercentList(options);
  const response = {
    percentages
  };
  if (getSum) {
    response.total = votePercentagesLib.sumVoteCount(options);
  }
  return response;
};

export const getVotePercentages = async (req, res, next) => {
  const ERROR_ID = 'GET_VOTE_PERCENTAGES';
  try {
    const { id, sum } = req.query;
    if (!id || isNaN(+id)) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Missing parameter',
        statusCode: 400
      });
    }

    const getSum = typeof sum !== 'undefined' && sum === 'true';
    const data = await analyticsLib.getResults(+id);

    let response = calcVotePercentages(data.Item, getSum);
    if (!getSum) {
      response = response.percentages;
    }

    res.json(response);
  } catch (err) {
    next(err);
  }
};
