var PostMessage = (function(urls) {

  function send(message, targetOrigin) {
    window.parent && window.parent.postMessage(JSON.stringify(message), targetOrigin);
  }

  function sendEmbedLink(link, targetOrigin) {
    send({'embedLink': urls.serverOrigin + link}, targetOrigin);
  }

  return {
    send: send,
    sendEmbedLink: sendEmbedLink
  }
})(urls);
