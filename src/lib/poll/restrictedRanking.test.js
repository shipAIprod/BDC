import { expect } from 'chai';
import {
  getMinimumRankingCount,
  isRankingCountSatisfied,
} from './restrictedRanking';

describe('restrictedRanking', () => {
  describe('getMinimumRankingCount', () => {
    it('requires 1 option when the toggle is off', () => {
      expect(getMinimumRankingCount({
        restrictedValidationEnabled: false,
        restrictedValidationCount: 4,
        optionCount: 5,
      })).to.equal(1);
    });

    it('uses the configured count when the toggle is on', () => {
      expect(getMinimumRankingCount({
        restrictedValidationEnabled: true,
        restrictedValidationCount: 3,
        optionCount: 5,
      })).to.equal(3);
    });

    it('defaults to all options when the toggle is on and count is missing', () => {
      expect(getMinimumRankingCount({
        restrictedValidationEnabled: true,
        restrictedValidationCount: null,
        optionCount: 4,
      })).to.equal(4);
    });

    it('clamps the required count between 2 and the option total', () => {
      expect(getMinimumRankingCount({
        restrictedValidationEnabled: true,
        restrictedValidationCount: 1,
        optionCount: 5,
      })).to.equal(2);
      expect(getMinimumRankingCount({
        restrictedValidationEnabled: true,
        restrictedValidationCount: 9,
        optionCount: 5,
      })).to.equal(5);
    });
  });

  describe('isRankingCountSatisfied', () => {
    it('allows any non-empty ranking when the toggle is off', () => {
      expect(isRankingCountSatisfied({
        rankedCount: 1,
        restrictedValidationEnabled: false,
        optionCount: 5,
      })).to.equal(true);
      expect(isRankingCountSatisfied({
        rankedCount: 0,
        restrictedValidationEnabled: false,
        optionCount: 5,
      })).to.equal(false);
    });

    it('requires at least N ranked options when the toggle is on', () => {
      const settings = {
        restrictedValidationEnabled: true,
        restrictedValidationCount: 3,
        optionCount: 5,
      };
      expect(isRankingCountSatisfied({ rankedCount: 2, ...settings })).to.equal(false);
      expect(isRankingCountSatisfied({ rankedCount: 3, ...settings })).to.equal(true);
      expect(isRankingCountSatisfied({ rankedCount: 5, ...settings })).to.equal(true);
    });
  });
});
