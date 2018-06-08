(function($) {
  FastClick.attach(document.body);
  $('body').addClass('start');

  $('.forgot-send-mail-field').on('click', function () {
    hideErrorMessage();
    const email = $('.email').val();
    if (!email) {
      return showErrorMessage('Please provide an email.');
    } else if (!Array.isArray(email.match(/^[a-z-0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i))) {
      return showErrorMessage('The entered email is invalid.');
    }

    showHideLoader();
    gamification.forgotPassword(email, function(err, data) {
      showHideLoader(false);
      if(err) {
        return showErrorMessage('There was an error when trying to sign you in, please try again.');
      } else if(data && data.errorMessage) {
        return showErrorMessage(data.errorMessage);
      }
      $('.form').text('Please check your email for further instructions.');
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

