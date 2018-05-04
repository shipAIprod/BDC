export default {
  ddb_poll_not_removed: {
    status: 400,
    message: 'Data was not removed from DDB'
  },
  poll_settings_not_updated: {
    status: 400,
    message: 'Poll settings is not updated'
  },
  prev_poll_not_deactivated: {
    status: 400,
    message: 'Previous poll is not deactivated'
  },
  fb_poll_not_created: {
    status: 400,
    message: 'Failed to create FB poll'
  },
  RDS_poll_not_inserted: {
    status: 400,
    message: 'Failed to insert poll'
  },
  RDS_question_not_inserted: {
    status: 400,
    message: 'Failed to insert question'
  },
  RDS_options_not_inserted: {
    status: 400,
    message: 'Failed to insert options'
  },
  RDS_correct_option_update: {
    status: 400,
    message: 'Failed to get options'
  },
  DDB_error: {
    status: 400,
    message: 'Failed to update DDB'
  },
  no_source_selected: {
    status: 400,
    message: 'Missing parameter: you should choose at least one source'
  }
};
