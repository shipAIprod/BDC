var PollUI = (function($, PollS, uiSelectors) {
  'use strict';

  function initialize() {
    PollS.register([{
      name: 'change',
      callback: onPollUpdate
    },
    {
      name: 'newActive',
      callback: onPollUpdate
    }]);

    initHeader();
  }

  function onPollUpdate() {
    $(uiSelectors.question).text(PollS.question());
    var backgroundURL = PollS.background();
    if(backgroundURL) {
      $(uiSelectors.backgroundImage).css({'background-image': 'url(' + backgroundURL + ')'});
      $('body').addClass('event-response-withimage');
    } else {
      $('body').removeClass('event-response-withimage');
    }
    $('body').removeClass('hidden');
  }

  function showHeader() {
    $('.header-template').show();
    $('body').addClass('has-header');
  }

  function hideHeader() {
    $('.header-template').hide();
    $('body').removeClass('has-header');
  }

  function initHeader() {
    var header = getParameterByName('h');
    $('.go-to-audienceQa').attr('href', audienceQaLink + '?' + activeLinkParams);
    Number(header) === 1 && audienceQaEnabled
      ? showHeader()
      : hideHeader();
  }

  function showHeader() {
    $('.header-template').show();
    $('body').addClass('has-header');
  }

  function hideHeader() {
    $('.header-template').hide();
    $('body').removeClass('has-header');
  }

  function initHeader() {
    var header = getParameterByName('h');
    $('.go-to-audienceQa').attr('href', audienceQaLink + '?' + activeLinkParams);
    Number(header) === 1 && audienceQaEnabled
      ? showHeader()
      : hideHeader();
  }

  return {
    init: initialize
  };

})(jQuery, PollStore, UIElements);