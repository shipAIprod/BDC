function showErrorMessage(text) {
  $('.error-message').text(text);
  $('.error-message').show();
}

function hideErrorMessage() {
  $('.error-message').text('');
  $('.error-message').hide();
}

$(document).ready(function($) {
  FastClick.attach(document.body);
  $('body').addClass('start');
  $('.reset-pass-field').on('click', function () {
    hideErrorMessage();
    const password = $('.password').val();
    if (!password) {
      return showErrorMessage('Please provide a new password.');
    }

    $.ajax({
      url: resetPasswordLink,
      type: 'PUT',
      data: {
        password: password,
        resetCode: resetCode,
      },
      success: function(data) {
        if(data.errorMessage) {
          showErrorMessage(data.errorMessage);
        }
        $('.form').text('The password was resetted');
      },
      error: function(err) {
        console.log('error', err);
      }
    });
  });
});

