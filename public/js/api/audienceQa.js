'use strict';

const AudienceQaApi = (function ($, req) {
  const getFeedbackList = function(accountName, data) {
    return new Promise(function(y, n) {
      req.get({
        url: qaApi + accountName,
        data: data
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const getMyQuestions = function(voterId, data) {
    return new Promise(function(y, n) {
      req.get({
        url: voterQaCountApi + voterId + '/qa',
        data: data
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const getVotedFeedbackList = function(voterId) {
    return new Promise(function(y, n) {
      req.get({
        url: links.votedFeedbackList + voterId,
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const voteForQuestion = function(data) {
    return new Promise(function(y, n) {
      req.put({
        url: links.voteForFeedback,
        data: JSON.stringify(data),
        contentType: 'application/json',
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const feedbackCount = function(hasVote) {
    return new Promise(function(y, n) {
      req.get({
        url: qaCountApi,
        data: {
          type: 'audienceQa',
          hasVote: hasVote
        }
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const myQuestionCount = function(voterId) {
    return new Promise(function(y, n) {
      req.get({
        url: voterQaCountApi + voterId + '/qa/count'
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const getCount = function(voterId, hasVote) {
    return voterId ? myQuestionCount(voterId) : feedbackCount(hasVote);
  };

  const submitQuestion = function(data) {
    return new Promise(function(y, n) {
      req.post({
        url: links.submitAudienceQuestion,
        data: JSON.stringify(data),
        contentType: 'application/json',
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const loadReply = function(feedbackId) {
    return new Promise(function(y, n) {
      req.get({
        url: links.voterFeedbackURL + feedbackId + '/reply'
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  const getFeatures = function() {
    return new Promise(function(y, n) {
      req.get({
        url: userFeatureApi
      }, function(err, data) {
        err ? n(err) : y(data);
      });
    });
  };

  return {
    getFeedbackList: getFeedbackList,
    getMyQuestions: getMyQuestions,
    getVotedFeedbackList: getVotedFeedbackList,
    voteForQuestion: voteForQuestion,
    getCount: getCount,
    myQuestionCount: myQuestionCount,
    loadReply: loadReply,
    getFeatures: getFeatures,
    submitQuestion: submitQuestion
  };
})(jQuery, SecureRequest);