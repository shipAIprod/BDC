import MediumToken from '../../models/medium_token';
import request from 'request';

const fbId = 1;
const fbURL = 'https://graph.facebook.com/v2.8/';
const pageLimit = 5;

const getFBPpages = (userId, callback) => {
  MediumToken.findOne({ where: { userId, mediumId: fbId } })
    .then((mediumToken) => {
      if (mediumToken && mediumToken.token) {
        let url = `${fbURL}me/accounts?`;
        url += `limit=100&access_token=${mediumToken.token}`;

        request(url, (error, response, body) => {
          const respBody = response && response.body && JSON.parse(response.body);
          error && console.log('Failed getFBPpages FB pages request', error);
          let result = [];
          if (respBody && respBody.data && respBody.data.length) {
            let item;
            for (let i = 0; i < respBody.data.length; i++) {
              item = respBody.data[i];
              if (items.tasks &&
                  items.tasks.length &&
                  (item.tasks.indexOf('CREATE_CONTENT') !== -1 ||
                   item.tasks.indexOf('ADVERTISE') !== -1)) {
                result.push({
                  name: item.name,
                  id: item.id,
                });
              }
            }
          }
          callback(result);
        });
      } else {
        callback([]);
      }
    })
    .catch((err) => {
      console.log('Failed getFBPpages mediumToken', err);
      callback([]);
    });
};

const getMediaPollsFromPosts = (posts) => {
  const mediaPolls = [];
  for (let i = 0; i < posts.length; i++) {
    if (posts[i].attachments &&
        posts[i].attachments.data &&
        posts[i].attachments.data[0] &&
        ['media_question', 'visual_poll'].indexOf(posts[i].attachments.data[0].type) !== -1 &&
        posts[i].attachments.data[0].target &&
        posts[i].attachments.data[0].target.id) {
      mediaPolls.push({
        message: posts[i].message,
        id: posts[i].attachments.data[0].target.id,
      });
    }
  }
  return mediaPolls;
};

const aggregatePosts = (queryURL, callback, page = 1) => {
  request(queryURL, (error, response, body) => {
    let result = [];
    let respBody;

    error && console.log('Failed aggregatePosts FB posts request', error);
    if (!body) {
      return callback(result);
    }
    try {
      respBody = JSON.parse(body);
    } catch (e) {
      return callback(result);
    }

    if (!respBody || (!respBody.posts && !respBody.data)) {
      return callback(result);
    }
    if(respBody.posts) {
      respBody = respBody.posts;
    }
    if(!respBody.data || !respBody.data.length) {
      return callback(result);
    }

    result = getMediaPollsFromPosts(respBody.data);

    if (respBody.paging &&
        respBody.paging.next &&
        respBody.paging.next.length &&
        page !== pageLimit) {
      aggregatePosts(respBody.paging.next, (newResult) => {
        callback(result.concat(newResult));
      }, page + 1);
    } else {
      callback(result);
    }
  });
};

const getPostsOfPage = (userId, pageId, callback) => {
  MediumToken.findOne({ where: { userId, mediumId: fbId } })
    .then((mediumToken) => {
      if (!mediumToken.token) {
        return callback([]);
      }

      aggregatePosts(`${fbURL + pageId}?fields=posts{message,attachments{type,target{id}}}&access_token=${mediumToken.token}`, (posts) => {
        callback(posts);
      });
    })
    .catch(err => callback([]));
};

export default {
  get: getFBPpages,
  getPosts: getPostsOfPage,
};
