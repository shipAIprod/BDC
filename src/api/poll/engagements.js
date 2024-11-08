import moment from 'moment';
import _ from 'lodash';
import * as pollLib from '../../lib/poll';
import * as pollGroupLib from '../../lib/pollGroup';
import * as feedbackLib from '../../lib/feedback';

export const getEngagementData = [
  async (req, res, next) => {
    try {
      const startDate = moment(req.body.startTime, 'YYYY-MM-DD');

      const polls = await pollLib.get.getUserPolls(req.user.id, startDate);
      const pollIds = polls.map((p) => p.id);

      const voters = await pollLib.get.getVotersDataByPollIdsAndStartTime(
        pollIds,
        req.body.startTime
      );
      const engagementData = pollLib.get.getGraphData(
        voters,
        req.body.startTime
      );

      const engagementCount = pollIds.length;
      const responsesTotal = engagementData.total || 0;
      const webVotes = engagementData.sourceData.WEB || 0;
      const mobileVotes = engagementData.sourceData.SMS || 0;
      const graphData = engagementData.graphData;

      const engagementAverage =
        !responsesTotal || !engagementCount
          ? 0
          : Number.isInteger(responsesTotal / engagementCount)
          ? responsesTotal / engagementCount
          : (responsesTotal / engagementCount).toFixed(2);

      res.json({
        engagementCount,
        responsesTotal,
        webVotes,
        mobileVotes,
        graphData,
        engagementAverage,
      });
    } catch (err) {
      next(err);
    }
  },
];

const getDefaultAnalyticsData = (pollOptions) =>
  pollOptions.reduce(
    (res, po) => {
      res.FB[`id${po.id}`] = 0;
      res.TW[`id${po.id}`] = 0;
      res.SMS[`id${po.id}`] = 0;
      res.CMS[`id${po.id}`] = 0;
      res.WEB[`id${po.id}`] = 0;

      return res;
    },
    { FB: {}, TW: {}, SMS: {}, CMS: {}, WEB: {} }
  );

export const getParticipantsStats = async (req, res, next) => {
  try {
    const [_polls, _pollGroups] = await Promise.all([
      pollLib.get.getUserPolls(req.user.id),
      pollGroupLib.getAll({
        userId: req.user.id,
        pageNumber: 1,
        limit: 999999,
      }),
    ]);

    const pollIdsFromGroups = _pollGroups.reduce(
      (res, pg) => [...res, ...pg.pollIds],
      []
    );

    const polls = _polls
      .filter((p) => p.isActive || pollIdsFromGroups.includes(p.id))
      .map((poll) => poll.toJSON());

    const pollGroups = _pollGroups.map((pg) => ({
      id: pg.pollGroupId,
      name: pg.label,
      created: pg.dateModified,
      type: 'pollGroup',
      pollIds: pg.pollIds,
    }));

    const { voterStatsPromises, pollAnalyticsPromises } = polls.reduce(
      (res, poll) => {
        res.voterStatsPromises.push(pollLib.get.getVoters(poll.id));
        res.pollAnalyticsPromises.push(pollLib.get.pollAnalytics(poll.id));

        return res;
      },
      { voterStatsPromises: [], pollAnalyticsPromises: [] }
    );

    const votersStats = await Promise.all(voterStatsPromises);
    const pollsAnalytics = await Promise.all(pollAnalyticsPromises);

    const statsResult = [];

    for (let i = 0; i < polls.length; i++) {
      const poll = polls[i]; // .toJSON();
      const votersStat = votersStats[i];
      const [pollQuestion] = poll.poll_questions;
      const pollOptions = pollQuestion.poll_options || [];
      const pollAnalytics =
        pollsAnalytics[i] || getDefaultAnalyticsData(pollOptions);
      const optionsData = pollOptions.map((po) => ({
        id: po.id,
        name: po.optionText,
        FB: pollAnalytics.FB[`id${po.id}`] || 0,
        TW: pollAnalytics.TW[`id${po.id}`] || 0,
        SMS: pollAnalytics.SMS[`id${po.id}`] || 0,
        CMS: pollAnalytics.CMS[`id${po.id}`] || 0,
        WEB: pollAnalytics.WEB[`id${po.id}`] || 0,
      }));

      const overall = optionsData.reduce(
        (sum, od) => (sum += od.FB + od.TW + od.SMS + od.CMS + od.WEB),
        0
      );

      const participants = [...new Set(votersStat.map((vs) => vs.voterId))]
        .length;

      const isQA = poll.type !== 'poll';

      const feedbacks = [];
      let feedbackUniqueVoters = 0;

      if (isQA) {
        const _feedbacks = await feedbackLib.getByPollId(poll.id);

        feedbacks.push(
          ...[
            {
              feedbackId: '60f87bf3-7ee7-4ba6-af22-e41df2e5477b',
              accountId: 18577775629,
              accountIdType: 'phoneNumber',
              author: '+16178943980',
              message: 'Good format ',
              pollId: 26052,
              receivedTimeStamp: 1556119332799,
              source: 'SMS',
              state: 'archived',
              userId: 12327,
            },
            {
              feedbackId: '82b7cbcb-c815-4f2e-b26a-eafe611acb0d',
              accountId: 16773,
              accountIdType: 'userId',
              author: '239b7808-d236-4ce7-8176-23ac5d371c62',
              authorEmail: '',
              authorName: '',
              isAnonymous: 0,
              message:
                'Finding traction at MCU for an open give and take as in the not to distant past',
              pollId: 69593,
              receivedTimeStamp: 1605277273524,
              source: 'WEB',
              state: 'unread',
              type: '',
              userId: 16773,
              voteCount: 0,
            },
            {
              feedbackId: '60f87bf3-7ee7-4ba6-af22-e41df2e5477b',
              accountId: 18577775629,
              accountIdType: 'phoneNumber',
              author: '+16178943980',
              message: 'Good format ',
              pollId: 26052,
              receivedTimeStamp: 1556119332799,
              source: 'SMS',
              state: 'archived',
              userId: 12327,
            },
            {
              feedbackId: '82b7cbcb-c815-4f2e-b26a-eafe611acb0d',
              accountId: 16773,
              accountIdType: 'userId',
              author: '239b7808-d236-4ce7-8176-23ac5d371c62',
              authorEmail: '',
              authorName: '',
              isAnonymous: 0,
              message:
                'Finding traction at MCU for an open give and take as in the not to distant past',
              pollId: 69593,
              receivedTimeStamp: 1605277273524,
              source: 'WEB',
              state: 'unread',
              type: '',
              userId: 16773,
              voteCount: 0,
            },
            {
              feedbackId: '60f87bf3-7ee7-4ba6-af22-e41df2e5477b',
              accountId: 18577775629,
              accountIdType: 'phoneNumber',
              author: '+16178943980',
              message: 'Good format ',
              pollId: 26052,
              receivedTimeStamp: 1556119332799,
              source: 'SMS',
              state: 'archived',
              userId: 12327,
            },
            {
              feedbackId: '82b7cbcb-c815-4f2e-b26a-eafe611acb0d',
              accountId: 16773,
              accountIdType: 'userId',
              author: '239b7808-d236-4ce7-8176-23ac5d371c62',
              authorEmail: '',
              authorName: '',
              isAnonymous: 0,
              message:
                'Finding traction at MCU for an open give and take as in the not to distant past',
              pollId: 69593,
              receivedTimeStamp: 1605277273524,
              source: 'WEB',
              state: 'unread',
              type: '',
              userId: 16773,
              voteCount: 0,
            },
            {
              feedbackId: '60f87bf3-7ee7-4ba6-af22-e41df2e5477b',
              accountId: 18577775629,
              accountIdType: 'phoneNumber',
              author: '+16178943980',
              message: 'Good format ',
              pollId: 26052,
              receivedTimeStamp: 1556119332799,
              source: 'SMS',
              state: 'archived',
              userId: 12327,
            },
            {
              feedbackId: '82b7cbcb-c815-4f2e-b26a-eafe611acb0d',
              accountId: 16773,
              accountIdType: 'userId',
              author: '239b7808-d236-4ce7-8176-23ac5d371c62',
              authorEmail: '',
              authorName: '',
              isAnonymous: 0,
              message:
                'Finding traction at MCU for an open give and take as in the not to distant past',
              pollId: 69593,
              receivedTimeStamp: 1605277273524,
              source: 'WEB',
              state: 'unread',
              type: '',
              userId: 16773,
              voteCount: 0,
            },
            {
              feedbackId: '60f87bf3-7ee7-4ba6-af22-e41df2e5477b',
              accountId: 18577775629,
              accountIdType: 'phoneNumber',
              author: '+16178943980',
              message: 'Good format ',
              pollId: 26052,
              receivedTimeStamp: 1556119332799,
              source: 'SMS',
              state: 'archived',
              userId: 12327,
            },
            {
              feedbackId: '82b7cbcb-c815-4f2e-b26a-eafe611acb0d',
              accountId: 16773,
              accountIdType: 'userId',
              author: '239b7808-d236-4ce7-8176-23ac5d371c62',
              authorEmail: '',
              authorName: '',
              isAnonymous: 0,
              message:
                'Finding traction at MCU for an open give and take as in the not to distant past',
              pollId: 69593,
              receivedTimeStamp: 1605277273524,
              source: 'WEB',
              state: 'unread',
              type: '',
              userId: 16773,
              voteCount: 0,
            },
            {
              feedbackId: '60f87bf3-7ee7-4ba6-af22-e41df2e5477b',
              accountId: 18577775629,
              accountIdType: 'phoneNumber',
              author: '+16178943980',
              message: 'Good format ',
              pollId: 26052,
              receivedTimeStamp: 1556119332799,
              source: 'SMS',
              state: 'archived',
              userId: 12327,
            },
            {
              feedbackId: '82b7cbcb-c815-4f2e-b26a-eafe611acb0d',
              accountId: 16773,
              accountIdType: 'userId',
              author: '239b7808-d236-4ce7-8176-23ac5d371c62',
              authorEmail: '',
              authorName: '',
              isAnonymous: 0,
              message:
                'Finding traction at MCU for an open give and take as in the not to distant past',
              pollId: 69593,
              receivedTimeStamp: 1605277273524,
              source: 'WEB',
              state: 'unread',
              type: '',
              userId: 16773,
              voteCount: 0,
            },
            {
              feedbackId: '60f87bf3-7ee7-4ba6-af22-e41df2e5477b',
              accountId: 18577775629,
              accountIdType: 'phoneNumber',
              author: '+16178943980',
              message: 'Good format ',
              pollId: 26052,
              receivedTimeStamp: 1556119332799,
              source: 'SMS',
              state: 'archived',
              userId: 12327,
            },
            {
              feedbackId: '82b7cbcb-c815-4f2e-b26a-eafe611acb0d',
              accountId: 16773,
              accountIdType: 'userId',
              author: '239b7808-d236-4ce7-8176-23ac5d371c62',
              authorEmail: '',
              authorName: '',
              isAnonymous: 0,
              message:
                'Finding traction at MCU for an open give and take as in the not to distant past',
              pollId: 69593,
              receivedTimeStamp: 1605277273524,
              source: 'WEB',
              state: 'unread',
              type: '',
              userId: 16773,
              voteCount: 0,
            },
            {
              feedbackId: '60f87bf3-7ee7-4ba6-af22-e41df2e5477b',
              accountId: 18577775629,
              accountIdType: 'phoneNumber',
              author: '+16178943980',
              message: 'Good format ',
              pollId: 26052,
              receivedTimeStamp: 1556119332799,
              source: 'SMS',
              state: 'archived',
              userId: 12327,
            },
            {
              feedbackId: '82b7cbcb-c815-4f2e-b26a-eafe611acb0d',
              accountId: 16773,
              accountIdType: 'userId',
              author: '239b7808-d236-4ce7-8176-23ac5d371c62',
              authorEmail: '',
              authorName: '',
              isAnonymous: 0,
              message:
                'Finding traction at MCU for an open give and take as in the not to distant past',
              pollId: 69593,
              receivedTimeStamp: 1605277273524,
              source: 'WEB',
              state: 'unread',
              type: '',
              userId: 16773,
              voteCount: 0,
            },
            {
              feedbackId: '60f87bf3-7ee7-4ba6-af22-e41df2e5477b',
              accountId: 18577775629,
              accountIdType: 'phoneNumber',
              author: '+16178943980',
              message: 'Good format ',
              pollId: 26052,
              receivedTimeStamp: 1556119332799,
              source: 'SMS',
              state: 'archived',
              userId: 12327,
            },
            {
              feedbackId: '82b7cbcb-c815-4f2e-b26a-eafe611acb0d',
              accountId: 16773,
              accountIdType: 'userId',
              author: '239b7808-d236-4ce7-8176-23ac5d371c62',
              authorEmail: '',
              authorName: '',
              isAnonymous: 0,
              message:
                'Finding traction at MCU for an open give and take as in the not to distant past',
              pollId: 69593,
              receivedTimeStamp: 1605277273524,
              source: 'WEB',
              state: 'unread',
              type: '',
              userId: 16773,
              voteCount: 0,
            },
            {
              feedbackId: '60f87bf3-7ee7-4ba6-af22-e41df2e5477b',
              accountId: 18577775629,
              accountIdType: 'phoneNumber',
              author: '+16178943980',
              message: 'Good format ',
              pollId: 26052,
              receivedTimeStamp: 1556119332799,
              source: 'SMS',
              state: 'archived',
              userId: 12327,
            },
            {
              feedbackId: '82b7cbcb-c815-4f2e-b26a-eafe611acb0d',
              accountId: 16773,
              accountIdType: 'userId',
              author: '239b7808-d236-4ce7-8176-23ac5d371c62',
              authorEmail: '',
              authorName: '',
              isAnonymous: 0,
              message:
                'Finding traction at MCU for an open give and take as in the not to distant past',
              pollId: 69593,
              receivedTimeStamp: 1605277273524,
              source: 'WEB',
              state: 'unread',
              type: '',
              userId: 16773,
              voteCount: 0,
            },
          ]
        );
        feedbacks.push(..._feedbacks);
        feedbackUniqueVoters = Object.keys(_.groupBy(feedbacks, 'author')).length;
      }

      statsResult.push({
        type: isQA ? 'qa' : 'poll',
        question: pollQuestion.question,
        participants: isQA ? feedbackUniqueVoters : participants, // TODO: align with qa
        started: poll.updatedAt,
        id: poll.id,
        optionsData,
        overall,
        ...(isQA ? { feedbacks } : {}),
      });
    }

    const statsByPollId = statsResult.reduce(
      (res, sr) => ({ ...res, [sr.id]: sr }),
      {}
    );

    const finalResult = [
      ...statsResult.filter((sr) => !pollIdsFromGroups.includes(sr.id)),
      ...pollGroups.map((pg) => ({
        ...pg,
        polls: pg.pollIds.map((pollId) => statsByPollId[pollId]),
      })),
    ];

    res.json(finalResult);
  } catch (err) {
    next(err);
  }
};
