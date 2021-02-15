import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';

// @todo: Need to replace userId with eventId (in event_streams) when we get to 1 user -> n events
const Stream = database.define('stream', {
  channelArn: {
    type: Sequelize.STRING,
    allowNull: false
  }
}, {
  timestamps: true
});

User.belongsToMany(Stream, {
  through: 'event_streams'
});
Stream.belongsToMany(User, {
  through: 'event_streams'
});

export default Stream;
