import MediumToken from '../../models/medium_token';
import request from 'request';

const fbId = 1;
const fbURL = 'https://graph.facebook.com/v2.8/';

let getFBPpages = (userId, callback) => {
  // let userId = req.user.id;
  MediumToken.findOne({where: {userId, mediumId: fbId}})
    .then(mediumToken => {
      if (mediumToken && mediumToken.token) {
        let url = fbURL + 'me/accounts?';
        url += 'access_token='+ mediumToken.token;

        request(url, (error, response, body) => {
          let respBody = response && response.body && JSON.parse(response.body);
          console.log('respBoody', respBody);

          if (respBody && respBody.data && respBody.data.length) {
            let item, result = [];
            for (let i = 0; i < respBody.data.length; i++) {
              item = respBody.data[i];
              if (item.perms && item.perms.length && item.perms.indexOf('ADMINISTER') > -1) {
                result.push({
                  name: item.name,
                  id: item.id,
                });
              }
            }
            callback(result);

          }
        });
      }
    });

};

let getPostsOfPage = (userId, pageId, callback) => {
  // let userId = req.user.id;
  // let pageId = req.query.pageId;
  MediumToken.findOne({where: {userId, mediumId: fbId}})
    .then(mediumToken => {
      if (mediumToken && mediumToken.token) {
        let url = fbURL + pageId + '?fields=posts{message,attachments{type,target{id}}}';
        url += '&access_token=' + mediumToken.token;
        console.log(url);
        request(url, (error, response, body) => {

          let respBody = response && response.body && JSON.parse(response.body);
          if (respBody && respBody.posts && respBody.posts.data && respBody.posts.data.length) {
            let result = [], item;
            for (let i = 0; i < respBody.posts.data.length; i++) {
              item = respBody.posts.data[i];
              if (item.attachments && item.attachments.data &&
                item.attachments.data[0] && item.attachments.data[0].type === "media_question" &&
                item.attachments.data[0].target && item.attachments.data[0].target.id)
              {
                result.push({
                  message: item.message,
                  id: item.attachments.data[0].target.id,
                })
              }
            }
            return callback(result);
          }
          return callback([]);
        });
      }
    });
};
export default {
  get: getFBPpages,
  getPosts: getPostsOfPage
}
