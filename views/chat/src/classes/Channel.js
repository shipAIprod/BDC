export default class Channel {
  constructor({ id, name, description, type }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.type = type;
    this.init = false;
    this.notificationCount = 0;
    this.messages = [];
    this.typingUsers = [];
  }
}