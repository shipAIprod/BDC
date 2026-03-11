import BallotError from '../../lib/BallotError';
import * as voterLib from '../../lib/voter';
import * as voterPointsLib from '../../lib/voterPoints';
import { getDisplayName } from '../../lib/displayName';


export const getAll = async (accountName, sort) => {
  try {
    // @todo investigate cache
    // let voters = await dbCacheLib.getData({
    //   cacheId: cacheKey(accountName)
    // });
    // if (!voters) {
    const [rankedVoters, voterList] = await Promise.all([
      voterPointsLib.getVotersRanked(accountName),
      voterLib.getVotersByAccountName(accountName),
    ]);

    const voterPoints = rankedVoters.reduce((pointsObj, aVoterPoints) => {
      pointsObj[aVoterPoints.voterId] = aVoterPoints;
      return pointsObj;
    }, {});
    const voters = voterList.map((voter) => {
      voter = {
        ...voter,
        ...voterPoints[voter.userId],
      };
      if (!voter.voterId) {
        voter.voterId = voter.userId;
      }
      delete voter.userId;
      if (!voter.provider) {
        voter.provider = 'email';
      }
      voter.provider = voter.provider.replace('custom-', '');
      voter.points = voter.points || 0;
      voter.optIn = voter.optIn || false;
      voter.name = getDisplayName(voter);
      return voter;
    });
    sort && voters.sort((a, b) => b.points - a.points);
    //   await dbCacheLib.addItem({
    //     cacheId: cacheKey(accountName),
    //     data: voters
    //   });
    // }
    return voters;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_GAME_VOTERS',
      statusCode: 500,
    });
  }
};
