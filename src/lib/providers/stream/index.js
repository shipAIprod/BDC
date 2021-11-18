import ivs from './ivs';
import BallotError from './../../errors/BallotError';

export const insertTimedMetaData = ({ provider = 'ivs', ...props }) => {
  switch (provider) {
    case 'ivs':
      return ivs.insertTimedMetaData(props);
    default:
      throw new BallotError({
        id: 'UNKNOWN_PROVIDER',
        message: 'Unknown provider',
        statusCode: 500
      });
  }
};
