import getPoll from '../../controllers/poll/getPoll';

const getPublicPollPage = (req, res) => {
  const pollId = Number(req.params.pollText.substring(req.params.pollText.lastIndexOf('-') + 1));
  if(isNaN(pollId)) {
    return res.status(404).end();
  }
  getPoll.getPollQuestionByPollId(pollId, (err, poll) => {
    if(err || !poll || !poll.poll_questions.length ||
       !poll.poll_questions[0].question.length) {
      return res.status(404).end();
    }
    res.render('singlePollPublic', {
      basePath: process.env.API_ROOT,
      questionText: poll.poll_questions[0].question
    });
  });
};

export default getPublicPollPage;
