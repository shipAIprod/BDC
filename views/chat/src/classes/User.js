export default class User {
  constructor({ uuid, name = '', email, avatar, externalId = null, active = false, sponsor = false }) {
    this.uuid = uuid;
    this.name = name;
    this.email = email;
    this.avatar = avatar;
    this.sponsor = sponsor;
    this.externalId = externalId;
    this.active = active;
    this.channelId = null;
  }
}