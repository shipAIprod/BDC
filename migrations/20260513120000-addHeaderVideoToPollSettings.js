'use strict';

// The remote migration 20260320120000-add-video-fields-to-poll-settings.js already
// added WEBHeaderVideoURL (STRING) and WEBHeaderMediaType to poll_settings.
// This migration is intentionally a no-op to preserve migration sequence.
module.exports = {
  up: async () => {},
  down: async () => {}
};
