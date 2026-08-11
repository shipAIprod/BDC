/* global describe, it, beforeEach, afterEach */
// BAL-5702 AC1 (read-time fallback), exercised against the ACTUAL read path that
// serves NextGen (templateId 82) properties to Template Preview / the client config
// payload: `getUserTemplates` here, gated by the hardcoded
// `TEMPLATE_IDS_WITH_USER_PROPERTIES = new Set([0, 1, 2, 3, 28, 82])` (line ~53 of
// ./index.js), NOT by `src/lib/branding/index.js`'s isBranded-gated queries.
//
// Why this file, and not (only) `src/lib/branding/index.js`: template 82 (NextGen) is
// `isBranded: 0` per the ticket's prod evidence. Every branding-lib read function
// (`getUserTemplateId`, `getUserBrandingConfigByType`, `getBrandingForPlayTemplate`)
// filters `Template.where: { isBranded: true }`, so none of them can ever match a
// template-82 row — they structurally cannot be "the branding read path" that leaves
// NextGen engagements unstyled. This file's `getUserTemplates` has no such gate and
// has ZERO fallback to defaults: a template with no `user_template_properties` rows
// gets `userTemplateProperties: {}` in the payload, verbatim.
import { expect, sandbox } from '../../../test/setup';
import UserTemplate from '../../models/user_template';
import Template from '../../models/template';
import { TEMPLATE_DEFAULTS } from '../../lib/userTemplates/defaults';
import { getUserTemplates } from './index';

const NEXT_GEN_TEMPLATE_ID = 82;

const stubNextGenTemplateRow = () => ({
  templateId: NEXT_GEN_TEMPLATE_ID,
  title: 'nextGen',
  name: 'Next Gen',
  type: 'play',
  class: 'list',
  isBranded: false,
  active: true,
  assetId: null,
  dataValues: { assetId: null },
  toJSON() {
    return {
      templateId: NEXT_GEN_TEMPLATE_ID,
      title: 'nextGen',
      name: 'Next Gen',
      type: 'play',
      class: 'list',
      isBranded: false,
      active: true,
      assetId: null
    };
  }
});

describe('BAL-5702 getUserTemplates read-time defaults fallback (AC1)', () => {
  beforeEach(() => {
    sandbox.restore();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it('falls back to the full TEMPLATE_DEFAULTS set when a NextGen user_template has zero properties rows', async () => {
    sandbox.stub(UserTemplate, 'findAll').resolves([
      { id: 4568582, templateId: NEXT_GEN_TEMPLATE_ID, user_template_properties: [] }
    ]);
    sandbox.stub(Template, 'findAll').resolves([stubNextGenTemplateRow()]);

    const req = { query: {}, data: { user: { id: 457086 } } };
    const jsonSpy = sandbox.stub();
    const res = { json: jsonSpy };
    const next = sandbox.stub();

    await getUserTemplates(req, res, next);

    expect(next).to.not.have.been.called;
    const payload = jsonSpy.firstCall.args[0];
    const row = payload.templates.find((t) => Number(t.templateId) === NEXT_GEN_TEMPLATE_ID);

    expect(row.userTemplateProperties).to.deep.equal(TEMPLATE_DEFAULTS[NEXT_GEN_TEMPLATE_ID]);
  });

  it('keeps a customised key but still falls back to defaults for the rest', async () => {
    sandbox.stub(UserTemplate, 'findAll').resolves([
      {
        id: 4569065,
        templateId: NEXT_GEN_TEMPLATE_ID,
        user_template_properties: [{ key: 'answerBackgroundColor', value: '#123456' }]
      }
    ]);
    sandbox.stub(Template, 'findAll').resolves([stubNextGenTemplateRow()]);

    const req = { query: {}, data: { user: { id: 457125 } } };
    const jsonSpy = sandbox.stub();
    const res = { json: jsonSpy };
    const next = sandbox.stub();

    await getUserTemplates(req, res, next);

    const payload = jsonSpy.firstCall.args[0];
    const row = payload.templates.find((t) => Number(t.templateId) === NEXT_GEN_TEMPLATE_ID);

    expect(row.userTemplateProperties.answerBackgroundColor).to.equal('#123456');
    expect(row.userTemplateProperties.answerBorderColor)
      .to.equal(TEMPLATE_DEFAULTS[NEXT_GEN_TEMPLATE_ID].answerBorderColor);
    expect(row.userTemplateProperties.cornerStyle)
      .to.equal(TEMPLATE_DEFAULTS[NEXT_GEN_TEMPLATE_ID].cornerStyle);
    expect(row.userTemplateProperties.fontFamily)
      .to.equal(TEMPLATE_DEFAULTS[NEXT_GEN_TEMPLATE_ID].fontFamily);
  });
});
