'use strict';

const main = (function($, controller, events) {

  const init = function() {
    controller.init();
    events.init();
  };

  init();
})(jQuery, AudienceController, AudienceEvents);
