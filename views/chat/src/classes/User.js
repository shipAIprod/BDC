import Channel from '@/classes/Channel';

export default class User {
  constructor({ uuid, name = '', active = false }) {
    this.uuid = uuid;
    this.name = name;
    this.active = active;
    this.channel = new Channel({
      id: this.uuid
    });
  }
}