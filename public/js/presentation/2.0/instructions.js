var Instructions = (function() {

  function initialize() {
    setupListeners();
  }

  function setupListeners() {
    $('.switch--instructions').on('change', function() {
      /*
      var switchitem = $(this).parents('.fs-checkbox');
      var currenttype = $('.btn-group-charttype a.active').attr('data-chart');

      if (switchitem.hasClass('fs-checkbox-checked')) {
        $('.presentationchart--line, .presentationchart--column, .presentationchart--pie, .pielegend, .column-votes').fadeOut(200, function() {
          $('.presentationchart--instructions').fadeIn(200);
        });

        $('.btn-group-charttype, .nav-tabs-chart').fadeOut(200);
      } else {
        $('.presentationchart--instructions').fadeOut(200, function() {
          $(currenttype).fadeIn();
          $('.btn-group-charttype, .nav-tabs-chart').fadeIn(200);
          if (currenttype === '.presentationchart--column') {
            $('.column-votes').fadeIn(200);
          }
          if (currenttype === '.presentationchart--pie') {
            $('.pielegend').fadeIn(200);
          }
        });
      }
      */
    });
  }

  return {
    init: initialize
  };
})();