import amplitude from './amplitude';
import BallotError from '../../errors/BallotError';

const track = ({ provider = 'amplitude', ...props }) => {
  try {
    switch (provider) {
      case 'amplitude':
        return amplitude.logEvent(props);
      break;
      default:
        throw new Error('Unknown tracking provider');
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'TRACK_EVENT',
      statusCode: 500
    });
  }
};

export default track;