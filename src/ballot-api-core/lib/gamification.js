const ddb = require('./ddb');
const BallotError = require('./BallotError');
const voterLib = require('./voter');

const getRandomVoter = (voters) => {
  const randomNumber = Math.floor(Math.random() * voters.length);
  return voters[randomNumber];
};

const getRandomVoterByPoints = (voters) => {
  let totalPoints = 0;
  let i = 0;
  for (i = 0; i < voters.length; ++i) {
    totalPoints += voters[i].points;
  }
  let randomNumber = Math.round(Math.random() * (totalPoints - 1));
  for (i = 0; i < voters.length; ++i) {
    if (randomNumber - voters[i].points > 0) {
      randomNumber -= voters[i].points;
    } else {
      return voters[i];
    }
  }
};

const getWinner = ({ voters, strategy, dateStart }) => {
  try {
    if (!voters.length) return null;
    let winner = {};
    const filteredVoters = voters.filter(({ lastUpdated }) =>
      dateStart <= new Date(lastUpdated)
    );
    if (!filteredVoters.length) return null;
    if (filteredVoters.length === 1) {
      winner = filteredVoters[0];
    } else {
      if (strategy === 'random') {
        winner = getRandomVoter(filteredVoters);
      } else if (strategy === 'points') {
        winner = getRandomVoterByPoints(filteredVoters);
      } else {
        return null;
      }
    }
    return winner;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_WINNER',
      statusCode: 500
    });
  }
};

module.exports = {
  getWinner
};
