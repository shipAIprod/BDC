import { query as checkQuery } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';
import * as pollGroupLib from '../../lib/pollGroup';
import * as pollLib from '../../lib/poll';
import { totalCount } from '../poll';
import controls from '../../controllers/gamification';

export const getAll = [
  checkQuery('pageNumber').isInt({ min: 1 }),
  checkQuery('limit').isInt({ min: 5, max: 50 }),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        user: {
          id: userId
        },
        query: {
          pageNumber,
          limit,
          order = 'des',
          filter = ''
        }
      } = req;

      let pollGroups = (await pollGroupLib.getAll({
        userId,
        pageNumber : 1,
        limit : 999999
      })).map((item) => ({
        label: item.label,
        id: item.pollGroupId,
        dateModified: item.dateModified,
        type: 'pollgroup',
        data: item
      }));

      let polls = (await pollLib.get.paginatedList({
        userId,
        product: 'engage',
        page: 1,
        limit: 999999})).map((item) => ({
        label: item.poll_questions[0].question,
        id: item.id,
        dateModified: item.updatedAt,
        type: 'poll',
        data: item
      }));

      if (filter === 'active') {
        const {
            dataValues: {
              pollGroups: activePollGroups
            }
          } = await controls.getSettings(userId, (err, data) => {
          if (err) {
            throw new BallotError({
              message: err && err.message || err,
              id: 'GET_SETTINGS',
              statusCode: 500
            });
          }
        });
        pollGroups = pollGroups.filter((engagement) => activePollGroups.find((activePollGroup) => activePollGroup === engagement.id));
        polls = polls.filter((item) => item.data.isActive);
      }

      const result  = [...pollGroups, ...polls].sort((a, b) => (order === 'des' ? new Date(b.dateModified) - new Date(a.dateModified) : new Date(a.dateModified) - new Date(b.dateModified)));
      const startIndex = (pageNumber -1) * limit;
      res.send({
        itemTotal: result.length,
        data: result.slice(startIndex, startIndex + limit)
      });
    } catch (e) {
      next(e);
    }
  }
];

// export const getOne = async (req, res, next) => {
//   try {
//     const {
//       data: {
//         pollGroup
//       }
//     } = req;
//     res.send(pollGroup);
//   } catch (e) {
//     next(e);
//   }
// };

// export const findByLabel = [
//   checkQuery('label').isString().notEmpty(),
//   handleValidationErrors,
//   async (req, res, next) => {
//     try {
//       const {
//         user: {
//           id: userId
//         },
//         query: {
//           label
//         }
//       } = req;

//       res.json(
//         await pollGroupLib.findByLabel({
//           userId,
//           label
//         })
//       );
//     } catch (e) {
//       next(e);
//     }
//   }
// ];
