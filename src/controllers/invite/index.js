const { body: checkBody } = require('express-validator');
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as inviteLib from '../../lib/invite';
import * as EmailController from '../../api/email/email.controller';
import BallotError from '../../lib/errors/BallotError';
import config from '../../config/environment';

export const create = [
  checkBody('email').isEmail().normalizeEmail(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      req.data = req.data || {};
      const {
        body: {
          email
        },
        user: {
          id: userId
        }
      } = req;
      const haveInvite = await inviteLib.haveInvite({
        userId,
        externalEmail: email
      });
      if (haveInvite) {
        throw new BallotError({
          message: 'Already invited',
          id: 'INVITE_DUPLICATE',
          statusCode: 409
        });
      }
      const inviteCount = await inviteLib.getCount(userId);
      const inviteLimit = await inviteLib.getLimit(userId);
      if (inviteCount === inviteLimit) {
        throw new BallotError({
          message: 'Max invites sent',
          id: 'MAX_INVITES_SENT',
          statusCode: 403
        });
      }
      req.data.invite = await inviteLib.create({
        userId,
        externalEmail: email
      });
      next();
    } catch (e) {
      next(e);
    }
  },
  async (req, res, next) => {
    try {
      const {
        data: {
          invite: {
            dataValues: {
              token
            }
          }
        },
        body: {
          email
        },
        user: {
          name
        }
      } = req;

      EmailController.sendEmail({
        subject: `${name} invited you to join Swift Polling!`,
        email,
        body: `Hi <br><br>
        ${name} invited you to join Swift Polling!
        Click the button below to Sign Up. <br><br>
        <a href="${`${config.registrationLink}?code=${token}&email=${encodeURIComponent(email)}`}" style="display: inline-block;
          padding: 6px 12px;
          margin-bottom: 0;
          font-size: 14px;
          font-weight: 400;
          user-select: none;
          background-image: none;
          border: 1px solid transparent;
          border-radius: 4px;
          color: #fff;
          background-color: #4CAF50;
          border-color: #4CAF50;
          text-decoration: none;">
        Sign Up</a> <br><br>
        This sign up link was created just for you, so please don't share or forward it. <br><br>

        Thanks, <br>
        Swift Support`
      }, (err) =>
        err ?
        next(new BallotError({
          message: err,
          id: 'INVITE_EMAIL',
          status: 500
        })):
        res.sendStatus(200)
      );
    } catch (e) {
      next(e);
    }
  }
];

export const getAll = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      }
    } = req;
    res.json(await inviteLib.getAll(userId));
  } catch (e) {
    next(e);
  }
};

export const remove = async (req, res, next) => {
  try {
    const {
      params: {
        inviteId
      },
      user: {
        id: userId
      }
    } = req;
    await inviteLib.remove({
      userId,
      inviteId
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};