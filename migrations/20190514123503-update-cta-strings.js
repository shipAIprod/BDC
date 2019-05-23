'use strict';
const records = [
  { onAirTemplateTitle: 'instructionsListOA', ctaString: '<p class="bar-animated-text">Play @ fuse.tv/play</p>'},
  { onAirTemplateTitle: 'twoOptionsBlueLTOA', ctaString: '<p class="vote">VOTE AT 11ALIVE.COM/VOTENOW</p>'},
  { onAirTemplateTitle: 'blueCityOA', ctaString: '<p>VOTE AT 11ALIVEPOLL.COM</p>'},
  { onAirTemplateTitle: 'skyLowerThirdQuestion', ctaString: '<p>to vote go to<br><strong>play.excitem.tv</strong></p>'},
  { onAirTemplateTitle: 'skyLowerThirdResults', ctaString: '<p>to vote go to<br><strong>play.excitem.tv</strong></p>'},
  { onAirTemplateTitle: 'skyResults', ctaString: '<p>to vote go to <strong>play.excitem.tv</strong></p>'},
  { onAirTemplateTitle: 'telemundo47Instructions', ctaString: '<p>Telemundo47.com</p>'},
  { onAirTemplateTitle: 'NBCBALT1Instructions', ctaString: '<p>Vote now at <span>nbcbayarea.com/vote</span></p>'},
  { onAirTemplateTitle: 'NBCBALT1Results', ctaString: '<p>Vote now at <span>nbcbayarea.com/vote</span></p>'},
  { onAirTemplateTitle: 'NBC10HSBInstructionsOA', ctaString: '<h2 class="h2ins">VOTE BY TEXTING OR CALLING<br> <div class="phone_number_main">610-624-4111</div></h2>'},
  { onAirTemplateTitle: 'NBCCTLT1', ctaString: '<span class="ctabox-bg"> <p>Vote now at <span>nbcctlive.com</span></p> </span>'},
  { onAirTemplateTitle: 'NBCCTLT12Opts', ctaString: '<p>Vote now at <span>nbcctlive.com</span></p>'},
  { onAirTemplateTitle: 'NBCCTLT1Images', ctaString: '<p>Vote now at <span>nbcctlive.com</span></p>'},
  { onAirTemplateTitle: 'NBCCTLT2Images', ctaString: '<p>Vote now at <span>nbcctlive.com</span></p>'},
  { onAirTemplateTitle: 'SportAwardResult', ctaString: '<p>Text your vote to: <span class="phone-number">(855) 615-3600</span></p>'},

];

module.exports = {
  up: function(queryInterface, Sequelize) {
    const promises = records.map((r) => queryInterface.sequelize.query(`
    UPDATE user_settings 
    SET ctaString=:ctaString
    WHERE userId IN (
      SELECT userId FROM ballot.user_templates AS ut 
      JOIN templates AS t
      WHERE ut.templateId=t.templateId AND t.title =:onAirTemplateTitle
    );
    `, {
      replacements: r
    }));
    return Promise.all(promises);
  },
  down: function (queryInterface, Sequelize) {}
};
