import request from 'request';
import getAccessToken from '../user/getAccessToken';
const fbId = 1;

let createHashtagPost = (userId, data, callback) => {
  let message = data.question + '? To vote, leave a comment here with a hashtag: ';

  if (data.options && data.options.length) {
    let option;
    for (let i in data.options) {
      option = data.options[i];
      message += '%23' + encodeURI(option.hashtag + ' for ' + option.text + ', ');
    }
  }

  createPostInFB (userId, message, data.FB.page, callback);
};

function createReactionPost () {

}

function createPostInFB (userId, message, fbPageId, callback) {
  getAccessToken(userId, fbId, (err, accessToken) => {
    if(err) {
      console.log("User doesn't have an access token fro facebook");
      callback(true);
    }

    message = encodeURI(message);

    let $url = "https://graph.facebook.com/v2.5/" + fbPageId + "/feed";

    let postUrl = $url + "?message=" + message +
      "&method=post&access_token=" + accessToken;
    console.log("$post_question_url", postUrl);
    request(postUrl, (error, response, body) => {
      let respBody = response && response.body && JSON.parse(response.body);
      if (respBody && respBody.error) {
        console.log("respBody.error.message", respBody.error.message);
        callback(true);
      } else {
        callback(false);
      }
    });
  });
}

export default {
  createHashtagPost,
  createReactionPost
};
