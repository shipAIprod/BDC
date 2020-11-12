export default class Message {
  constructor({ id, text, channelId, sender }) {
    this.id = id;
    this.text = text;
    this.channelId = channelId;
    this.sender = sender;
  }
}