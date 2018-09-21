var LoginPage = (function($) {
  'use strict';

  var $emailInput = $('input[name="email"]').closest('.form-group');

  function init() {
    $('#login-user-form').submit(function(e) {
      e.preventDefault();
      if (!validateFormFields()) {
        return;
      }
      $.ajax({
        url: basePath + 'api/v1/auth/',
        data: JSON.stringify({
          email: $(e.target).find('[name=email]').val(),
          password: $(e.target).find('[name=password]').val(),
        }),
        type: 'POST',
        dataType: "json",
        contentType: "application/json; charset=utf-8",
        success: function(data) {
          if (data && data.token) {
            localStorage.setItem('token', data.token);
          }
          console.log('auth response', data);
          window.location.href = basePath + 'presentation/' + data.user.user_settings.customPresentationTemplate; //
        },
        error: function(err) {
          console.log('Failed to login', err);
          addErrorMessage($emailInput, 'Incorrect email/password, please try again');
        }
      });
    });

    if ($("[name=email]").val()) {
      $("[name=email]").siblings('label').addClass('active');
    }
  }

  function validateFormFields() {
    $('.form-group').removeClass('has-error');

    if (!$('input[name="email"]').val()) {
      addErrorMessage($emailInput, 'This field is required');
      return false;
    }

    if (!$('input[name="password"]').val()) {
      addErrorMessage($('input[name="password"]').closest('.form-group'), 'This field is required');
      return false;
    }
    return true;
  }

  function addErrorMessage($formField, message) {
    $formField.addClass('has-error');
    $formField.find('.form__error').text(message);
  }

  return {
    init: init
  };

})(jQuery);
