import { query as checkQuery } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';
import * as pollGroupLib from '../../lib/pollGroup';
import * as pollLib from '../../lib/poll';
import controls from '../../controllers/gamification';

export const getAll = [
  checkQuery('pageNumber').isInt({ min: 1 }),
  checkQuery('limit').isInt({ min: 5, max: 50 }),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        user: { id: userId },
        query: { pageNumber, limit, order = 'des', filter = '' }
      } = req;

      // Dividimos los filtros en un array
      const filters = filter.split(',');

      // Obtener todos los grupos de encuestas para el usuario
      let pollGroups = (await pollGroupLib.getAll({
        userId,
        pageNumber: 1,
        limit: 999999
      })).map((item) => ({
        label: item.label,
        id: item.pollGroupId,
        dateModified: item.dateModified,
        type: 'pollgroup',
        data: item
      }));

      // Obtener todas las encuestas para el usuario
      let polls = (await pollLib.get.paginatedList({
        userId,
        product: 'engage',
        page: 1,
        limit: 999999
      })).map((item) => ({
        label: item.poll_questions[0].question,
        id: item.id,
        dateModified: item.updatedAt,
        type: 'poll',
        data: item,
      }));

      // Aplicar filtros basados en propiedades específicas
      if (filters.includes('active')) {
        const { dataValues: { pollGroups: activePollGroups } } = await controls.getSettings(userId);

        // Filtrar pollGroups activos
        pollGroups = pollGroups.filter((engagement) =>
          activePollGroups.includes(engagement.id)
        );

        // Filtrar polls activos
        polls = polls.filter((poll) => poll.data.isActive);
      }

      if (filters.includes('qa')) {
        polls = polls.filter((poll) => poll.data.type === 'qa');
      }

      if (filters.includes('poll')) {
        polls = polls.filter((poll) => poll.data.type === 'poll');
      }

      if (filters.includes('wordCloud')) {
        polls = polls.filter((poll) => poll.data.type === 'wordCloud');
      }

      // Ordenar y paginar resultados
      const result = [...pollGroups, ...polls].sort((a, b) => (
        order === 'des'
          ? new Date(b.dateModified) - new Date(a.dateModified)
          : new Date(a.dateModified) - new Date(b.dateModified)
      ));
      const startIndex = (pageNumber - 1) * limit;
      res.send({
        itemTotal: result.length,
        data: result.slice(startIndex, startIndex + limit)
      });
    } catch (e) {
      next(e);
    }
  }
];
