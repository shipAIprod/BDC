var PollUI = (function($, links, PollS, TokenM, request) {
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
    if(tokens.link) {
      $('.presentation-side-buttons .btn-poll-controls').hide();
      $('.presentation-side-buttons .second-distancer').hide();
      $('.presentation__ctrlfooter.embed').show();
      $('body').addClass('presentationmode--embed');
      authenticationMethod = 'link';
    } else if(tokens.session) {
      $('.presentation-side-buttons .btn-poll-edit').attr('href', links.editPoll + PollS.id());
      $('.presentation-side-buttons .btn-poll-new').attr('href', links.createPoll);
      $('.presentation__ctrlfooter.regular').show();
      authenticationMethod = 'session';
    } else {
      notifyUser('Failed to load page, please log in');
    }
  }

  function setEnablePollButtonState(activeState) {
    if(activeState) {
      $('.btn-startpoll').addClass('alternatestate');
      $('body').addClass('pollstopped');
    } else {
      $('.btn-startpoll').removeClass('alternatestate');
      $('body').removeClass('pollstopped');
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
      PollS.toggleActive(function(err) {
        if(err) {
          notifyUser('Failed to change poll active state.' + errorMessageCTAString());
        }
      });
    });

    $('.btn-prev').on('click', function(e) {
      e.preventDefault();
      PollS.loadPrevious(function(err) {
        if(!err) return;
        var errorMessage = '';
        if(err && err.status === 404) {
          errorMessage = 'There are no earlier polls.';
        } else {
          errorMessage = 'Failed to load previous poll.' + errorMessageCTAString();
        }
        notifyUser(errorMessage, true);
      });
    });

    $('.btn-next').on('click', function(e) {
      e.preventDefault();
      PollS.loadNext(function(err) {
        if(!err) return;
        var errorMessage = '';
        if(err && err.status === 404) {
          errorMessage = 'There are no later polls.';
        } else {
          errorMessage = 'Failed to load next poll.' + errorMessageCTAString();
        }
        notifyUser(errorMessage, true);
      });
    });

    $('.btn-poll-reset').on('click', function(e) {
      e.preventDefault();
      if(confirm('Are you sure you want to reset poll votes?')) {
        PollS.reset(function(err) {
          err && notifyUser('Failed to reset poll votes.' + errorMessageCTAString());
        });
      }
    });
  }

  function notifyUser(errorMessage, timeout) {
    var options = {
      type: 'error',
      theme: 'relax',
      text: errorMessage
    };
    if(timeout) {
      options.timeout = 5000;
    }
    new Noty(options).show();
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
})(jQuery, presentationPageURLs, PollStore, TokenManager, SecureRequest);