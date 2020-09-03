import * as userController from '../../api/users';
import * as controller from '../../controllers/on-air';
import model from '../../controllers/model/template';

export function validateStaticOAInputs(req, res, next) {
  if (typeof req.params.id !== 'string' ||
     isNaN(Number(req.query.pollId))) {
    return res.status(404).end();
  }

  controller.checkTemplateOwnership({
    userId: req.user.id,
    templateId: req.params.id
  }, (err, title) => {
    if (err) {
      return res.status(404).end();
    }
    req.templateTitle = title;
    req.pollId = req.query.pollId;
    req.accountName = req.user.accountName;
    next();
  });
}

export function validateDynamicOAInputs(req, res, next) {
  req.accountName = req.params.accountName;
  req.reload = true;

  const process = (err, templateTitle) => {
    if (err || !templateTitle) {
      return res.status(404).end();
    }
    req.templateTitle = templateTitle;
    next();
  };

  if(typeof req.query.id === 'string') {
    controller.checkTemplateOwnership({ userId: req.user.id, templateId: req.query.id }, process);
  } else {
    controller.getActiveOATemplate(req.user.id, process);
  }
}

export function activeTemplate(req, res) {
  controller.getActiveOATemplate(req.user.id, (err, templateTitle) => {
    if (err || !templateTitle) {
      return res.status(404).end();
    }
    res.json({templateTitle});
  });
}

export function loadOnAirTemplate(req, res, next) {
  const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`,
        OALinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}on-air`;

  req.viewModel = model.get();
  Object.assign(req.viewModel, {
    OATemplatePage: '',
    templateCheckLink: '',
    viewType: 'on-air',
    gamify: {}
  });

  const {
    token
  } = req.params;
  if (req.reload) {
    req.viewModel.activePollLink = token ? `${pollLinkBase}t/${token}/activePoll` : `${pollLinkBase}activePoll`;
    req.viewModel.OATemplatePage = `${OALinkBase}/d/${req.accountName}`;
    req.viewModel.templateCheckLink = req.query.id ? '' : `${OALinkBase}/activeTemplateTitle`;
  } else {
    req.viewModel.activePollLink = `${pollLinkBase}details/${req.pollId}`;
  }

  req.viewModel.gamificationLinks = model.getGamificationLinks(req.accountName);
  req.viewModel.templateTitle = req.templateTitle;
  controller.setPollData(req, (err) => {
    if(err) {
      return res.status(404).end();
    }
    res.render(req.templateTitle, req.viewModel);
  });
}

export function getTemplates(req, res) {
  controller.getTemplates(req.user.id, (err, templates) => {
    if(err) {
      return res.status(400).end();
    }
    res.json({
      accountName: req.user.accountName,
      templates
    });
  });
}

