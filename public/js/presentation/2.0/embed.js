var Embed = (function($) {

  function initialize() {
    setupClipboard();
  }

  function setupClipboard() {
    if (!$('.btn-copytoclipboard').length) return;
    var clipboard = new Clipboard('.btn-copytoclipboard');

    //-- Copy to clipboard
    $('.btn-copytoclipboard').on('click', function(e) {
      e.preventDefault();

      var message = $(this).attr('data-message');
      var $copyStatus = $('.copy-status');

      clipboard.on('success', function(e) {
        $copyStatus.find('span').text(message);
        $copyStatus.slideDown(250);
        setTimeout(function() {
          $copyStatus.slideUp(250);
        }, 2000);
        e.clearSelection();
      });
    });
  }

  return {
    init: initialize
  };
})(jQuery);