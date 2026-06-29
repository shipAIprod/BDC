import { expect } from 'chai';
import {
  formatRankingVoteAnswer,
  getExpectedRankingOptionIds,
  getRankingCorrectAnswerText,
  getRankedOptionIds,
  isRankingOrderCorrect,
} from './points';

describe('ranking poll points helpers', () => {
  const pollOptions = [
    { id: 10, text: 'First', order: 1 },
    { id: 20, text: 'Second', order: 2 },
    { id: 30, text: 'Third', order: 3 },
  ];

  it('builds expected ranking ids from option order', () => {
    expect(getExpectedRankingOptionIds(pollOptions)).to.deep.equal([10, 20, 30]);
    expect(getRankingCorrectAnswerText(pollOptions)).to.equal('First, Second, Third');
  });

  it('detects a fully correct ranking', () => {
    const rankingOptions = [
      { optionId: 30, order: 3 },
      { optionId: 10, order: 1 },
      { optionId: 20, order: 2 },
    ];

    expect(getRankedOptionIds(rankingOptions)).to.deep.equal([10, 20, 30]);
    expect(isRankingOrderCorrect(pollOptions, rankingOptions)).to.equal(true);
  });

  it('rejects an incorrect ranking', () => {
    const rankingOptions = [
      { optionId: 20, order: 1 },
      { optionId: 10, order: 2 },
      { optionId: 30, order: 3 },
    ];

    expect(isRankingOrderCorrect(pollOptions, rankingOptions)).to.equal(false);
  });

  it('formats a voter ranking answer for history', () => {
    const rankingOptions = [
      { optionId: 20, order: 1 },
      { optionId: 10, order: 2 },
      { optionId: 30, order: 3 },
    ];

    expect(formatRankingVoteAnswer(pollOptions, rankingOptions)).to.equal('Second, First, Third');
  });
});
