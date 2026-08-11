/* global describe, it, beforeEach, afterEach */
// BAL-5702.
//
// AC1 (as literally pointed to by the ticket): the branding read path
// (`UserTemplateProperties.findAll` call sites around lines 168, 221, 302 of
// ./index.js) must fall back to TEMPLATE_DEFAULTS for a templateId that has
// defaults, instead of returning null/partial when properties rows are missing.
// Exercised here via `getTemplateBrandingConfig`, since it takes `templateId`
// directly (matching the AC's "given a user_templates row whose templateId is in
// TEMPLATE_DEFAULTS" framing) and has no built-in fallback logic of its own.
//
// NOTE (see also src/api/users/index.test.js): `getTemplateBrandingConfig`, like
// every other branding-lib read function, resolves `userTemplateId` via
// `getUserTemplateId`, which filters `Template.where: { isBranded: true }`. The
// ticket's own evidence records templateId 82 (NextGen) as `isBranded: 0`, so in
// production this function can never actually be reached for a NextGen row — the
// query simply won't match. These tests still lock down the right behaviour for any
// templateId that DOES reach this function (e.g. a future isBranded template that
// reuses a TEMPLATE_DEFAULTS id), but they are not proof this is the code path behind
// the reported bug. See the AC1 tests in src/api/users/index.test.js for the read
// path that actually matches templateId 82's real gating.
//
import { expect, sandbox } from '../../../test/setup';
import UserTemplate from '../../models/user_template';
import UserTemplateProperties from '../../models/user_template_properties';
import { TEMPLATE_DEFAULTS } from '../userTemplates/defaults';
import { getTemplateBrandingConfig } from './index';

const NEXT_GEN_TEMPLATE_ID = 82;
const NEXT_GEN_DEFAULTS = TEMPLATE_DEFAULTS[NEXT_GEN_TEMPLATE_ID];

describe('BAL-5702 branding read-time defaults fallback (AC1)', () => {
  beforeEach(() => {
    sandbox.restore();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it('returns the full default set for a templateId in TEMPLATE_DEFAULTS when no properties rows exist', async () => {
    sandbox.stub(UserTemplate, 'findOne').resolves({
      id: 4568582,
      templates: [{ active: true, templateId: NEXT_GEN_TEMPLATE_ID, isBranded: true }]
    });
    sandbox.stub(UserTemplateProperties, 'findAll').resolves([]);

    const config = await getTemplateBrandingConfig(NEXT_GEN_TEMPLATE_ID, 457086);

    expect(config).to.not.be.null;
    Object.entries(NEXT_GEN_DEFAULTS).forEach(([key, value]) => {
      expect(config[key]).to.equal(value);
    });
  });

  it('keeps a customised value and still falls back to defaults for the remaining keys', async () => {
    sandbox.stub(UserTemplate, 'findOne').resolves({
      id: 4569065,
      templates: [{ active: true, templateId: NEXT_GEN_TEMPLATE_ID, isBranded: true }]
    });
    sandbox.stub(UserTemplateProperties, 'findAll').resolves([
      { key: 'answerBackgroundColor', value: '#123456' }
    ]);

    const config = await getTemplateBrandingConfig(NEXT_GEN_TEMPLATE_ID, 457125);

    expect(config.answerBackgroundColor).to.equal('#123456');
    expect(config.answerBorderColor).to.equal(NEXT_GEN_DEFAULTS.answerBorderColor);
    expect(config.cornerStyle).to.equal(NEXT_GEN_DEFAULTS.cornerStyle);
    expect(config.fontFamily).to.equal(NEXT_GEN_DEFAULTS.fontFamily);
    expect(config.selectedBackground).to.equal(NEXT_GEN_DEFAULTS.selectedBackground);
  });
});
