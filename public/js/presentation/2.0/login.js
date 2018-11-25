var LoginPage = (function($, request, links) {
  'use strict';

  var $emailInput = $('input[name="email"]').closest('.form-group');

  function init() {
    $('#login-user-form').submit(function(e) {
      e.preventDefault();
      if (!validateFormFields()) {
        return;
      }
      request.post({
        url: links.login,
        data: JSON.stringify({
          email: $(e.target).find('[name=email]').val(),
          password: $(e.target).find('[name=password]').val(),
        }),
        type: 'POST',
        dataType: "json",
        contentType: "application/json; charset=utf-8",
      }, function(err, data) {
        if(err || !data) {
          console.log('Failed to login', err);
          addErrorMessage($emailInput, 'Incorrect email/password, please try again');
          return;
        }
        window.location.href = links.customTemplate + '?eId=' + data.hash;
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

})(jQuery, SecureRequest, templateLinks);
