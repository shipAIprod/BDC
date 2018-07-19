import connection from '../../modules/DDBConnection';

import MediumToken from '../../models/medium_token';
import OnAirSchedule from '../../models/on_air_schedule';
import PasswordReset from '../../models/password_reset';
import PaymentLog from '../../models/payment_log';
import PollOption from '../../models/poll_option';
import PresentationPageLink from '../../models/poll_presentation_link';
import PollQuestion from '../../models/poll_question';
import PollSetting from '../../models/poll_settings';
import Poll from '../../models/poll';
// import Tour from '../../models/tour'; add tour when ready to merge with master
import UserGroup from '../../models/user_group';
import UserNotification from '../../models/user_notifications';
import UserSettings from '../../models/user_settings';
import User from '../../models/user';
import EndpointSetting from '../../models/endpoint_setting';


const tableInfo = {
  PresentationPageLink: "Couldn't delete poll presentation links",
  PollSettings: "Couldn't delete poll settings",
  AnalyticsOptionSource: {
    text: "Could not delete user's polls from analytics",
    tableName: "analytics-option-source"
  }

}
//
// export const deleteFromMediumTokens = (userId, callback) => {
//   MediumToken.destroy({
//     where: {
//       userId,
//     },
//   })
//   .then((data) => {
//     console.log('Medium token has been deleted:', data);
//     callback(null);
//   })
//   .catch((err) => {
//     console.log("Couldn't delete medium token", err);
//     callback({status: 500, text: "Couldn't delete medium token"});
//   });
// };
//
// // export const deleteFromUserTours = (userId, callback) => {
// //   Tour.destroy({
// //     where: {
// //       userId,
// //     },
// //   })
// //   .then((data) => {
// //     console.log('User tour has been deleted:', data);
// //     callback(null);
// //   })
// //   .catch((err) => {
// //     console.log("Couldn't delete user tour", err);
// //     callback({status: 500, text: "Couldn't delete user tour"});
// //   });
// // };
//
// export const deleteFromEndpointSettings = (userId, callback) => {
//   EndpointSetting.destroy({
//     where: {
//       userId,
//     },
//   })
//   .then((data) => {
//     console.log('Endpoint settings have been deleted:', data);
//     callback(null);
//   })
//   .catch((err) => {
//     console.log("Couldn't delete endpoint settings", err);
//     callback({status: 500, text: "Couldn't delete endpoint settings"});
//   });
// };
//
// export const deleteFromPaymentLogs = (userId, callback) => {
//   PaymentLog.destroy({
//     where: {
//       userId,
//     },
//   })
//   .then((data) => {
//     console.log('Payment logs have been deleted:', data);
//     callback(null);
//   })
//   .catch((err) => {
//     console.log("Couldn't delete user payment logs", err);
//     callback({status: 500, text: "Couldn't delete user payment logs"});
//   });
// };
//
// export const deleteFromPasswordResets = (userId, callback) => {
//   PasswordReset.destroy({
//     where: {
//       userId,
//     },
//   })
//   .then((data) => {
//     console.log('Password reset request logs have been deleted:', data);
//     callback(null);
//   })
//   .catch((err) => {
//     console.log("Couldn't delete password reset requests", err);
//     callback({status: 500, text: "Couldn't delete password reset requests"});
//   });
// };
//
// export const deleteFromOnAirSchedules = (userId, callback) => {
//   OnAirSchedule.destroy({
//     where: {
//       userId,
//     },
//   })
//   .then((data) => {
//     console.log('On-air schedules have been deleted:', data);
//     callback(null);
//   })
//   .catch((err) => {
//     console.log("Couldn't delete On-air schedules", err);
//     callback({status: 500, text: "Couldn't delete On-air schedules"});
//   });
// };
//
// export const deleteFromNotifications = (userId, callback) => {
//   UserNotification.destroy({
//     where: {
//       userId,
//     },
//   })
//   .then((data) => {
//     console.log('User notifications have been deleted:', data);
//     callback(null);
//   })
//   .catch((err) => {
//     console.log("Couldn't delete user notifications", err);
//     callback({status: 500, text: "Couldn't delete user notifications"});
//   });
// };
//
// export const deleteFromUserSettings = (userId, callback) => {
//   UserSettings.destroy({
//     where: {
//       userId,
//     },
//   })
//   .then((data) => {
//     console.log('User settings have been deleted:', data);
//     callback(null);
//   })
//   .catch((err) => {
//     console.log("Couldn't delete user settings", err);
//     callback({status: 500, text: "Couldn't delete user settings"});
//   });
// };
//
// export const deleteFromUserGroups = (userId, callback) => {
//   UserGroup.destroy({
//     where: {
//       userId,
//     },
//   })
//   .then((data) => {
//     console.log('User groups have been deleted:', data);
//     callback(null);
//   })
//   .catch((err) => {
//     console.log("Couldn't delete user groups", err);
//     callback({status: 500, text: "Couldn't delete user groups"});
//   });
// };
//
// export const deleteFromUser = (userId, callback) => {
//   User.destroy({
//     where: {
//       userId,
//     }
//   })
//   .then((data) => {
//     console.log('Deleted User from RDS', data);
//     callback(null);
//   })
//   .catch((err) => {
//     console.log('Error when deleting user from RDS', err);
//     callback({ status: 500, text: 'Error when deleting user from RDS, contact eng'});
//   });
// };
//
// const deleteFromPresentationPageLink = (userPolls, callback) => {
//   for (const poll of userPolls) {
//     PresentationPageLink.destroy({
//       where: {
//         pollId: +poll,
//       },
//     })
//     .then((data) => {
//       console.log('User poll presentation links have been deleted:', data);
//       callback(null);
//     })
//     .catch((err) => {
//       console.log("Couldn't delete poll presentation links", err);
//       callback({ status: 500, text: 'Could not delete poll presentation link'});
//     });
//   }
// };

// const deleteFromPollSettings = (userPolls, callback) => {
//   for (const poll of userPolls) {
//     PollSetting.destroy({
//       where: {
//         pollId: +poll,
//       },
//     })
//     .then((data) => {
//       console.log('User poll settings have been deleted:', data);
//       callback(null);
//     })
//     .catch((err) => {
//       console.log("Couldn't delete poll settings", err);
//       callback({ status: 500, text: 'Could not delete poll settings'});
//     });
//   }
// };
//
// export const deleteFromPolls = (userId, callback) => {
//   Poll.destroy({
//     where: {
//       userId,
//     }
//   })
//   .then((data) => {
//     console.log('Deleted user polls', data);
//     callback(null);
//   })
//   .catch((err) => {
//     console.log('Could not delete user polls', err);
//     callback({ status: 500, text: 'Error while deleting user polls'});
//   });
// };
//
export const deletePollInformation = (userId, callback) => {
  const userPolls = [];
  Poll.findAll({
    where: {
      userId,
    },
  })
    .then((polls) => {
      if (!polls[0]) {
        console.log("User does not have any polls");
        return callback(null);
      }
      for (const poll of polls) {
        userPolls.push(poll.id);
      }
      // call concurrent deletion here
      deletePollInfoConcurrently(userPolls, callback);
      // create a separate function for deleting questions
      for (const poll of userPolls) {
        PollQuestion.findOne({
          where: {
            pollId: +poll,
          }
        })
          .then((foundQuestion) => {
            if (!foundQuestion) {
              return callback(null);
            }
            const PollQuestionId = foundQuestion.dataValues.id;
            PollOption.destroy({
              where: {
                questionId: +PollQuestionId,
              }
            })
              .then((data) => {
                console.log('User poll options have been deleted:', data);
                PollQuestion.destroy({
                  where: {
                    id: +PollQuestionId,
                  }
                })
                .then((data) => {
                  console.log('User poll questions have been deleted:', data);
                  callback(null);
                })
                .catch((err) => {
                  console.log("Couldn't delete user poll questions", err);
                  callback({ status: 500, text: "Couldn't delete user poll questions"});
                });
              })
              .catch((err) => {
                console.log("Couldn't delete user poll options", err);
                callback({ status: 500, text: "Couldn't delete user poll options"});
              });
          })
          .catch((err) => {
            console.log("Error when getting poll question");
            callback({ status: 500, text: "Error when getting poll question"});
          })
      }
    });
};

function deletePollInfoConcurrently(userPolls, callback) {
  const operations = [/*deleteFromPresentationPageLink, deleteFromPollSettings,*/ deleteFromAnalyticsOptionSource, /*deleteFromWebPolls*/];
  let numOperations = operations.length;
  let errorStatus = false;
  for(let i = 0; i < numOperations; ++i) {
    operations[i](userPolls, finishedOperation);
  }

  function finishedOperation(err) {
    if(errorStatus) return;
    if(err) {
      errorStatus = true;
      return callback(err);
    }
    if(--numOperations > 0) return;
  }
}

const deleteByPollId = (pollId, tableName, errorText, callback) => {
  const params = {
    TableName: tableName,
    Key: {
      pollId: +pollId,
    }
  };
  connection.delete(params, function(err, data) {
    if (err) {
      console.log(errorText, JSON.stringify(err, null, 2));
      callback({ status: 500, text: errorText});
    } else {
      console.log("Deleted user's polls from " + tableName, JSON.stringify(data, null, 2));
      callback(null);
    }
  });
}

const deleteFromAnalyticsOptionSource = (userPolls, callback) => {
  let errorStatus = false;
  let numOperations = userPolls.length;
  const tableName = tableInfo.AnalyticsOptionSource["tableName"];
  const text = tableInfo.AnalyticsOptionSource["text"];

  for(let i = 0; i < userPolls.length; ++i) {
    deleteByPollId(userPolls[i], tableName, text, finishedOperation);
  }
  function finishedOperation(err) {
    if(errorStatus) return;
    if(err) {
      errorStatus = true;
      return callback(err);
    }
    if(--numOperations > 0) return;
  }
}
//
// // delete from DDB
//
// export const deleteActivePollFromDDB = (userId, callback) => {
//   const params = {
//     TableName: "active-poll-ids",
//     IndexName: "user-id",
//     ProjectionExpression: "pollId, userId",
//     KeyConditionExpression: "userId = :userId",
//     ExpressionAttributeValues: {
//       ":userId": +userId,
//     }
//   };
//
//   connection.query(params, function(err, data) {
//    if (err) {
//      console.log("Cannot get user's active poll", JSON.stringify(err, null, 2));
//      callback({ status: 500, text: "Couldn't get user's active poll"});
//    } else {
//      console.log("User's active poll:", JSON.stringify(data, null, 2));
//      if(!data.Items[0]) {
//        console.log("User does not have active polls");
//        return callback(null);
//      } else {
//        deleteFromActivePollIds(data, callback);
//        deleteActiveTwitterPoll(data, callback);
//        deleteFromDDBPolls(data, callback);
//      }
//    }
//   });
// };
//
// const deleteFromActivePollIds = (data, callback) => {
//   for (let i = 0; i < data.Items.length; i++) {
//     const params = {
//       TableName: 'active-poll-ids',
//       Key: {
//           pollId: +data.Items[i]['pollId'],
//         },
//     };
//     connection.delete(params, function(err, data) {
//       if (err) {
//         if (i >= data.Items.length) {
//           console.log("Could not delete active polls:", JSON.stringify(err, null, 2));
//           callback({ status: 500, text: "Couldn't delete active polls"});
//         }
//       } else {
//         console.log(data.Items)
//         if (i >= data.Items.length) {
//           console.log("Deleted user's active polls", JSON.stringify(data, null, 2));
//           callback(null);
//         }
//       }
//     });
//   }
// }
//
// const deleteActiveTwitterPoll = (data, callback) => {
//   for (let i = 0; i < data.Items.length; i++) {
//     const params = {
//       TableName: "active-twitter-polls",
//       IndexName: "pollId-index",
//       ProjectionExpression: "pollId, hashtag",
//       KeyConditionExpression: "pollId = :pollId",
//       ExpressionAttributeValues: {
//         ":pollId": +data.Items[i]['pollId'],
//       }
//     };
//
//     connection.query(params, function(err, data) {
//      if (err) {
//        if(i >= data.Items.length) {
//          console.log("Cannot get user's active twitter poll", JSON.stringify(err, null, 2));
//          callback(null);
//        }
//      } else {
//        console.log("User's active twitter poll hashtags:", JSON.stringify(data, null, 2));
//        for (let y = 0; y < data.Items.length; y++) {
//          const params = {
//            TableName: 'active-twitter-polls',
//            Key: {
//                hashtag: data.Items[y]['hashtag'],
//              },
//          }
//          connection.delete(params, function(err, data) {
//            if (err) {
//              if (y >= data.Items.length) {
//                console.log("Could not delete active twitter poll hashtag:", JSON.stringify(err, null, 2));
//                callback({ status: 500, text: "Could not delete active twitter poll hashtag"});
//              }
//            } else {
//              if (y >= data.Items.length) {
//                console.log("Deleted user's active twitter poll hashtags", JSON.stringify(data, null, 2));
//                callback(null);
//              }
//            }
//          });
//        }
//      }
//     });
//   }
// };
//
// const deleteFromDDBPolls = (data, callback) => {
//   for (let i = 0; i < data.Items.length; i++) {
//     const params = {
//       TableName: 'poll',
//       Key: {
//         pollId: +data.Items[i]['pollId'],
//       },
//     };
//
//     connection.delete(params, function(err, data) {
//       if (err) {
//         if (i >= data.Items.length) {
//           console.log("Cannot delete user's active poll", JSON.stringify(err, null, 2));
//           callback({ status: 500, text: "Cannot delete user's active poll"});
//         }
//       } else {
//         if (i >= data.Items.length) {
//           console.log("Deleted user's active poll:", JSON.stringify(data, null, 2));
//           callback(null);
//         }
//       }
//     });
//   }
// };
//
// export const findAndDeleteFromFeedback = (userId, callback) => {
//   const feedbackIds = [];
//   const params = {
//     TableName: 'feedback',
//     IndexName: 'userId-starredTimeStamp-index',
//     ProjectionExpression: "feedbackId, userId",
//   };
//
//   connection.scan(params, function(err, data) {
//    if (err) {
//      console.log("Cannot get user's feedback", JSON.stringify(err, null, 2));
//      callback({ status: 500, text: "Cannot get user's feedback"});
//    } else {
//      console.log("User feedback:", JSON.stringify(data, null, 2));
//      for (let i = 0; i < data.Items.length; i++) {
//        if (data.Items[i]['userId'] === userId) {
//          feedbackIds.push(data.Items[i]['feedbackId']);
//        }
//      }
//      if (!feedbackIds[0]) {
//        console.log("user does not have feedback, moving on");
//        return callback(null);
//      } else deleteUserFeedback(feedbackIds, callback);
//    }
//   });
// };
//
// const deleteUserFeedback = (feedbackIds, callback) => {
//   for (let i = 0; i < feedbackIds.length; i++) {
//     const params = {
//       TableName: 'feedback',
//       Key: {
//         feedbackId: +feedbackIds[i],
//       }
//     };
//     connection.delete(params, function(err, data) {
//       if (err) {
//         if (i >= feedbackIds.length) {
//           console.log("Could not delete user's feedback", JSON.stringify(err, null, 2));
//           callback({ status: 500, text: "Cannot delete user's feedback"});
//         }
//       } else {
//         if (i >= feedbackIds.length) {
//           console.log("Deleted user's feedback", JSON.stringify(data, null, 2));
//           callback(null);
//         }
//       }
//     });
//   }
// };
//
// const deleteFromAnalyticsOptionSource = (userPolls, callback) => {
//   for (let i = 0; i < userPolls.length; i++) {
//     const params = {
//       TableName: 'analytics-option-source',
//       Key: {
//         pollId: +userPolls[i],
//       }
//     };
//     connection.delete(params, function(err, data) {
//       if (err) {
//           console.log("Could not delete user's polls from analytics", JSON.stringify(err, null, 2));
//           callback({ status: 500, text: "Could not delete user's polls from analytics"});
//         } else {
//
//           console.log("Deleted user's polls from analytics", JSON.stringify(data, null, 2));
//           callback(null);
//
//       }
//     });
//   }
// };


// const deleteFromWebPolls = (userPolls, callback) => {
//   for (let i = 0; i < userPolls.length; i++) {
//     const params = {
//       TableName: 'web-polls',
//       Key: {
//         pollId: +userPolls[i],
//       }
//     };
//     connection.delete(params, function(err, data) {
//       if (err) {
//         if (i >= userPolls.length) {
//           console.log("Could not delete user's polls from web polls", JSON.stringify(err, null, 2));
//           callback({ status: 500, text: "Could not delete user's polls from web polls"});
//         }
//       } else {
//         if (i >= userPolls.length) {
//           callback(null);
//           console.log("Deleted user's polls from web polls", JSON.stringify(data, null, 2));
//         }
//       }
//     });
//   }
// };
//
// export const deleteFromUserInfo = (userId, callback) => {
//   var params = {
//     TableName: 'user-info',
//     Key: {
//       userId: +userId,
//     },
//   };
//
//   connection.delete(params, function(err, data) {
//     if (err) {
//       console.log("Could not delete user from DDB", JSON.stringify(err, null, 2));
//       callback({ status: 500, text: "Could not delete user from DDB"});
//     } else {
//       console.log("Deleted user from DDB", JSON.stringify(data, null, 2));
//       callback(null);
//     }
//   });
// };
