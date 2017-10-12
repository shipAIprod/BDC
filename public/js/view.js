var View = (function() {
  var noActivePoll = false,
      showingResults = false;

  function backgroundUpdate() {
    var backgroundBasePath = 'https://static.excitem.com';
    $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + pollInfo.poll_setting.WEBBackgroundURI + ')' });
  }

  function init() {
    if (!pollInfo.captchaEnabled) {
      $('#captcha').remove();
    }
    //-- Fast click for mobile devices
    FastClick.attach(document.body);
  }

  function animateQuestions() {
    // Show bars one after another
    $('.vote').each(function(index) {
      var currentitem = $(this);
      setTimeout(function() {
        currentitem.addClass('active');
      }, 300 * index);
    });
  }

  function initNoActivePoll() {
    $('body').append($('<div class="noActivePoll default"><span class="stayTuned">' + ($('.templates .no-active-poll').val() || "Please Stay Tuned ...") + '</span></div>'));
  }

  function showNoActivePoll() {
    if (noActivePoll) return;
    noActivePoll = true;
    showNoActiveScreen();
  }

  function hideNoActivePoll() {
    if (!noActivePoll) return;
    noActivePoll = false;
    hideNoActiveScreen();
  }

  function showNoActiveScreen() {
    if (!$('.noActivePoll').length) {
      initNoActivePoll();
    }

    $('.noActivePoll').animate({ 'bottom': '0%' }, 500, 'easeOutBounce');
  }

  function hideNoActiveScreen() {
    $('.noActivePoll').animate({ 'bottom': '120%' }, 500, 'easeInBack');
  }

  function showResults() {
    showingResults = true;
  }

  function hideResults() {
    showingResults = false;
  }

  function isResultsView() {
    return showingResults;
  }

  function isActive() {
    return !noActivePoll;
  }

  return {
    isIE11: !!window.MSInputMethodContext && !!document.documentMode,
    setBackground: backgroundUpdate,
    setActive: hideNoActivePoll,
    setInactive: showNoActivePoll,
    isActive: isActive,
    showingResults: isResultsView,
    showResults: showResults,
    hideResults: hideResults,
    init: init
  };
})();
