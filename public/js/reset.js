(function($) {
  FastClick.attach(document.body);
  $('body').addClass('start');

  $('.reset-pass-field').on('click', function () {
    hideErrorMessage();
    const password = $('.password').val();
    if (!password) {
      return showErrorMessage('Please provide a new password.');
    }

    showHideLoader();
    $.ajax({
      url: resetPasswordLink,
      type: 'PUT',
      data: {
        password: password,
        resetCode: resetCode,
      },
      success: function(data) {
        if(data && data.errorMessage) {
          return showErrorMessage(data.errorMessage);
        }
        $('.form').text('The password was reset, returning to login..');
        setTimeout(function() {
          window.location.href = loginLink;
        }, 3000);
      },
      error: function(err) {
        console.log('error', err);
      },
      complete: function() {
        showHideLoader(false);
      }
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
