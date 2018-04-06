var PollUI = (function($, links, PollS, TokenM, request) {
  'use strict';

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
    if(tokens.link || !tokens.session) {
      $('.presentation-side-buttons .btn-poll-controls').hide();
      $('.presentation-side-buttons .second-distancer').hide();
    } else {
      $('.presentation-side-buttons .btn-poll-edit').attr('href', links.editPoll + PollS.id());
      $('.presentation-side-buttons .btn-poll-new').attr('href', links.createPoll);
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

  function setupListeners() {
    $('.btn-startpoll').on('click', function(e) {
      e.preventDefault();
      PollS.toggleActive(function(err) {
        if(err) {
          // TODO: Let user know
        }
      });
    });

    $('.btn-prev').on('click', function(e) {
      e.preventDefault();
      PollS.loadPrevious();
    });

    $('.btn-next').on('click', function(e) {
      e.preventDefault();
      PollS.loadNext();
    });

    $('.btn-poll-reset').on('click', function(e) {
      e.preventDefault();
      if(confirm('Are you sure you want to reset poll votes?')) {
        PollS.reset(function() {
          // TODO: Tell user something bad happened
        });
      };
    });
  }

  function onPollUpdate() {
    var mediumsEnabled = PollS.mediumState();
    mediumsEnabled.sms ? $('.vote-by-sms').show() : $('.vote-by-sms').hide();
    mediumsEnabled.web ? $('.vote-by-web').show() : $('.vote-by-web').hide();
    !mediumsEnabled.sms || !mediumsEnabled.web ? $('.presentation__vote .delimit').hide() : $('.presentation__vote .delimit').show();
    // TODO: Need to limit max length
    $('.presentation__title h1').text(PollS.question());
    $('.presentation-side-buttons .btn-poll-edit').attr('href', links.editPoll + PollS.id());
    setEnablePollButtonState(PollS.active());
  }

  return {
    init: initialize
  };
})(jQuery, presentationPageURLs, PollStore, TokenManager, SecureRequest);