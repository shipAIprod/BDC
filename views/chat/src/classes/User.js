export default class User {
  constructor({ uuid, name = '', active = false }) {
    this.uuid = uuid;
    this.name = name;
    this.active = active;
    this.channelId = null;
    this.channel = {};
  }
}