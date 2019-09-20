var PostMessage = (function(urls) {

  function sendPostMessage(message, targetOrigin) {
    window.parent && window.parent.postMessage(JSON.stringify(message), targetOrigin);
  }

  function sendEmbedLink(link, targetOrigin) {
    sendPostMessage({'embedLink': urls.serverOrigin + link}, targetOrigin);
  }

  return {
    sendPostMessage: sendPostMessage,
    sendEmbedLink: sendEmbedLink
  }
})(urls);
