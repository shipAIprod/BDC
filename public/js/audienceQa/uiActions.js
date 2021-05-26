'use strict';

const uiActions = (function($) {
  const $questionInput = $('.form-question');
  const $questionForm = $('.form-ask');
  const $nameInput = $('.form-name');
  const maxCharacterCount = 350;

  function showStayTuned() {
    $('section .grid-body, section footer').hide();
    $('body').addClass('audience-qa-disabled');
    $('.no-active-audience-qa').animate({ 'bottom': '0%' }, 500, 'easeOutBounce');
  }

  function hideStayTuned() {
    $('section .grid-body, section footer').show();
    $('body').removeClass('audience-qa-disabled');
    $('.no-active-audience-qa').animate({ 'bottom': '120%' }, 500, 'easeInBack');
  }

  function openQuestionInput() {
    $('.form-group-q, .form-group-submit').slideDown(400, function() {
      $questionInput.focus();
    });
  }

  function closeQuestionInput() {
    $('.form-group-q, .form-group-submit').slideUp(250, function() {
      const userName = $nameInput.val();
      if (userName !== '') {
        $('.dropdown-user-name, .dropdown-user-name-input').text(userName);
        $('.logged-user .avatar').text(userName[0]);
        $questionForm.addClass('form-ask-withname');
      }
      $questionInput.val('');
      $questionInput.trigger('keyup');
    });
  }

  function updateCharactersLeft(e) {
    const message = $(this).val();
    const count = message.length;
    if (count > maxCharacterCount) {
      $(this).val(message.slice(0, maxCharacterCount));
    } else {
      $('.form-ask-count').text(maxCharacterCount - count);
    }
  }

  function setUserName(userName, disable) {
    $('.dropdown-user-name, .dropdown-user-name-input').text(userName);
    $nameInput.val(userName);
    $('.logged-user .avatar').text(userName[0]);
    $questionForm.addClass('form-ask-withname');
    disable && $('.dropdown-name .dropdown-toggle').prop('disabled', true);
    disable && $('.dropdown-name .dropdown-menu').removeClass('show');
  }

  function initHeader() {
    var header = getParameterByName('h');
    if (Number(header) === 1) {
      $('.grid-head').show();
    } else {
      $('.grid-head').hide();
    }
  }

  function initTheme() {
    var group = getParameterByName('group');
    if (group) {
      if (group === 'cryms') {
        $('#myq-tab').addClass('active');
        $('#myq').addClass('active show');
      }
      if (group === 'rave') {
        $('.nav-tabs').addClass('rave-tabs');
      } else {
        $('body').addClass('style-' + group);
      }
    }
  }

  function initName() {
    var name = getParameterByName('name');
    if (name) {
      setUserName(name, true);
    }
  }

  function getActiveTab() {
    const $activeTab = $('#answerTab a.active');
    return $activeTab.data('tabName');
  }

  function showFirstTab() {
    $('.nav-tabs a:first').tab('show');
  }

  function getAuthorEmail() {
    return getParameterByName('email');
  }

  function removeAnswerBlank($tab) {
    $tab.parent('.tab-pane').removeClass('answers-blank');
    $tab.find('.answer').remove();
  }

  function addAnswerBlank($tab) {
    $tab.find('.answer').remove();
    $tab.parent('.tab-pane').addClass('answers-blank');
  }

  $('.form-ask-fake').length && $('.form-ask-fake').on('click', function(e) {
    e.preventDefault();
    openQuestionInput();
  });

  $questionInput.on('keyup', throttle(updateCharactersLeft, 300));

  $('#modal-editq').on('shown.bs.modal', function (e) {
    $('.form-editq').focus();
  });

  $('.btn-ask').on('click', function(e) {
    e.preventDefault();
    $questionForm.submit();
  });

  $('.btn-editname').on('click', function(e) {
    e.preventDefault();
    const userName = $('.dropdown-user-name').text();
    $questionForm.removeClass('form-ask-withname');
    $nameInput.val(userName).focus();
  });

  $('.btn-deleteanswer').on('click', function(e) {
    e.preventDefault();
    const answer = $(this).parents('.answer');
    answer.slideUp(200, function() {
      answer.remove();
    });
  });

  $('.btn-editanswer').on('click', function(e) {
    e.preventDefault();
    const answerCopy = $(this).parents('.answer').find('.answer-copy').text();
    $('.form-editq').val( $.trim(answerCopy) );
  });

  return {
    showStayTuned: showStayTuned,
    hideStayTuned: hideStayTuned,
    closeQuestionInput: closeQuestionInput,
    setUserName: setUserName,
    initHeader: initHeader,
    initTheme: initTheme,
    initName: initName,
    getActiveTab: getActiveTab,
    getAuthorEmail: getAuthorEmail,
    removeAnswerBlank: removeAnswerBlank,
    addAnswerBlank: addAnswerBlank,
    showFirstTab: showFirstTab
  }
})(jQuery);
