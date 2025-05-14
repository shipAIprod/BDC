import Sequelize from 'sequelize';
import database from '../lib/database.js';

// @todo: Need to replace userId with eventId (in event_streams) when we get to 1 user -> n events
const Stream = database.define('stream', {
  channelArn: {
    type: Sequelize.STRING,
    allowNull: false
  }
}, {
  timestamps: true
});

export default Stream;
