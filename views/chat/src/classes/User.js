export default class User {
  constructor({ uuid, name }) {
    this.uuid = uuid;
    this.name = name;
    this.active = false;
    this.channel = [];
  }
}