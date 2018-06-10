(function($) {
  FastClick.attach(document.body);
  $('body').addClass('start');

  $('.reset-pass-field').on('click', function () {
    hideErrorMessage();
    var password = $('.password').val();
    if (!password) {
      return showErrorMessage('Please provide a new password.');
    }

    showHideLoader();
    gamification.resetPassword({
      password: password,
      resetCode: resetCode
    }, function(err, data) {
      if(err || (data && data.errorMessage)) {
        if(data && data.errorMessage) {
          return showErrorMessage(data.errorMessage);
        }
      }
      $('.form').text('The password was reset, returning to login..');
      setTimeout(function() {
        window.location.href = gamification.getLink('login');
      }, 3000);
      showHideLoader(false);
    });

  });

  function showErrorMessage(text) {
    $('.error-message').text(text).show();
  }

  function hideErrorMessage() {
    $('.error-message').text('').hide();
  }

  function showHideLoader(show) {
    show = typeof show === 'undefined' ? true : show;
    var operation = show ? 'fadeIn' : 'fadeOut';
    $(".loader-wrapper")[operation](250);
  }
})(jQuery);
