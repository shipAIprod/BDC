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

  $('.forgot-send-mail-field').on('click', function () {
    hideErrorMessage();
    const email = $('.email').val();
    if (!email) {
      return showErrorMessage('Please provide an email.');
    } else if (!Array.isArray(email.match(/^[a-z-0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i))) {
      return showErrorMessage('The entered email is invalid.');
    }

    $.ajax({
      url: forgotPasswordLink,
      type: 'POST',
      data: {
        email: email,
        endPointName: endPointName,
      },
      success: function(data) {
        if(data && data.errorMessage) {
          return showErrorMessage(data.errorMessage);
        }
        $('.form').text('Please check your Email');
      },
      error: function(err) {
        console.log('error', err);
      }
    });
  });
});

