export default class Channel {
  constructor({ id, name, type }) {
    this.id = id;
    this.name = name;
    this.type = type;
    this.init = false;
    this.notificationCount = 0;
    this.messages = [];
    this.typingUsers = [];
  }
}