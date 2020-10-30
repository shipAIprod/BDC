export default class Channel {
  constructor({ id, name, type }) {
    this.id = id;
    this.name = name;
    this.type = type;
    this.init = false;
    this.messages = [];
  }
}