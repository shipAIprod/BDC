var PollUI = (function($, linkOptions, links, PollS, uiNotification, TokenM, request) {
  'use strict';
  var authenticationMethod = '';

  function initialize() {
    setupListeners();
    PollS.register([{
      name: 'change',
      callback: onPollUpdate
    },
    {
      name: 'newActive',
      callback: onPollUpdate
    }]);
    var tokens = TokenM.get();
    if(tokens.link.length) {
      $('.presentation-side-buttons .btn-poll-controls').hide();
      $('.presentation-side-buttons .second-distancer').hide();
      $('.presentation__ctrlfooter.embed').show();
      $('body').addClass('presentationmode--embed');
      authenticationMethod = 'link';
    } else if(tokens.session.length) {
      $('.presentation-side-buttons .btn-poll-edit').attr('href', links.editPoll + PollS.id());
      $('.presentation-side-buttons .btn-poll-new').attr('href', links.createPoll);
      $('.presentation__ctrlfooter.regular').show();
      authenticationMethod = 'session';
    } else {
      uiNotification.new('Failed to load page, please log in');
    }
    if(!linkOptions.canStartStopPolls) {
      $('.btn-startpoll').addClass('disabled');
    }

    if (googleSlidesReady()) {
      PostMessage.send({'enable': true, href: location.href}, 'https://docs.google.com');
    }
  }

  function setEnablePollButtonState(activeState) {
    if (activeState) {
      $('.btn-startpoll').addClass('alternatestate');
      $('body').removeClass('pollstopped');
    } else {
      $('.btn-startpoll').removeClass('alternatestate');
      $('body').addClass('pollstopped');
    }
  }

  function errorMessageCTAString() {
    var errorMessage = ' ';
    if(authenticationMethod === 'link') {
      errorMessage += 'Your Powerpoint Embed link may have expired.';
    } else if(authenticationMethod === 'session') {
      errorMessage += 'Your session may have expired, please try signing in again.';
    }
    return errorMessage;
  }

  function setupListeners() {
    $('.btn-startpoll').on('click', function(e) {
      e.preventDefault();
      if($(this).hasClass('disabled')) return;
      PollS.toggleActive(function(err) {
        if(err) {
          uiNotification.new('Failed to change poll active state.' + errorMessageCTAString());
        }
      });
    });

    $('.btn-prev').on('click', function(e) {
      e.preventDefault();
      PollS.loadPrevious(function(err) {
        if (!err) {
          googleSlidesReady() && PostMessage.send({
            'enable': true,
            href: urls.serverOrigin + urls.presentation + '?id=' + PollS.id()
          }, 'https://docs.google.com');
        } else {
          var errorMessage = '';
          var options = {};
          if (err && err.status === 404) {
            errorMessage = 'There are no earlier polls.';
            options.type = 'warning';
            options.timeout = true;
          } else {
            errorMessage = 'Failed to load previous poll.' + errorMessageCTAString();
          }
          uiNotification.new(errorMessage, options);
        }
      });
    });

    $('.btn-next').on('click', function(e) {
      e.preventDefault();
      PollS.loadNext(function(err) {
        if (!err) {
          googleSlidesReady() && PostMessage.send({
            'enable': true,
            href: urls.serverOrigin + urls.presentation + '?id=' + PollS.id()
          }, 'https://docs.google.com');
        } else {
          var errorMessage = '';
          var options = {};
          if (err && err.status === 404) {
            errorMessage = 'There are no later polls.';
            options.type = 'warning';
            options.timeout = true;
          } else {
            errorMessage = 'Failed to load next poll.' + errorMessageCTAString();
          }
          uiNotification.new(errorMessage, options);
        }
      });
    });

    $('.btn-poll-reset').on('click', function(e) {
      e.preventDefault();
      $('.confirmation').addClass('confirmation--visible');
    });

    $('.btn-cancelconfirmation').on('click', function(e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
    });

    $('.btn-reset-confirmation').on('click', function(e) {
      e.preventDefault();
      $('.confirmation').removeClass('confirmation--visible');
      resetPoll();
    });
  }

  function resetPoll() {
    PollS.reset(function(err) {
      err && uiNotification.new('Failed to reset poll votes.' + errorMessageCTAString());
    });
  }

  function onPollUpdate() {
    // TODO: Need to limit max length
    $('.presentation__title h1').text(PollS.question());
    $('.presentation-side-buttons .btn-poll-edit').attr('href', links.editPoll + PollS.id());
    setEnablePollButtonState(PollS.active());
  }

  return {
    init: initialize
  };
})(jQuery, options, templateLinks, PollStore, UiNotification, TokenManager, SecureRequest);
