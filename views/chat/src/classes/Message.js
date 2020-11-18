export default class Message {
  constructor({ id, text, sender, attachment, channelId }) {
    this.id = id;
    this.text = text;
    this.attachment = attachment;
    this.channelId = channelId;
    this.sender = sender;
  }
}