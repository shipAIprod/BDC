import { expect } from 'chai';
import {
  formatRankingVoteAnswer,
  getExpectedRankingOptionIds,
  getRankingCorrectAnswerText,
  getRankedOptionIds,
  isRankingAnswerCorrect,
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

  it('uses correctRank for scoring when it differs from display order', () => {
    const pollOptions = [
      { id: 10, text: '1', order: 1, correctRank: 3 },
      { id: 20, text: '2', order: 2, correctRank: 1 },
      { id: 30, text: '3', order: 3, correctRank: 4 },
      { id: 40, text: '4', order: 4, correctRank: 2 },
    ];

    expect(getExpectedRankingOptionIds(pollOptions)).to.deep.equal([20, 40, 10, 30]);
    expect(getRankingCorrectAnswerText(pollOptions)).to.equal('2, 4, 1, 3');
    expect(isRankingOrderCorrect(pollOptions, [
      { optionId: 20, order: 1 },
      { optionId: 40, order: 2 },
      { optionId: 10, order: 3 },
      { optionId: 30, order: 4 },
    ])).to.equal(true);
    expect(isRankingOrderCorrect(pollOptions, [
      { optionId: 10, order: 1 },
      { optionId: 20, order: 2 },
      { optionId: 30, order: 3 },
      { optionId: 40, order: 4 },
    ])).to.equal(false);
  });

  describe('isRankingAnswerCorrect (answers summary)', () => {
    const storedAnswer = (options, rankedIds) => formatRankingVoteAnswer(
      options,
      rankedIds.map((optionId, index) => ({ optionId, order: index + 1 })),
    );

    it('accepts a stored answer in the exact correct order', () => {
      expect(isRankingAnswerCorrect(pollOptions, storedAnswer(pollOptions, [10, 20, 30]))).to.equal(true);
    });

    it('rejects a stored answer in a different order', () => {
      expect(isRankingAnswerCorrect(pollOptions, storedAnswer(pollOptions, [20, 10, 30]))).to.equal(false);
    });

    it('rejects a partial ranking', () => {
      expect(isRankingAnswerCorrect(pollOptions, storedAnswer(pollOptions, [10, 20]))).to.equal(false);
    });

    it('rejects an empty or missing answer', () => {
      expect(isRankingAnswerCorrect(pollOptions, '')).to.equal(false);
      expect(isRankingAnswerCorrect(pollOptions, null)).to.equal(false);
      expect(isRankingAnswerCorrect([], '')).to.equal(false);
    });

    it('uses correctRank when it differs from display order', () => {
      const rankedOptions = [
        { id: 10, text: '1', order: 1, correctRank: 2 },
        { id: 20, text: '2', order: 2, correctRank: 1 },
      ];

      expect(isRankingAnswerCorrect(rankedOptions, storedAnswer(rankedOptions, [20, 10]))).to.equal(true);
      expect(isRankingAnswerCorrect(rankedOptions, storedAnswer(rankedOptions, [10, 20]))).to.equal(false);
    });
  });
});
