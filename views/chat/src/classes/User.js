export default class User {
  constructor({ uuid, name = '', email, avatar, active = false }) {
    this.uuid = uuid;
    this.name = name;
    this.email = email;
    this.avatar = avatar;
    this.active = active;
    this.channelId = null;
  }
}