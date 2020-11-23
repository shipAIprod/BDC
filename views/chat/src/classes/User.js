export default class User {
  constructor({ uuid, name = '', email, avatar, active = false, sponsor = false }) {
    this.uuid = uuid;
    this.name = name;
    this.email = email;
    this.avatar = avatar;
    this.sponsor = sponsor;
    this.active = active;
    this.channelId = null;
  }
}