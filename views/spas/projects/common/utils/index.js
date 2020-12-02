/* eslint-disable */

const getQueryParam = (name, url) => {
  if (!url) url = window.location.href;
  name = name.replace(/[\[\]]/g, "\\$&");
  var regex = new RegExp("[?&#]" + name + "(=([^&#]*)|&|#|$)"),
      results = regex.exec(url);
  if (!results) return null;
  if (!results[2]) return '';
  return decodeURIComponent(results[2].replace(/\+/g, " "));
};

const pollIdQueryString = () => {
  const pollId = getQueryParam('id');
  return pollId ? `?id=${pollId}` : '';
};

const wait = (t = 0) =>
  new Promise((y) =>
    setTimeout(() =>
      y()
    , t)
  );

const token = () => {
  return localStorage.getItem('token');
};

export default {
  getQueryParam,
  pollIdQueryString,
  token,
  wait
};