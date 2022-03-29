$(document).ready(function(e) {
  amplitude.getInstance().logEvent('Digital Joy signup page view');
  //-- Add Pageloaded class
  setTimeout(function() {
    $('body').addClass('pageloaded');
  }, 800);

  //-- Animate in object
  var animobjects = $('.animatedin').length;
  var currobj = 0;

  if (animobjects != 0) {

    $('.animatedin').each(function() {
      var obj = $(this);

      //      console.log(.3 * currobj);

      setTimeout(function() {
        obj.addClass('in');

        setTimeout(function() {
          obj.addClass('stop');
        }, 300)

      }, 80 * currobj);

      currobj += 1;
    });
  }

  //-- Nice Switch button
  if ($('input[type="checkbox"].switch').length != 0) {
    $('input[type="checkbox"].switch').checkbox({
      toggle: true
    });
  };

  //-- Switch Plan type
  var planOnePricing = ['9', '29', '79', '199', '399'];
  var planEduPricing = ['6', '20', '55', '139', '279'];

  $('.switch--plan').on('change', function() {

    $('.plans__onetime').toggleClass('active');
    $('.plans__edu').toggleClass('active');

    var pricing = $('.plans--switchable .plan__price .val');

    if ($('.plans__onetime').hasClass('active')) {
      $(planOnePricing).each(function(index, value) {
        $(pricing[index]).text(value);
      });
    } else {
      $(planEduPricing).each(function(index, value) {
        $(pricing[index]).text(value);
      });
    }
  });

  //-- Datepicker
  if ($('.form--date').length != 0) {
    const dateToday = new Date();
    $('.form--date').datepicker({
      disableTouchKeyboard: true,
      autoclose: true,
      startDate: "today"
    });
    $('.form--date').datepicker('setDate', dateToday);
  }

  //-- Login form selection
  $('.btn-forgotpass').on('click', function(e) {
    e.preventDefault();
    $('.form-login').fadeOut(function() {
      $('.form-resetpass').fadeIn();
    });
  });

  $('.btn-backlogin').on('click', function(e) {
    e.preventDefault();
    $('.form-resetpass').fadeOut(function() {
      $('.form-login').fadeIn();
    });
  });

  //-- Item (Number) selection
  $('.list-items').each(function() {

    var list = $(this);
    var listlinks = list.find('a');

    listlinks.on('click', function(e) {
      e.preventDefault();

      listlinks.removeClass('active');
      $(this).addClass('active');
    });
  });

  //-- Animated form labels
  if ($('.form-group--animated').length != 0) {
    $('.form-group--animated .from-control').phAnim();
  }

  //-- Show / Hide Password
  $('.btn-showhidepassword').on('click', function(e) {
    e.preventDefault();

    var passinput = $(this).parents('.form-group').find('.form-password');
    passinput.togglePassword();

    if ($(this).text() == "Show") {
      $(this).text('Hide');
    } else {
      $(this).text('Show');
    }
  });

  //-- Onboarding Steps
  var steps;
  if ($('.onboarding').length != 0) {
    $('.onboarding__steps').owlCarousel({
      singleItem: true,
      pagination: true,
      autoHeight: false,
      mouseDrag: false,
      touchDrag: false,
      rewindNav: false,
      slideSpeed: 800,
      afterAction: nextstep,
      afterInit: showItems
    });

    steps = $('.onboarding__steps').data('owlCarousel');

    $('.onboarding__foot .btn-next').on('click', function() {
      steps.next();
    });

    $('.onboarding__foot .btn-prev').on('click', function() {
      steps.prev();
    });

    //-- Show items after initialization
    function showItems() {
      $('.onboarding__steps').addClass('onboarding-active');
    }

    //-- Update steps widget
    function nextstep() {
      var currentstep = this.owl.currentItem;
      $('.list-steps li:eq(1), .list-steps li:eq(2), .list-steps li:eq(3)').removeClass('active');

      for (var a = 0; a < currentstep; a++) {
        $('.list-steps li:eq(' + (a + 1) + ')').addClass('active');
      }
    }

    //-- Updating slider height
    setInterval(function() {
      $('.onboarding__steps').data('owlCarousel').updateVars();
    }, 500);
  }

  if ($('.form-int').length !== 0) {
    $('.form-int').intlTelInput({
      preferredCountries: ['us', 'ca'],
      onlyCountries: ['us', 'ca', 'gb'],
      //onlyCountries: ['at', 'au', 'be', 'br', 'ca', 'ch', 'cz', 'de', 'fr', 'hk', 'hu', 'es', 'gb', 'ie', 'il', 'it', 'lv', 'lt', 'my', 'mx', 'nl', 'no', 'ph', 'po', 'pt', 'pr', 'sg', 'kr', 'sp', 'se', 'sw', 'tw', 'us'],
      separateDialCode: true
    });
  }
});
