-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: ballot_local
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `SequelizeMeta`
--

DROP TABLE IF EXISTS `SequelizeMeta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `SequelizeMeta` (
  `name` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  PRIMARY KEY (`name`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `SequelizeMeta_name_unique` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `SequelizeMeta`
--

LOCK TABLES `SequelizeMeta` WRITE;
/*!40000 ALTER TABLE `SequelizeMeta` DISABLE KEYS */;
INSERT INTO `SequelizeMeta` VALUES ('062018-addEndpointSettings.js'),('062018081555-addCorrectAnswerCol.js'),('062018111256-addMetlifeTemplates.js'),('072718002118-addNBCBATemplates.js'),('201708031-addAssets.js'),('201708032-addGeneralLimitCol.js'),('201708032-addHTML5Template.js'),('20170804-updatePlanFeatures.js'),('20170804-updatePlanLimits.js'),('20170804-updatePlans.js'),('20170809-addConferencePlusPlan.js'),('20170810-addPhoneSIDToSettings.js'),('20170817144740-addWebResultSettings.js'),('20170817155440-addPaymentLogData.js'),('20170818-updateProPlan.js'),('20170820-addWebBackgroundsToAssets.js'),('20170820-updateGenericGridDarkBackground.js'),('20170821-updateWebBackgroundsAssets.js'),('20170822-addWebOnlyPlan.js'),('20170830-addScheduledStartStopCol.js'),('20170907082556-createEnterprisePlan.js'),('20170910-addPopularToTemplates.js'),('20170910-addWebBackgroundsToAssets.js'),('20170913_1-fillInternaleIdValues.js'),('20170913-addInternalIdColumn.js'),('20170913125852-addTokenToAuthUser.js'),('20170921154120-addTypeColToTemplates.js'),('20170921154220-fillViewsTable.js'),('20171006151239_addHiddencolToAssets.js'),('20171006151510_addHearstGroup.js'),('20171006151619_addHearstUserGroup.js'),('20171006152426_addHearstBackgrounds.js'),('20171006163809_addBackgroundsToHearstGroup.js'),('20171006180747-addExciteMGroup.js'),('20171006180918-addExciteMUserGroup.js'),('20171006181403-addExciteMBackgrounds.js'),('20171006181624-addBackgroundsToExciteMGroup.js'),('20171006205000-changeBackgroundCol.js'),('20171006211030-updateBackgroundNameToURI.js'),('20171010-addNextPollCols.js'),('20171010183033-addHiddenColToTemplates.js'),('20171010183518-hideHearstTemplates.js'),('20171010183958-removeHearstTemplatesFromUnAuthorizedAccounts.js'),('20171010202334-addClassColToTemplates.js'),('20171010202534-setTemplateTypeToPlay.js'),('20171010204057-changeTemplateTypeColDefault.js'),('20171010212232-addFuseTemplates.js'),('20171011-addCorrectOptionIdCols.js'),('20171012-addResultsEnabledCol.js'),('20171015083824-addFuseThumbnails.js'),('20171015085355-linkFuseThumbnails.js'),('20171016094714-addShowCorrectOptionCol.js'),('20171017045512-addNextTypeCol.js'),('20171017050953-changeNextLinkColName.js'),('20171027060406-OATemplatesNameChange.js'),('20171027173841-addTealThumbnail.js'),('20171027174154-addTealToTemplates.js'),('20171027175712-linkTealThumbnail.js'),('20171031082710-addLeaderboardOATemplate.js'),('20171031122352-require-login-for-fuse-excitem-groups.js'),('20171102191700-addRequestSecretColumn.js'),('20171103070042-addTWHashtagColToPollOptions.js'),('20171103071031-addingTwitterToMedia.js'),('20171103131100-addCallToActionCols.js'),('20171104074814-addPollInstructionsTemplate.js'),('20171106102841-onAirScheduleAddId.js'),('20171106135723-addFuseBackgroundToAssets.js'),('20171106142006-addFuseBackgroundToGroups.js'),('20171106160116-correctFuseBackgroundPath.js'),('20171107060748-addHighSchoolFootballBackgroundToHearstGroup.js'),('20171107061309-addLogoToAuthUser.js'),('20171107070126-addAllBackgroundsOtherThanHearstToExcitemGroup.js'),('20171107095844-addAllBackgroundsOtherThanHearstToFuseGroup.js'),('20171107104337-setAccountLogoForWAPTExM.js'),('20171108065539-addTealWithImages.js'),('20171114135220-add-TWText-TWLastPostTime.js'),('20171115053535-updateOnAirTemplateType.js'),('20171115065456-addOnAirTemplatesToUserTemplates.js'),('20171115153450-addOnAirTemplateAssets.js'),('20171115154652-linkOATemplatesWithAssets.js'),('20171116093755-add11AliveTemplates.js'),('20171117063826-addThumbnailsFor11AliveTemplates.js'),('20171117070717-FuseTemplateNamesUpdate.js'),('20171124123807-create-notification.js'),('20171124124858-create-user-notification.js'),('20171124184900-changeFuseTemplate.js'),('20171124223448-updateOAQuestionOnlyTemplateThumbnail.js'),('20171129133535-unicode-support.js'),('20171129140314-addHigh5GameTemplate.js'),('20171211181425-add-twitter-image.js'),('20171221104111-add-poll-type.js'),('20180110014758-add-blue-fuse-templates.js'),('20180124133850-addNBCBlueToTemplates.js'),('20180214123057-removeHigh5FromAllAccounts.js'),('20180224205305-newBackgroundCramer.js'),('20180224205305-newBackgroundCramerToExMGroup.js'),('20180228111802-addAdminGroup.js'),('20180228112037-addUsersToAdminGroup.js'),('20180308032230-addtelemundo47Templates.js'),('20180326010709-addTelemundoBackgrounds.js'),('20180326061040-addTelemundoTemplates.js'),('20180326074423-addTelemundoGroup.js'),('20180326074423-addTelemundoGroupBackgrounds.js'),('20180326074423-addTelemundoGroupUsers.js'),('20180406174627-add-social-id-user.js'),('20180419173850-addCountryCodeColToUsers.js'),('20180511171528-addPositionColToPolls.js'),('20180513020331-addUserTourTable.js'),('20180513211428-setDefaultPollPositions.js'),('20180523233045-addWordCloudFeedbackTemplate.js'),('20180525112842-removeAPIFromPlanFeatures.js'),('20180525152642-endpointSettingsChangeColName.js'),('20180529231613-addNextLinkColsToPollOption.js'),('20180531172147-addFeedbackTemplatesForAllUsers.js'),('20180607123437-addGamifyColsToEndpointSettings.js'),('20180802162712_NBCBATemplatesUpdate.js'),('20180806195813-addTelemundoMiami1Template.js'),('20180807164407-addtheChoiceTemplate.js'),('20180807165645-addColsForTimeLimitedVoting.js'),('20180823104008-add-NBC10-OA-templates.js'),('20180824225907-addNBCMiamiTemplate.js'),('20180827105157-add-NBC-CT-templates.js'),('20180921214848_addCustomPresTemplateCol.js'),('20180926212125_addTLMDWeatherTemplate.js'),('20181001155136-addTWSettingCols.js'),('20181001155711-add-PwC-template.js'),('20181105083444-add-NBC-CT-templates.js'),('20181209111930-addPlanCharacteristicTables.js'),('20181209112607-fillPlanCharacteristicTables.js'),('20181209113520-updatePlanTableColumns.js'),('20181209114225-updatePlanTableWithCharacteristics.js'),('20181219113234_addSubscriptionIdCol.js'),('20181221140622-tieFeaturesToTiers.js'),('20181225154555-replaceFeatures.js'),('20181225162111-addTierFeatures.js'),('20181226190942_addFeatureDescription.js'),('20190108220559_addSupportFeaturesToHigherTiers.js'),('20190111152819-modifyPlanPriceCol.js'),('20190122152354-modifyEmailSupportDesc.js'),('20190122154648-modifyUnlimitedSurveysDesc.js'),('20190306123842-addPollsPageLengthCol.js'),('20190306152312_addTextReplyEnabledCol.js'),('20190317214758_addAmericanBeautyTemplate.js'),('20190320125203_addSportsAwardsResultsTemplate.js'),('20190513132912-add_cta_string.js'),('20190514123503-unicode-support-for-user-settings.js'),('20190523170019-addEventCodeCol.js'),('20190528141035-updateEventCodesToMatchAccountNames.js'),('20190604172958-addPossibleEventCodesTable.js'),('20190620065350-update-cta-strings.js'),('20190702130358-addGeneralPurpleTemplate.js'),('20190702130358-addGeneralSliderTemplate.js'),('20190717223621-addPwCWeb2019Template.js'),('20191014143200-add-deactivatingDate.js'),('20191113131154-add-phone-number-count-to-plans.js'),('20191113131341-add-messaging-sid-user_settings.js'),('20191114075931-addUniOfOregonTemplates.js'),('20191121102816-addNBCPhillyTemplates.js'),('20200216145517-addUsedFieldToPossibleEventCodes.js'),('20200216150448-updateUsedPossibleCodes.js'),('20200310001615-add-ace-group.js'),('20200317145825-aceTemplate.js'),('20200323151552-addAnonymousVotingToPollSetting.js'),('20200331164152-add-user-revision-column.js'),('20200409140650-add-keywordEnabled-field-to-poll-settings.js'),('20200423105502-addRaveTemplate.js'),('20200504085644-addTelemundo1Template.js'),('20200505163022-addNBC1Template.js'),('20200512074143-addTelemundo1InstructionsTemplate.js'),('20200512095110-addNBC1Instructions.js'),('20200512160245-add-stay-tuned-template-config.js'),('20200512160723-set-default-stay-tuned-template.js'),('20200515144038-hideTemplates.js'),('20200530141547-add-columns-poll-settings.js'),('20200601083110-add-hidden-field-features.js'),('20200601084434-add-new-features.js'),('20200601094457-add-user-features-table.js'),('20200601096457-create-user-features-properies.js'),('20200608005903-addUserTemplatePropertiesTable.js'),('20200614042940-addFeaturesDefaultCol.js'),('20200616124754-stay-tuned-background.js'),('20200616193541-newRavePlayTemplateHorizontal.js'),('20200617052543-powerMedia.js'),('20200618212626-lstarPlayTemplate.js'),('20200709222051-addTelemundoPrTemplate.js'),('20200723054028-addNBCFullScreenOATemplates.js'),('20200725220631-addNbcLowerThirdOATemplate.js'),('20200806173610-add-on-delete-cascade-user-template-property.js'),('20200824000001-addNextGenTemplate.js'),('20200824174433-addCovenantHouseTemplate.js'),('20200903000002-updatePollSettings.js'),('20200917203248-addInviteTable.js'),('20200921000001-updateTemplateThumbnail.js'),('20200922192627-addAppSumoCodeTable.js'),('20200922195416-addAppSumoPlanTable.js'),('20200922195748-addAppSumoPlans.js'),('20200922204218-addAppSumoCodes.js'),('20200924210134-addSourceCol.js'),('20200929035816-addGVHorizontal1template.js'),('20200930140136-rename-stay-tuned-templates.js'),('20201002000001-addBackgrounds.js'),('20201016132630-addDetuneOATemplate.js'),('20201105112411-add-chat-enabled.js'),('20201125043015-addIsHorizontalColToPollSettings.js'),('20201125152546-add-nextgen-wordcloud.js'),('20201125152555-add-nextgen-openended.js'),('20201125233219-hideOldBackgrounds.js'),('20201204013955-updateAppSumoPlanNames.js'),('20201207172949-appSumoPlanPricesZeroed.js'),('20201210151207-add-option-image-id.js'),('20201211113649-add-bucket-key-column.js'),('20201211143100-add-planId-to-user-info.js'),('20201212030258-makeNextGenPublic.js'),('20201216000002-updatePollSettings.js'),('20201216000003-updatePollSettings.js'),('20201221000001-insertLimit.js'),('20201221104519-add-app-sumo-participant.js'),('20201221105059-change-app-sumo-responses.js'),('20201221110631-update-appsumo-existing-responses.js'),('20201221150333-set-participants.js'),('20201222210709-addPresentationBackgroundCol.js'),('20201224165109-add-features-to-prepium-plan.js'),('20201225151516-create_plan_mediums.js'),('20201225151747-fillplan-mediums.js'),('20201225151840-add-medium-to-plans.js'),('20201229095943-addMultiSelectCol.js'),('20210120104203-make-nextgen-public.js'),('20210120104243-insert-nextgen-to-user-templates.js'),('20210127000001-updateFeatureTable.js'),('20210202121131-addHeaderImageCol.js'),('20210204000001-updateFeatureTable.js'),('20210205223942-eventTables.js'),('20210311000002-addPlanTier.js'),('20210311000002-addPlanTierFixes.js'),('20210930110439-add-captchaEnabled-field.js'),('20211201000001-addChatPlans.js'),('20211201000002-addChatPlanMediumConfig.js'),('20211201000002-addChatPlanUserStatus.js'),('20211206000002-addChatPlanLimits.js'),('20220114000001-addChatPlanLengths.js'),('20220202123547-user-remove-amplitude.js'),('20220203000001-addChatPlanLengths.js'),('20220210000001-updateChatPlanParticipants.js'),('20220328002307-20220327-addSkipPollCol.js'),('20220609175945-addTimeLimitCol.js'),('20220711093222-add-new-plan_tiers.js'),('20220711102723-add-need-to-contact-to-plans.js'),('20220714213820-addProductCol.js'),('20220720000001-add-plan-tier.js'),('20220721000001-add-plan-features.js'),('20220721000004-add-plan-limits.js'),('20220909100939-change-notification-text-type.js'),('20220926-addAutoShowRepliesEnabled.js'),('20221017151454-add-revision-column-poll-table.js'),('20221023140000-addPollDescription.js'),('20221216110219-chat-free-expiration-plan.js'),('20230227140000-add-IsPrivate-PollSettings.js'),('20230228141500-AddOptIn-pollsettings.js'),('20230703044319-add_new_tier.js'),('202308241170000-add-whitelistId-PollSettings.js'),('202403201200-update-plan-tiers-and-prices.js'),('202403201300-deprecate-old-plans.js'),('202403201400-update-web-only-plan-display-name.js'),('202403201500-update-responses-limit-plus-and-free-plans.js'),('202403201600-update-responses-limit-free-plan.js'),('202411081170000-add-authmethods-PollSettings.js'),('20241126142224-update-users-tours.js'),('20241126150000-update-polls-position.js'),('20250106000000-add-isPaidUser-flag.js'),('20250115000000-add-branding-fields-to-polls.js'),('20250116000001-add-ranking-type-to-poll.js'),('20250116000002-add-ranking-data-to-poll-voters.js'),('20250120000000-add-profile-picture-to-auth-user.js'),('20250227130916-update-poll-for-sorting.js'),('20250319175710-addUserVerified.js'),('20250327131153-update-polls-positions-v2.js'),('20250408191407-update-poll-positions.js'),('20250424090000-addLabelToPoll.js'),('20250424090001-addImageToPollSettings.js'),('20250430054849-migrate-dynamo.js'),('20250505134313-add-last-login-date.js'),('20250505163625-add-cancellation-date.js'),('20250518184501-update-active-poll-id-primary-key.js'),('20250519040344-update-poll-voters-primary-key.js'),('20250519083829-add-id-to-chat-guests.js'),('20250521224142-add-new-fields-and-cache-table.js'),('20250521224143-update-poll-model.js'),('20250521224144-update-poll-and-web-poll.js'),('20250521224145-update-web-poll-columns.js'),('20250527173112-add-phoneNumber-to-poll.js'),('20250529104556-add-isActive-to-web-poll.js'),('20250529140031-add-optIn-to-authentication-users.js'),('20250601115826-add-emogis-on-engagements.js'),('2025060129140031-insert-hardcoded-poll-feedback-poll.js'),('20250604123637-update-websocket-connections-primary-key.js'),('20250624124542-add-chat-notification-url-and-auth-metadata.js'),('20250630224038-add-chat-notify-field.js'),('20250707100000-change-group-channel-label-type-to-string.js'),('20250714000001-fix-feedback-parent-constraint.js'),('20250905122332-update-response-count-column.js'),('20251202154442-fix-textreply-emoji-support.js'),('20251215000100-create-user-poll-responses.js'),('20251215000200-remove-auth-user-responseCount.js'),('20251217181940-create-onboarding-table.js'),('20251217192358-add-onboarding-completed-to-auth-user.js'),('20251219142622-add-onboarding-synced-at-to-onboarding.js'),('20251222141845-update-onboarding-completed-for-verified-users.js'),('20251222182652-add-verification-reminder-sent-to-auth-user.js'),('20251222182925-set-verification-reminder-sent-for-verified-users.js'),('20251231093823-add-unique-pollid-analytics.js'),('20260220120000-add-polls-phoneNumber-isActive-index.js'),('20260306120000-add-isBranded-to-templates.js'),('20260310120000-backfill-display-name-from-email.js'),('20260317120000-add-logo-to-polls-and-poll-groups.js'),('20260319120000-addAnswerFeedbackToPollSettings.js'),('20260320120000-add-video-fields-to-poll-settings.js'),('20260325120000-add-engagement-template-id-to-poll-group.js'),('20260330120000-changeAnswerFeedbackURLToText.js'),('20260406120000-add-active-to-templates.js'),('20260421120000-addHoverAnswerColorsToPollAndWebPoll.js'),('20260427120000-seed-default-user-template-properties.js'),('20260502120000-add-engagement-type-id-to-poll-groups.js'),('20260505103000-addAnswerBorderColorToPollAndWebPoll.js'),('20260513120000-addHeaderVideoToPollSettings.js'),('20260513120001-addHeaderVideoToWebPoll.js'),('20260518120000-ensure-headerVideo-on-web-poll.js'),('20260601120000-add-reandomize-PollSettings.js'),('20260603090900-add-correctOrder-PollSettings.js'),('20260611120000-add-restrictedValidation-PollSettings.js'),('addFeatureContent.js'),('addHearst_1.js'),('addHearst_2.js'),('addLimitContent.js'),('addPlanContent-20170713163037.js'),('addPlanFeaturesContent.js'),('addPlanLimitContent.js'),('addPollOptionImage-20170720151732.js'),('addPopularToAssets.js'),('addUserNamePanId-20170713151732.js'),('addWhiteHouseBackground.js'),('changeHTML5ToWeb.js'),('changeWEBTOCMS.js'),('removeEventBrandingFromFeatures.js'),('updateAccountName.js');
/*!40000 ALTER TABLE `SequelizeMeta` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `active_poll_ids`
--

DROP TABLE IF EXISTS `active_poll_ids`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `active_poll_ids` (
  `pollId` int DEFAULT NULL,
  `fb` tinyint(1) DEFAULT NULL,
  `sms` tinyint(1) DEFAULT NULL,
  `tw` tinyint(1) DEFAULT NULL,
  `userId` int DEFAULT NULL,
  `web` tinyint(1) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  KEY `pollId` (`pollId`),
  KEY `userId` (`userId`),
  CONSTRAINT `active_poll_ids_ibfk_1` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`),
  CONSTRAINT `active_poll_ids_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `active_poll_ids`
--

LOCK TABLES `active_poll_ids` WRITE;
/*!40000 ALTER TABLE `active_poll_ids` DISABLE KEYS */;
/*!40000 ALTER TABLE `active_poll_ids` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `active_twitter_polls`
--

DROP TABLE IF EXISTS `active_twitter_polls`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `active_twitter_polls` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pollId` int DEFAULT NULL,
  `optionId` int DEFAULT NULL,
  `hashtag` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `pollId` (`pollId`),
  KEY `optionId` (`optionId`),
  CONSTRAINT `active_twitter_polls_ibfk_1` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`),
  CONSTRAINT `active_twitter_polls_ibfk_2` FOREIGN KEY (`optionId`) REFERENCES `poll_options` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=67 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `active_twitter_polls`
--

LOCK TABLES `active_twitter_polls` WRITE;
/*!40000 ALTER TABLE `active_twitter_polls` DISABLE KEYS */;
/*!40000 ALTER TABLE `active_twitter_polls` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `analytics_option_source`
--

DROP TABLE IF EXISTS `analytics_option_source`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `analytics_option_source` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pollId` int DEFAULT NULL,
  `CMS` json DEFAULT NULL,
  `FB` json DEFAULT NULL,
  `Overall` json DEFAULT NULL,
  `SMS` json DEFAULT NULL,
  `TW` json DEFAULT NULL,
  `WEB` json DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `analytics_option_source_pollId_unique` (`pollId`),
  KEY `pollId` (`pollId`),
  KEY `idx_aos_pollId` (`pollId`),
  KEY `analytics_option_source_pollId_idx` (`pollId`),
  CONSTRAINT `analytics_option_source_ibfk_1` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1199086 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `analytics_option_source`
--

LOCK TABLES `analytics_option_source` WRITE;
/*!40000 ALTER TABLE `analytics_option_source` DISABLE KEYS */;
INSERT INTO `analytics_option_source` VALUES (1199085,1243030,'{\"id1706033\": 0, \"id1706034\": 0, \"id1706035\": 0, \"id1706036\": 0}','{\"id1706033\": 0, \"id1706034\": 0, \"id1706035\": 0, \"id1706036\": 0}','{\"id1706033\": 0, \"id1706034\": 0, \"id1706035\": 0, \"id1706036\": 0}','{\"id1706033\": 0, \"id1706034\": 0, \"id1706035\": 0, \"id1706036\": 0}','{\"id1706033\": 0, \"id1706034\": 0, \"id1706035\": 0, \"id1706036\": 0}','{\"id1706033\": 0, \"id1706034\": 0, \"id1706035\": 0, \"id1706036\": 0}','2026-06-26 02:08:30','2026-06-26 02:08:30');
/*!40000 ALTER TABLE `analytics_option_source` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `appsumo_codes`
--

DROP TABLE IF EXISTS `appsumo_codes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appsumo_codes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `redeemingUserId` int DEFAULT NULL,
  `code` varchar(255) NOT NULL,
  `updatedAt` datetime DEFAULT NULL,
  `createdAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `redeemingUserId` (`redeemingUserId`),
  CONSTRAINT `appsumo_codes_ibfk_1` FOREIGN KEY (`redeemingUserId`) REFERENCES `auth_user` (`userId`)
) ENGINE=InnoDB AUTO_INCREMENT=10010 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appsumo_codes`
--

LOCK TABLES `appsumo_codes` WRITE;
/*!40000 ALTER TABLE `appsumo_codes` DISABLE KEYS */;
/*!40000 ALTER TABLE `appsumo_codes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `appsumo_plans`
--

DROP TABLE IF EXISTS `appsumo_plans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appsumo_plans` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `numCodes` int NOT NULL,
  `numUsers` int NOT NULL,
  `responses` int NOT NULL,
  `price` int NOT NULL,
  `updatedAt` datetime DEFAULT NULL,
  `createdAt` datetime DEFAULT NULL,
  `participants` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appsumo_plans`
--

LOCK TABLES `appsumo_plans` WRITE;
/*!40000 ALTER TABLE `appsumo_plans` DISABLE KEYS */;
/*!40000 ALTER TABLE `appsumo_plans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assets`
--

DROP TABLE IF EXISTS `assets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `assets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `uri` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `label` varchar(255) DEFAULT NULL,
  `hidden` tinyint(1) DEFAULT '0',
  `bucketKey` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15171 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assets`
--

LOCK TABLES `assets` WRITE;
/*!40000 ALTER TABLE `assets` DISABLE KEYS */;
INSERT INTO `assets` VALUES (1,'/9f82113b31d8f431b9dc3c7f6e177fa557d782b65a39d2.57211847.jpg','background','Generic Grid Dark',1,NULL),(10,'/static/img/brandingTemplates.png','template','Branding Template',0,NULL),(11,'/static/img/general.png','template','General',0,NULL),(12,'/static/img/general_with_images.png','template','General with Images',0,NULL),(13,'/static/img/general_orange_options.png','template','General (Orange Options)',0,NULL),(14,'/add97a654388084c7a473d7a20ca323657d7831c03d966.41886503.jpg','background','Generic Light',1,NULL),(19,'/c9bf4f26ca65883fa9a4e848ff4c127d57d873d8c24a15.73717255.jpg','background','Generic Grid Light',1,NULL),(20,'/8bcf9a0ef6dfe79c43e8ea8347d4a5b357d87433503cf9.90515299.jpg','background','Generic Waves',1,NULL),(21,'/06d2b5781dd2ca45827ddb72179499a857d87467afea67.76777328.jpg','background','Generic Bubbles',1,NULL),(30,'/static/img/general_orange_options.png','template','General (Orange Options)',0,NULL),(31,'/static/img/popular.png','template','Popular',0,NULL),(32,'/06bb61d310a82135b77828e193018b5657d7837be165f3.11169676.jpg','background','Politics White House',1,NULL),(33,'/0beb5117d4b3ec427c65c2197ea6896c57d7834575b222.35783529.jpg','background','Politics Squares',1,NULL),(34,'/a53a8dcc628c8626af5be143af249e0257d7839eb263c2.01988519.jpg','background','Sports Light',1,NULL),(35,'/32331df20d3a66f27a3c0e066ff0528b57d783b3869bf2.53596009.jpg','background','Sports Dark',1,NULL),(36,'/ff0b0338fd2d69988bb220da51242e3757d8dbcd484e08.53802273.jpg','background','American Flag Light',0,NULL),(37,'/1f50c872d990581ba1f1fa892fb25dfd581004776629d1.84493745.png','background','American Flag Dark',1,NULL),(38,'/21b81cc97bcc85d53d9d662c48c28c83581004d8774799.85953842.jpg','background','Blue NBC',0,NULL),(39,'/60f7b2969aa4bbc8c8b6caf13e50381158f7e32098d3f3.67961280.jpg','background','Red Aurora',1,NULL),(40,'/eafcb99dba88d2627807e51dd9d810df59491943569de7.68191425.png','background','Parchment',1,NULL),(41,'/5e9b11322a44ce694947e379489d775959499c9860d0f8.70112452.png','background','Dark Blue',1,NULL),(42,'/HTV_HCF_bckgrnd.jpg','background','High School Football',1,NULL),(43,'/362533d78b7e04121aaad5537395b42b599f4329ca5fe7.98159729.jpg','background','Big Game',0,NULL),(44,'/static/img/hearst_1.png','template','Hearst_1',0,NULL),(45,'/7f89d4dbd854fc2c625a89f4760bc2a859cf6a68006219.56126015.png','background','White House',0,NULL),(46,'/static/img/hearst_1.png','template','hearst_1',0,NULL),(47,'/static/img/hearst_2.png','template','hearst_2',0,NULL),(48,'/366b462911051a6e39c100eb56953c6a.png','background','HTV-DWTS 1',1,NULL),(49,'/277bd935f079fe83a9dd6c11813572c2.png','background','HTV-Airport 1',1,NULL),(50,'/7c7c8095de20577644dd473b03103b6f.png','background','HTV-Alarm-Clock 1',1,NULL),(51,'/f36053211502beef8cdba748b87c92fb.png','background','HTV-Auto-Racing 1',1,NULL),(52,'/437e8d21469227d866ffb09c3c0c1284.png','background','HTV-Auto-Racing 2',1,NULL),(53,'/be898c5b0c6c767765464106ba700f88.png','background','HTV-Baseball 1',1,NULL),(54,'/1d7fe1243621716eac1f5e63e2e0a95d.png','background','HTV-Basketball 1',1,NULL),(55,'/305d91122f498a3c0fa2c0887ee4b094.png','background','HTV-Christmas 1',1,NULL),(56,'/2126881beb4ef04409e9c4a417e6fa3f.png','background','HTV-Crime 1',1,NULL),(57,'/703d9f021872264f0ecd0acdc83c394f.png','background','HTV-Default 1',1,NULL),(58,'/193d8c6188f1d357f09300d23df35cec.png','background','HTV-Fall 1',1,NULL),(59,'/d31a0092deefacf438fed5e05e0b66c2.png','background','HTV-Football 1',1,NULL),(60,'/a279ada9b38a63a37acf5b67de29193c.png','background','HTV-Hacking-Security 1',1,NULL),(61,'/dcc6ef4e67a20783fe6e491f0c950e6a.png','background','HTV-Halloween 1',1,NULL),(62,'/e7e55fa6c2aa4202e3e033f21bef04b9.png','background','HTV-Hockey 1',1,NULL),(63,'/8c616ebeda432fc57aeb46ab70023e70.png','background','HTV-Holidays 1',1,NULL),(64,'/9031e848755e6806a63ea7e3c2507e6b.png','background','HTV-Lightning-Weather 1',1,NULL),(65,'/3e9ccc458aea965c0c30ba0b9b85431b.png','background','HTV-Medical 1',1,NULL),(66,'/77e915b180cb433af9e5cd534466b064.png','background','HTV-Military Vets 1',1,NULL),(67,'/10b1b5d5885e2eb865aa26e07c44b237.png','background','HTV-Movie-Theater 1',1,NULL),(68,'/cebed839c5fabd21b367001ea6268476.png','background','HTV-Pentagon 1',1,NULL),(69,'/70223ea595b1e1537ec363220c6f7427.png','background','HTV-School-Buses 1',1,NULL),(70,'/d24b9c6957d75a5b21abffc323eac229.png','background','HTV-Schools 1',1,NULL),(71,'/6fd57f7984769cc70d67eb183276be0a.png','background','HTV-Shopping 1',1,NULL),(72,'/90c298e2045c5963176d52cc1d0022c9.png','background','HTV-Stock-Market 1',1,NULL),(73,'/355e5629d473cae3d7c9f3ad3c9784a0.png','background','HTV-Supreme-Court 1',1,NULL),(74,'/723f7a18fb56af76c814205eefa49ca8.png','background','HTV-Thanksgiving 1',1,NULL),(75,'/d8ee63df6e60acb6d2cdcc7cccc6445a.png','background','HTV-Traffic 1',1,NULL),(76,'/40f7122c78ab1c26955ebfb79f86081b.png','background','HTV-US-Capitol 1',1,NULL),(77,'/cf7a189aa61d60efe56e3d6b7dbbf2b3.png','background','HTV-US-Flag 1',1,NULL),(78,'/b6d8a331d2630018b34ca0ba3aabe326.png','background','HTV-Vote-Buttons 1',1,NULL),(79,'/8f11efca5fc4d6f7a37bd39f0b68b8c1.png','background','HTV-White-House 1',1,NULL),(80,'/ca54d69fc18507fbe475e94c40a9701f.png','background','HTV-Winter-Weather 1',1,NULL),(81,'/7430683c7e60e00dfc12ab4c3c3e9673.png','background','HTV-Addiction 1',1,NULL),(82,'/c2d01450ad9dd7d8ce70b34d109f8e42.png','background','HTV-The-Voice 1',1,NULL),(83,'/ecfc764cbf70ae929dd64d93c855f2fc.jpg','background','ExM-Stones 1',1,NULL),(84,'/90d89875df714e88e99780cbcabd4f9e.jpg','background','ExM-Stars 1',1,NULL),(85,'/8a2e2189b08da647be0b82f2a915324e.jpg','background','ExM-Sports 1',1,NULL),(86,'/static/img/thinList.png','template','Short Options',0,NULL),(87,'/static/img/thinListWithImages.png','template','Short Options With Images',0,NULL),(88,'/static/img/twoOption.png','template','Two Options Circular',0,NULL),(89,'/static/img/YesNo.png','template','Yes / No',0,NULL),(90,'/static/img/teal.png','template','Teal',0,NULL),(91,'/C91oZnBy2od4jvWPgUiBj9kZgcpEch.jpg','background','Fuse',1,NULL),(92,'/static/img/tealWithImages.png','template','Teal With Images',0,NULL),(93,'/static/img/poll-thumb-correct-answer.png','template','Correct Answer',0,NULL),(94,'/static/img/instructions-question-only.png','template','Question with CTA',0,NULL),(95,'/static/img/poll-thumb-actual-poll.png','template','Play Poll',0,NULL),(96,'/static/img/poll-thumb-leaderboard.png','template','Leaderboard On-Air',0,NULL),(97,'/static/img/poll-thumb-instructions.png','template','Poll with CTA',0,NULL),(98,'/static/img/twoOptionsBlueLTOA.jpg','template','Blue Lower Third (2 Options)',0,NULL),(99,'/static/img/blueCityOA.jpg','template','Blue City',0,NULL),(101,'/static/img/skyWithImages.png','template','Sky With Images',0,NULL),(102,'/static/img/skyPlain.png','template','Sky',0,NULL),(103,'/static/img/skyYesNo.png','template','Sky Yes/No',0,NULL),(104,'/static/img/skyLowerThirdQuestion.png','template','Sky Lower Third Question',0,NULL),(105,'/static/img/skyLowerThirdResults.png','template','Sky Lower Third Results',0,NULL),(106,'/static/img/skyResults.png','template','Sky Results',0,NULL),(107,'/static/img/blueNBC.png','template','Plain Blue',0,NULL),(108,'/dpz4yao1qvx5h24w9xahk3u0ey71hp.png','background','Color Waves',1,NULL),(109,'/dpz4yao1qvx5h24w9xahk3u0ey71hp.png','background','Color Waves',1,NULL),(110,'/static/img/telemundo47Instructions.png','template','Telemundo 47 Instructions',0,NULL),(111,'/static/img/telemundo47Results.png','template','Telemundo 47 Results',0,NULL),(112,'/MRz8I1TUau3issWkzRSKzUlZXljnvq.jpg','background','WNJU Blue Gradient',1,NULL),(113,'/b2CPYVgXAdZvDYsGtUbtWQa1rrbwcg.jpg','background','WNJU Blue Solid',1,NULL),(114,'/2UZ0VzwluQeudwvkpq57t83ZsBAGXa.jpg','background','WNJU Red Gradient',1,NULL),(115,'/Cd1WZE8IsuWWP59fFklMZZX0rOfREq.jpg','background','WNJU Red Solid',1,NULL),(116,'/static/img/telemundoBasicRed.png','template','Telemundo Basic',0,NULL),(117,'/static/img/telemundoYesNoBlue.png','template','Telemundo Yes/No',0,NULL),(118,'/static/img/imvbkd8psl38k50d24jng5smdes15s.png','template','Word Cloud Feedback',0,NULL),(119,'/static/img/ohyb0oavils857jc93z13cgz4gbl2k.png','template','Open Ended Feedback',0,NULL),(120,'/static/img/metlifeVote.jpg','template','Metlife Vote',0,NULL),(121,'/static/img/metlifeFeedback.jpg','template','Metlife Feedback',0,NULL),(122,'/static/img/metlifeCategories.jpg','template','Metlife Categories',0,NULL),(123,'/static/img/metlifeVote.jpg','template','Metlife Vote (ES)',0,NULL),(124,'/static/img/metlifeFeedback.jpg','template','Metlife Feedback (ES)',0,NULL),(125,'/static/img/metlifeCategories.jpg','template','Metlife Categories (ES)',0,NULL),(126,'/static/img/NBCBA1.png','template','NBC Bay Area 1',0,NULL),(127,'/static/img/NBCBALT1.png','template','NBC Bay Area LT 1',0,NULL),(128,'/static/img/NBCBALT1Results.png','template','NBC Bay Area LT 1 Results',0,NULL),(129,'/static/img/telemundoMiamiWithFeedback.png','template','Telemundo Miami (with feedback)',0,NULL),(130,'/static/img/theChoice1.png','template','The Choice 1',0,NULL),(131,'https://static.excitem.com/84c34f0b16e079a4067da7366ad45db1','background','ju ju',1,NULL),(132,'https://static.excitem.com/ce3e3505402262a11db897a0fa888fb9','background','Blurred Gold',1,NULL),(133,'https://static.excitem.com/635285754cab670c1b7d3bd0fac18ec2','background','Cat',1,NULL),(134,'https://static.excitem.com/1e93612061ebb6daa766019ca59181e9','background','Mountain',1,NULL),(135,'https://static.excitem.com/8d7f54846f026c1631aacb56c19cae3c','background','T100',1,NULL),(136,'https://static.excitem.com/52e0271f36faa833236ec7f44824ec08','background','Dragon',1,NULL),(137,'https://static.excitem.com/51442507c4b1c78a3cf634f2db862e0d','background','Water',1,NULL),(138,'https://static.excitem.com/1799ff4a5e2882563e3492eb591841c0','background','Water',1,NULL),(139,'https://static.excitem.com/d9605c3c736fab3d65cf7bf913c220a6','background','Name',1,NULL),(140,'https://static.excitem.com/b0339863c37f2a3ed7108e5272cd9ec8','background','Cat',1,NULL),(141,'https://static.excitem.com/ce95225053add3d28625b25b7e9965fc','background','wkk',1,NULL),(142,'https://static.excitem.com/ad95fcc40c55658fb19c27a195449053','background','Cat',1,NULL),(143,'https://static.excitem.com/d3607b1b18ed10d8f7faa944345b1d32','background','Box',1,NULL),(144,'https://static.excitem.com/9cbd5fbae9cfa49ccbfe2545cfec3beb','background','Running Cat',1,NULL),(145,'https://static.excitem.com/87f05ef2514475674195ee0c3174801d','background','Ape',1,NULL),(146,'https://static.excitem.com/265eae9b99b3ff53a855e824ed14bb5d','background','????',1,NULL),(147,'https://static.excitem.com/c17513c99743efdc61a52a7c6e5d91f4','background','Blue T100',1,NULL),(148,'https://static.excitem.com/7726fd68889f153922368518711e2e15','background','Orange T100',1,NULL),(149,'https://static.excitem.com/85a5a4a32b01d500d34c9b5125265818','background','hey there',1,NULL),(150,'https://static.excitem.com/642ff74e7364be895a67c8b071a087a8','background','hey there',1,NULL),(151,'https://static.excitem.com/40a193f37a450d6022649061a95b18c4','background','Moth',1,NULL),(152,'https://static.excitem.com/78bfdfb73ba39135aacf5171760bd727','background','boom baraboom awesome moto man this is so long title amazing brrrrrrrrr vroom vrooom',1,NULL),(153,'https://static.excitem.com/7de294918e33a8367ce64670a836c8c2','background','Dice',1,NULL),(154,'https://static.excitem.com/e09cea43e74376615dbc16797ddb31db','background','lkawdkwad;awdaw;dkaw;lkd;lawk;ldk;awlkd;lawk;ldlkawdkwad;awdaw;dkaw;lkd;lawk;ldk;awlkd;lawk;ldlkawdkwad;awdaw;dkaw;lkd;lawk;ldk;awlkd;lawk;ldlkawdkwad;awdaw;dkaw;lkd;lawk;ldk;awlkd;lawk;ldlkawdkwad;awdaw;dkaw;lkd;lawk;ldk;awlkd;lawk;ldlkawdkwad;awdaw;dkaw',1,NULL),(155,'https://static.excitem.com/aa191cc6da4f1a76c5352099e0f233b6','background','Fish',1,NULL),(156,'https://static.excitem.com/cafe5566a76e2a2d1852971bd911ac8a','background','Dragon',1,NULL),(157,'https://static.excitem.com/4308de9df33730954596da764192fd35','background','Mount Chomolungma',1,NULL),(158,'https://static.excitem.com/a6479f37fc7df53555b8c817477a2056','background','banner',1,NULL),(159,'https://static.excitem.com/8fdd690809a5df152d7be84e55fde424','background','round',1,NULL),(160,'https://static.excitem.com/5988da477778a24c9f1f6bb8481e5bb2','background','Gold',1,NULL),(161,'/static/img/NBC10HSBInstructionsOA.png','template','NBC 10 HSB Instructions',1,NULL),(162,'/static/img/NBC10HSBResultsOA.png','template','NBC 10 HSB Results',1,NULL),(163,'/static/img/decision2018.png','template','Decision 2018',0,NULL),(164,'/static/img/NBCCTLT1.png','template','NBC CT LT 1',1,NULL),(165,'/static/img/NBCCTLT12Opts.png','template','NBC CT LT 1 (2 options)',1,NULL),(166,'/static/img/NBCCTLT1Images.png','template','NBC CT LT 1 (images)',1,NULL),(167,'/static/img/NBCCT1.png','template','NBC CT 1 (General)',1,NULL),(168,'/static/img/NBCCT2Opts.png','template','NBC CT 1 (2 Options)',1,NULL),(169,'/static/img/NBCCTYesNo.png','template','NBC CT 1 (Yes/No)',1,NULL),(170,'/static/img/tlmdWeather.jpg','template','Telemundo Weather',0,NULL),(171,'/static/img/PwC.png','template','PwC 1',0,NULL),(172,'/static/img/NBCCTLT2Images.png','template','NBC CT LT 2 (images)',1,NULL),(173,'/static/img/americanBeauty.png','template','American Beauty',0,NULL),(174,'/static/img/sportsAwardsResults.png','template','Sports Awards Results',0,NULL),(175,'https://static.excitem.com/5a9234d6915bf5ad4ea7e1c014b60aaf','background','test',1,NULL),(176,'https://static.excitem.com/c6d1ecfd0e57ce8eba1ce695637c9210','background','sports awards 1',1,NULL),(177,'https://static.excitem.com/6be4c5c61a655075f648ca9f50eb3abe','background','Test',1,NULL),(178,'https://static.excitem.com/d6cac37f299bbf4bf1d8bc163ff4195c','background','Test',1,NULL),(179,'/static/img/generalPurple.png','template','General (Purple Options)',0,NULL),(180,'/static/img/generalSlider.png','template','General Slider',0,NULL),(181,'/static/img/PwCWeb2019.png','template','PwC Web 2019',0,NULL),(182,'https://static.excitem.com/4300ed689db1d5190795cab1ebea83d8','background','big game',1,NULL),(183,'https://static.excitem.com/0948e94681872c867b29eb6178f9db8d','background','bog game jpg',1,NULL),(184,'https://static.excitem.com/ba7dcb8670e48693996c71367b10105e','background','myimg',1,NULL),(185,'https://static.excitem.com/1146dee60b85ad64b579064f803f509a','background','flower1',1,NULL),(186,'https://static.excitem.com/38c878bc416be91133b265cb6d151e44','background','bkimg1',1,NULL),(187,'https://static.excitem.com/66638bae9c7544caa0f52b4a6901736c','background','bkimg2',1,NULL),(188,'https://static.excitem.com/05e26fd781b9309bca4201b91c452950','background','bkimg3',1,NULL),(189,'https://static.excitem.com/e518509d62a506821ffc22bc724cbb19','background','bkimg3',1,NULL),(190,'https://static.excitem.com/73a9c21c0425cff144aaaa1dd3fbeb95','background','bkimg4',1,NULL),(191,'https://static.excitem.com/1715c1d7e0a6505b3581b2b3b5bdbf89','background','#$#$%!#!@#!',1,NULL),(192,'/static/img/uniOfOregon1.png','template','U Of Oregon 1',1,NULL),(193,'/static/img/uniOfOregonOA1.png','template','U Of Oregon Results',1,NULL),(194,'/static/img/nbc10ClassicLight.png','template','Classic Light',1,NULL),(195,'/static/img/nbc10ClassicDark.png','template','Classic Dark',1,NULL),(196,'/static/img/aceGeneral.png','template','Ace General',1,NULL),(197,'https://static.excitem.com/bb9ccc905f8cea799ebc97d83a9df491','background','Nature',1,NULL),(198,'/static/img/telemundo1.jpg','template','Telemundo1',0,NULL),(199,'/static/img/nbc1.jpg','template','NBC1',0,NULL),(200,'/static/img/telemundo1Instructions.jpg','template','Telemundo1 Instructions',0,NULL),(201,'/static/img/nbc1Instructions.jpg','template','NBC1 Instructions',0,NULL),(202,'/static/img/rave.png','template','Rave',0,NULL),(203,'https://static.excitem.com/5cb252d4a845c496590a225eb2012ddf','background','B1',1,NULL),(204,'https://static.excitem.com/8fbb984ae5d738a49c91b1d177a49963','background','1',1,NULL),(205,'https://static.excitem.com/82a6ad8445115e30e55c913a427bf787','background','2',1,NULL),(206,'https://static.excitem.com/ff988db5aed8ee97147604344db37611','background','3',1,NULL),(207,'https://static.excitem.com/8fae2e5a5b2659c07491f46554a28341','background','4',1,NULL),(208,'https://static.excitem.com/81f1fc90293deb43510d45b5416cd36e','background','5',1,NULL),(209,'https://static.excitem.com/6335b4633fe51c4c75301dc6827226f7','background','6',1,NULL),(210,'https://static.excitem.com/7b4c54f365e1fc52067ea40cf738d477','background','7',1,NULL),(211,'https://static.excitem.com/5edea733f64d47842afaaad2e01ca3fc','background','8',1,NULL),(212,'https://static.excitem.com/19caa0501dc5c50f13619089d5ac7454','background','9',1,NULL),(213,'https://static.excitem.com/295ae4b50d85732bfffc15075b99460b','background','10',1,NULL),(214,'https://static.excitem.com/9793032acf15426cdab0ba47a3a90a69','background','11',1,NULL),(215,'https://static.excitem.com/9ff37d062d350e9421d87a487245a2a0','background','12',1,NULL),(216,'https://static.excitem.com/906366f4ec25c49f5c17f303d7cd83cc','background','13',1,NULL),(217,'https://static.excitem.com/70f7778f0be26fc4e220e1931e0759bd','background','14',1,NULL),(218,'https://static.excitem.com/8100b54a2ba5438c25b10085837f9a4d','background','buterfly',1,NULL),(219,'https://static.excitem.com/8ea35d2af3e27d04a42fb0a661797b1b','background','nbc',1,NULL),(220,'https://static.excitem.com/8317ac644c1a4557a377895379a6b767','background','bkj',1,NULL),(221,'/static/img/raveHorizontal.png','template','Rave Horizontal',0,NULL),(222,'/static/img/powerMediaLT1.png','template','Power Media LT 1',1,NULL),(223,'/static/img/powerMedia1.png','template','power Media 1',1,NULL),(224,'/static/img/lstar.png','template','LStar',0,NULL),(225,'https://static.excitem.com/29987ce057a79efa8677c806f3e98675','stay-tuned','Custom background 1',1,NULL),(226,'https://static.excitem.com/2b98fbf35ce950bd805aaaff3ec642f7','stay-tuned','Custom background 2',1,NULL),(227,'https://static.excitem.com/36ba223021532e3c50f6120aedc28554','stay-tuned','Custom background 3',1,NULL),(228,'https://static.excitem.com/5b52d20ea5ee2f9a6d89293658da2005','stay-tuned','Custom background 4',1,NULL),(229,'https://static.excitem.com/eddf18e0676c4511bfcdae1653d2d74e','stay-tuned','Custom background 5',1,NULL),(230,'https://static.excitem.com/7e5637115fb4ba7b0908a4879be34ee7','stay-tuned','Custom background 6',1,NULL),(231,'https://static.excitem.com/3b817a99fe36df203e1a9287d1b716fb','stay-tuned','Custom background 1',1,NULL),(232,'https://static.excitem.com/2602fe8e2a9532150ddaad366286b3ea','stay-tuned','Custom background 2',1,NULL),(233,'https://static.excitem.com/a0c86fe08a8a40e8f0a48437aa68f54f','background','name',1,NULL),(234,'/static/img/telemundoPR.png','template','Telemundo PR',0,NULL),(235,'https://static.excitem.com/57c857305176cb56c530416a5eb15924','background','my template',1,NULL),(236,'https://static.excitem.com/a7c8de15d9498008fe410ee20416646e','background','MY TEMPLATE',1,NULL),(237,'https://static.excitem.com/bad8ad8ac78178acabeb0d5a9caff294','background','uploaded',1,NULL),(238,'https://static.excitem.com/e6c6ee12d69cfcc087b879a8144cd280','background','bloodborne',1,NULL),(239,'https://static.excitem.com/1e54420613b4ecb7862eedeaa5686f2e','stay-tuned','Custom background 1',1,NULL),(240,'https://static.excitem.com/818f42fba58910c1dcde447375a63a3a','stay-tuned','Custom background 1',1,NULL),(241,'https://static.excitem.com/7a4fc076b53aeb58ca784104c65865b5','stay-tuned','Custom background 2',1,NULL),(242,'https://static.excitem.com/d2d8d5ebfb3b8edeaeb6926330a7c30d','stay-tuned','Custom background 3',1,NULL),(243,'https://static.excitem.com/375e5ae37c1f907b2784d85a290286ee','stay-tuned','Custom background 4',1,NULL),(244,'https://static.excitem.com/209859061162a6f558cb48d5f078157b','stay-tuned','Custom background 5',1,NULL),(245,'https://static.excitem.com/e384a035276492a3f3875f477045153b','stay-tuned','Custom background 3',1,NULL),(246,'https://static.excitem.com/ee94aa20e1ee44e818adf3f17d776b9a','stay-tuned','Custom background 4',1,NULL),(247,'https://static.excitem.com/207f803409e3e14d1540cb59d3fbd7db','stay-tuned','Custom background 5',1,NULL),(248,'https://static.excitem.com/dc22493f54ce9e2f316bf8d7bcc686d9','stay-tuned','Custom background 1',1,NULL),(249,'https://static.excitem.com/e3bea1a2864fd01404d0ac211178eea3','stay-tuned','Custom background 1',1,NULL),(250,'https://static.excitem.com/f924b9b7088b82e5200e074a736d983c','stay-tuned','Custom background 2',1,NULL),(251,'https://static.excitem.com/328b74db67e49a098e6c561d8927623d','stay-tuned','Custom background 1',1,NULL),(252,'https://static.excitem.com/ca694a1b725e12eb7bdefef2b07daa54','background','jndxn',1,NULL),(253,'https://static.excitem.com/c6d843e263f2025c2dcddc723ff12697','background','jbjbj',1,NULL),(254,'https://static.excitem.com/2a63e13c5729de81c6586498b974e483','stay-tuned','Custom background 2',1,NULL),(255,'https://static.excitem.com/0a1999517bc8ea32cd5d8eda3aad449b','stay-tuned','Custom background 3',1,NULL),(256,'https://static.excitem.com/9debc2d134102a3fe0dce2e019ea559c','stay-tuned','Custom background 4',1,NULL),(257,'https://static.excitem.com/0b4f066ec714c196e06017dd237e20f6','stay-tuned','Custom background 5',1,NULL),(258,'https://static.excitem.com/78436874c1f210a6e7065c1a759418a2','stay-tuned','Custom background 6',1,NULL),(259,'https://static.excitem.com/6d8dc868f210ffdce4f8bb8d60ad11f5','stay-tuned','Custom background 7',1,NULL),(260,'https://static.excitem.com/cbcd81ca1d13bdad34f35b7101aecdfc','stay-tuned','Custom background 8',1,NULL),(261,'https://static.excitem.com/4b8b61f37aa83db688e1ddee6c957261','stay-tuned','Custom background 9',1,NULL),(262,'https://static.excitem.com/7f98532aa1db6e5b24bce11236397eaf','background','colors',1,NULL),(263,'https://static.excitem.com/79d2ec302133add73b490e3574396cfc','stay-tuned','Custom background 3',1,NULL),(264,'https://static.excitem.com/f74d98ecbcc3c777d585da22ab454766','stay-tuned','Custom background 2',1,NULL),(265,'https://static.excitem.com/741b241a548fbf1416a5c37d652b39a0','stay-tuned','Custom background 4',1,NULL),(266,'https://static.excitem.com/1c26cc27c757b21e261d3c56bb35b255','stay-tuned','Custom background 3',1,NULL),(267,'https://static.excitem.com/6cf5c89855b4450fc42f914e9d20e7a4','stay-tuned','Custom background 4',1,NULL),(268,'https://static.excitem.com/c79c81651c7632f878e2a771142f2070','stay-tuned','Custom background 5',1,NULL),(269,'https://static.excitem.com/7b26b3246aaa86afaec9ce857a40e00a','stay-tuned','Custom background 5',1,NULL),(270,'https://static.excitem.com/94f99a118cedd4fab9a5f78dd36c7f5d','stay-tuned','Custom background 6',1,NULL),(271,'https://static.excitem.com/e797fbf5e6077eeaedec42b23298f939','stay-tuned','Custom background 10',1,NULL),(272,'https://static.excitem.com/edfdd453dfc46715dfc9594b0693e4bc','stay-tuned','Custom background 11',1,NULL),(273,'https://static.excitem.com/d60de6787e5e121f68933910048c0491','stay-tuned','Custom background 1',1,NULL),(274,'/static/img/darkNBCFullScreenOA.png','template','Dark NBC FullScreen',1,NULL),(275,'/static/img/lightNBCFullScreenOA.png','template','Light NBC FullScreen',1,NULL),(276,'/static/img/lightNBCLowerThirdOA.png','template','Light NBC Lower Third',1,NULL),(277,'https://static.excitem.com/662d943618e4b2ba7803eb5484c7bc3c','stay-tuned','Custom background 1',1,NULL),(278,'https://static.excitem.com/c122e40a1182df870d46c8a26a7d8746','stay-tuned','Custom background 2',1,NULL),(279,'https://static.excitem.com/570689da025a9fefbaf813041afd6d1c','stay-tuned','Custom background 3',1,NULL),(280,'https://static.excitem.com/f0d44534834974a12525bf7f81956aa3','stay-tuned','Custom background 1',1,NULL),(281,'https://static.excitem.com/6eea0eacba2cc4ed64cc185498a80598','stay-tuned','Custom background 2',1,NULL),(282,'https://static.excitem.com/371e10326c3ff1f46647fde22130a4c6','stay-tuned','Custom background 1',1,NULL),(283,'https://static.excitem.com/9ce8770f82e85a0c51ae9a09a41fe4d8','stay-tuned','Custom background 2',1,NULL),(284,'https://static.excitem.com/bf7c207a9c5ce286b8ce115343ac77ee','stay-tuned','Custom background 7',1,NULL),(285,'https://static.excitem.com/1908dd8be86dec94ed1f8ab9c3ed9d2d','stay-tuned','Custom background 3',1,NULL),(286,'https://static.excitem.com/b6431fb952df2188754c34b4f42751c0','stay-tuned','Custom background 4',1,NULL),(287,'https://static.excitem.com/925d3376884b30fcc178bd1bdd70ab35','stay-tuned','Custom background 1',1,NULL),(288,'https://static.excitem.com/8e5ab0553e9ff7f2d1f12ab06bad2374','stay-tuned','Custom background 2',1,NULL),(289,'https://static.excitem.com/06c18bbceb8b5bb2e1fd6569ee97f319','background','uploaded',1,NULL),(290,'https://static.excitem.com/cb1701fe033bfd6152250122d3e3949a','background','Image test name',1,NULL),(291,'/static/img/nextGenBg.png','template','Next Gen Background',0,NULL),(292,'/static/img/covenantHouse1.png','template','Covenant House 1',1,NULL),(293,'https://static.excitem.com/a858f889186fe98e58c4a676053db86a','background','jolie',1,NULL),(294,'https://static.excitem.com/296a476e0fedfe2fc73dee1e509050b9','background','colors',1,NULL),(295,'https://static.excitem.com/8adea047da4f328276c1a215a27d101f','background','ncnnc',1,NULL),(296,'https://static.excitem.com/f0c879c0ce5cff6a6e380e842af3cd3d','background','name',1,NULL),(297,'https://static.excitem.com/3c9788062823f1fa886254bd2aa0617e','background','colors',1,NULL),(298,'https://static.excitem.com/585564ffc824d161bf8c1e027292b76d','background','vd',1,NULL),(299,'https://static.excitem.com/a32a37c114f9eb8342dacdb4803f7dd4','background','jo',1,NULL),(300,'https://static.excitem.com/ea846a8a44be805e4ff1ef53ccbb2f1e','background','cs',1,NULL),(301,'https://static.excitem.com/e3800a437dffb806fbbfc15e404afa28','background','nvnvn',1,NULL),(302,'https://static.excitem.com/348f675d3e792413cdf449d80eecd84b','background','versaceee the one of',1,NULL),(303,'https://static.excitem.com/928671e5d7795b3461019d280092da46','background','kmkkk',1,NULL),(304,'https://static.excitem.com/650e489870a9a2f97ce5425c401a2b33','background','kkkk',1,NULL),(305,'https://static.excitem.com/51e9defaa0666bacc8b419f3fac1d3da','background','nvnvnvnvvjslklskdksl',1,NULL),(306,'https://static.excitem.com/0b462e1935f1507046a95d0fbd2b4742','background','n',1,NULL),(307,'https://static.excitem.com/b53ee659cd5c8fcbec3e4e7f70af52a9','background','person',1,NULL),(308,'https://static.excitem.com/dbe841bdfe7bf71a9ea632f7ee50fd94','background','c',1,NULL),(309,'https://static.excitem.com/501ed48a45afd3b2746390dc16d76e49','background','n',1,NULL),(310,'https://static.excitem.com/37c6d6439e2c72b36a865b7cd47b45ae','background','n',1,NULL),(311,'https://static.excitem.com/6e54bf1f391372c91efa4bb4a54fc0c5','background','44',1,NULL),(312,'/static/img/gvHorizontal1.png','template','GV Horizontal 1',0,NULL),(313,'https://static.excitem.com/9b6010a7c9e889715a3010ebd660ee50','background','Jimin',1,NULL),(314,'/c702ec88-3091-4f3e-a181-d399fbb48818.jpg','background','Stellarium',0,NULL),(315,'/b487b7a1-454c-4e88-9c44-913c62a639f6.jpg','background','Tranquility',0,NULL),(316,'/b775f707-a486-4642-abb0-626b74cc5d5c.jpg','background','Horizon',0,NULL),(317,'/a6687569-8c86-4b44-9b59-f5c1478ae97c.jpg','background','Vivacity',0,NULL),(318,'/18f9da57-4108-44b7-9907-c9e916b8f927.jpg','background','Mirage',0,NULL),(319,'/3f4e682e-05f5-4895-885a-74726fb8b433.jpg','background','Riddle',0,NULL),(320,'/10ecf04c-2f03-45ea-8b35-1cfb6d99312f.jpg','background','Dawn',0,NULL),(321,'/933f1183-4615-4c7c-bf5c-dfacad9b85be.jpg','background','Erudition',0,NULL),(322,'/9cea0a5d-34ef-4365-9b27-568d11cdd2c4.jpg','background','Botany',0,NULL),(323,'https://static.excitem.com/c577d13b37528f11cfe109788e9ff18e','stay-tuned','new background',1,NULL),(324,'https://static.excitem.com/0ce8b71dfd8ca3ed6c00b21a06247a0b','stay-tuned','Hyuna',1,NULL),(325,'https://static.excitem.com/4211c29ea1a043851c732ec131538d0e','background','Jimin',1,NULL),(326,'https://static.excitem.com/7c9f2ed4c985dcbc9606529399994a8c','background','COLORFULL',1,NULL),(327,'https://static.excitem.com/243712a12d88929f1da3365eaacd6268','stay-tuned','colors',1,NULL),(328,'https://static.excitem.com/1df314107bb9b577b2a93629f2e87632','stay-tuned','cv',1,NULL),(329,'https://static.excitem.com/d404c5b712e0609c7080d3c2c21123ce','stay-tuned','colors',1,NULL),(330,'https://static.excitem.com/25ee600f3e24e5a6576e2b234977eb80','stay-tuned','jolie',1,NULL),(331,'https://static.excitem.com/af7dbc41ff9fe1b0cb6c8f92863dc9d1','stay-tuned','sea',1,NULL),(332,'https://static.excitem.com/4d047ed8a1cbd1aed355016be8a4b30d','stay-tuned','Hyuna',1,NULL),(333,'https://static.excitem.com/7b4fc932ae19e6339a66db89d28393d6','stay-tuned','Hyuna',1,NULL),(334,'https://static.excitem.com/398b54412ec2063abad503726caaa367','stay-tuned','Hyuna',1,NULL),(335,'https://static.excitem.com/67e9c24df60a30a6bc35a4e2a735c9ea','stay-tuned','Hyuna',1,NULL),(336,'https://static.excitem.com/4bf5f8620d197a161d043b17442a4e17','stay-tuned','Another One',1,NULL),(337,'https://static.excitem.com/77b84ea5548539d37cee5f698fa43edb','stay-tuned','ostrich',1,NULL),(338,'https://static.excitem.com/4716a2ff4bffe876758feda8b26a935b','stay-tuned','ostrich',1,NULL),(339,'https://static.excitem.com/1b95aaeb05a85f7986d1323b61903fc0','stay-tuned','duel',1,NULL),(340,'https://static.excitem.com/d49114ca144c5a1040b8c057302fa927','stay-tuned','test',1,NULL),(341,'https://static.excitem.com/c87224fd58ca5beebd91eca105365203','stay-tuned','test background',1,NULL),(342,'https://static.excitem.com/8efb2c720c215db442effa4403f635e1','stay-tuned','kokokokok',1,NULL),(343,'https://static.excitem.com/eed0f2a0bca1a6057dd38eaabc9ecc5b','stay-tuned','duel',1,NULL),(344,'/static/img/detuneMcdLTOA.png','template','Detune - Mcdonalds LT',1,NULL),(345,'https://static.excitem.com/bb1c5758d9954a9da4fbaaa4cb878a33','stay-tuned','lllll',1,NULL),(346,'/static/img/nextGenWCBg.png','template','Next Gen Word Cloud',0,NULL),(347,'/static/img/nextGenOEBg.png','template','Next Gen Open Ended',0,NULL),(348,'https://static.excitem.com/9b958c69f85a381f8343865fc90b7c31','stay-tuned','mamm',1,NULL),(350,'https://static.excitem.com/19750d5dbf217b0ea4245506b0a6b40f','background','VV',1,NULL),(351,'https://static.excitem.com/b83506acd3d98b6e5c5500edfe0b116d','stay-tuned','christmas',1,NULL),(352,'https://static.excitem.com/e05e685a4afe35d32d261cc559c60ef8','background','black',1,NULL),(353,'https://static.excitem.com/805397c19f8ebf188ec22808329d92fe','stay-tuned','planet',1,NULL),(354,'https://static.excitem.com/362b0bd93ed250bfcd4f7c80e33f4a74','stay-tuned','bbb',1,NULL),(355,'https://static.excitem.com/dda7ee3266c1abc95d68b5848998db4d','stay-tuned','v',1,NULL),(356,'https://static.excitem.com/f962ade2571da53ab82c7f858040bb57','stay-tuned','j',1,NULL),(357,'https://ballot-upload.2c23a433233a501b5231c481bb68a87b','optionImage',NULL,1,'2c23a433233a501b5231c481bb68a87b'),(358,'https://ballot-upload.3ee9ae35340acdeded0681ddc331569b','optionImage',NULL,1,'3ee9ae35340acdeded0681ddc331569b'),(359,'https://ballot-upload.498a1b3eed7ab720d30d90f1bb78808f','optionImage',NULL,1,'498a1b3eed7ab720d30d90f1bb78808f'),(360,'https://ballot-upload.490285656da91f77709e8cccf1eb0b9e','optionImage',NULL,1,'490285656da91f77709e8cccf1eb0b9e'),(361,'https://ballot-upload.ee73b1f1e42ddfde358c32ec13578aeb','optionImage',NULL,1,'ee73b1f1e42ddfde358c32ec13578aeb'),(362,'https://ballot-upload.92d6d52461247f1c0f2356d16679ef37','optionImage',NULL,1,'92d6d52461247f1c0f2356d16679ef37'),(363,'https://ballot-upload.d3485e218e811ae0e90932b93198c5d8','optionImage',NULL,1,'d3485e218e811ae0e90932b93198c5d8'),(364,'https://ballot-upload.b64fc4440561ca5ada1af69731abb517','optionImage',NULL,1,'b64fc4440561ca5ada1af69731abb517'),(365,'https://ballot-upload.f7623e39e4c4686bce46d0126f04e945','optionImage',NULL,1,'f7623e39e4c4686bce46d0126f04e945'),(366,'https://ballot-upload.b98c0026369fd9b10143314889642873','optionImage',NULL,1,'b98c0026369fd9b10143314889642873'),(367,'https://ballot-upload.f7953efa69acc3b0a4740bcfdce54401','optionImage',NULL,1,'f7953efa69acc3b0a4740bcfdce54401'),(368,'https://ballot-upload.650ef85564c6143eccfb8a15ed3e1930','optionImage',NULL,1,'650ef85564c6143eccfb8a15ed3e1930'),(369,'https://ballot-upload.186d5958723ed8667ef556dce5292071','optionImage',NULL,1,'186d5958723ed8667ef556dce5292071'),(370,'https://ballot-upload.f3bb485e7126eb060b5a43059ed5fcbd','optionImage',NULL,1,'f3bb485e7126eb060b5a43059ed5fcbd'),(371,'https://ballot-upload.9000b64564fe538ebd73cc1b753f9967','optionImage',NULL,1,'9000b64564fe538ebd73cc1b753f9967'),(380,'https://static.excitem.com/da16644c8ba4938935d1e2a8d0d071be','headerImage','12345678911234567891',1,'da16644c8ba4938935d1e2a8d0d071be'),(381,'https://static.excitem.com/0386a6295a50584ae865f0de320e0493','headerImage','1280x720',1,'0386a6295a50584ae865f0de320e0493'),(383,'https://static.excitem.com/cef56c35643bd0d786c98ff30933e955','headerImage','cake',1,'cef56c35643bd0d786c98ff30933e955'),(384,'https://static.excitem.com/5e7260d6ada17ce7a8043949c0987858','headerImage','cjsnl',1,'5e7260d6ada17ce7a8043949c0987858'),(385,'https://static.excitem.com/0ef1ed9cc0371180efd6d50c4d8d3e5a','headerImage','vsv',1,'0ef1ed9cc0371180efd6d50c4d8d3e5a'),(386,'https://static.excitem.com/f37006c57ccae956e23f47da873029f0','headerImage','vsldvk',1,'f37006c57ccae956e23f47da873029f0'),(387,'https://ballot-upload.9962319364320cd9568985ebbb460243','optionImage',NULL,1,'9962319364320cd9568985ebbb460243'),(388,'https://ballot-upload.d30d0776b030ad553178c327288bf1c0','optionImage',NULL,1,'d30d0776b030ad553178c327288bf1c0'),(389,'https://ballot-upload.987d28fa93813aded99ec3645483425a','optionImage',NULL,1,'987d28fa93813aded99ec3645483425a'),(390,'https://ballot-upload.17236316065eea5da5a7dd2bbe9ec57d','optionImage',NULL,1,'17236316065eea5da5a7dd2bbe9ec57d'),(394,'https://static.excitem.com/d1e31777feacf7d1f1d18aa891c1f8cd','headerImage','puppy',1,'d1e31777feacf7d1f1d18aa891c1f8cd'),(395,'https://static.excitem.com/946566b4f5939ea51f6147b28058f6b2','headerImage','tower',1,'946566b4f5939ea51f6147b28058f6b2'),(396,'https://ballot-upload.c7236cbdf3bf907becd4d7d81ede09a5','optionImage',NULL,1,'c7236cbdf3bf907becd4d7d81ede09a5'),(397,'https://ballot-upload.1ab5128e2d8aa031dead8ec84d2bb4ef','optionImage',NULL,1,'1ab5128e2d8aa031dead8ec84d2bb4ef'),(398,'https://ballot-upload.f1338871c92b57e113cdb605243f28dc','optionImage',NULL,1,'f1338871c92b57e113cdb605243f28dc'),(399,'https://ballot-upload.205ae197b9402f1347c43d6521f444ac','optionImage',NULL,1,'205ae197b9402f1347c43d6521f444ac'),(400,'https://static.excitem.com/560860be48ef02856e1abc39cae08528','headerImage','lighthouse',1,'560860be48ef02856e1abc39cae08528'),(401,'https://ballot-upload.0ed25e91d23359d008b968862225e95c','optionImage',NULL,1,'0ed25e91d23359d008b968862225e95c'),(402,'https://ballot-upload.aa11601783cfb1cc6f173a79a0a4b8b2','optionImage',NULL,1,'aa11601783cfb1cc6f173a79a0a4b8b2'),(403,'https://ballot-upload.9171646cc7840d67c895ae6cc0bff89d','optionImage',NULL,1,'9171646cc7840d67c895ae6cc0bff89d'),(404,'https://ballot-upload.83b7b78b50c5849dc5d15caceb687ec0','optionImage',NULL,1,'83b7b78b50c5849dc5d15caceb687ec0'),(405,'https://ballot-upload.95f0721752431bc19b1b14db4c834700','optionImage',NULL,1,'95f0721752431bc19b1b14db4c834700'),(406,'https://ballot-upload.4a66b6b90835617c07dd1a8108eaee5d','optionImage',NULL,1,'4a66b6b90835617c07dd1a8108eaee5d'),(408,'https://ballot-upload.428290b17bffc7c68d03c4953b949ebe','optionImage',NULL,1,'428290b17bffc7c68d03c4953b949ebe'),(409,'https://ballot-upload.4536b7402331e572125e0875e5ab5ae2','optionImage',NULL,1,'4536b7402331e572125e0875e5ab5ae2'),(410,'https://ballot-upload.3400ff242ddfe64145a5e9faa6a2d9da','optionImage',NULL,1,'3400ff242ddfe64145a5e9faa6a2d9da'),(413,'https://static.excitem.com/6ed916feae8e75ad0fd6fd3c2198edbc','headerImage','3x3',1,'6ed916feae8e75ad0fd6fd3c2198edbc'),(414,'https://static.excitem.com/fdf995cee79bd50d4c506d4862d60b81','headerImage','tower',1,'fdf995cee79bd50d4c506d4862d60b81'),(415,'https://ballot-upload.d1a57cfbd6f71144e7a710492ac7c16a','optionImage',NULL,1,'d1a57cfbd6f71144e7a710492ac7c16a'),(416,'https://ballot-upload.3a7382be8f1416c82a16068b03381fde','optionImage',NULL,1,'3a7382be8f1416c82a16068b03381fde'),(417,'https://ballot-upload.2ba99a844c703ca1b9b407d99180fd62','optionImage',NULL,1,'2ba99a844c703ca1b9b407d99180fd62'),(418,'https://ballot-upload.46ae0f6435af85b7d2ac797012578ef1','optionImage',NULL,1,'46ae0f6435af85b7d2ac797012578ef1'),(419,'https://ballot-upload.c9b205c0423e43ef93103941c4c77c77','optionImage',NULL,1,'c9b205c0423e43ef93103941c4c77c77'),(421,'https://static.excitem.com/7d502fbb20dc89cf6660069f8d670e72','headerImage','999',1,'7d502fbb20dc89cf6660069f8d670e72'),(425,'https://static.excitem.com/eddb7e7dc41a69691956a0d37a4aa6ae','headerImage','eq',1,'eddb7e7dc41a69691956a0d37a4aa6ae'),(426,'https://static.excitem.com/2e339d06ac22df64002ae2476b24e8d5','headerImage','kjkj',1,'2e339d06ac22df64002ae2476b24e8d5'),(427,'https://ballot-upload.05dfa57884f21002ccdeaea6cd13b66f','optionImage',NULL,1,'05dfa57884f21002ccdeaea6cd13b66f'),(428,'https://ballot-upload.852fbf19798af56ed911750be8c711d1','optionImage',NULL,1,'852fbf19798af56ed911750be8c711d1'),(429,'https://ballot-upload.f19898e5e98bf36e774e92fb00faa59f','optionImage',NULL,1,'f19898e5e98bf36e774e92fb00faa59f'),(430,'https://ballot-upload.b16ed6e9c3b2e479dff5fefcf0727556','optionImage',NULL,1,'b16ed6e9c3b2e479dff5fefcf0727556'),(431,'https://ballot-upload.05abe32de2c4ab9c4d091c8d4f4b0468','optionImage',NULL,1,'05abe32de2c4ab9c4d091c8d4f4b0468'),(432,'https://ballot-upload.70a9c555467af56529a293ee4377728c','optionImage',NULL,1,'70a9c555467af56529a293ee4377728c'),(433,'https://static.excitem.com/ca92f0f229db02824cae803df90d9cb6','headerImage','5656',1,'ca92f0f229db02824cae803df90d9cb6'),(435,'https://ballot-upload.29c30e2cf00d912159a2b9816017ad04','optionImage',NULL,1,'29c30e2cf00d912159a2b9816017ad04'),(436,'https://ballot-upload.085de2f6726f4212b22bf41ae0ef1d93','optionImage',NULL,1,'085de2f6726f4212b22bf41ae0ef1d93'),(438,'https://ballot-upload.ad7114b4ad04b9a65527a3882b597eb5','optionImage',NULL,1,'ad7114b4ad04b9a65527a3882b597eb5'),(439,'https://ballot-upload.5b921b5f19262536c00313e53e297fae','optionImage',NULL,1,'5b921b5f19262536c00313e53e297fae'),(440,'https://ballot-upload.989b949bf8e25d0904cfd60871ecb364','optionImage',NULL,1,'989b949bf8e25d0904cfd60871ecb364'),(441,'https://ballot-upload.dfa9f9fe22a6b7b5b4e926b83806f3db','optionImage',NULL,1,'dfa9f9fe22a6b7b5b4e926b83806f3db'),(442,'https://static.excitem.com/7092c66339521bdff009a21f1a636d1a','headerImage','testing',1,'7092c66339521bdff009a21f1a636d1a'),(443,'https://ballot-upload.96ddcbca5220e3eda58d11e767ab1a34','optionImage',NULL,1,'96ddcbca5220e3eda58d11e767ab1a34'),(444,'https://ballot-upload.2093addb0f2dc7eed8d9993070204493','optionImage',NULL,1,'2093addb0f2dc7eed8d9993070204493'),(445,'https://ballot-upload.9baab9ba5a1514afe193fb202a62b32e','optionImage',NULL,1,'9baab9ba5a1514afe193fb202a62b32e'),(446,'https://static.excitem.com/26f4d938237ed5244b9515fbf4539bcc','headerImage','999',1,'26f4d938237ed5244b9515fbf4539bcc'),(447,'https://static.excitem.com/b7a2f4fc71df3a9fd7d30f7c1e32c784','stay-tuned','......',1,'b7a2f4fc71df3a9fd7d30f7c1e32c784'),(449,'https://static.excitem.com/9f58edea3021aec462baf2d129e14b8f','headerImage','gaga',1,'9f58edea3021aec462baf2d129e14b8f'),(452,'https://static.excitem.com/2bbd95d20b5ea0cd932c93523d280b83','headerImage','hy',1,'2bbd95d20b5ea0cd932c93523d280b83'),(455,'https://static.excitem.com/021e102b496aa2f6473c81dc30f7bd50','headerImage','asd',1,'021e102b496aa2f6473c81dc30f7bd50'),(456,'https://static.excitem.com/3ec2847a5174f2eebda2e39b47b190a4','headerImage','asd',1,'3ec2847a5174f2eebda2e39b47b190a4'),(457,'https://static.excitem.com/59937423449e80ae030ac445c75961c1','headerImage','asd',1,'59937423449e80ae030ac445c75961c1'),(458,'https://ballot-upload.7c96baae268478930b9a484621bf6fc3','logo',NULL,1,'7c96baae268478930b9a484621bf6fc3'),(459,'https://ballot-upload.47c39d080c5f0021ceec635a39dc2d92','logo',NULL,1,'47c39d080c5f0021ceec635a39dc2d92'),(460,'https://static.excitem.com/0385d0b850b444534619b7d224938926','stay-tuned','hun',1,'0385d0b850b444534619b7d224938926'),(461,'https://ballot-upload.bec72c4aecabe210d473d819f0e7ab17','optionImage',NULL,1,'bec72c4aecabe210d473d819f0e7ab17'),(462,'https://ballot-upload.ff6c59bb93f609173d69d480e6e51f92','optionImage',NULL,1,'ff6c59bb93f609173d69d480e6e51f92'),(463,'https://ballot-upload.0f1f391c9ea165856c57d9c775bf3c6c','optionImage',NULL,1,'0f1f391c9ea165856c57d9c775bf3c6c'),(464,'https://ballot-upload.5ad866e38ccdca7b375361d69bae9ab4','optionImage',NULL,1,'5ad866e38ccdca7b375361d69bae9ab4'),(465,'https://ballot-upload.a6375d3dca8d8be7d89d53e6b26c288a','optionImage',NULL,1,'a6375d3dca8d8be7d89d53e6b26c288a'),(468,'https://ballot-upload.a30b74798c7bc5df3ea62edeb91a03ef','optionImage',NULL,1,'a30b74798c7bc5df3ea62edeb91a03ef'),(469,'https://ballot-upload.56ae4bd0729119aed8c05484b89bdc1c','optionImage',NULL,1,'56ae4bd0729119aed8c05484b89bdc1c'),(470,'https://ballot-upload.355fb4f98dae53b002dc0aa6a2dadb1c','optionImage',NULL,1,'355fb4f98dae53b002dc0aa6a2dadb1c'),(471,'https://ballot-upload.c2230617b1d3c970d806815b9fff5808','optionImage',NULL,1,'c2230617b1d3c970d806815b9fff5808'),(472,'https://ballot-upload.9b8aca74197b850b8638677e663fdc5d','optionImage',NULL,1,'9b8aca74197b850b8638677e663fdc5d'),(473,'https://ballot-upload.81e7897387e7733f9c0523ffc1caba3e','optionImage',NULL,1,'81e7897387e7733f9c0523ffc1caba3e'),(474,'https://static.excitem.com/589c148de54bf028125c815d284b61ea','stay-tuned','fef',1,'589c148de54bf028125c815d284b61ea'),(475,'https://static.excitem.com/f96c1f0b91d7c3ecab552271aadf5e07','stay-tuned','planet',1,'f96c1f0b91d7c3ecab552271aadf5e07'),(476,'https://static.excitem.com/b6d73376100a80a565505e2a222dffc0','stay-tuned','planet',1,'b6d73376100a80a565505e2a222dffc0'),(477,'/static/img/nextGen.png','background','Color Waves',1,NULL),(480,'https://static.excitem.com/dfc6714587f170cd88232a19610f47e4','background','awed',1,'dfc6714587f170cd88232a19610f47e4'),(481,'https://ballot-upload.23ebec6b21993a7853774679d9cf9957','optionImage',NULL,1,'23ebec6b21993a7853774679d9cf9957'),(482,'https://ballot-upload.2d3dac8233fd10b9612bc714492e3994','optionImage',NULL,1,'2d3dac8233fd10b9612bc714492e3994'),(483,'https://ballot-upload.2fae4862cbafbe7a1e72d4e1eb88de7a','optionImage',NULL,1,'2fae4862cbafbe7a1e72d4e1eb88de7a'),(484,'https://ballot-upload.24afc31ba072f9b9219364b7f104818d','optionImage',NULL,1,'24afc31ba072f9b9219364b7f104818d'),(485,'https://ballot-upload.3bc83eacb4a69ae70ca6e503c822b4a3','optionImage',NULL,1,'3bc83eacb4a69ae70ca6e503c822b4a3'),(486,'https://ballot-upload.1ed0cbb774a5a5f02a869348f22516f6','optionImage',NULL,1,'1ed0cbb774a5a5f02a869348f22516f6'),(487,'https://static.excitem.com/2223950a6c9ec196ae2d3dd2943d389e','stay-tuned','test',1,'2223950a6c9ec196ae2d3dd2943d389e'),(488,'https://ballot-upload.c7e2675b51522585e99cdb5ca0ddc60c','optionImage',NULL,1,'c7e2675b51522585e99cdb5ca0ddc60c'),(489,'https://ballot-upload.a2a68034992bf9898ee72a4f1670232e','optionImage',NULL,1,'a2a68034992bf9898ee72a4f1670232e'),(490,'https://ballot-upload.b7437e767762916ab75b709544ce335a','optionImage',NULL,1,'b7437e767762916ab75b709544ce335a'),(491,'https://ballot-upload.a926e78e97828d83ad0887fbde7d2d46','optionImage',NULL,1,'a926e78e97828d83ad0887fbde7d2d46'),(492,'https://ballot-upload.7c3c4eafa953a08c4753aca8f05e10c5','optionImage',NULL,1,'7c3c4eafa953a08c4753aca8f05e10c5'),(493,'https://ballot-upload.dbf93193a15897fa018fdf32deda5abe','optionImage',NULL,1,'dbf93193a15897fa018fdf32deda5abe'),(494,'https://ballot-upload.8c078b2c6af9e8205c6641549e085429','optionImage',NULL,1,'8c078b2c6af9e8205c6641549e085429'),(495,'https://static.excitem.com/300df73c3cf680ae64e41de8f845e92d','background','3',1,'300df73c3cf680ae64e41de8f845e92d'),(496,'https://ballot-upload.05f7c231c33bc3f4b576fdf2259efb72','optionImage',NULL,1,'05f7c231c33bc3f4b576fdf2259efb72'),(497,'https://ballot-upload.f9c9abb5850a84f9ed42b6e56e964b22','tweetImage',NULL,1,'f9c9abb5850a84f9ed42b6e56e964b22'),(498,'https://ballot-upload.0750d80dd0b60f2bccce3c8f8a04e2d1','optionImage',NULL,1,'0750d80dd0b60f2bccce3c8f8a04e2d1'),(499,'https://ballot-upload.d333a6ccbba5088ce912acbc358718ac','optionImage',NULL,1,'d333a6ccbba5088ce912acbc358718ac'),(500,'https://ballot-upload.0dfdd343425bfa6b2e92e9bb04622789','optionImage',NULL,1,'0dfdd343425bfa6b2e92e9bb04622789'),(501,'https://ballot-upload.7599cbdb889cb18f9cb0007ec06d78b0','optionImage',NULL,1,'7599cbdb889cb18f9cb0007ec06d78b0'),(502,'https://ballot-upload.1cf3f95646f34fa843bac62c29bc2597','optionImage',NULL,1,'1cf3f95646f34fa843bac62c29bc2597'),(503,'https://ballot-upload.bae4f46d932c8c299d5f86844331fea6','optionImage',NULL,1,'bae4f46d932c8c299d5f86844331fea6'),(504,'https://static.excitem.com/8257015c481283ab82c0997a9dedd0fe','headerImage','66652222',1,'8257015c481283ab82c0997a9dedd0fe'),(505,'https://static.excitem.com/68516efb7f19ed1a45f61ce721b79d1d','headerImage','1720888',1,'68516efb7f19ed1a45f61ce721b79d1d'),(506,'https://static.excitem.com/e82faf413f86f326e89c69b52b18390e','headerImage','lady gaga',1,'e82faf413f86f326e89c69b52b18390e'),(507,'https://static.excitem.com/8a7b3810ef16614a9c70545851fba982','headerImage','xz',1,'8a7b3810ef16614a9c70545851fba982'),(508,'https://static.excitem.com/8ff4e7255f2789aa353369401edb78a7','headerImage','xz',1,'8ff4e7255f2789aa353369401edb78a7'),(510,'https://static.excitem.com/e09311417faeba37a5b803b9a96f2d99','headerImage','czcz',1,'e09311417faeba37a5b803b9a96f2d99'),(511,'https://static.excitem.com/cc769e6d1e2592e6d7c70ac310be6a4f','headerImage','czcz',1,'cc769e6d1e2592e6d7c70ac310be6a4f'),(512,'https://ballot-upload.352e915748bac392aaf348577c9de101','optionImage',NULL,1,'352e915748bac392aaf348577c9de101'),(513,'https://ballot-upload.5964e1afd0c97d5c0a7251015bd42aff','optionImage',NULL,1,'5964e1afd0c97d5c0a7251015bd42aff'),(514,'https://ballot-upload.bf5ed33491dea8f39d7b6e9467f173b2','optionImage',NULL,1,'bf5ed33491dea8f39d7b6e9467f173b2'),(515,'https://ballot-upload.2587bc00be6e0b439ff28bbac2ac56a2','optionImage',NULL,1,'2587bc00be6e0b439ff28bbac2ac56a2'),(516,'https://ballot-upload.27b1ac07dbf2aeafdf1a1fdde6686aec','optionImage',NULL,1,'27b1ac07dbf2aeafdf1a1fdde6686aec'),(517,'https://ballot-upload.90008e241beef0d086eeb2756d2e3f40','optionImage',NULL,1,'90008e241beef0d086eeb2756d2e3f40'),(518,'https://ballot-upload.8e73f05c5b7c94b3656eb46955e1d373','presentationBackground',NULL,1,'8e73f05c5b7c94b3656eb46955e1d373'),(519,'https://ballot-upload.b6d270a39a0d21ce74257600a89f9e17','logo',NULL,1,'b6d270a39a0d21ce74257600a89f9e17'),(520,'https://ballot-upload.c120368ddee035ee71db7d67f69ffae5','presentationBackground',NULL,1,'c120368ddee035ee71db7d67f69ffae5'),(521,'https://ballot-upload.8ec01ab0befb954d564718c03e69e6b7','presentationBackground',NULL,1,'8ec01ab0befb954d564718c03e69e6b7'),(522,'https://ballot-upload.d5dac45118af4cc3b8c66cede392c76e','presentationBackground',NULL,1,'d5dac45118af4cc3b8c66cede392c76e'),(523,'https://ballot-upload.1ca23dcb28d4974ab2b200c903365f73','presentationBackground',NULL,1,'1ca23dcb28d4974ab2b200c903365f73'),(524,'https://ballot-upload.7800cd097e9c61efe018560236a19285','presentationBackground',NULL,1,'7800cd097e9c61efe018560236a19285'),(525,'https://ballot-upload.0b02f27bc730f755eae5f52ec2da1297','presentationBackground',NULL,1,'0b02f27bc730f755eae5f52ec2da1297'),(526,'https://ballot-upload.c4a42a66297dd4f08762039c41cea674','presentationBackground',NULL,1,'c4a42a66297dd4f08762039c41cea674'),(527,'https://ballot-upload.5db9a98edadc6d3e60243e7beab8e9ee','presentationBackground',NULL,1,'5db9a98edadc6d3e60243e7beab8e9ee'),(528,'https://ballot-upload.8eddd28a8318b1ad3c0f7dafaea69482','presentationBackground',NULL,1,'8eddd28a8318b1ad3c0f7dafaea69482'),(529,'https://ballot-upload.df5096e828d577cd036eb527688a3859','logo',NULL,1,'df5096e828d577cd036eb527688a3859'),(530,'https://ballot-upload.fde9eb2a3333f709b8a2143b75682d59','logo',NULL,1,'fde9eb2a3333f709b8a2143b75682d59'),(531,'https://ballot-upload.4f0dcfcb9544d8cfaa3ef80cd979f08b','presentationBackground',NULL,1,'4f0dcfcb9544d8cfaa3ef80cd979f08b'),(532,'https://ballot-upload.32d039c2c9715794d6a9b7510a678aa1','presentationBackground',NULL,1,'32d039c2c9715794d6a9b7510a678aa1'),(533,'https://ballot-upload.f4bc9e3d2b12e23b5e872717d5433c41','presentationBackground',NULL,1,'f4bc9e3d2b12e23b5e872717d5433c41'),(534,'https://static.excitem.com/36b853c556605308287844844be6e31e','headerImage','vdvd',1,'36b853c556605308287844844be6e31e'),(535,'https://ballot-upload.6c1a47b80a6492e38119cbdd0abcfe3f','presentationBackground',NULL,1,'6c1a47b80a6492e38119cbdd0abcfe3f'),(536,'https://ballot-upload.6fbd439f4b9a82172536f60f33a31abe','optionImage',NULL,1,'6fbd439f4b9a82172536f60f33a31abe'),(537,'https://ballot-upload.db2a9e3dfef4408557770ef18798b748','optionImage',NULL,1,'db2a9e3dfef4408557770ef18798b748'),(538,'https://ballot-upload.956a174cdc672ea1e1ee2bafdf987b8f','optionImage',NULL,1,'956a174cdc672ea1e1ee2bafdf987b8f'),(539,'https://ballot-upload.581af80abdfa9792880df20623c8737f','logo',NULL,1,'581af80abdfa9792880df20623c8737f'),(542,'https://static.excitem.com/227ea419b8609f246223b03c1c454641','headerImage','5555',1,'227ea419b8609f246223b03c1c454641'),(543,'https://static.excitem.com/925914d1ebe84f10d5aee5714902bd0c','headerImage','juhygtfgh',1,'925914d1ebe84f10d5aee5714902bd0c'),(544,'https://ballot-upload.2f51e7509a57a0a99088bbd51a89c0b5','logo',NULL,1,'2f51e7509a57a0a99088bbd51a89c0b5'),(545,'https://ballot-upload.636433df83cd2cd48a431908bedba597','presentationBackground',NULL,1,'636433df83cd2cd48a431908bedba597'),(546,'https://ballot-upload.129c4292e4d4dd77dee2b58a32fde6dc','presentationBackground',NULL,1,'129c4292e4d4dd77dee2b58a32fde6dc'),(547,'https://ballot-upload.b561c36ea9f510397ff79b86d1a7c7be','presentationBackground',NULL,1,'b561c36ea9f510397ff79b86d1a7c7be'),(548,'https://ballot-upload.79fa782ce116808d8cd28a172eeefd2a','presentationBackground',NULL,1,'79fa782ce116808d8cd28a172eeefd2a'),(549,'https://ballot-upload.609a14a45e0e5a2a88a05a8141c227dd','logo',NULL,1,'609a14a45e0e5a2a88a05a8141c227dd'),(550,'https://ballot-upload.53db7c3ea288cf74895c97f7ae591f59','logo',NULL,1,'53db7c3ea288cf74895c97f7ae591f59'),(551,'https://ballot-upload.aaa39a55e4049ae86978e885d4c8396f','presentationBackground',NULL,1,'aaa39a55e4049ae86978e885d4c8396f'),(552,'https://ballot-upload.ab16eb3ee335043f584e734786ddeb3d','presentationBackground',NULL,1,'ab16eb3ee335043f584e734786ddeb3d'),(553,'https://ballot-upload.3abc19eb8e9ecf9fef5b74cde33f7791','presentationBackground',NULL,1,'3abc19eb8e9ecf9fef5b74cde33f7791'),(554,'https://ballot-upload.639ea11cef81fa77fa0a541bbbacb903','logo',NULL,1,'639ea11cef81fa77fa0a541bbbacb903'),(555,'https://ballot-upload.73e1cd15b627f626b9989acd1588dbd5','optionImage',NULL,1,'73e1cd15b627f626b9989acd1588dbd5'),(556,'https://ballot-upload.298c2af401e99e9e3d0cafdcffcd1755','optionImage',NULL,1,'298c2af401e99e9e3d0cafdcffcd1755'),(557,'https://ballot-upload.551a2aace512c38213e8703e4117bd50','optionImage',NULL,1,'551a2aace512c38213e8703e4117bd50'),(559,'https://ballot-upload.f14cde3e709522e8e7191b7638cdede7','optionImage',NULL,1,'f14cde3e709522e8e7191b7638cdede7'),(560,'https://ballot-upload.712d5dff1b2a34cd106fdd1ceba9e717','optionImage',NULL,1,'712d5dff1b2a34cd106fdd1ceba9e717'),(561,'https://ballot-upload.bedf9222d7f1d4111a95913a1671e07f','optionImage',NULL,1,'bedf9222d7f1d4111a95913a1671e07f'),(562,'https://ballot-upload.4a031b8cad88919127fdd3a4c886b5f0','optionImage',NULL,1,'4a031b8cad88919127fdd3a4c886b5f0'),(564,'https://ballot-upload.d93bb64a19b7a7ffd044d9204461ac95','optionImage',NULL,1,'d93bb64a19b7a7ffd044d9204461ac95'),(565,'https://ballot-upload.6a737650df046ddcf46b331c83d2032d','optionImage',NULL,1,'6a737650df046ddcf46b331c83d2032d'),(566,'https://ballot-upload.14b4d5dd4a305145e49a446910b3d366','optionImage',NULL,1,'14b4d5dd4a305145e49a446910b3d366'),(568,'https://ballot-upload.a7a381cb33f86036a1888b7c4d9576a1','optionImage',NULL,1,'a7a381cb33f86036a1888b7c4d9576a1'),(569,'https://ballot-upload.b4b0c038e0488795f91d1fac73137838','optionImage',NULL,1,'b4b0c038e0488795f91d1fac73137838'),(570,'https://ballot-upload.ae8a7d0661f428757df36854968965d3','optionImage',NULL,1,'ae8a7d0661f428757df36854968965d3'),(572,'https://ballot-upload.bc56cce8ff6cdfc804e88abbc9789558','optionImage',NULL,1,'bc56cce8ff6cdfc804e88abbc9789558'),(573,'https://ballot-upload.7508deea46c3e3bce7ed1870ed3538c7','optionImage',NULL,1,'7508deea46c3e3bce7ed1870ed3538c7'),(574,'https://static.excitem.com/afe6272c86b03517e3d8c76dbd15bf1e','headerImage','vdv',1,'afe6272c86b03517e3d8c76dbd15bf1e'),(575,'https://ballot-upload.88eec53faad6dfaecfc16535a4374ea5','presentationBackground',NULL,1,'88eec53faad6dfaecfc16535a4374ea5'),(576,'https://ballot-upload.c5aa275a4bae2cf1158e8a9793bde1b7','logo',NULL,1,'c5aa275a4bae2cf1158e8a9793bde1b7'),(577,'https://ballot-upload.64f96bc3ceb3ee36ab6354369f60f79c','presentationBackground',NULL,1,'64f96bc3ceb3ee36ab6354369f60f79c'),(578,'https://ballot-upload.d3f5166b405b1f1643bf10780378f023','presentationBackground',NULL,1,'d3f5166b405b1f1643bf10780378f023'),(579,'https://ballot-upload.795a6ff44eaefa2d7e15caa8b741ed3b','presentationBackground',NULL,1,'795a6ff44eaefa2d7e15caa8b741ed3b'),(580,'https://ballot-upload.10eafabf1a538943094d26464f242e38','presentationBackground',NULL,1,'10eafabf1a538943094d26464f242e38'),(581,'https://ballot-upload.1eb3a2779ee4f937b169c33dfe96ce3c','logo',NULL,1,'1eb3a2779ee4f937b169c33dfe96ce3c'),(582,'https://ballot-upload.dd114b4d2ce79dfe68a7798f0da9858c','presentationBackground',NULL,1,'dd114b4d2ce79dfe68a7798f0da9858c'),(583,'https://ballot-upload.0c6c5b9134590340d8a213ed97f7f90d','presentationBackground',NULL,1,'0c6c5b9134590340d8a213ed97f7f90d'),(584,'https://ballot-upload.aeaa1501f2e9827b72d4a534720ed0fd','presentationBackground',NULL,1,'aeaa1501f2e9827b72d4a534720ed0fd'),(585,'https://ballot-upload.8433664b4e69f3583a9edbabd03cbc9b','logo',NULL,1,'8433664b4e69f3583a9edbabd03cbc9b'),(586,'https://ballot-upload.a104f11d2808813da26a9010c7f2999a','logo',NULL,1,'a104f11d2808813da26a9010c7f2999a'),(587,'https://ballot-upload.8e4b1540d913d755d00dbd6f414276a5','logo',NULL,1,'8e4b1540d913d755d00dbd6f414276a5'),(588,'https://ballot-upload.ad3e93ef8979c35bd22c627a52ad319a','logo',NULL,1,'ad3e93ef8979c35bd22c627a52ad319a'),(589,'https://ballot-upload.a26f41f8cef59e39ad6ec5a6bc6a1427','presentationBackground',NULL,1,'a26f41f8cef59e39ad6ec5a6bc6a1427'),(590,'https://ballot-upload.9d7766cab7341d17601abca2a591e9cb','logo',NULL,1,'9d7766cab7341d17601abca2a591e9cb'),(591,'https://ballot-upload.1c2e52ed0ca7b0ce9f2bf6d5a621eef8','logo',NULL,1,'1c2e52ed0ca7b0ce9f2bf6d5a621eef8'),(592,'https://ballot-upload.bc33e137a3b96a2ae3c19594a4e20086','logo',NULL,1,'bc33e137a3b96a2ae3c19594a4e20086'),(593,'https://ballot-upload.4a51f9e179d7251aa5c001bea0036560','optionImage',NULL,1,'4a51f9e179d7251aa5c001bea0036560'),(594,'https://ballot-upload.4641c53bb3e46cb8e97e87738e829de4','optionImage',NULL,1,'4641c53bb3e46cb8e97e87738e829de4'),(595,'https://static.excitem.com/0624a3f68bdf62fc1d2ae43b4723b505','headerImage','Hyuna',1,'0624a3f68bdf62fc1d2ae43b4723b505'),(597,'https://ballot-upload.ef124e36c5e322fa6dbd43238a965360','presentationBackground',NULL,1,'ef124e36c5e322fa6dbd43238a965360'),(598,'https://ballot-upload.8b7d37db3e8a5694b41bedb027ac86a0','optionImage',NULL,1,'8b7d37db3e8a5694b41bedb027ac86a0'),(599,'https://ballot-upload.21884e14f2b649185c7281fc80262aed','optionImage',NULL,1,'21884e14f2b649185c7281fc80262aed'),(600,'https://ballot-upload.9f38de612f62b072cbe39c47b8838256','optionImage',NULL,1,'9f38de612f62b072cbe39c47b8838256'),(601,'https://ballot-upload.8760914fde29680dcbb769eccc4f3bec','optionImage',NULL,1,'8760914fde29680dcbb769eccc4f3bec'),(602,'https://ballot-upload.8b78354250dab6d120f39c830fa05e54','optionImage',NULL,1,'8b78354250dab6d120f39c830fa05e54'),(603,'https://ballot-upload.94d87c9c7f6118995da19d998f93e480','presentationBackground',NULL,1,'94d87c9c7f6118995da19d998f93e480'),(604,'https://ballot-upload.fde8c2072ffaa637da38cc3b9722c39c','presentationBackground',NULL,1,'fde8c2072ffaa637da38cc3b9722c39c'),(605,'https://ballot-upload.0c6edef2ff9ae669d6da491c641d5d46','logo',NULL,1,'0c6edef2ff9ae669d6da491c641d5d46'),(606,'https://ballot-upload.4c74210a71606b9fd9db0f7574d5ca8f','presentationBackground',NULL,1,'4c74210a71606b9fd9db0f7574d5ca8f'),(607,'https://ballot-upload.f8fe881a2ade0d7f60dd774d7df8cc14','presentationBackground',NULL,1,'f8fe881a2ade0d7f60dd774d7df8cc14'),(608,'https://ballot-upload.414b57fab6dcb9e94ab4f2ab6aa7810e','presentationBackground',NULL,1,'414b57fab6dcb9e94ab4f2ab6aa7810e'),(610,'https://ballot-upload.871b5771acc22c2aec7d07f97c38cf37','optionImage',NULL,1,'871b5771acc22c2aec7d07f97c38cf37'),(611,'https://ballot-upload.c60dcd4c9c0e94d29b6d7e87cf314ad5','presentationBackground',NULL,1,'c60dcd4c9c0e94d29b6d7e87cf314ad5'),(612,'https://ballot-upload.72cde67e6b180a0b21bedb06bbdf85a3','presentationBackground',NULL,1,'72cde67e6b180a0b21bedb06bbdf85a3'),(613,'https://ballot-upload.cc343adeb1921710a5fd1de29ecf8d78','presentationBackground',NULL,1,'cc343adeb1921710a5fd1de29ecf8d78'),(614,'https://ballot-upload.723e78ecba9aefca0732677120a5561d','presentationBackground',NULL,1,'723e78ecba9aefca0732677120a5561d'),(615,'https://ballot-upload.0b87e6b2cf4c03898dc5cae0872b24c6','presentationBackground',NULL,1,'0b87e6b2cf4c03898dc5cae0872b24c6'),(616,'https://ballot-upload.00861205c4e451983f7e547a840ab8b2','presentationBackground',NULL,1,'00861205c4e451983f7e547a840ab8b2'),(617,'https://ballot-upload.079b7d9763084f03b18352bf24f00d5a','logo',NULL,1,'079b7d9763084f03b18352bf24f00d5a'),(618,'https://ballot-upload.c09220bb1cb55f4bae5293db196a62c5','logo',NULL,1,'c09220bb1cb55f4bae5293db196a62c5'),(619,'https://ballot-upload.e3547641f3fbf4b458149ea0012cda49','presentationBackground',NULL,1,'e3547641f3fbf4b458149ea0012cda49'),(620,'https://ballot-upload.43971e02558453596f5bcbbdf69403b3','logo',NULL,1,'43971e02558453596f5bcbbdf69403b3'),(621,'https://ballot-upload.4275d40ac5868f9fb467127780cc8f7c','presentationBackground',NULL,1,'4275d40ac5868f9fb467127780cc8f7c'),(622,'https://ballot-upload.722a6359a987ee065b2e79fe4f2b9802','logo',NULL,1,'722a6359a987ee065b2e79fe4f2b9802'),(623,'https://ballot-upload.caf47a72bf88ac9061da400861c6df7f','presentationBackground',NULL,1,'caf47a72bf88ac9061da400861c6df7f'),(624,'https://ballot-upload.ff85f01076970e18bea5f13f484efc61','logo',NULL,1,'ff85f01076970e18bea5f13f484efc61'),(625,'https://ballot-upload.9f9e747293ed5725637cd04f8fd93a5b','presentationBackground',NULL,1,'9f9e747293ed5725637cd04f8fd93a5b'),(626,'https://ballot-upload.1e24cb73f460a2ac68c4f09d1df2bcb1','presentationBackground',NULL,1,'1e24cb73f460a2ac68c4f09d1df2bcb1'),(627,'https://ballot-upload.cd7aa7ac621b0504da32bbb7c4a8eebe','presentationBackground',NULL,1,'cd7aa7ac621b0504da32bbb7c4a8eebe'),(628,'https://ballot-upload.2e462bba6d405ff3584710b2b278267b','presentationBackground',NULL,1,'2e462bba6d405ff3584710b2b278267b'),(629,'https://ballot-upload.833cc0832cc0e9656b6e2eac22c930a4','logo',NULL,1,'833cc0832cc0e9656b6e2eac22c930a4'),(630,'https://ballot-upload.f2dde04842e7021ce333b5552c70100b','logo',NULL,1,'f2dde04842e7021ce333b5552c70100b'),(631,'https://ballot-upload.44d4e606d7662fd3ba8dd11c16b04737','presentationBackground',NULL,1,'44d4e606d7662fd3ba8dd11c16b04737'),(632,'https://ballot-upload.33f0aa65ea6d7f83a2d04c6f146819fa','presentationBackground',NULL,1,'33f0aa65ea6d7f83a2d04c6f146819fa'),(633,'https://ballot-upload.e455af2fe23c4a229439a40ce76be76f','presentationBackground',NULL,1,'e455af2fe23c4a229439a40ce76be76f'),(634,'https://ballot-upload.2dbf3154a806455f1b6bd185c8e9c68e','logo',NULL,1,'2dbf3154a806455f1b6bd185c8e9c68e'),(635,'https://ballot-upload.071285ce9ecd80ac6db9d1927dd72ed5','logo',NULL,1,'071285ce9ecd80ac6db9d1927dd72ed5'),(636,'https://static.excitem.com/29d1fad6f0de20c74fb3543b4efcc60d','headerImage','Hyuna',1,'29d1fad6f0de20c74fb3543b4efcc60d'),(637,'https://static.excitem.com/e70a88a21b0f2b76011c8ba291f3db41','headerImage','Hyuhn',1,'e70a88a21b0f2b76011c8ba291f3db41'),(638,'https://ballot-upload.002076b058536798ff8116712341b809','optionImage',NULL,1,'002076b058536798ff8116712341b809'),(639,'https://ballot-upload.f93058500d66392202e0f9b332e10412','optionImage',NULL,1,'f93058500d66392202e0f9b332e10412'),(640,'https://ballot-upload.95de4677cbdd00fd14edf6f077b95184','optionImage',NULL,1,'95de4677cbdd00fd14edf6f077b95184'),(641,'https://ballot-upload.5a85479d0eb7f6203d05bf42a1c79ccc','optionImage',NULL,1,'5a85479d0eb7f6203d05bf42a1c79ccc'),(642,'https://ballot-upload.01797479082ea35ce6f832cfe73d39be','optionImage',NULL,1,'01797479082ea35ce6f832cfe73d39be'),(643,'https://ballot-upload.61080b254a26adf9667caa67fbe98448','optionImage',NULL,1,'61080b254a26adf9667caa67fbe98448'),(644,'https://ballot-upload.30c164164120f5cfb57c56a9052332bf','optionImage',NULL,1,'30c164164120f5cfb57c56a9052332bf'),(645,'https://ballot-upload.4c4f7c6008dfd5b5c697e0f80bfffe42','optionImage',NULL,1,'4c4f7c6008dfd5b5c697e0f80bfffe42'),(646,'https://ballot-upload.c9d3f26a33167c11440828baf731fc15','optionImage',NULL,1,'c9d3f26a33167c11440828baf731fc15'),(647,'https://ballot-upload.7c9666f54824ba585d43315b2ab900d9','optionImage',NULL,1,'7c9666f54824ba585d43315b2ab900d9'),(648,'https://ballot-upload.c7f5e1b5ef4fbb9e758117f1e2524d65','optionImage',NULL,1,'c7f5e1b5ef4fbb9e758117f1e2524d65'),(649,'https://ballot-upload.32e901135804488c1f589b5b7fd19883','optionImage',NULL,1,'32e901135804488c1f589b5b7fd19883'),(650,'https://static.excitem.com/4892b025729484288e5ace2350519916','background','b12',1,'4892b025729484288e5ace2350519916'),(651,'https://ballot-upload.2a69358bd99e4af2b34d10a915b849c9','logo',NULL,1,'2a69358bd99e4af2b34d10a915b849c9'),(652,'https://ballot-upload.1248ae17e284b0343ac503d9a1719c3b','logo',NULL,1,'1248ae17e284b0343ac503d9a1719c3b'),(653,'https://ballot-upload.c58376e36226b2ae4a8ba287e4697556','logo',NULL,1,'c58376e36226b2ae4a8ba287e4697556'),(654,'https://ballot-upload.1b689d0c803848e71990770d345e3fe5','logo',NULL,1,'1b689d0c803848e71990770d345e3fe5'),(655,'https://ballot-upload.a9a5e5006f26da44ed7722ae00e4b675','presentationBackground',NULL,1,'a9a5e5006f26da44ed7722ae00e4b675'),(656,'https://ballot-upload.25880c3978f3802c6c328349d42fbe7a','logo',NULL,1,'25880c3978f3802c6c328349d42fbe7a'),(657,'https://ballot-upload.f50f29ba57b230f1b42370cce63f3a31','presentationBackground',NULL,1,'f50f29ba57b230f1b42370cce63f3a31'),(658,'https://ballot-upload.7145dc62722e059e52cc0a56fb457f72','logo',NULL,1,'7145dc62722e059e52cc0a56fb457f72'),(659,'https://ballot-upload.b6856d04c4c85693a9be5aa3b4edc314','logo',NULL,1,'b6856d04c4c85693a9be5aa3b4edc314'),(660,'https://ballot-upload.ba53aaed0229f81383e7c2107740d9c8','presentationBackground',NULL,1,'ba53aaed0229f81383e7c2107740d9c8'),(661,'https://ballot-upload.aa6cfa291a72f84debbfbd5cfeb9130b','logo',NULL,1,'aa6cfa291a72f84debbfbd5cfeb9130b'),(662,'https://ballot-upload.beb4f9575693374c9f52958159629807','logo',NULL,1,'beb4f9575693374c9f52958159629807'),(663,'https://ballot-upload.c91eb498d6227726f7d5f93d691cdbaa','logo',NULL,1,'c91eb498d6227726f7d5f93d691cdbaa'),(664,'https://ballot-upload.072976194641d8b80c2d5e1cff9a0881','logo',NULL,1,'072976194641d8b80c2d5e1cff9a0881'),(665,'https://ballot-upload.6cd86a9ba1c144b29586f91c6cd2fb85','logo',NULL,1,'6cd86a9ba1c144b29586f91c6cd2fb85'),(666,'https://ballot-upload.6ec539eb264d22e3d6e3152ff1eb0c63','logo',NULL,1,'6ec539eb264d22e3d6e3152ff1eb0c63'),(667,'https://ballot-upload.9157debbf8722b6787ac8e98a0c1e530','logo',NULL,1,'9157debbf8722b6787ac8e98a0c1e530'),(668,'https://ballot-upload.fa8c08efe6b24414c67932bad33b6271','logo',NULL,1,'fa8c08efe6b24414c67932bad33b6271'),(669,'https://ballot-upload.c6f483f701199e3c9e21de1c9bfce0d8','logo',NULL,1,'c6f483f701199e3c9e21de1c9bfce0d8'),(670,'https://ballot-upload.3b1a622a5d035f55ef856cda0f3e936e','logo',NULL,1,'3b1a622a5d035f55ef856cda0f3e936e'),(671,'https://static.excitem.com/6896bfa86c233c213fb081fe06cd3796','headerImage','+++++',1,'6896bfa86c233c213fb081fe06cd3796'),(672,'https://static.excitem.com/3c4d8b2ce6fe95f15703a9258aa06c23','stay-tuned','00000000000',1,'3c4d8b2ce6fe95f15703a9258aa06c23'),(673,'https://ballot-upload.dcec589b9e505c254a3c9603dd6bd888','optionImage',NULL,1,'dcec589b9e505c254a3c9603dd6bd888'),(674,'https://ballot-upload.d31e5a92f61957dbfa8bfd0eee6c6369','optionImage',NULL,1,'d31e5a92f61957dbfa8bfd0eee6c6369'),(675,'https://ballot-upload.85fcb47b2bc47ce96adfef61b7932505','optionImage',NULL,1,'85fcb47b2bc47ce96adfef61b7932505'),(676,'https://ballot-upload.bfe0e225916aa22f157f5a2371589171','optionImage',NULL,1,'bfe0e225916aa22f157f5a2371589171'),(677,'https://ballot-upload.fbd7f46e2b1b80aa5d14b012ca3e44a0','optionImage',NULL,1,'fbd7f46e2b1b80aa5d14b012ca3e44a0'),(678,'https://ballot-upload.37ceeb785d7a68798709c5c289bff468','optionImage',NULL,1,'37ceeb785d7a68798709c5c289bff468'),(679,'https://ballot-upload.440ab1029828ff053a13f581080c5397','optionImage',NULL,1,'440ab1029828ff053a13f581080c5397'),(680,'https://static.excitem.com/af82468dce4647ebc46809ceadaf54d2','headerImage','nature',1,'af82468dce4647ebc46809ceadaf54d2'),(681,'https://static.excitem.com/41e9d6213218d19331a3ad2729f620ab','headerImage','Jimin',1,'41e9d6213218d19331a3ad2729f620ab'),(682,'https://ballot-upload.04c821def1c0b9d2cbd5e3d713be98a3','tweetImage',NULL,1,'04c821def1c0b9d2cbd5e3d713be98a3'),(683,'https://ballot-upload.a4789716f2180c5369a3c859ba53335e','optionImage',NULL,1,'a4789716f2180c5369a3c859ba53335e'),(684,'https://ballot-upload.3e6dfd859032a4d25826d6d302d38f0c','optionImage',NULL,1,'3e6dfd859032a4d25826d6d302d38f0c'),(685,'https://ballot-upload.58b7ee2fe1561cc5769dceb0dfd40fce','optionImage',NULL,1,'58b7ee2fe1561cc5769dceb0dfd40fce'),(686,'https://ballot-upload.579990f0c1fe27cce15dd89f83bb8b36','optionImage',NULL,1,'579990f0c1fe27cce15dd89f83bb8b36'),(687,'https://ballot-upload.aa416c4ba0db0a793189e3d67278c465','optionImage',NULL,1,'aa416c4ba0db0a793189e3d67278c465'),(688,'https://ballot-upload.775ecec14d47e32a43a3511b9a6e4b55','optionImage',NULL,1,'775ecec14d47e32a43a3511b9a6e4b55'),(689,'https://ballot-upload.40858b4a15e04e193c939eae9341402a','optionImage',NULL,1,'40858b4a15e04e193c939eae9341402a'),(690,'https://ballot-upload.306345e3b54bf9da4ac26440f3c0b99b','optionImage',NULL,1,'306345e3b54bf9da4ac26440f3c0b99b'),(691,'https://ballot-upload.059f30fce875d0a290c099d7b63ae499','optionImage',NULL,1,'059f30fce875d0a290c099d7b63ae499'),(692,'https://ballot-upload.cd729b6c52d8ed19c45455b747e37c4e','optionImage',NULL,1,'cd729b6c52d8ed19c45455b747e37c4e'),(693,'https://ballot-upload.797afabf59be12d2c1d038d2b3475fd7','optionImage',NULL,1,'797afabf59be12d2c1d038d2b3475fd7'),(694,'https://ballot-upload.5351763a1756a6574b9f71521b00524d','optionImage',NULL,1,'5351763a1756a6574b9f71521b00524d'),(695,'https://ballot-upload.36302fc4feae1dd71e2cc51d70480a5c','optionImage',NULL,1,'36302fc4feae1dd71e2cc51d70480a5c'),(696,'https://ballot-upload.b244bf8fdf4561539cdc9497269ae29a','optionImage',NULL,1,'b244bf8fdf4561539cdc9497269ae29a'),(697,'https://ballot-upload.44c8cbde43e79a0407e78bc58a837586','optionImage',NULL,1,'44c8cbde43e79a0407e78bc58a837586'),(699,'https://ballot-upload.4de7142dd4ae0734055b6d05b4305d66','presentationBackground',NULL,1,'4de7142dd4ae0734055b6d05b4305d66'),(700,'https://ballot-upload.572e87ab0b0a677659f93ce67224d115','logo',NULL,1,'572e87ab0b0a677659f93ce67224d115'),(701,'https://ballot-upload.ac1a34f9e83be7d67c942722456d35ff','presentationBackground',NULL,1,'ac1a34f9e83be7d67c942722456d35ff'),(702,'https://ballot-upload.d6dc31237900d0c515305db9670ab503','logo',NULL,1,'d6dc31237900d0c515305db9670ab503'),(703,'https://ballot-upload.0a6f62958d39bcf9c1c160c7504939a9','optionImage',NULL,1,'0a6f62958d39bcf9c1c160c7504939a9'),(704,'https://ballot-upload.291b436ef97c21d704a29d30f6d04cc6','optionImage',NULL,1,'291b436ef97c21d704a29d30f6d04cc6'),(705,'https://ballot-upload.1e8a45921239cae8047d3c408104869d','optionImage',NULL,1,'1e8a45921239cae8047d3c408104869d'),(706,'https://ballot-upload.4600ed4040acf26f3a877a129efe5817','optionImage',NULL,1,'4600ed4040acf26f3a877a129efe5817'),(707,'https://ballot-upload.869db67612681d6e343c9d42b006cc70','optionImage',NULL,1,'869db67612681d6e343c9d42b006cc70'),(708,'https://ballot-upload.92eaeb90a6be9d51063664d75265d54a','optionImage',NULL,1,'92eaeb90a6be9d51063664d75265d54a'),(710,'https://static.excitem.com/275c0024e3cf885158fdabcae3fe3f69','headerImage','vvvvvvvvvvvv',1,'275c0024e3cf885158fdabcae3fe3f69'),(711,'https://static.excitem.com/bf8e0dde3d060abc8d1bf657739f3ec3','headerImage','ANN',1,'bf8e0dde3d060abc8d1bf657739f3ec3'),(712,'https://ballot-upload.79864277d4c276890255db52db32ac45','presentationBackground',NULL,1,'79864277d4c276890255db52db32ac45'),(713,'https://ballot-upload.d1ab0d9dc4aba61cff4001bb580e900e','logo',NULL,1,'d1ab0d9dc4aba61cff4001bb580e900e'),(714,'https://ballot-upload.4d8b84d99b0d7ee905f8762d4915782a','logo',NULL,1,'4d8b84d99b0d7ee905f8762d4915782a'),(715,'https://ballot-upload.a85fc647047b10c6e86c95539d13d74a','presentationBackground',NULL,1,'a85fc647047b10c6e86c95539d13d74a'),(716,'https://ballot-upload.6a7be1061a185582239921fb3e8140d4','logo',NULL,1,'6a7be1061a185582239921fb3e8140d4'),(717,'https://ballot-upload.c5db286858ec2e37241be31e8bbcf4bf','presentationBackground',NULL,1,'c5db286858ec2e37241be31e8bbcf4bf'),(718,'https://ballot-upload.2b339191fbacfe64c73167c0ea37a4ac','presentationBackground',NULL,1,'2b339191fbacfe64c73167c0ea37a4ac'),(719,'https://ballot-upload.d10e5b94b97fe8453bf1583d28a422c4','logo',NULL,1,'d10e5b94b97fe8453bf1583d28a422c4'),(720,'https://ballot-upload.e42253f291f57cb358e8afc247df4154','presentationBackground',NULL,1,'e42253f291f57cb358e8afc247df4154'),(721,'https://ballot-upload.d30ab51a6270923815269140859dea7f','logo',NULL,1,'d30ab51a6270923815269140859dea7f'),(722,'https://ballot-upload.9daf86ebd513e0c6a82690f8061ac76b','logo',NULL,1,'9daf86ebd513e0c6a82690f8061ac76b'),(724,'https://static.excitem.com/5ff1bc5e40caa21091d69c55aa0ebeca','stay-tuned','hun',1,'5ff1bc5e40caa21091d69c55aa0ebeca'),(725,'https://ballot-upload.9c56febeab32756e2f4c6fd05ebdff0b','optionImage',NULL,1,'9c56febeab32756e2f4c6fd05ebdff0b'),(726,'https://ballot-upload.17d96a1328fd105ba882c35b40086920','optionImage',NULL,1,'17d96a1328fd105ba882c35b40086920'),(727,'https://ballot-upload.6dd70cb34837c6d733b8626918476997','optionImage',NULL,1,'6dd70cb34837c6d733b8626918476997'),(728,'https://ballot-upload.3a79f20da47efefd23c23a689f747cb0','optionImage',NULL,1,'3a79f20da47efefd23c23a689f747cb0'),(729,'https://ballot-upload.14c7eb229bffc44bd5829eb996c39fdc','optionImage',NULL,1,'14c7eb229bffc44bd5829eb996c39fdc'),(730,'https://ballot-upload.f4477ea9a18e2e00196839f76edc3ce0','optionImage',NULL,1,'f4477ea9a18e2e00196839f76edc3ce0'),(731,'https://ballot-upload.99b92c851cfb7be4d1fa0529465dcd07','optionImage',NULL,1,'99b92c851cfb7be4d1fa0529465dcd07'),(732,'https://ballot-upload.7b609091d20b35f45994f1100acbfcdb','optionImage',NULL,1,'7b609091d20b35f45994f1100acbfcdb'),(733,'https://ballot-upload.c2c3f802bb77a1e122ecdabea9adb1ec','optionImage',NULL,1,'c2c3f802bb77a1e122ecdabea9adb1ec'),(734,'https://ballot-upload.d8515779954e2a2cf8ee884df67ebc2d','optionImage',NULL,1,'d8515779954e2a2cf8ee884df67ebc2d'),(735,'https://ballot-upload.e4554997dc9f8ddcc2d26eea976ac3f9','optionImage',NULL,1,'e4554997dc9f8ddcc2d26eea976ac3f9'),(736,'https://ballot-upload.3871e9dc8515a4cf6997904b159d0aa5','optionImage',NULL,1,'3871e9dc8515a4cf6997904b159d0aa5'),(739,'https://ballot-upload.82b673066dec99796b84e8f536b2e46e','optionImage',NULL,1,'82b673066dec99796b84e8f536b2e46e'),(740,'https://ballot-upload.80b07bebcaf88803419a0c9066265c70','optionImage',NULL,1,'80b07bebcaf88803419a0c9066265c70'),(741,'https://ballot-upload.d2e671a82d62f473b5359dd8139b0d44','optionImage',NULL,1,'d2e671a82d62f473b5359dd8139b0d44'),(742,'https://ballot-upload.1d849669ff7678113e083eb05afd9227','optionImage',NULL,1,'1d849669ff7678113e083eb05afd9227'),(743,'https://ballot-upload.aedb05df2e3d81228cca6821b3af1de5','optionImage',NULL,1,'aedb05df2e3d81228cca6821b3af1de5'),(744,'https://ballot-upload.51461e4db1fe1bb7d2617d7d6b93f3a3','optionImage',NULL,1,'51461e4db1fe1bb7d2617d7d6b93f3a3'),(745,'https://ballot-upload.aa576d8ad02931caf343bb0cfdb804a4','optionImage',NULL,1,'aa576d8ad02931caf343bb0cfdb804a4'),(746,'https://ballot-upload.f0cc0ebfc77319963448cebce4a475dd','optionImage',NULL,1,'f0cc0ebfc77319963448cebce4a475dd'),(747,'https://ballot-upload.5eee5bb382cf774888c1164d4c895152','optionImage',NULL,1,'5eee5bb382cf774888c1164d4c895152'),(748,'https://ballot-upload.2da14c2b89bd6c83e5227e1d5ee9ab98','optionImage',NULL,1,'2da14c2b89bd6c83e5227e1d5ee9ab98'),(749,'https://ballot-upload.51e0487af6d55ff086b863430d0cab11','optionImage',NULL,1,'51e0487af6d55ff086b863430d0cab11'),(750,'https://ballot-upload.98001ea0e005b658c944a14353940490','optionImage',NULL,1,'98001ea0e005b658c944a14353940490'),(751,'https://static.excitem.com/56e6cbbadad5da2f00252e20d8b4c9a4','headerImage','565656666',1,'56e6cbbadad5da2f00252e20d8b4c9a4'),(752,'https://ballot-upload.68ee884c30cb68f3672dff9a9b39f4cf','optionImage',NULL,1,'68ee884c30cb68f3672dff9a9b39f4cf'),(753,'https://ballot-upload.a43f0f11faf0d907ce8df1219ec12f6f','optionImage',NULL,1,'a43f0f11faf0d907ce8df1219ec12f6f'),(754,'https://ballot-upload.b31b60d7ca3cfdada0795ae6a9a4fc16','optionImage',NULL,1,'b31b60d7ca3cfdada0795ae6a9a4fc16'),(755,'https://ballot-upload.c3275cc2b522ba693a26aa2ecacd4bf1','optionImage',NULL,1,'c3275cc2b522ba693a26aa2ecacd4bf1'),(756,'https://ballot-upload.94b450effcec496a39502d346f81e429','optionImage',NULL,1,'94b450effcec496a39502d346f81e429'),(757,'https://ballot-upload.4473c38892f8ae10196cde41e8adaa6e','optionImage',NULL,1,'4473c38892f8ae10196cde41e8adaa6e'),(758,'https://ballot-upload.ba976f35f5f1cd4bee246a939ae0a7cd','optionImage',NULL,1,'ba976f35f5f1cd4bee246a939ae0a7cd'),(759,'https://ballot-upload.0f9623a22d7a4d70e86098f8cc148efb','optionImage',NULL,1,'0f9623a22d7a4d70e86098f8cc148efb'),(760,'https://ballot-upload.8e5d265a8b4ab74e712cc8b36bfad41b','optionImage',NULL,1,'8e5d265a8b4ab74e712cc8b36bfad41b'),(761,'https://ballot-upload.220871a6ef2bda7bec8f806f1ba0d3d4','optionImage',NULL,1,'220871a6ef2bda7bec8f806f1ba0d3d4'),(762,'https://ballot-upload.bfd866b72da72757c432bd4d22f0b29b','optionImage',NULL,1,'bfd866b72da72757c432bd4d22f0b29b'),(763,'https://ballot-upload.6af96620db809d42715b8181d5f9ec06','optionImage',NULL,1,'6af96620db809d42715b8181d5f9ec06'),(765,'https://ballot-upload.61a0ded3179911d9fae90e704551f4dc','tweetImage',NULL,1,'61a0ded3179911d9fae90e704551f4dc'),(766,'https://ballot-upload.cd71fd4b5dcb84be9cc62f0fa79d5661','tweetImage',NULL,1,'cd71fd4b5dcb84be9cc62f0fa79d5661'),(767,'https://ballot-upload.c73b3ce3781013214bc2f03de629b0cc','tweetImage',NULL,1,'c73b3ce3781013214bc2f03de629b0cc'),(768,'https://static.excitem.com/a584cfdd6d1a899d4cacce446c75dabd','headerImage','222',1,'a584cfdd6d1a899d4cacce446c75dabd'),(769,'https://ballot-upload.c8db87944a2ba6d39e8cc970909decb7','optionImage',NULL,1,'c8db87944a2ba6d39e8cc970909decb7'),(770,'https://ballot-upload.843b5e6fd5d32dcb3ca76f49dfbdd8af','optionImage',NULL,1,'843b5e6fd5d32dcb3ca76f49dfbdd8af'),(771,'https://ballot-upload.e5e96f3e1d25022fb526bdfd6fe4843c','optionImage',NULL,1,'e5e96f3e1d25022fb526bdfd6fe4843c'),(772,'https://ballot-upload.f5fdc38e2af6a285371491e342baf7eb','optionImage',NULL,1,'f5fdc38e2af6a285371491e342baf7eb'),(774,'https://static.excitem.com/f77f3c8ee1bab73d93f7e3fd05f74821','background','nature',1,'f77f3c8ee1bab73d93f7e3fd05f74821'),(776,'https://ballot-upload.48bfe2c7f1e8cb7bf6d78dbaba98e913','optionImage',NULL,1,'48bfe2c7f1e8cb7bf6d78dbaba98e913'),(777,'https://ballot-upload.5e2ff6f9c7402cb2970deb17eb57ece2','optionImage',NULL,1,'5e2ff6f9c7402cb2970deb17eb57ece2'),(781,'https://ballot-upload.31b7be2e2dc1281f9cd664a64d6575db','optionImage',NULL,1,'31b7be2e2dc1281f9cd664a64d6575db'),(792,'https://ballot-upload.9fc359c396ef17b133c49ebfae6336ea','optionImage',NULL,1,'9fc359c396ef17b133c49ebfae6336ea'),(793,'https://ballot-upload.3a4f8e65bd21b80565735c8b276ecfc3','optionImage',NULL,1,'3a4f8e65bd21b80565735c8b276ecfc3'),(794,'https://ballot-upload.671710f4d8985bfcdfa3fe95c799269d','optionImage',NULL,1,'671710f4d8985bfcdfa3fe95c799269d'),(795,'https://ballot-upload.2e22f6e89afae699709684801ca2ddd0','optionImage',NULL,1,'2e22f6e89afae699709684801ca2ddd0'),(796,'https://ballot-upload.7ee8076aeb120c37973285782b738907','optionImage',NULL,1,'7ee8076aeb120c37973285782b738907'),(797,'https://ballot-upload.1232279a42bf8b7f006cb97998cc91bb','optionImage',NULL,1,'1232279a42bf8b7f006cb97998cc91bb'),(798,'https://ballot-upload.646d5152a7a0c6043b8e9e6c4cc1b047','optionImage',NULL,1,'646d5152a7a0c6043b8e9e6c4cc1b047'),(799,'https://ballot-upload.8ebf5b819242626201a73ef70fc4ee3e','optionImage',NULL,1,'8ebf5b819242626201a73ef70fc4ee3e'),(800,'https://ballot-upload.cc8080a10b98e6c0c736bf042a8eb644','optionImage',NULL,1,'cc8080a10b98e6c0c736bf042a8eb644'),(801,'https://ballot-upload.9d580d6151cb8968796e06fcce3a24b4','optionImage',NULL,1,'9d580d6151cb8968796e06fcce3a24b4'),(802,'https://ballot-upload.081751e2b2e7eca56797b19273d74ee4','optionImage',NULL,1,'081751e2b2e7eca56797b19273d74ee4'),(803,'https://ballot-upload.3fe4b71abe65a32854a5e59e88efa238','optionImage',NULL,1,'3fe4b71abe65a32854a5e59e88efa238'),(804,'https://ballot-upload.eae12e7758018be25798e249bf1039ee','optionImage',NULL,1,'eae12e7758018be25798e249bf1039ee'),(805,'https://ballot-upload.769278a54e5aab167cbb4effef395191','optionImage',NULL,1,'769278a54e5aab167cbb4effef395191'),(806,'https://ballot-upload.655a2022b28fd1520d5d4f809432b8a8','optionImage',NULL,1,'655a2022b28fd1520d5d4f809432b8a8'),(809,'https://ballot-upload.ae942fe31d00c88a5106a9f53de91135','optionImage',NULL,1,'ae942fe31d00c88a5106a9f53de91135'),(810,'https://ballot-upload.d42b05290b3c1ee5af7b7dc9a09da331','optionImage',NULL,1,'d42b05290b3c1ee5af7b7dc9a09da331'),(812,'https://ballot-upload.909b95cfc085aba6300aa03652e79331','optionImage',NULL,1,'909b95cfc085aba6300aa03652e79331'),(821,'https://ballot-upload.676b792437ec92cdd461d7652b3b0720','optionImage',NULL,1,'676b792437ec92cdd461d7652b3b0720'),(822,'https://ballot-upload.18798816072a2f3b41e0dc6c9193c8d3','optionImage',NULL,1,'18798816072a2f3b41e0dc6c9193c8d3'),(823,'https://ballot-upload.eb828bad0b1c8bd5706d5f289df7a5a2','optionImage',NULL,1,'eb828bad0b1c8bd5706d5f289df7a5a2'),(824,'https://ballot-upload.9b5aab869426b19dd23600f159e56fa8','optionImage',NULL,1,'9b5aab869426b19dd23600f159e56fa8'),(826,'https://ballot-upload.0252ead61a90ed58fbe59a9f4e37303c','optionImage',NULL,1,'0252ead61a90ed58fbe59a9f4e37303c'),(827,'https://ballot-upload.5708a35d722b67c17235cbc1d0d830f9','optionImage',NULL,1,'5708a35d722b67c17235cbc1d0d830f9'),(828,'https://ballot-upload.3ce0adae7100f51b06e3aeb03c56297c','optionImage',NULL,1,'3ce0adae7100f51b06e3aeb03c56297c'),(829,'https://ballot-upload.3509a50837c0a000e92f3b4e401eb400','optionImage',NULL,1,'3509a50837c0a000e92f3b4e401eb400'),(830,'https://ballot-upload.83636963a69d25b041aa67c2fde92598','optionImage',NULL,1,'83636963a69d25b041aa67c2fde92598'),(831,'https://ballot-upload.6abf986c5e60fb5c9b1efa19596b4055','optionImage',NULL,1,'6abf986c5e60fb5c9b1efa19596b4055'),(832,'https://ballot-upload.34e94c9a2b18f929053594b0d18a47f2','optionImage',NULL,1,'34e94c9a2b18f929053594b0d18a47f2'),(833,'https://ballot-upload.a819f6fab1d97585e4e153ad1848d47f','optionImage',NULL,1,'a819f6fab1d97585e4e153ad1848d47f'),(834,'https://ballot-upload.cd9442b9770677873d28685f23ebafdd','optionImage',NULL,1,'cd9442b9770677873d28685f23ebafdd'),(835,'https://ballot-upload.61159b395b1ae2e08603ca85ae626b0f','optionImage',NULL,1,'61159b395b1ae2e08603ca85ae626b0f'),(836,'https://ballot-upload.d4c4bc5cffe00905377580a2463c36ba','tweetImage',NULL,1,'d4c4bc5cffe00905377580a2463c36ba'),(837,'https://ballot-upload.26a99cb9d03fcc51bfb6aed00d4c6565','tweetImage',NULL,1,'26a99cb9d03fcc51bfb6aed00d4c6565'),(838,'https://ballot-upload.89e1d39ab0c0dc31343e1741ce9e7316','tweetImage',NULL,1,'89e1d39ab0c0dc31343e1741ce9e7316'),(839,'https://ballot-upload.24cadf8f76c8f9c1b1a49bf213da7b32','tweetImage',NULL,1,'24cadf8f76c8f9c1b1a49bf213da7b32'),(840,'https://ballot-upload.b28fc658715855ee91b2d5510537d47d','optionImage',NULL,1,'b28fc658715855ee91b2d5510537d47d'),(841,'https://static.excitem.com/ee637ff2f60acc2d3d81eea662cc8ee0','headerImage','n',1,'ee637ff2f60acc2d3d81eea662cc8ee0'),(842,'https://static.excitem.com/624954bcd6757e49ea947f8563c8287e','headerImage','bbbbbbbb',1,'624954bcd6757e49ea947f8563c8287e'),(843,'https://static.excitem.com/ca2473250ae974505d74ec725004b7d2','stay-tuned','6',1,'ca2473250ae974505d74ec725004b7d2'),(846,'https://static.excitem.com/e8d8bed3f49264753bb60cb9a02fb3a8','headerImage','asd',1,'e8d8bed3f49264753bb60cb9a02fb3a8'),(847,'https://static.excitem.com/6757271d75cc4b9c10b4b5075890b7a8','headerImage','house',1,'6757271d75cc4b9c10b4b5075890b7a8'),(848,'https://static.excitem.com/a94d147a27bdf48c7700097b2186e763','headerImage','ggg',1,'a94d147a27bdf48c7700097b2186e763'),(849,'https://static.excitem.com/5e0ff8c2a1a4459586fb21ec55f47691','headerImage','ii',1,'5e0ff8c2a1a4459586fb21ec55f47691'),(850,'https://static.excitem.com/0593ecebaa165ebde6019514e92a69f0','stay-tuned','cc',1,'0593ecebaa165ebde6019514e92a69f0'),(851,'https://static.excitem.com/598ade0416d45b85b35ff9d90e0e9c96','headerImage','girl',1,'598ade0416d45b85b35ff9d90e0e9c96'),(852,'https://static.excitem.com/c4b2c56695884b6286453196b14cd877','headerImage','girl',1,'c4b2c56695884b6286453196b14cd877'),(853,'https://static.excitem.com/50dcb07126b51c5bfe14a8489fcc0f25','headerImage','girl',1,'50dcb07126b51c5bfe14a8489fcc0f25'),(854,'https://ballot-upload.9b9c297141d3319042908935ec956042','optionImage',NULL,1,'9b9c297141d3319042908935ec956042'),(855,'https://ballot-upload.ba2e28ec8d8a268677cabf38ffe514e3','optionImage',NULL,1,'ba2e28ec8d8a268677cabf38ffe514e3'),(856,'https://ballot-upload.ae30c833dc58d260110b94780a4afc10','optionImage',NULL,1,'ae30c833dc58d260110b94780a4afc10'),(857,'https://ballot-upload.ef239e450b74ed22c016442bd9bfa6f9','optionImage',NULL,1,'ef239e450b74ed22c016442bd9bfa6f9'),(858,'https://ballot-upload.b1aee91deb5375f626c03c74a3e8dbff','optionImage',NULL,1,'b1aee91deb5375f626c03c74a3e8dbff'),(859,'https://ballot-upload.3b20d5036bc479b9e2992873a03af63e','optionImage',NULL,1,'3b20d5036bc479b9e2992873a03af63e'),(860,'https://ballot-upload.0a24031f81eb3d069aab75dfc3cff7f9','optionImage',NULL,1,'0a24031f81eb3d069aab75dfc3cff7f9'),(861,'https://ballot-upload.3881e0a324906e0066d340ebe4ca24f4','optionImage',NULL,1,'3881e0a324906e0066d340ebe4ca24f4'),(862,'https://ballot-upload.0a39f9413e3ad8ee1013169c66b9864d','optionImage',NULL,1,'0a39f9413e3ad8ee1013169c66b9864d'),(863,'https://ballot-upload.08993fc105a226e468df8332e4728c10','optionImage',NULL,1,'08993fc105a226e468df8332e4728c10'),(864,'https://ballot-upload.ed53231e4b1e972a25b7627005bffe8d','optionImage',NULL,1,'ed53231e4b1e972a25b7627005bffe8d'),(865,'https://ballot-upload.5b7341ef9068f732b2a032bdeb2c933c','optionImage',NULL,1,'5b7341ef9068f732b2a032bdeb2c933c'),(866,'https://ballot-upload.4ca0625f61b9d6e145b30ab6da81e013','optionImage',NULL,1,'4ca0625f61b9d6e145b30ab6da81e013'),(867,'https://ballot-upload.bede3b673946ee811f2877265c57a2cf','optionImage',NULL,1,'bede3b673946ee811f2877265c57a2cf'),(868,'https://ballot-upload.4dcb2f53be411c19632a55e775f25e37','optionImage',NULL,1,'4dcb2f53be411c19632a55e775f25e37'),(869,'https://ballot-upload.e43b9b3b1832635b3fa6e486ab7dc34d','presentationBackground',NULL,1,'e43b9b3b1832635b3fa6e486ab7dc34d'),(870,'https://ballot-upload.79e4cb74f90032bd8c8f56e312dae752','logo',NULL,1,'79e4cb74f90032bd8c8f56e312dae752'),(871,'https://ballot-upload.45ec143d53ce254c731b4a1397eb6e5a','logo',NULL,1,'45ec143d53ce254c731b4a1397eb6e5a'),(872,'https://ballot-upload.9fda488f896c0c5612ab0855fa2fbfe8','optionImage',NULL,1,'9fda488f896c0c5612ab0855fa2fbfe8'),(873,'https://ballot-upload.8688aa69fd96f7ae0636783e276f2159','optionImage',NULL,1,'8688aa69fd96f7ae0636783e276f2159'),(874,'https://ballot-upload.f0f5da7ff4555426a96988a1c5be7186','optionImage',NULL,1,'f0f5da7ff4555426a96988a1c5be7186'),(875,'https://ballot-upload.c9e985c2c49a76f1c1f7ab1ecf8004ed','optionImage',NULL,1,'c9e985c2c49a76f1c1f7ab1ecf8004ed'),(876,'https://ballot-upload.8d114e7b05f1aff716c82f83065fc1d7','optionImage',NULL,1,'8d114e7b05f1aff716c82f83065fc1d7'),(877,'https://ballot-upload.8b8a14d103f076fd300d993d5c96e838','optionImage',NULL,1,'8b8a14d103f076fd300d993d5c96e838'),(878,'https://ballot-upload.c17a9ea9ea14128e7873f0a032e13234','optionImage',NULL,1,'c17a9ea9ea14128e7873f0a032e13234'),(879,'https://ballot-upload.7f2c926e50a50f3493cc9797115be67b','optionImage',NULL,1,'7f2c926e50a50f3493cc9797115be67b'),(880,'https://ballot-upload.c252a4cf8d688eceb249390624d6adfc','optionImage',NULL,1,'c252a4cf8d688eceb249390624d6adfc'),(881,'https://ballot-upload.1d9a6dd99b59d8f4167fe86765d60294','optionImage',NULL,1,'1d9a6dd99b59d8f4167fe86765d60294'),(882,'https://ballot-upload.9aabef00f3f86a395884c567823308a5','optionImage',NULL,1,'9aabef00f3f86a395884c567823308a5'),(883,'https://ballot-upload.5ff65291e5d6270d97b5ccd0989b5904','optionImage',NULL,1,'5ff65291e5d6270d97b5ccd0989b5904'),(884,'https://ballot-upload.0ffd12b7a37370d5b3c06b063c4b03b0','optionImage',NULL,1,'0ffd12b7a37370d5b3c06b063c4b03b0'),(885,'https://ballot-upload.3a66f5fe4d4a0c43b54c51a97346b9b1','optionImage',NULL,1,'3a66f5fe4d4a0c43b54c51a97346b9b1'),(886,'https://ballot-upload.0563884d177196e04b0cb416e9f93f7f','optionImage',NULL,1,'0563884d177196e04b0cb416e9f93f7f'),(887,'https://ballot-upload.fb87d0654b4f3b5194244c2edb423921','optionImage',NULL,1,'fb87d0654b4f3b5194244c2edb423921'),(888,'https://ballot-upload.25dd387aff75107484332f41dd5ac24c','optionImage',NULL,1,'25dd387aff75107484332f41dd5ac24c'),(889,'https://ballot-upload.a84dbed4ff8d01f061df21cfb635377e','optionImage',NULL,1,'a84dbed4ff8d01f061df21cfb635377e'),(890,'https://ballot-upload.413647bdeda2fc3e59c3bb6815e2f610','optionImage',NULL,1,'413647bdeda2fc3e59c3bb6815e2f610'),(891,'https://ballot-upload.09976217f8a241bfc426e0b12b518135','optionImage',NULL,1,'09976217f8a241bfc426e0b12b518135'),(892,'https://ballot-upload.eb89618cbdc8986473fb6ff4e49919b6','optionImage',NULL,1,'eb89618cbdc8986473fb6ff4e49919b6'),(893,'https://ballot-upload.de5ce859ad11701f1ae0eaa5617ed673','optionImage',NULL,1,'de5ce859ad11701f1ae0eaa5617ed673'),(894,'https://ballot-upload.9df209fe95abd4b8b164d98956519664','presentationBackground',NULL,1,'9df209fe95abd4b8b164d98956519664'),(895,'https://ballot-upload.e11e159c724efbebf4394b88689d6b8b','optionImage',NULL,1,'e11e159c724efbebf4394b88689d6b8b'),(896,'https://ballot-upload.a5755b4084662e16c7ac5170678f9cb0','optionImage',NULL,1,'a5755b4084662e16c7ac5170678f9cb0'),(897,'https://ballot-upload.71c0f6967e3e5381edb7b2b448002af2','optionImage',NULL,1,'71c0f6967e3e5381edb7b2b448002af2'),(898,'https://ballot-upload.4782c8707d4d6b7e4bdeb1df7250dbbc','optionImage',NULL,1,'4782c8707d4d6b7e4bdeb1df7250dbbc'),(899,'https://ballot-upload.476a35ea9a71aadbc8a47a60068bd8c8','optionImage',NULL,1,'476a35ea9a71aadbc8a47a60068bd8c8'),(900,'https://ballot-upload.9764a1ae2f45e331e133c1aa6d3b5a4c','optionImage',NULL,1,'9764a1ae2f45e331e133c1aa6d3b5a4c'),(901,'https://ballot-upload.b0748be093b40fadfcd728dccc8a2947','optionImage',NULL,1,'b0748be093b40fadfcd728dccc8a2947'),(902,'https://ballot-upload.fb8076532c7f6aa2f19578b73d110e26','optionImage',NULL,1,'fb8076532c7f6aa2f19578b73d110e26'),(903,'https://static.excitem.com/1478f30b3c4b9175c0789d75af56c417','stay-tuned','BG',1,'1478f30b3c4b9175c0789d75af56c417'),(904,'https://static.excitem.com/c185c2d237c1bfa2b793f3e437c84a83','background','BG',1,'c185c2d237c1bfa2b793f3e437c84a83'),(906,'https://ballot-upload.ca95d4b35362e7ad3b84cc501c451593','optionImage',NULL,1,'ca95d4b35362e7ad3b84cc501c451593'),(910,'https://ballot-upload.7f950a5a4e729f89e85a7869d25a46d0','optionImage',NULL,1,'7f950a5a4e729f89e85a7869d25a46d0'),(911,'https://ballot-upload.6e4ca59381212a1a09fd5295ae7b1940','optionImage',NULL,1,'6e4ca59381212a1a09fd5295ae7b1940'),(912,'https://ballot-upload.9cb3525d77a4f18a4e29bc4435cdb145','optionImage',NULL,1,'9cb3525d77a4f18a4e29bc4435cdb145'),(913,'https://ballot-upload.772dadd2d208f77a9b8b3508673c64c7','optionImage',NULL,1,'772dadd2d208f77a9b8b3508673c64c7'),(922,'https://ballot-upload.2fd2125b670ee25468effa6560165cce','optionImage',NULL,1,'2fd2125b670ee25468effa6560165cce'),(923,'https://ballot-upload.b6e6eb04d259bfd337a029484d61707f','optionImage',NULL,1,'b6e6eb04d259bfd337a029484d61707f'),(924,'https://ballot-upload.167f08bf6e649af68556e8927330d603','optionImage',NULL,1,'167f08bf6e649af68556e8927330d603'),(925,'https://ballot-upload.330be047c16463883cab6104ba770698','optionImage',NULL,1,'330be047c16463883cab6104ba770698'),(926,'https://ballot-upload.c5b47707f71c1336661bd0147d14f60b','optionImage',NULL,1,'c5b47707f71c1336661bd0147d14f60b'),(928,'https://ballot-upload.87542975b06770303a6c033fd79d2e8b','optionImage',NULL,1,'87542975b06770303a6c033fd79d2e8b'),(929,'https://ballot-upload.488ee803ec17e9249d8a145190e4d1bb','optionImage',NULL,1,'488ee803ec17e9249d8a145190e4d1bb'),(930,'https://ballot-upload.2376be889d538c6545a36209cabefac5','optionImage',NULL,1,'2376be889d538c6545a36209cabefac5'),(931,'https://ballot-upload.a130ac015ae1262446406ddf1279f372','optionImage',NULL,1,'a130ac015ae1262446406ddf1279f372'),(932,'https://ballot-upload.4a314cc7752dcfbd2f2543b1d6e6a6ef','optionImage',NULL,1,'4a314cc7752dcfbd2f2543b1d6e6a6ef'),(933,'https://static.excitem.com/47db527b15d66ebe8177403747247df8','stay-tuned','jim',1,'47db527b15d66ebe8177403747247df8'),(935,'https://ballot-upload.6697a245781803f17e28659af49ab602','optionImage',NULL,1,'6697a245781803f17e28659af49ab602'),(936,'https://ballot-upload.3a16793a5f56c94c51b7d7f0f2e416a7','optionImage',NULL,1,'3a16793a5f56c94c51b7d7f0f2e416a7'),(937,'https://ballot-upload.12744b0e1148f0b86b70d5abcc144109','optionImage',NULL,1,'12744b0e1148f0b86b70d5abcc144109'),(938,'https://ballot-upload.dbb381c40f1c91e2569f8d60ae47c86c','optionImage',NULL,1,'dbb381c40f1c91e2569f8d60ae47c86c'),(940,'https://ballot-upload.0003e604809553ed3e8ee986d20f6b1f','optionImage',NULL,1,'0003e604809553ed3e8ee986d20f6b1f'),(941,'https://ballot-upload.2386d88de507afccc02273023de50f3b','optionImage',NULL,1,'2386d88de507afccc02273023de50f3b'),(942,'https://ballot-upload.b924e34f5f514d553131e1a3993fe381','optionImage',NULL,1,'b924e34f5f514d553131e1a3993fe381'),(943,'https://ballot-upload.a168f3cd2bf0b7d58e21ed46bd440dc1','optionImage',NULL,1,'a168f3cd2bf0b7d58e21ed46bd440dc1'),(944,'https://ballot-upload.4e90b00a5e5eb6e4a608886f18eb4906','optionImage',NULL,1,'4e90b00a5e5eb6e4a608886f18eb4906'),(947,'https://static.excitem.com/fbe0a900ec865601b3ab54e72ff9820e','headerImage','d',1,'fbe0a900ec865601b3ab54e72ff9820e'),(948,'https://ballot-upload.1578e992e5942b908c3ee16f7045bbc8','optionImage',NULL,1,'1578e992e5942b908c3ee16f7045bbc8'),(949,'https://ballot-upload.5894c89969cf0eb715434c6b6eabf976','optionImage',NULL,1,'5894c89969cf0eb715434c6b6eabf976'),(950,'https://ballot-upload.fef1240409a37db3e32a93c67af14fbc','optionImage',NULL,1,'fef1240409a37db3e32a93c67af14fbc'),(951,'https://static.excitem.com/b943de9573edb5cb2a247d980a1e2d35','headerImage','63',1,'b943de9573edb5cb2a247d980a1e2d35'),(954,'https://static.excitem.com/2dcee4bf07d82616e9f9eb23acbf80d6','headerImage','asd',1,'2dcee4bf07d82616e9f9eb23acbf80d6'),(955,'https://static.excitem.com/abe086ce0daa28966ff70ddce095be5d','headerImage','j',1,'abe086ce0daa28966ff70ddce095be5d'),(956,'https://static.excitem.com/4d4d4ee8f4f657fe7615ca253b1d352c','headerImage','hy',1,'4d4d4ee8f4f657fe7615ca253b1d352c'),(957,'https://static.excitem.com/1f39dcf29bafff38bb99e0ca90f05a5f','stay-tuned','hh',1,'1f39dcf29bafff38bb99e0ca90f05a5f'),(959,'https://ballot-upload.8ad2e490e1ecd5b6489a297421d6f941','optionImage',NULL,1,'8ad2e490e1ecd5b6489a297421d6f941'),(960,'https://ballot-upload.17243314940bf88562f56841ffe48229','optionImage',NULL,1,'17243314940bf88562f56841ffe48229'),(961,'https://ballot-upload.49e80411de6c8d4b509bd8410137ba87','optionImage',NULL,1,'49e80411de6c8d4b509bd8410137ba87'),(962,'https://ballot-upload.58ca00615c7106df47dc6fdc4491cd99','optionImage',NULL,1,'58ca00615c7106df47dc6fdc4491cd99'),(963,'https://ballot-upload.41155b71fcea774ca76c28c7e3dccf80','optionImage',NULL,1,'41155b71fcea774ca76c28c7e3dccf80'),(964,'https://ballot-upload.66f0414e08627aac10cc080de3c73361','optionImage',NULL,1,'66f0414e08627aac10cc080de3c73361'),(965,'https://ballot-upload.8df6b912f2bbfb4ee2bc3cb0afa31585','presentationBackground',NULL,1,'8df6b912f2bbfb4ee2bc3cb0afa31585'),(966,'https://ballot-upload.36d712480aeffcd451ac36af9a280f30','logo',NULL,1,'36d712480aeffcd451ac36af9a280f30'),(967,'https://ballot-upload.72a72fcfb413a52ea5440c30ce36f30a','logo',NULL,1,'72a72fcfb413a52ea5440c30ce36f30a'),(968,'https://ballot-upload.85323653e9aaac8d82848a28d1662654','logo',NULL,1,'85323653e9aaac8d82848a28d1662654'),(969,'https://ballot-upload.b647c18316cf9a3a9f4f1bcf676d03ee','presentationBackground',NULL,1,'b647c18316cf9a3a9f4f1bcf676d03ee'),(970,'https://ballot-upload.0d60ff2e5dc8c5d67ad2d562e9b289fd','logo',NULL,1,'0d60ff2e5dc8c5d67ad2d562e9b289fd'),(971,'https://ballot-upload.ae56f209c3b32010cceacb4f13f243f0','logo',NULL,1,'ae56f209c3b32010cceacb4f13f243f0'),(972,'https://ballot-upload.c2545e3aa124deea0f79c6edab4ca848','presentationBackground',NULL,1,'c2545e3aa124deea0f79c6edab4ca848'),(973,'https://ballot-upload.96dd96508c7e633de7ebd56e8fa97b50','logo',NULL,1,'96dd96508c7e633de7ebd56e8fa97b50'),(974,'https://ballot-upload.efd19386395e119dd12dcc2e15e1f3e6','logo',NULL,1,'efd19386395e119dd12dcc2e15e1f3e6'),(975,'https://ballot-upload.9f9267fb253f5bc5e8f6529e4389a985','presentationBackground',NULL,1,'9f9267fb253f5bc5e8f6529e4389a985'),(976,'https://ballot-upload.aa6c3a77a421e7d250f09b463515534e','presentationBackground',NULL,1,'aa6c3a77a421e7d250f09b463515534e'),(977,'https://ballot-upload.44eb4e11a93f4a3678beef0a026fb596','logo',NULL,1,'44eb4e11a93f4a3678beef0a026fb596'),(978,'https://ballot-upload.478ebb91efc7e51c5fe920daa3d16e98','logo',NULL,1,'478ebb91efc7e51c5fe920daa3d16e98'),(982,'https://static.excitem.com/79dd59b5a344d1edad41e0a766b576e8','headerImage','Car',1,'79dd59b5a344d1edad41e0a766b576e8'),(983,'https://static.excitem.com/f83aebeef0b7448eb6103ed077ef9625','headerImage','r',1,'f83aebeef0b7448eb6103ed077ef9625'),(984,'https://static.excitem.com/89bf0bcb4400a2b9fa90e1250d224ede','headerImage','wallpaper jpg',1,'89bf0bcb4400a2b9fa90e1250d224ede'),(985,'https://static.excitem.com/660e5f47d2237d3c7eede476b855e728','headerImage','b',1,'660e5f47d2237d3c7eede476b855e728'),(986,'https://static.excitem.com/2cdb59bb0d5080bc209dbe2cc50d1268','headerImage','sss',1,'2cdb59bb0d5080bc209dbe2cc50d1268'),(987,'https://static.excitem.com/98ae9f9f5653c90c2af9dbbdaeb55f34','headerImage','qwq',1,'98ae9f9f5653c90c2af9dbbdaeb55f34'),(988,'https://ballot-upload.3656c950734839493f4b49d37707f906','optionImage',NULL,1,'3656c950734839493f4b49d37707f906'),(989,'https://ballot-upload.224924dbdb5453431c0c8635383d0f0a','optionImage',NULL,1,'224924dbdb5453431c0c8635383d0f0a'),(990,'https://ballot-upload.a8a01cb817d386f89de7b067f41274ad','optionImage',NULL,1,'a8a01cb817d386f89de7b067f41274ad'),(991,'https://ballot-upload.2cdc731363e86330d8518ff0e4a5854d','optionImage',NULL,1,'2cdc731363e86330d8518ff0e4a5854d'),(992,'https://ballot-upload.4c3d02500bc7476c0f409a044a60ec89','optionImage',NULL,1,'4c3d02500bc7476c0f409a044a60ec89'),(994,'https://ballot-upload.d2d6019ebe6e462b895545ed3fdda11b','optionImage',NULL,1,'d2d6019ebe6e462b895545ed3fdda11b'),(995,'https://ballot-upload.b548cee93f0a69de33276c047d52cda2','optionImage',NULL,1,'b548cee93f0a69de33276c047d52cda2'),(996,'https://ballot-upload.df79c6976376c89b275fa8d5eacd842a','optionImage',NULL,1,'df79c6976376c89b275fa8d5eacd842a'),(997,'https://ballot-upload.b92aff7783aeadfe8d14fc797d18a7b2','optionImage',NULL,1,'b92aff7783aeadfe8d14fc797d18a7b2'),(998,'https://ballot-upload.a532697ea33190a5f1fe2ddc9a78b7b4','optionImage',NULL,1,'a532697ea33190a5f1fe2ddc9a78b7b4'),(999,'https://ballot-upload.ff82934a9f0ce3571173b39a618de6c0','optionImage',NULL,1,'ff82934a9f0ce3571173b39a618de6c0'),(1000,'https://ballot-upload.e7bc769cb86db901d83ac6501f689bf1','optionImage',NULL,1,'e7bc769cb86db901d83ac6501f689bf1'),(1001,'https://ballot-upload.dc36582ee982361945ba8d04b0776786','optionImage',NULL,1,'dc36582ee982361945ba8d04b0776786'),(1002,'https://ballot-upload.228903663ebe16d92e47751fb6f1fc07','optionImage',NULL,1,'228903663ebe16d92e47751fb6f1fc07'),(1003,'https://ballot-upload.d66904d37b5dcb05c2f515ef0a4c56c6','optionImage',NULL,1,'d66904d37b5dcb05c2f515ef0a4c56c6'),(1004,'https://ballot-upload.2c9410e25629621313db79086563c805','optionImage',NULL,1,'2c9410e25629621313db79086563c805'),(1005,'https://static.excitem.com/02e60fb378ee34ad3736d585a57755aa','stay-tuned','asd',1,'02e60fb378ee34ad3736d585a57755aa'),(1006,'https://ballot-upload.7a3ac69dd046feebd03d87fab26ef5b3','optionImage',NULL,1,'7a3ac69dd046feebd03d87fab26ef5b3'),(1007,'https://ballot-upload.fe8e65c186c20c76d6028cf33ca9acb9','optionImage',NULL,1,'fe8e65c186c20c76d6028cf33ca9acb9'),(1008,'https://ballot-upload.28d92b9fb7b8d03e10487efb2d1f4583','optionImage',NULL,1,'28d92b9fb7b8d03e10487efb2d1f4583'),(1009,'https://ballot-upload.70879a0078ac3f484f902b0701428611','optionImage',NULL,1,'70879a0078ac3f484f902b0701428611'),(1010,'https://ballot-upload.75e2975eecab05c376e2cb061dc8e880','optionImage',NULL,1,'75e2975eecab05c376e2cb061dc8e880'),(1011,'https://ballot-upload.77e7f1c6295d9854332441e4132d0166','optionImage',NULL,1,'77e7f1c6295d9854332441e4132d0166'),(1012,'https://ballot-upload.88134d6919644bc3cff7d9dd1457f6fc','optionImage',NULL,1,'88134d6919644bc3cff7d9dd1457f6fc'),(1013,'https://static.excitem.com/9d43a8e69ab67ffbc0941d34d0051bb2','headerImage','Kete',1,'9d43a8e69ab67ffbc0941d34d0051bb2'),(1014,'https://static.excitem.com/ddce89e1410762978002006d37ce539b','headerImage','ed',1,'ddce89e1410762978002006d37ce539b'),(1015,'https://ballot-upload.d115096ce46895c2557a913e88161404','presentationBackground',NULL,1,'d115096ce46895c2557a913e88161404'),(1016,'https://ballot-upload.f8544b9bfce725dc0b2118fb644f218b','optionImage',NULL,1,'f8544b9bfce725dc0b2118fb644f218b'),(1017,'https://ballot-upload.171a0d8131acbd5e84b36925b8ffa9c6','optionImage',NULL,1,'171a0d8131acbd5e84b36925b8ffa9c6'),(1018,'https://static.excitem.com/1cf53f8900a8ceae4801005cb6962ab3','stay-tuned','Name1',1,'1cf53f8900a8ceae4801005cb6962ab3'),(1019,'https://static.excitem.com/511be53a277446a59508472a23cc4d1f','stay-tuned','asd',1,'511be53a277446a59508472a23cc4d1f'),(1020,'https://static.excitem.com/347ee7de9b05f978086a6bb71f094c35','background','saddw',1,'347ee7de9b05f978086a6bb71f094c35'),(1021,'https://static.excitem.com/e623bfc96c1bd53be57469a3b1fc7af8','headerImage','www',1,'e623bfc96c1bd53be57469a3b1fc7af8'),(1022,'https://ballot-upload.36e8288ab4dbc693a0cc24061757589d','optionImage',NULL,1,'36e8288ab4dbc693a0cc24061757589d'),(1023,'https://ballot-upload.a825a0db9e38eac9e4e01d4034adf394','optionImage',NULL,1,'a825a0db9e38eac9e4e01d4034adf394'),(1024,'https://ballot-upload.85a46fd78eb2cd6c66d82e54f0480544','optionImage',NULL,1,'85a46fd78eb2cd6c66d82e54f0480544'),(1025,'https://ballot-upload.baeec1de5bbf5cec28f00e7a041fbfe0','optionImage',NULL,1,'baeec1de5bbf5cec28f00e7a041fbfe0'),(1026,'https://ballot-upload.f87a375bd040e27e987ee9d930bdfc4e','optionImage',NULL,1,'f87a375bd040e27e987ee9d930bdfc4e'),(1027,'https://ballot-upload.3cd71af9a5eb1160b16efb93503da9b2','logo',NULL,1,'3cd71af9a5eb1160b16efb93503da9b2'),(1028,'https://ballot-upload.376b3c3b9e4c00e4cbed082e9a19f5b8','logo',NULL,1,'376b3c3b9e4c00e4cbed082e9a19f5b8'),(1029,'https://ballot-upload.4924b5be01b23e7fcba03b3714896419','logo',NULL,1,'4924b5be01b23e7fcba03b3714896419'),(1030,'https://ballot-upload.d72dfa37e81cf37b13b49e0faa687bb3','presentationBackground',NULL,1,'d72dfa37e81cf37b13b49e0faa687bb3'),(1031,'https://ballot-upload.9fada78204a73706262ac5059b7713bb','logo',NULL,1,'9fada78204a73706262ac5059b7713bb'),(1032,'https://ballot-upload.ce3e9aad6411c2278f69fa8de2f1b2aa','presentationBackground',NULL,1,'ce3e9aad6411c2278f69fa8de2f1b2aa'),(1033,'https://ballot-upload.83e427c7ebbe7d30376829c83810bf90','logo',NULL,1,'83e427c7ebbe7d30376829c83810bf90'),(1034,'https://ballot-upload.d2b4bbd61e5fc8d81ef3e8820487bea4','presentationBackground',NULL,1,'d2b4bbd61e5fc8d81ef3e8820487bea4'),(1035,'https://ballot-upload.2e00fecce45e1b98601d028dc32cc451','logo',NULL,1,'2e00fecce45e1b98601d028dc32cc451'),(1036,'https://ballot-upload.c2f363cecedd692321d2aac4379e2a5b','logo',NULL,1,'c2f363cecedd692321d2aac4379e2a5b'),(1037,'https://ballot-upload.77f0d68862c3bf9d5e47008a173dc777','presentationBackground',NULL,1,'77f0d68862c3bf9d5e47008a173dc777'),(1038,'https://ballot-upload.22cdaf6a75ce8c30f7a29ed0920dd4e9','logo',NULL,1,'22cdaf6a75ce8c30f7a29ed0920dd4e9'),(1039,'https://ballot-upload.d00e0b762c4dc761ed384ac5d21066f4','presentationBackground',NULL,1,'d00e0b762c4dc761ed384ac5d21066f4'),(1040,'https://ballot-upload.edd8d31a2b4cd6f1f2464e6051e60ca7','logo',NULL,1,'edd8d31a2b4cd6f1f2464e6051e60ca7'),(1041,'https://ballot-upload.9a8390c8037e9c768776b8e646a056e1','presentationBackground',NULL,1,'9a8390c8037e9c768776b8e646a056e1'),(1042,'https://ballot-upload.b7fca191f719643c088247f5f87d6570','logo',NULL,1,'b7fca191f719643c088247f5f87d6570'),(1043,'https://ballot-upload.a2b260844415c462b3d5693c3315fc06','presentationBackground',NULL,1,'a2b260844415c462b3d5693c3315fc06'),(1044,'https://ballot-upload.4e49c70f5153b95277590da379191d53','logo',NULL,1,'4e49c70f5153b95277590da379191d53'),(1045,'https://ballot-upload.998f26a879baa98a105dfd0c3cb90410','presentationBackground',NULL,1,'998f26a879baa98a105dfd0c3cb90410'),(1046,'https://ballot-upload.d6f8b72d5a298ef4e4a510fc5997e694','logo',NULL,1,'d6f8b72d5a298ef4e4a510fc5997e694'),(1047,'https://ballot-upload.916f958c5194766dc5080af0dabfce55','presentationBackground',NULL,1,'916f958c5194766dc5080af0dabfce55'),(1048,'https://ballot-upload.00cff24132c204c5d18de003795cdfeb','logo',NULL,1,'00cff24132c204c5d18de003795cdfeb'),(1049,'https://ballot-upload.a22fd97ed2958c9ccb18e1524c05b5f1','presentationBackground',NULL,1,'a22fd97ed2958c9ccb18e1524c05b5f1'),(1050,'https://ballot-upload.88b313b81fd1b5940c7a131b6de9fb30','logo',NULL,1,'88b313b81fd1b5940c7a131b6de9fb30'),(1051,'https://ballot-upload.b6db498fdf0e1d60edac137a9c4add8c','presentationBackground',NULL,1,'b6db498fdf0e1d60edac137a9c4add8c'),(1052,'https://ballot-upload.933b3a16846a0c656181d8f9868df045','logo',NULL,1,'933b3a16846a0c656181d8f9868df045'),(1053,'https://ballot-upload.1139992d3b9f309954866ce45d48c9e5','presentationBackground',NULL,1,'1139992d3b9f309954866ce45d48c9e5'),(1054,'https://ballot-upload.428680efe6d9d8f04c359e64bf789e33','logo',NULL,1,'428680efe6d9d8f04c359e64bf789e33'),(1055,'https://ballot-upload.c0664b7cf08ecf4ba0e594fd7895de88','logo',NULL,1,'c0664b7cf08ecf4ba0e594fd7895de88'),(1056,'https://ballot-upload.e4cbe3635dec38c8fda965ec294599b9','presentationBackground',NULL,1,'e4cbe3635dec38c8fda965ec294599b9'),(1057,'https://ballot-upload.f23e1804d626d93fc933e4a5c73b35fb','optionImage',NULL,1,'f23e1804d626d93fc933e4a5c73b35fb'),(1058,'https://static.excitem.com/fbb75f3ac782ad76c325707ae15c6740','headerImage',NULL,1,'fbb75f3ac782ad76c325707ae15c6740'),(1059,'https://static.excitem.com/b656817ad2cf60617be1f5d8e32963ed','headerImage',NULL,1,'b656817ad2cf60617be1f5d8e32963ed'),(1060,'https://ballot-upload.d8676275024e65962c8406c04128db13','optionImage',NULL,1,'d8676275024e65962c8406c04128db13'),(1061,'https://ballot-upload.ff517780a90d58a55286ad09cd79466e','optionImage',NULL,1,'ff517780a90d58a55286ad09cd79466e'),(1062,'https://static.excitem.com/7bfc8c5d69ce5fc70f8ed499a2fcd073','headerImage',NULL,1,'7bfc8c5d69ce5fc70f8ed499a2fcd073'),(1063,'https://static.excitem.com/92cb5422d807baac651a9020dab74743','headerImage',NULL,1,'92cb5422d807baac651a9020dab74743'),(1064,'https://static.excitem.com/097f0a4e4c5442bf19ba964f4c539863','headerImage',NULL,1,'097f0a4e4c5442bf19ba964f4c539863'),(1065,'https://static.excitem.com/853d46a031b73f858b3c2aec91ae8434','headerImage',NULL,1,'853d46a031b73f858b3c2aec91ae8434'),(1066,'https://ballot-upload.77f3d86c5c8b58c0e901b9e6d661d526','optionImage',NULL,1,'77f3d86c5c8b58c0e901b9e6d661d526'),(1067,'https://ballot-upload.2408747a04b8c251db184f790111a2cb','optionImage',NULL,1,'2408747a04b8c251db184f790111a2cb'),(1068,'https://ballot-upload.2f42c0039ff8f42f7cf21aea39d9921a','optionImage',NULL,1,'2f42c0039ff8f42f7cf21aea39d9921a'),(1069,'https://ballot-upload.b3069550038ecac00c6a84b2fa79aaad','optionImage',NULL,1,'b3069550038ecac00c6a84b2fa79aaad'),(1070,'https://static.excitem.com/ff8b256b95b73d2cb58c1e5264479449','stay-tuned','33',1,'ff8b256b95b73d2cb58c1e5264479449'),(1071,'https://static.excitem.com/6c7e68dc6c9f190bda172541e4d0038d','background','6666',1,'6c7e68dc6c9f190bda172541e4d0038d'),(1072,'https://static.excitem.com/5fc0a83763799ec4c214b53aaca8c848','headerImage',NULL,1,'5fc0a83763799ec4c214b53aaca8c848'),(1073,'https://ballot-upload.404c67e8e6d651e1ffd6cd529823936a','optionImage',NULL,1,'404c67e8e6d651e1ffd6cd529823936a'),(1074,'https://ballot-upload.8bb54411c3ecda3bd33255d628b40357','optionImage',NULL,1,'8bb54411c3ecda3bd33255d628b40357'),(1075,'https://ballot-upload.d143f28702f321cf520ae1d3368896cf','optionImage',NULL,1,'d143f28702f321cf520ae1d3368896cf'),(1076,'https://ballot-upload.9af3172db91987f1f488e2975e186141','optionImage',NULL,1,'9af3172db91987f1f488e2975e186141'),(1077,'https://static.excitem.com/54331fb242b88bbbdd2ce04b9d6e9306','headerImage',NULL,1,'54331fb242b88bbbdd2ce04b9d6e9306'),(1078,'https://static.excitem.com/b85523aec4f3bb7b87bdde05d64fea79','headerImage',NULL,1,'b85523aec4f3bb7b87bdde05d64fea79'),(1079,'https://static.excitem.com/c1ece856e071412f5e78a589b37dfa8b','headerImage',NULL,1,'c1ece856e071412f5e78a589b37dfa8b'),(1080,'https://ballot-upload.ad09b54deaea8bbbb40db8cab9a69197','optionImage',NULL,1,'ad09b54deaea8bbbb40db8cab9a69197'),(1081,'https://ballot-upload.55afa4910cd2f05866ed93602452db5d','optionImage',NULL,1,'55afa4910cd2f05866ed93602452db5d'),(1082,'https://static.excitem.com/f46506eaede6b9538a05ab03a45145fb','headerImage',NULL,1,'f46506eaede6b9538a05ab03a45145fb'),(1083,'https://ballot-upload.2269d647e564749d5496e997def421ac','optionImage',NULL,1,'2269d647e564749d5496e997def421ac'),(1084,'https://ballot-upload.9acaa960ce61ae9769a3b93bded33811','optionImage',NULL,1,'9acaa960ce61ae9769a3b93bded33811'),(1085,'https://static.excitem.com/a0f51da86c5e93e2a6725c5d8c34b05d','headerImage',NULL,1,'a0f51da86c5e93e2a6725c5d8c34b05d'),(1086,'https://ballot-upload.bb453e5ced355b39dd610f9085b5a4d9','optionImage',NULL,1,'bb453e5ced355b39dd610f9085b5a4d9'),(1087,'https://ballot-upload.b9f7bd164c8426900e2189af05ad523f','optionImage',NULL,1,'b9f7bd164c8426900e2189af05ad523f'),(1088,'https://ballot-upload.960d4500d8d22a8865bd68b454b2be97','optionImage',NULL,1,'960d4500d8d22a8865bd68b454b2be97'),(1089,'https://ballot-upload.3ec45cee861ee8cabb3214db2fdf7f77','optionImage',NULL,1,'3ec45cee861ee8cabb3214db2fdf7f77'),(1090,'https://ballot-upload.33cd66dd44199a41d109d56e8ce28adc','optionImage',NULL,1,'33cd66dd44199a41d109d56e8ce28adc'),(1091,'https://static.excitem.com/587235726600802a1a90c268fb3b5f96','headerImage',NULL,1,'587235726600802a1a90c268fb3b5f96'),(1092,'https://static.excitem.com/05878376fda94d643b212f92ac0e6026','headerImage',NULL,1,'05878376fda94d643b212f92ac0e6026'),(1093,'https://ballot-upload.8b0b4849bb8060efd49ed699b7fe4fc9','optionImage',NULL,1,'8b0b4849bb8060efd49ed699b7fe4fc9'),(1094,'https://ballot-upload.58737d8cbc6cba6aa74d39957cf7e3e5','optionImage',NULL,1,'58737d8cbc6cba6aa74d39957cf7e3e5'),(1095,'https://ballot-upload.4b2a6716fa6cd3a45002d5081db76ee7','optionImage',NULL,1,'4b2a6716fa6cd3a45002d5081db76ee7'),(1096,'https://ballot-upload.a85d1439346968eaeb2380efac51dc2c','optionImage',NULL,1,'a85d1439346968eaeb2380efac51dc2c'),(1097,'https://ballot-upload.57d8d8fc66624c5c2daed316a276d71a','optionImage',NULL,1,'57d8d8fc66624c5c2daed316a276d71a'),(1098,'https://static.excitem.com/cefe78d41f01cf1ece840e2a458e0bdf','headerImage',NULL,1,'cefe78d41f01cf1ece840e2a458e0bdf'),(1099,'https://static.excitem.com/7f5053db79b4a2894ee6ed72ae61424c','headerImage',NULL,1,'7f5053db79b4a2894ee6ed72ae61424c'),(1100,'https://ballot-upload.5441bda29dad7cd6d274968576ced89a','optionImage',NULL,1,'5441bda29dad7cd6d274968576ced89a'),(1101,'https://static.excitem.com/d0348831b2bbd1cd233bfa98d2c991d7','stay-tuned','1',1,'d0348831b2bbd1cd233bfa98d2c991d7'),(1102,'https://static.excitem.com/8f53ab2a8f4e965aa564770e41801830','background','ff',1,'8f53ab2a8f4e965aa564770e41801830'),(1103,'https://ballot-upload.e9fc4464e9779a436ee5bd521a68f10e','optionImage',NULL,1,'e9fc4464e9779a436ee5bd521a68f10e'),(1104,'https://ballot-upload.da43e9c6ba97fc78962fbeb2899dcce6','optionImage',NULL,1,'da43e9c6ba97fc78962fbeb2899dcce6'),(1105,'https://static.excitem.com/f767b858cda898001ce641c290ce39f1','headerImage',NULL,1,'f767b858cda898001ce641c290ce39f1'),(1106,'https://ballot-upload.1e2dbd46a7b7ac423f2439c2c80a0c1f','optionImage',NULL,1,'1e2dbd46a7b7ac423f2439c2c80a0c1f'),(1107,'https://static.excitem.com/a2589740071e2bfe7f5a7e40f66b5c91','headerImage',NULL,1,'a2589740071e2bfe7f5a7e40f66b5c91'),(1108,'https://ballot-upload.73b7c7d6a39154719259497cfbe4bd9d','presentationBackground',NULL,1,'73b7c7d6a39154719259497cfbe4bd9d'),(1109,'https://ballot-upload.29cbd555e68b25f847b54a8bdfe0f34b','logo',NULL,1,'29cbd555e68b25f847b54a8bdfe0f34b'),(1110,'https://ballot-upload.47a740dbc0d56e0b2b49793549f00816','brandingImage',NULL,1,'47a740dbc0d56e0b2b49793549f00816'),(1111,'https://ballot-upload.a50a420a831ea15ea02a1ac8cae3d2ab','brandingImage',NULL,1,'a50a420a831ea15ea02a1ac8cae3d2ab'),(1112,'https://ballot-upload.16fae574bf2977aa6de4d7e6cf1848b1','brandingImage',NULL,1,'16fae574bf2977aa6de4d7e6cf1848b1'),(1113,'https://ballot-upload.ccc7b9b6e57df76fa85c437ebb0c3e93','brandingImage',NULL,1,'ccc7b9b6e57df76fa85c437ebb0c3e93'),(1114,'https://ballot-upload.3ec882b1b377cc773bd1597194281c46','brandingImage',NULL,1,'3ec882b1b377cc773bd1597194281c46'),(1115,'https://ballot-upload.b71a5a56c98aca18db3b5d1dfd3d438f','brandingImage',NULL,1,'b71a5a56c98aca18db3b5d1dfd3d438f'),(1116,'https://ballot-upload.adfc899965f6b33c27ed490937bddfd3','brandingImage',NULL,1,'adfc899965f6b33c27ed490937bddfd3'),(1117,'https://ballot-upload.0805aabc5eaff60343ea1105834ee972','brandingImage',NULL,1,'0805aabc5eaff60343ea1105834ee972'),(1118,'https://ballot-upload.add714507d8ae3c247f4b5f56e503d24','brandingImage',NULL,1,'add714507d8ae3c247f4b5f56e503d24'),(1119,'https://ballot-upload.eb664bd375808cbe0fd6639236ba1709','badgeImage',NULL,1,'eb664bd375808cbe0fd6639236ba1709'),(1120,'https://ballot-upload.2bbc30e5176c2d789597391cc55f4156','badgeImage',NULL,1,'2bbc30e5176c2d789597391cc55f4156'),(1121,'https://static.excitem.com/c2db80cd0823ebae802d4826671b4fa6','gameLogo','dsa',1,'c2db80cd0823ebae802d4826671b4fa6'),(1122,'https://ballot-upload.e14fef2449335ab4ba13a87e89e8bc7a','brandingImage',NULL,1,'e14fef2449335ab4ba13a87e89e8bc7a'),(1123,'https://ballot-upload.37613176ba97e3c9ad8838d169f46429','brandingImage',NULL,1,'37613176ba97e3c9ad8838d169f46429'),(1124,'https://ballot-upload.b337e63930d020c25c651b8a054edc1f','brandingImage',NULL,1,'b337e63930d020c25c651b8a054edc1f'),(1125,'https://ballot-upload.524e1170ac4a6093e3ade951e0a49211','brandingImage',NULL,1,'524e1170ac4a6093e3ade951e0a49211'),(1126,'https://ballot-upload.047f966b8c83efe77470eeea08328fad','brandingImage',NULL,1,'047f966b8c83efe77470eeea08328fad'),(1127,'https://ballot-upload.6727a14cb8df8b0389d799e84dceff47','brandingImage',NULL,1,'6727a14cb8df8b0389d799e84dceff47'),(1128,'https://ballot-upload.c154184b0a544366a59339b0735c0329','brandingImage',NULL,1,'c154184b0a544366a59339b0735c0329'),(1129,'https://static.excitem.com/88087f73334de9e996019a01c327c95d','gameLogo','asd',1,'88087f73334de9e996019a01c327c95d'),(1130,'https://static.excitem.com/8d8486adcfe83c8dcc57f1a0f38ea9ca','gameLogo','asd',1,'8d8486adcfe83c8dcc57f1a0f38ea9ca'),(1131,'https://static.excitem.com/490694aa971d777c884b4875d9032f3e','gameLogo','weqweqe',1,'490694aa971d777c884b4875d9032f3e'),(1132,'https://ballot-upload.a889b009e9def22a5b364556eb898396','brandingImage',NULL,1,'a889b009e9def22a5b364556eb898396'),(1133,'https://ballot-upload.796cfe0b10d5f0af5eccccb156c6601f','brandingImage',NULL,1,'796cfe0b10d5f0af5eccccb156c6601f'),(1134,'https://ballot-upload.d33d92361e29f97d249fc745dedfe8d7','optionImage',NULL,1,'d33d92361e29f97d249fc745dedfe8d7'),(1135,'https://static.excitem.com/83c227f5c2781bfa07c45e99f6886ef7','headerImage',NULL,1,'83c227f5c2781bfa07c45e99f6886ef7'),(1136,'https://ballot-upload.5dc7a0adacd4a2cb9348a672eb6dc0bd','brandingImage',NULL,1,'5dc7a0adacd4a2cb9348a672eb6dc0bd'),(1137,'https://ballot-upload.0a94aff85225ffe4124a4489cd1e024c','brandingImage',NULL,1,'0a94aff85225ffe4124a4489cd1e024c'),(1138,'https://ballot-upload.48b03eb3dfcb7df7a70f1b4c9c85b5c4','brandingImage',NULL,1,'48b03eb3dfcb7df7a70f1b4c9c85b5c4'),(1139,'https://ballot-upload.3ff429b9d02f4627262d23200ea4c36d','badgeImage',NULL,1,'3ff429b9d02f4627262d23200ea4c36d'),(1140,'https://ballot-upload.ed2ea560b8a4e36d03bea58990af0ef2','brandingImage',NULL,1,'ed2ea560b8a4e36d03bea58990af0ef2'),(1141,'https://static.excitem.com/1fc5f2ee776d7eb71e0f9ad4233d3608','headerImage',NULL,1,'1fc5f2ee776d7eb71e0f9ad4233d3608'),(1142,'https://ballot-upload.ff63f106ef28171d5de61d5a9bdd3644','optionImage',NULL,1,'ff63f106ef28171d5de61d5a9bdd3644'),(1143,'https://ballot-upload.4a658e5b5e9abaa930f46a2a37d6a589','optionImage',NULL,1,'4a658e5b5e9abaa930f46a2a37d6a589'),(1144,'https://static.excitem.com/f43e7b483a6174626adb01e9e8c9aa75','headerImage',NULL,1,'f43e7b483a6174626adb01e9e8c9aa75'),(1145,'https://ballot-upload.e34dfa4371d409428b8d02bedbaddd75','optionImage',NULL,1,'e34dfa4371d409428b8d02bedbaddd75'),(1146,'https://ballot-upload.81ae836b2ffe4075c2d5f06157f19df5','optionImage',NULL,1,'81ae836b2ffe4075c2d5f06157f19df5'),(1147,'https://static.excitem.com/f4d3fc9d358e0a31b0833c1d59d5826f','background','NYC',1,'f4d3fc9d358e0a31b0833c1d59d5826f'),(1148,'https://ballot-upload.fd2c3ec31f7748189eeee70668191b17','brandingImage',NULL,1,'fd2c3ec31f7748189eeee70668191b17'),(1149,'https://ballot-upload.7186063ffd0a74c03c8219b053a69a7b','optionImage',NULL,1,'7186063ffd0a74c03c8219b053a69a7b'),(1150,'https://ballot-upload.01645695c966d4941cfff5e1ef5007cf','optionImage',NULL,1,'01645695c966d4941cfff5e1ef5007cf'),(1151,'https://ballot-upload.23ea46c5c4e33188701c43ffedda8022','brandingImage',NULL,1,'23ea46c5c4e33188701c43ffedda8022'),(1152,'https://ballot-upload.30bbf2f8b10c9493d1f37989155bf1ea','brandingImage',NULL,1,'30bbf2f8b10c9493d1f37989155bf1ea'),(1153,'https://ballot-upload.f89da49ec791ac167c07a84c44c9427b','optionImage',NULL,1,'f89da49ec791ac167c07a84c44c9427b'),(1154,'https://ballot-upload.ee826d745a39c55f5a401b85d7ff6fc2','optionImage',NULL,1,'ee826d745a39c55f5a401b85d7ff6fc2'),(1155,'https://ballot-upload.88f42e083ae4dc308a7ab99a44105acb','optionImage',NULL,1,'88f42e083ae4dc308a7ab99a44105acb'),(1156,'https://ballot-upload.c98cddecfbdcbf194365d74df4bbb796','optionImage',NULL,1,'c98cddecfbdcbf194365d74df4bbb796'),(1157,'https://ballot-upload.68568f567ffa6ab97d26234b9e151222','optionImage',NULL,1,'68568f567ffa6ab97d26234b9e151222'),(1158,'https://ballot-upload.ea30f6334736f104f732035219eb0b34','brandingImage',NULL,1,'ea30f6334736f104f732035219eb0b34'),(1159,'https://static.excitem.com/fe7b8f73f2b1fb89d244fa0d47b373a0','headerImage',NULL,1,'fe7b8f73f2b1fb89d244fa0d47b373a0'),(1160,'https://ballot-upload.abca6f65d217d512d2a67b0a3e890b5e','optionImage',NULL,1,'abca6f65d217d512d2a67b0a3e890b5e'),(1161,'https://ballot-upload.b9323b7eaa7aa9b2e8d6556850a4f42b','optionImage',NULL,1,'b9323b7eaa7aa9b2e8d6556850a4f42b'),(1162,'https://static.excitem.com/d7564acba1e3a2e5293191b98fd74452','headerImage',NULL,1,'d7564acba1e3a2e5293191b98fd74452'),(1163,'https://static.excitem.com/c1badd820a65e1e92e4428c983b03402','headerImage',NULL,1,'c1badd820a65e1e92e4428c983b03402'),(1164,'https://ballot-upload.de470640164f9dbf4b8826726f73d2b8','optionImage',NULL,1,'de470640164f9dbf4b8826726f73d2b8'),(1165,'https://ballot-upload.f9daaf753efe38af47c8ef65f4b168e3','optionImage',NULL,1,'f9daaf753efe38af47c8ef65f4b168e3'),(1166,'https://static.excitem.com/0016e166cbf9ad1955b51a24a450b2e7','background','asd',1,'0016e166cbf9ad1955b51a24a450b2e7'),(1167,'https://static.excitem.com/37d933c65d6ab30f1ad0dc8db2bdab58','stay-tuned','ee',1,'37d933c65d6ab30f1ad0dc8db2bdab58'),(1168,'https://static.excitem.com/7ca4152ec76ae2eb96db6f8f04f67538','headerImage',NULL,1,'7ca4152ec76ae2eb96db6f8f04f67538'),(1169,'https://ballot-upload.fa6d362c2bb9dcd61a1e80db8801c044','brandingImage',NULL,1,'fa6d362c2bb9dcd61a1e80db8801c044'),(1170,'https://static.excitem.com/9f33b3ffd4acebeac19aa93d59039553','headerImage',NULL,1,'9f33b3ffd4acebeac19aa93d59039553'),(1171,'https://static.excitem.com/bf44df9ff0de83241ec04fa59ce01bab','headerImage',NULL,1,'bf44df9ff0de83241ec04fa59ce01bab'),(1172,'https://ballot-upload.f6b21b7375277085f4d99371e217c210','optionImage',NULL,1,'f6b21b7375277085f4d99371e217c210'),(1173,'https://ballot-upload.cf50c5030c35242b73b85785aa2590c5','optionImage',NULL,1,'cf50c5030c35242b73b85785aa2590c5'),(1174,'https://static.excitem.com/07de8dfe884124e7bd757361d53b7dc0','gameLogo','Matias Vargas',1,'07de8dfe884124e7bd757361d53b7dc0'),(1175,'https://ballot-upload.70b7076de1fbd9cd1ea0d98ca0735d00','badgeImage',NULL,1,'70b7076de1fbd9cd1ea0d98ca0735d00'),(1176,'https://ballot-upload.c731cabc56edf71401738e5a06cf5327','brandingImage',NULL,1,'c731cabc56edf71401738e5a06cf5327'),(1177,'https://ballot-upload.1c0f56d3c7153e5d3aa01199cbc8c91e','optionImage',NULL,1,'1c0f56d3c7153e5d3aa01199cbc8c91e'),(1178,'https://ballot-upload.1018078d6274f43b194972e5868bc501','optionImage',NULL,1,'1018078d6274f43b194972e5868bc501'),(1179,'https://static.excitem.com/a4c31190ea4c3141e809fad354ca78ca','headerImage',NULL,1,'a4c31190ea4c3141e809fad354ca78ca'),(1180,'https://ballot-upload.2010b6efadb7cbaf6fdead0bcbfda532','optionImage',NULL,1,'2010b6efadb7cbaf6fdead0bcbfda532'),(1181,'https://ballot-upload.8ee0ddeb7f7d8f6a34d59e5ba792a0a6','optionImage',NULL,1,'8ee0ddeb7f7d8f6a34d59e5ba792a0a6'),(1182,'https://ballot-upload.86b0b5b5382a884e1fd19388ef1e2cca','badgeImage',NULL,1,'86b0b5b5382a884e1fd19388ef1e2cca'),(1183,'https://ballot-upload.2fe44ebda8eff750298738483158e0a8','optionImage',NULL,1,'2fe44ebda8eff750298738483158e0a8'),(1184,'https://static.excitem.com/d94fab4b278795e08225b895063624cf','headerImage',NULL,1,'d94fab4b278795e08225b895063624cf'),(1185,'https://ballot-upload.5ce654f0fb8376fc9037a638b3699fcd','optionImage',NULL,1,'5ce654f0fb8376fc9037a638b3699fcd'),(1186,'https://ballot-upload.01536ed181045c47d27d963fa4561d32','optionImage',NULL,1,'01536ed181045c47d27d963fa4561d32'),(1187,'https://ballot-upload.57cc1e84e4ff73a8151a1e40c2b376b3','optionImage',NULL,1,'57cc1e84e4ff73a8151a1e40c2b376b3'),(1188,'https://ballot-upload.2611ac2f87ea86836637a3444385a329','optionImage',NULL,1,'2611ac2f87ea86836637a3444385a329'),(1189,'https://static.excitem.com/aaf0d1bb83cdcc6fe207a541c299999a','headerImage',NULL,1,'aaf0d1bb83cdcc6fe207a541c299999a'),(1190,'https://static.excitem.com/c24ec3926f4dac3c652be7a40749490f','headerImage',NULL,1,'c24ec3926f4dac3c652be7a40749490f'),(1191,'https://ballot-upload.bbd53c67c0c43f0f933d8c9fb38dbd4c','optionImage',NULL,1,'bbd53c67c0c43f0f933d8c9fb38dbd4c'),(1192,'https://ballot-upload.412e1a23b463615bfae6eea42fc643cd','optionImage',NULL,1,'412e1a23b463615bfae6eea42fc643cd'),(1193,'https://static.excitem.com/e3d2d8e3514c8401eba9d05011c1bd8b','headerImage',NULL,1,'e3d2d8e3514c8401eba9d05011c1bd8b'),(1194,'https://static.excitem.com/3056805ecb425ff2c2856e461f731d89','headerImage',NULL,1,'3056805ecb425ff2c2856e461f731d89'),(1195,'https://static.excitem.com/7dc403c90cfa2826cc2063e1a6dfe5ed','headerImage',NULL,1,'7dc403c90cfa2826cc2063e1a6dfe5ed'),(1196,'https://static.excitem.com/28f0071321c21817f3be4ad98151c177','headerImage',NULL,1,'28f0071321c21817f3be4ad98151c177'),(1197,'https://static.excitem.com/ba87ae0176f281adf910fae715f7ebe9','headerImage',NULL,1,'ba87ae0176f281adf910fae715f7ebe9'),(1198,'https://static.excitem.com/9754c536b9fa7b0224db4bdd5f76058a','gameLogo','new pic',1,'9754c536b9fa7b0224db4bdd5f76058a'),(1199,'https://static.excitem.com/d75ff048e0752664a5a7b6646b59d65d','headerImage',NULL,1,'d75ff048e0752664a5a7b6646b59d65d'),(1200,'https://ballot-upload.b50f73b2875535044cc2bf1fcb39d485','badgeImage',NULL,1,'b50f73b2875535044cc2bf1fcb39d485'),(1201,'https://static.excitem.com/ce26ed8126b0c9d49fb866cd264602c6','headerImage',NULL,1,'ce26ed8126b0c9d49fb866cd264602c6'),(1202,'https://ballot-upload.5dc8ee94de0c0f104682056e9e98368a','badgeImage',NULL,1,'5dc8ee94de0c0f104682056e9e98368a'),(1203,'https://static.excitem.com/f25d785f68a9401b109e156282b56e14','headerImage',NULL,1,'f25d785f68a9401b109e156282b56e14'),(1204,'https://static.excitem.com/e0e368bf2a4ca62c1c8cf80286ac3121','headerImage',NULL,1,'e0e368bf2a4ca62c1c8cf80286ac3121'),(1205,'https://static.excitem.com/e793e6143ae438cf1e8c2b552999f20a','headerImage',NULL,1,'e793e6143ae438cf1e8c2b552999f20a'),(1206,'https://ballot-upload.e8594c5042e1b736557a188c831fc05c','badgeImage',NULL,1,'e8594c5042e1b736557a188c831fc05c'),(1207,'https://static.excitem.com/9b35979f6602bfd6559c87f494187f6b','headerImage',NULL,1,'9b35979f6602bfd6559c87f494187f6b'),(1208,'https://ballot-upload.f20a862c60556f9bf430b45dbfb908e8','badgeImage',NULL,1,'f20a862c60556f9bf430b45dbfb908e8'),(1209,'https://ballot-upload.ec8f4c71c4e908ef7702249d73f8ed60','brandingImage',NULL,1,'ec8f4c71c4e908ef7702249d73f8ed60'),(1210,'https://static.excitem.com/02b2fba8e0ef37f7940b5cbbb923ea1f','headerImage',NULL,1,'02b2fba8e0ef37f7940b5cbbb923ea1f'),(1211,'https://ballot-upload.af8b590a81a78e412eda3a07ba5ef462','optionImage',NULL,1,'af8b590a81a78e412eda3a07ba5ef462'),(1212,'https://ballot-upload.1aa636b2e348d196f5e52a68b46b0032','optionImage',NULL,1,'1aa636b2e348d196f5e52a68b46b0032'),(1213,'https://static.excitem.com/aeb546ac069e8344aa8ea1e9c08a4894','headerImage',NULL,1,'aeb546ac069e8344aa8ea1e9c08a4894'),(1214,'https://static.excitem.com/c3f55f71c63cd94c32c368ba8a880474','headerImage',NULL,1,'c3f55f71c63cd94c32c368ba8a880474'),(1215,'https://ballot-upload.666711a5a300af896be19ac38b47ac00','optionImage',NULL,1,'666711a5a300af896be19ac38b47ac00'),(1216,'https://static.excitem.com/be0aa62c0856ab1da2bff8059159e833','background','asd',1,'be0aa62c0856ab1da2bff8059159e833'),(1217,'https://ballot-upload.c829bbf06699737b210ab6ced3a41dcb','logo',NULL,1,'c829bbf06699737b210ab6ced3a41dcb'),(1218,'https://ballot-upload.a33cb3758e921329d5c25b5d26c8e921','presentationBackground',NULL,1,'a33cb3758e921329d5c25b5d26c8e921'),(1219,'https://static.excitem.com/c70d56401f8309e5768bdcd933d2ce29','headerImage',NULL,1,'c70d56401f8309e5768bdcd933d2ce29'),(1220,'https://static.excitem.com/b8e0f1eeac0cc7e266a2336bcbaa262e','headerImage',NULL,1,'b8e0f1eeac0cc7e266a2336bcbaa262e'),(1221,'https://static.excitem.com/f3a064fb9a833d9ee7f4bdc5c3b2bd40','headerImage',NULL,1,'f3a064fb9a833d9ee7f4bdc5c3b2bd40'),(1222,'https://ballot-upload.524953eed715fa7abaab66c9e34f9f3a','badgeImage',NULL,1,'524953eed715fa7abaab66c9e34f9f3a'),(1223,'https://static.excitem.com/4adc72a6f8f17b15af3558cd5919baee','headerImage',NULL,1,'4adc72a6f8f17b15af3558cd5919baee'),(1224,'https://ballot-upload.032a94c193d4ef58c3d19449b460d2dd','badgeImage',NULL,1,'032a94c193d4ef58c3d19449b460d2dd'),(1225,'https://ballot-upload.66fa4867266d30db5f2f4243a31f0bd4','badgeImage',NULL,1,'66fa4867266d30db5f2f4243a31f0bd4'),(1226,'https://ballot-upload.697f50c65b5c03789d229b1f4d5a6a0f','badgeImage',NULL,1,'697f50c65b5c03789d229b1f4d5a6a0f'),(1227,'https://ballot-upload.f44f263ad957ed82dc2364aaaa3bd5fe','badgeImage',NULL,1,'f44f263ad957ed82dc2364aaaa3bd5fe'),(1228,'https://ballot-upload.e7cdfc6400a38c7723e33269e96bba98','brandingImage',NULL,1,'e7cdfc6400a38c7723e33269e96bba98'),(1229,'https://static.excitem.com/0a2ff6535c9375dcfd4437d72cfb3725','background','background',1,'0a2ff6535c9375dcfd4437d72cfb3725'),(1230,'https://ballot-upload.0b43f03a4852fb27725707cdad030ee3','optionImage',NULL,1,'0b43f03a4852fb27725707cdad030ee3'),(1231,'https://static.excitem.com/bba46aef38dfe36a8bc65641cf85b380','headerImage',NULL,1,'bba46aef38dfe36a8bc65641cf85b380'),(1232,'https://static.excitem.com/829ef2d106dbbb5380030705af49e981','headerImage',NULL,1,'829ef2d106dbbb5380030705af49e981'),(1233,'https://ballot-upload.2fc7ea69b587e5df1d3c30085f48f209','badgeImage',NULL,1,'2fc7ea69b587e5df1d3c30085f48f209'),(1234,'https://static.excitem.com/0ea514c100791aaa9ecf26ab3ade3a14','headerImage',NULL,1,'0ea514c100791aaa9ecf26ab3ade3a14'),(1235,'https://ballot-upload.f6b1e3fd83cf9793994f9356803c9447','badgeImage',NULL,1,'f6b1e3fd83cf9793994f9356803c9447'),(1236,'https://static.excitem.com/c171d55afca2192f6aa7fb0c4fc55452','headerImage',NULL,1,'c171d55afca2192f6aa7fb0c4fc55452'),(1237,'https://ballot-upload.83c3241047038ab351b8f8ca6832a125','badgeImage',NULL,1,'83c3241047038ab351b8f8ca6832a125'),(1238,'https://static.excitem.com/2f09db938043a55864ad062f1a482276','headerImage',NULL,1,'2f09db938043a55864ad062f1a482276'),(1239,'https://static.excitem.com/1604a979086fc31d4e587dd576215ec5','headerImage',NULL,1,'1604a979086fc31d4e587dd576215ec5'),(1240,'https://ballot-upload.72306e8bf97d33ba7315dad8dead8555','optionImage',NULL,1,'72306e8bf97d33ba7315dad8dead8555'),(1241,'https://static.excitem.com/eb76de36c37aa3ce10303618dcc0af3e','headerImage',NULL,1,'eb76de36c37aa3ce10303618dcc0af3e'),(1242,'https://ballot-upload.c8edb8d5cc3a51c35e6f838df817b487','optionImage',NULL,1,'c8edb8d5cc3a51c35e6f838df817b487'),(1243,'https://ballot-upload.1144551421e2f2fa176400851d078090','optionImage',NULL,1,'1144551421e2f2fa176400851d078090'),(1244,'https://static.excitem.com/c13df1cdaa35f2a8e81cd39664bc5c83','background','asdas',1,'c13df1cdaa35f2a8e81cd39664bc5c83'),(1245,'https://static.excitem.com/b7736d06bcf14fa13d8d9ed0d01bdaba','headerImage',NULL,1,'b7736d06bcf14fa13d8d9ed0d01bdaba'),(1246,'https://static.excitem.com/06a0e5fd8786cf002322846d49fb3123','headerImage',NULL,1,'06a0e5fd8786cf002322846d49fb3123'),(1247,'https://static.excitem.com/a966f1642677308ecc8ef959f3c84956','headerImage',NULL,1,'a966f1642677308ecc8ef959f3c84956'),(1248,'https://ballot-upload.f794d05bb0eb007122a9e5be57469201','optionImage',NULL,1,'f794d05bb0eb007122a9e5be57469201'),(1249,'https://ballot-upload.8f18b705dad4f32a33592c31837eee3c','optionImage',NULL,1,'8f18b705dad4f32a33592c31837eee3c'),(1250,'https://static.excitem.com/8da5e0aa73ad2743a79106ba61e7e92d','headerImage',NULL,1,'8da5e0aa73ad2743a79106ba61e7e92d'),(1251,'https://ballot-upload.64e65b8fde86a68a140ae7fd14ca305f','optionImage',NULL,1,'64e65b8fde86a68a140ae7fd14ca305f'),(1252,'https://ballot-upload.22db9f5831e3ed14f283b1bd2690e5c0','optionImage',NULL,1,'22db9f5831e3ed14f283b1bd2690e5c0'),(1253,'https://static.excitem.com/e8959e35fedb7e98c2a4bc415caf6906','headerImage',NULL,1,'e8959e35fedb7e98c2a4bc415caf6906'),(1254,'https://ballot-upload.eacc814797a776a36a03930b1466c29e','optionImage',NULL,1,'eacc814797a776a36a03930b1466c29e'),(1255,'https://ballot-upload.ffeae117c4f4291fac8f63cab711fac2','optionImage',NULL,1,'ffeae117c4f4291fac8f63cab711fac2'),(1256,'https://static.excitem.com/382e639dde80599ac601885f8b0761f3','headerImage',NULL,1,'382e639dde80599ac601885f8b0761f3'),(1257,'https://ballot-upload.780692d6983447577b2f43ceca122ba4','optionImage',NULL,1,'780692d6983447577b2f43ceca122ba4'),(1258,'https://ballot-upload.4975412a2edd3e043a8954b46b79f304','optionImage',NULL,1,'4975412a2edd3e043a8954b46b79f304'),(1259,'https://static.excitem.com/48af675379c8d97dfd0312dcc7ec3e4e','headerImage',NULL,1,'48af675379c8d97dfd0312dcc7ec3e4e'),(1260,'https://ballot-upload.7dee786a11988413904044504f5f7dc8','optionImage',NULL,1,'7dee786a11988413904044504f5f7dc8'),(1261,'https://static.excitem.com/eb8459dce8df8dd7e2d6485d88f990df','headerImage',NULL,1,'eb8459dce8df8dd7e2d6485d88f990df'),(1262,'https://ballot-upload.280c781888cfc31a3aa731d3c2ae161e','optionImage',NULL,1,'280c781888cfc31a3aa731d3c2ae161e'),(1263,'https://static.excitem.com/93c91d416e3e678b9060af6900fa65b2','headerImage',NULL,1,'93c91d416e3e678b9060af6900fa65b2'),(1264,'https://ballot-upload.440e24780fcd0f9dd0c763f24d8a4696','optionImage',NULL,1,'440e24780fcd0f9dd0c763f24d8a4696'),(1265,'https://ballot-upload.7a9e970d1acbf4671911026f835f1f6a','optionImage',NULL,1,'7a9e970d1acbf4671911026f835f1f6a'),(1266,'https://ballot-upload.ca454b585ec0fdfbe40adeeeb0d252c1','badgeImage',NULL,1,'ca454b585ec0fdfbe40adeeeb0d252c1'),(1267,'https://ballot-upload.72d797dfea41a01aaa15de049cd170ae','optionImage',NULL,1,'72d797dfea41a01aaa15de049cd170ae'),(1268,'https://ballot-upload.d23a5943118f2ad0791535ad81b5a018','optionImage',NULL,1,'d23a5943118f2ad0791535ad81b5a018'),(1269,'https://static.excitem.com/83014b99d545a1228a72bae361d54dea','headerImage',NULL,1,'83014b99d545a1228a72bae361d54dea'),(1270,'https://ballot-upload.0ea87f30e992955f30bae0142d3b1c5a','optionImage',NULL,1,'0ea87f30e992955f30bae0142d3b1c5a'),(1271,'https://static.excitem.com/f3ae4603a623a5cae980b636fc1fa56f','headerImage',NULL,1,'f3ae4603a623a5cae980b636fc1fa56f'),(1272,'https://static.excitem.com/c8ab27860638007eeb21bd384af17ae8','headerImage',NULL,1,'c8ab27860638007eeb21bd384af17ae8'),(1273,'https://ballot-upload.9938670512cd45ac8ccb1bb9cbdd06d9','optionImage',NULL,1,'9938670512cd45ac8ccb1bb9cbdd06d9'),(1274,'https://static.excitem.com/128c2f86621dc38cb7564373c8d4a48b','headerImage',NULL,1,'128c2f86621dc38cb7564373c8d4a48b'),(1275,'https://ballot-upload.71d34fe5352abba1790a06046dc11d32','optionImage',NULL,1,'71d34fe5352abba1790a06046dc11d32'),(1276,'https://static.excitem.com/bcd90f138887046fa1308b8cb672923e','headerImage',NULL,1,'bcd90f138887046fa1308b8cb672923e'),(1277,'https://ballot-upload.4accf8b95cce300e75cca1cff2b31213','optionImage',NULL,1,'4accf8b95cce300e75cca1cff2b31213'),(1278,'https://ballot-upload.604f0dfeb38615e8d8ae9ada18d4663f','optionImage',NULL,1,'604f0dfeb38615e8d8ae9ada18d4663f'),(1279,'https://static.excitem.com/f83bbe869fe2a87fb7f141016ba47f5e','headerImage',NULL,1,'f83bbe869fe2a87fb7f141016ba47f5e'),(1280,'https://static.excitem.com/087715985eb2f203edf9787e5198720a','headerImage',NULL,1,'087715985eb2f203edf9787e5198720a'),(1281,'https://ballot-upload.78c10715895458d49c869f7890414179','optionImage',NULL,1,'78c10715895458d49c869f7890414179'),(1282,'https://ballot-upload.a5b09f777d58872604a1785e8d9ea4f0','optionImage',NULL,1,'a5b09f777d58872604a1785e8d9ea4f0'),(1283,'https://ballot-upload.f40896209793019540c79c7dbe53cea0','badgeImage',NULL,1,'f40896209793019540c79c7dbe53cea0'),(1284,'https://ballot-upload.b882cca0c9ac732ac56e2b15edbb8752','brandingImage',NULL,1,'b882cca0c9ac732ac56e2b15edbb8752'),(1285,'https://static.excitem.com/9f5c567318e0022439bb292ed1f9fa9c','headerImage',NULL,1,'9f5c567318e0022439bb292ed1f9fa9c'),(1286,'https://ballot-upload.670a3b2848420d939c15d7f15b80639b','optionImage',NULL,1,'670a3b2848420d939c15d7f15b80639b'),(1287,'https://ballot-upload.e2454289d784e46109df2f53b4bd3633','optionImage',NULL,1,'e2454289d784e46109df2f53b4bd3633'),(1288,'https://static.excitem.com/09497e25549f8f6118979abafec637cf','headerImage',NULL,1,'09497e25549f8f6118979abafec637cf'),(1289,'https://static.excitem.com/f31331d3966d2641dbc6707d4ff6374b','headerImage',NULL,1,'f31331d3966d2641dbc6707d4ff6374b'),(1290,'https://ballot-upload.35ff4f5c4079a82c1978363c5dbb2e42','optionImage',NULL,1,'35ff4f5c4079a82c1978363c5dbb2e42'),(1291,'https://ballot-upload.6092ecd5a6a08d77aa3128d24bfb3cf0','optionImage',NULL,1,'6092ecd5a6a08d77aa3128d24bfb3cf0'),(1292,'https://static.excitem.com/c1d93e1d003d24cf667df71bd66c1045','headerImage',NULL,1,'c1d93e1d003d24cf667df71bd66c1045'),(1293,'https://ballot-upload.d1029903231f7034faa11da438ee6ced','optionImage',NULL,1,'d1029903231f7034faa11da438ee6ced'),(1294,'https://engage-uploads.s3.us-east-2.amazonaws.com/0408d47129458835be84f2a4d702ecc8','optionImage',NULL,1,'0408d47129458835be84f2a4d702ecc8'),(1295,'https://engage-uploads.s3.us-east-2.amazonaws.com/4a90169ac90bd02cd8e8cc4736df10f4','optionImage',NULL,1,'4a90169ac90bd02cd8e8cc4736df10f4'),(1296,'https://engage-assets-all.s3.us-east-2.amazonaws.com/5ee45d6cc8bea30275f4cad8783dce68','headerImage',NULL,1,'5ee45d6cc8bea30275f4cad8783dce68'),(1297,'https://engage-assets-all.s3.us-east-2.amazonaws.com/516b4be69aade7977f1c28cae6c1b104','headerImage',NULL,1,'516b4be69aade7977f1c28cae6c1b104'),(1298,'https://engage-assets-all.s3.us-east-2.amazonaws.com/8c2207c05cc06cc5498643dfab1bc6b0','headerImage',NULL,1,'8c2207c05cc06cc5498643dfab1bc6b0'),(1299,'https://engage-assets-all.s3.us-east-2.amazonaws.com/ca6c37db7a8a0bc8afa7e807544c2555','headerImage',NULL,1,'ca6c37db7a8a0bc8afa7e807544c2555'),(1300,'https://engage-assets-all.s3.us-east-2.amazonaws.com/be86c1d7237b2ee0da339856000ee2ef','headerImage',NULL,1,'be86c1d7237b2ee0da339856000ee2ef'),(1301,'https://engage-assets-all.s3.us-east-2.amazonaws.com/3b0fe1dc11fea0bd244c517dadb8df34','headerImage',NULL,1,'3b0fe1dc11fea0bd244c517dadb8df34'),(1302,'https://engage-uploads.s3.us-east-2.amazonaws.com/16818b27ed366aa2f2051ba99ba74e36','optionImage',NULL,1,'16818b27ed366aa2f2051ba99ba74e36'),(1303,'https://engage-uploads.s3.us-east-2.amazonaws.com/d0df699c1d99d550d385bd7d962f290f','optionImage',NULL,1,'d0df699c1d99d550d385bd7d962f290f'),(1304,'https://engage-uploads.s3.us-east-2.amazonaws.com/65aaa789363288eae583c5a15eb9c0a6','optionImage',NULL,1,'65aaa789363288eae583c5a15eb9c0a6'),(1305,'https://engage-uploads.s3.us-east-2.amazonaws.com/8118b3c9a8490e4e4cd041d927168330','optionImage',NULL,1,'8118b3c9a8490e4e4cd041d927168330'),(1306,'https://engage-uploads.s3.us-east-2.amazonaws.com/a6acd8acae8cc6ac6b51666444f90555','optionImage',NULL,1,'a6acd8acae8cc6ac6b51666444f90555'),(1307,'https://engage-uploads.s3.us-east-2.amazonaws.com/35306012b274ff271d8d89615ff8de2e','optionImage',NULL,1,'35306012b274ff271d8d89615ff8de2e'),(1308,'https://engage-uploads.s3.us-east-2.amazonaws.com/01327cde5f9a6aeb91daf7b10c9963b2','optionImage',NULL,1,'01327cde5f9a6aeb91daf7b10c9963b2'),(1309,'https://engage-uploads.s3.us-east-2.amazonaws.com/0d9983bb74a6b4a905bd32e0288c6763','optionImage',NULL,1,'0d9983bb74a6b4a905bd32e0288c6763'),(1310,'https://engage-uploads.s3.us-east-2.amazonaws.com/f67e25df82c1f1c2d2f072dd982271a3','brandingImage',NULL,1,'f67e25df82c1f1c2d2f072dd982271a3'),(1311,'https://engage-uploads.s3.us-east-2.amazonaws.com/bac966e9e0ecf193062e99f2e73098eb','optionImage',NULL,1,'bac966e9e0ecf193062e99f2e73098eb'),(1312,'https://engage-uploads.s3.us-east-2.amazonaws.com/acde44f5db568f8d52e7da649a863efd','optionImage',NULL,1,'acde44f5db568f8d52e7da649a863efd'),(1313,'https://engage-assets-all.s3.us-east-2.amazonaws.com/f277a9df5bdae9045dc4c60dda602fcd','background','fs',1,'f277a9df5bdae9045dc4c60dda602fcd'),(1314,'https://engage-uploads.s3.us-east-2.amazonaws.com/41c7ea8b8770434da0ec1392b6a324ad','optionImage',NULL,1,'41c7ea8b8770434da0ec1392b6a324ad'),(1315,'https://engage-uploads.s3.us-east-2.amazonaws.com/927742b564544c64c1d27a49d435e660','optionImage',NULL,1,'927742b564544c64c1d27a49d435e660'),(1316,'https://engage-uploads.s3.us-east-2.amazonaws.com/1c977093e8535ae066cdabe04921d183','optionImage',NULL,1,'1c977093e8535ae066cdabe04921d183'),(1317,'https://engage-uploads.s3.us-east-2.amazonaws.com/348bebf57729092715e964536906b98e','optionImage',NULL,1,'348bebf57729092715e964536906b98e'),(1318,'https://engage-uploads.s3.us-east-2.amazonaws.com/114f016860371711d223a076a3e80ef2','optionImage',NULL,1,'114f016860371711d223a076a3e80ef2'),(1319,'https://engage-uploads.s3.us-east-2.amazonaws.com/47f028dd1661fba39f19e86343df6510','brandingImage',NULL,1,'47f028dd1661fba39f19e86343df6510'),(1320,'https://engage-uploads.s3.us-east-2.amazonaws.com/75dd23495a02f71f661a0a3b9bd00bba','optionImage',NULL,1,'75dd23495a02f71f661a0a3b9bd00bba'),(1321,'https://engage-uploads.s3.us-east-2.amazonaws.com/d0a9d9450e44a436ea1d0bac0ba9396f','optionImage',NULL,1,'d0a9d9450e44a436ea1d0bac0ba9396f'),(1322,'https://engage-uploads.s3.us-east-2.amazonaws.com/b4eee8f04544757d539012096b30c980','optionImage',NULL,1,'b4eee8f04544757d539012096b30c980'),(1323,'https://engage-uploads.s3.us-east-2.amazonaws.com/c96649a92cd34bedc51ce45774620ba3','optionImage',NULL,1,'c96649a92cd34bedc51ce45774620ba3'),(1324,'https://engage-uploads.s3.us-east-2.amazonaws.com/e59b1b5203b6086c30859b225249029b','optionImage',NULL,1,'e59b1b5203b6086c30859b225249029b'),(1325,'https://engage-uploads.s3.us-east-2.amazonaws.com/df34b1c5302ed1304468025d4b1d8503','optionImage',NULL,1,'df34b1c5302ed1304468025d4b1d8503'),(1326,'https://engage-uploads.s3.us-east-2.amazonaws.com/da5fd5a3b19cf3168b2959eff6155241','optionImage',NULL,1,'da5fd5a3b19cf3168b2959eff6155241'),(1327,'https://engage-uploads.s3.us-east-2.amazonaws.com/caf87bbe82832bd4b0118285847417d3','optionImage',NULL,1,'caf87bbe82832bd4b0118285847417d3'),(1328,'https://engage-uploads.s3.us-east-2.amazonaws.com/40f8f718baa29431300f937be007bb7a','badgeImage',NULL,1,'40f8f718baa29431300f937be007bb7a'),(1329,'https://engage-uploads.s3.us-east-2.amazonaws.com/768a0c7fa2b54cb254120609d0cd4c90','brandingImage',NULL,1,'768a0c7fa2b54cb254120609d0cd4c90'),(1330,'https://engage-assets-all.s3.us-east-2.amazonaws.com/693da882dc6100d74e74422189f3eb7f','headerImage',NULL,1,'693da882dc6100d74e74422189f3eb7f'),(1331,'https://engage-uploads.s3.us-east-2.amazonaws.com/bf6c73b3f75f436fc9560dbc2799fd97','optionImage',NULL,1,'bf6c73b3f75f436fc9560dbc2799fd97'),(1332,'https://engage-uploads.s3.us-east-2.amazonaws.com/a78b1d7e3e18ad3e984ee4b41e9d1168','optionImage',NULL,1,'a78b1d7e3e18ad3e984ee4b41e9d1168'),(1333,'https://engage-uploads.s3.us-east-2.amazonaws.com/78d1b526d47e15cb063934e1e97e2a65','optionImage',NULL,1,'78d1b526d47e15cb063934e1e97e2a65'),(1334,'https://engage-uploads.s3.us-east-2.amazonaws.com/2903e7a0f037f3696b47a92fc3c2c875','optionImage',NULL,1,'2903e7a0f037f3696b47a92fc3c2c875'),(1335,'https://engage-uploads.s3.us-east-2.amazonaws.com/6ecc36b20cb1599c48ab9ee7d1cb0748','presentationBackground',NULL,1,'6ecc36b20cb1599c48ab9ee7d1cb0748'),(1336,'https://engage-uploads.s3.us-east-2.amazonaws.com/561ce8d6f400553018a0a04a61611555','logo',NULL,1,'561ce8d6f400553018a0a04a61611555'),(1337,'https://engage-assets-all.s3.us-east-2.amazonaws.com/279fcd57d5ba7311205db8b368f26b30','background','hyun',1,'279fcd57d5ba7311205db8b368f26b30'),(1338,'https://engage-uploads.s3.us-east-2.amazonaws.com/a1a9d322de831825048b4b22991da766','optionImage',NULL,1,'a1a9d322de831825048b4b22991da766'),(1339,'https://engage-uploads.s3.us-east-2.amazonaws.com/b13f38bdc69421f607efccff4abdfa08','optionImage',NULL,1,'b13f38bdc69421f607efccff4abdfa08'),(1340,'https://engage-uploads.s3.us-east-2.amazonaws.com/892d980f7684c21f35e1a8248f4e9a46','optionImage',NULL,1,'892d980f7684c21f35e1a8248f4e9a46'),(1341,'https://engage-uploads.s3.us-east-2.amazonaws.com/2c56973d49f410654ed5a19880b2aef9','optionImage',NULL,1,'2c56973d49f410654ed5a19880b2aef9'),(1342,'https://engage-uploads.s3.us-east-2.amazonaws.com/181c8e0f752f81615ec4c6fa79002a79','optionImage',NULL,1,'181c8e0f752f81615ec4c6fa79002a79'),(1343,'https://engage-uploads.s3.us-east-2.amazonaws.com/00bec2f3b778ee0a91368da02df06bcf','optionImage',NULL,1,'00bec2f3b778ee0a91368da02df06bcf'),(1344,'https://engage-uploads.s3.us-east-2.amazonaws.com/52166fc023cd0cf153f8dc7ac8475856','optionImage',NULL,1,'52166fc023cd0cf153f8dc7ac8475856'),(1345,'https://engage-uploads.s3.us-east-2.amazonaws.com/46337eaf5cfe2a3b88bd0651fddf316a','optionImage',NULL,1,'46337eaf5cfe2a3b88bd0651fddf316a'),(1346,'https://engage-uploads.s3.us-east-2.amazonaws.com/d7c538045476080f7ed9bcc0ebc79983','optionImage',NULL,1,'d7c538045476080f7ed9bcc0ebc79983'),(1347,'https://engage-uploads.s3.us-east-2.amazonaws.com/82c4266f9734bf39cbd1d4c115297965','optionImage',NULL,1,'82c4266f9734bf39cbd1d4c115297965'),(1348,'https://engage-uploads.s3.us-east-2.amazonaws.com/2c10809e8cc9fd5ebf45db4837a1d829','optionImage',NULL,1,'2c10809e8cc9fd5ebf45db4837a1d829'),(1349,'https://engage-uploads.s3.us-east-2.amazonaws.com/812abb67747913c84dd8cabe71a4c80e','optionImage',NULL,1,'812abb67747913c84dd8cabe71a4c80e'),(1350,'https://engage-uploads.s3.us-east-2.amazonaws.com/d36878f9a88182e99bbdb247876828e6','optionImage',NULL,1,'d36878f9a88182e99bbdb247876828e6'),(1351,'https://engage-uploads.s3.us-east-2.amazonaws.com/5ef0489555efab56ede10e1859f4135c','optionImage',NULL,1,'5ef0489555efab56ede10e1859f4135c'),(1352,'https://engage-uploads.s3.us-east-2.amazonaws.com/8513062e108782b19ff4496d507e8459','optionImage',NULL,1,'8513062e108782b19ff4496d507e8459'),(1353,'https://engage-uploads.s3.us-east-2.amazonaws.com/e9b96d564076f5965fc6c21fe7a3d928','optionImage',NULL,1,'e9b96d564076f5965fc6c21fe7a3d928'),(1354,'https://engage-uploads.s3.us-east-2.amazonaws.com/f442306090bb7012492088502737331b','badgeImage',NULL,1,'f442306090bb7012492088502737331b'),(1355,'https://engage-uploads.s3.us-east-2.amazonaws.com/6c695207a40635b2ab02c8aa549fe925','brandingImage',NULL,1,'6c695207a40635b2ab02c8aa549fe925'),(1356,'https://engage-assets-all.s3.us-east-2.amazonaws.com/0683db2cad10661ecc7d67b7b1634523','headerImage',NULL,1,'0683db2cad10661ecc7d67b7b1634523'),(1357,'https://engage-uploads.s3.us-east-2.amazonaws.com/bb1dedf023b884c54a559d48625298b7','optionImage',NULL,1,'bb1dedf023b884c54a559d48625298b7'),(1358,'https://engage-uploads.s3.us-east-2.amazonaws.com/c9230bd1af612218c90bfe45416cefbc','optionImage',NULL,1,'c9230bd1af612218c90bfe45416cefbc'),(1359,'https://engage-assets-all.s3.us-east-2.amazonaws.com/df3c95da1e897486e916eed9029f697b','background','hy',1,'df3c95da1e897486e916eed9029f697b'),(1360,'https://engage-uploads.s3.us-east-2.amazonaws.com/1668ae528c6ce2c95d4b960a0ec2f0de','optionImage',NULL,1,'1668ae528c6ce2c95d4b960a0ec2f0de'),(1361,'https://engage-assets-all.s3.us-east-2.amazonaws.com/2f24a4089941bf6252a581d23e9c5e8e','headerImage',NULL,1,'2f24a4089941bf6252a581d23e9c5e8e'),(1362,'https://engage-assets-all.s3.us-east-2.amazonaws.com/03d724c7722715a48b94ff90cf4ff8dd','headerImage',NULL,1,'03d724c7722715a48b94ff90cf4ff8dd'),(1363,'https://engage-assets-all.s3.us-east-2.amazonaws.com/cfb402239d4140970cfb287fbd0b1d6e','headerImage',NULL,1,'cfb402239d4140970cfb287fbd0b1d6e'),(1364,'https://engage-uploads.s3.us-east-2.amazonaws.com/f8300d3404c9526b9f1ab72d5221f844','optionImage',NULL,1,'f8300d3404c9526b9f1ab72d5221f844'),(1365,'https://engage-assets-all.s3.us-east-2.amazonaws.com/76f0f7b7c091fe91b4529fdf25db649a','headerImage',NULL,1,'76f0f7b7c091fe91b4529fdf25db649a'),(1366,'https://engage-uploads.s3.us-east-2.amazonaws.com/55ac65a684b27fe3fcfddbcb555f2ea1','optionImage',NULL,1,'55ac65a684b27fe3fcfddbcb555f2ea1'),(1367,'https://engage-uploads.s3.us-east-2.amazonaws.com/234aaf50a21aa4e83f72c61efd5d35e7','badgeImage',NULL,1,'234aaf50a21aa4e83f72c61efd5d35e7'),(1368,'https://engage-uploads.s3.us-east-2.amazonaws.com/bcdf4625c48c2bca0a04958b5dd6663d','brandingImage',NULL,1,'bcdf4625c48c2bca0a04958b5dd6663d'),(1369,'https://engage-assets-all.s3.us-east-2.amazonaws.com/ad26a895740ba755597712f7b1383fa0','headerImage',NULL,1,'ad26a895740ba755597712f7b1383fa0'),(1370,'https://engage-uploads.s3.us-east-2.amazonaws.com/cc6236159a4a3c9c3eeb6189e226dfe2','logo',NULL,1,'cc6236159a4a3c9c3eeb6189e226dfe2'),(1371,'https://engage-uploads.s3.us-east-2.amazonaws.com/a56a4bd3dbc44be027eda33bac0aec45','optionImage',NULL,1,'a56a4bd3dbc44be027eda33bac0aec45'),(15000,'https://engage-assets-all.s3.us-east-2.amazonaws.com/2e3238ff4324a1debb34a12e0157dc27','headerImage',NULL,1,'2e3238ff4324a1debb34a12e0157dc27'),(15001,'https://engage-uploads.s3.us-east-2.amazonaws.com/3cbdf84e159dee1156c0e15f7d908eac','optionImage',NULL,1,'3cbdf84e159dee1156c0e15f7d908eac'),(15002,'https://engage-uploads.s3.us-east-2.amazonaws.com/eea4e0821e91a0351842a8c8e5bffc72','optionImage',NULL,1,'eea4e0821e91a0351842a8c8e5bffc72'),(15003,'https://engage-uploads.s3.us-east-2.amazonaws.com/a1035299395a2746f8d48dfbf542ec17','brandingImage',NULL,1,'a1035299395a2746f8d48dfbf542ec17'),(15004,'https://engage-assets-all.s3.us-east-2.amazonaws.com/c5b05f355776471c78f75e569a1c0378','background','fdf',1,'c5b05f355776471c78f75e569a1c0378'),(15005,'/static/img/NBCBA1.png','template','NBC Bay Area 1',0,NULL),(15006,'/static/img/NBCBALT1.png','template','NBC Bay Area LT 1',0,NULL),(15007,'/static/img/general_orange_options.png','template','General (Orange Options)',0,NULL),(15008,'https://engage-uploads.s3.us-east-2.amazonaws.com/b38626b193d20d9874d2f387a976b16a','badgeImage',NULL,1,'b38626b193d20d9874d2f387a976b16a'),(15009,'https://engage-assets-all.s3.us-east-2.amazonaws.com/05ac0e1f90ae80cb692548d0a06628ce','headerImage',NULL,1,'05ac0e1f90ae80cb692548d0a06628ce'),(15010,'https://engage-assets-all.s3.us-east-2.amazonaws.com/d418e55b2d816674fb861b6418201811','headerImage',NULL,1,'d418e55b2d816674fb861b6418201811'),(15011,'https://engage-uploads.s3.us-east-2.amazonaws.com/8ccdab19409fdff8eb3cb949bfeb13f1','optionImage',NULL,1,'8ccdab19409fdff8eb3cb949bfeb13f1'),(15012,'https://engage-uploads.s3.us-east-2.amazonaws.com/9391279fe3eb3f8063e60abe240a376c','optionImage',NULL,1,'9391279fe3eb3f8063e60abe240a376c'),(15013,'https://engage-uploads.s3.us-east-2.amazonaws.com/bd08717b97ff6ce7676b8d8379f8cd66','optionImage',NULL,1,'bd08717b97ff6ce7676b8d8379f8cd66'),(15014,'https://engage-uploads.s3.us-east-2.amazonaws.com/cf0740999707fe6d65d05089bae5e025','optionImage',NULL,1,'cf0740999707fe6d65d05089bae5e025'),(15015,'https://engage-uploads.s3.us-east-2.amazonaws.com/d0841bdd8b599bd60b1c4a7de0baa011','optionImage',NULL,1,'d0841bdd8b599bd60b1c4a7de0baa011'),(15016,'https://engage-uploads.s3.us-east-2.amazonaws.com/6f8aedffd5d1b13f7298b8eec3316bae','badgeImage',NULL,1,'6f8aedffd5d1b13f7298b8eec3316bae'),(15017,'https://engage-uploads.s3.us-east-2.amazonaws.com/b1cb69506a54de82a15cdc0854f47c2c','optionImage',NULL,1,'b1cb69506a54de82a15cdc0854f47c2c'),(15018,'https://engage-assets-all.s3.us-east-2.amazonaws.com/f593109a455e508b9cb1e1599a39f0ba','headerImage',NULL,1,'f593109a455e508b9cb1e1599a39f0ba'),(15019,'https://engage-assets-all.s3.us-east-2.amazonaws.com/65281000a72984b21c17b4a1dad9141c','headerImage',NULL,1,'65281000a72984b21c17b4a1dad9141c'),(15020,'https://engage-uploads.s3.us-east-2.amazonaws.com/54255692a1dddc019f9eb8206195c8be','optionImage',NULL,1,'54255692a1dddc019f9eb8206195c8be'),(15021,'https://engage-uploads.s3.us-east-2.amazonaws.com/df701e4cb548fb98dab430c2b7a4537a','optionImage',NULL,1,'df701e4cb548fb98dab430c2b7a4537a'),(15022,'https://engage-uploads.s3.us-east-2.amazonaws.com/2775f42eab4330de4db200aa97eed451','badgeImage',NULL,1,'2775f42eab4330de4db200aa97eed451'),(15023,'https://engage-assets-all.s3.us-east-2.amazonaws.com/5fd59bc0af873440eb02427104333d6a','headerImage',NULL,1,'5fd59bc0af873440eb02427104333d6a'),(15024,'https://engage-uploads.s3.us-east-2.amazonaws.com/57b7f871fa8a5ff69195feeb47e84f2a','optionImage',NULL,1,'57b7f871fa8a5ff69195feeb47e84f2a'),(15025,'https://engage-uploads.s3.us-east-2.amazonaws.com/bb3deb7c15e2a374210744dfe55a68ac','optionImage',NULL,1,'bb3deb7c15e2a374210744dfe55a68ac'),(15026,'https://engage-assets-all.s3.us-east-2.amazonaws.com/c80af52a1d252de7ff00f49be83fc1e4','headerImage',NULL,1,'c80af52a1d252de7ff00f49be83fc1e4'),(15027,'https://engage-assets-all.s3.us-east-2.amazonaws.com/b4f22b96e613bd56b885f28efa919d6e','headerImage',NULL,1,'b4f22b96e613bd56b885f28efa919d6e'),(15028,'https://engage-uploads.s3.us-east-2.amazonaws.com/31b80eb4faaf4c7666f94dc9fa06c84b','optionImage',NULL,1,'31b80eb4faaf4c7666f94dc9fa06c84b'),(15029,'https://engage-uploads.s3.us-east-2.amazonaws.com/b657d618dc3dab19bdde9782f5579804','optionImage',NULL,1,'b657d618dc3dab19bdde9782f5579804'),(15030,'https://engage-uploads.s3.us-east-2.amazonaws.com/219dba064e501227eedcadd79fa6c4c2','optionImage',NULL,1,'219dba064e501227eedcadd79fa6c4c2'),(15031,'https://engage-uploads.s3.us-east-2.amazonaws.com/912b04380074378fae9bb7e6df4a47c6','optionImage',NULL,1,'912b04380074378fae9bb7e6df4a47c6'),(15032,'https://engage-uploads.s3.us-east-2.amazonaws.com/ff04f5619b99f72844f6f0e321f161d9','optionImage',NULL,1,'ff04f5619b99f72844f6f0e321f161d9'),(15033,'https://engage-uploads.s3.us-east-2.amazonaws.com/6dc41c0700f621bf4b70ce528965c82b','optionImage',NULL,1,'6dc41c0700f621bf4b70ce528965c82b'),(15034,'https://engage-assets-all.s3.us-east-2.amazonaws.com/3c9b0a6a62e7a308e51a0c5db2a8c7da','headerImage',NULL,1,'3c9b0a6a62e7a308e51a0c5db2a8c7da'),(15035,'https://engage-assets-all.s3.us-east-2.amazonaws.com/2bbe22f65e62dfcdd26c67a7fe87096e','headerImage',NULL,1,'2bbe22f65e62dfcdd26c67a7fe87096e'),(15036,'https://engage-uploads.s3.us-east-2.amazonaws.com/bb4f75224337d085b721a3cc5a311ce1','optionImage',NULL,1,'bb4f75224337d085b721a3cc5a311ce1'),(15037,'https://engage-uploads.s3.us-east-2.amazonaws.com/5b9bf7df5d6faed881446b766e521091','optionImage',NULL,1,'5b9bf7df5d6faed881446b766e521091'),(15038,'https://engage-assets-all.s3.us-east-2.amazonaws.com/e903901707864aff74a3475396cbde59','headerImage',NULL,1,'e903901707864aff74a3475396cbde59'),(15039,'https://engage-uploads.s3.us-east-2.amazonaws.com/7baca91a5f9b078d6e8e3d73f889ab0e','optionImage',NULL,1,'7baca91a5f9b078d6e8e3d73f889ab0e'),(15040,'https://engage-uploads.s3.us-east-2.amazonaws.com/76c397c7afe6c9dea7e207a3e396e76b','badgeImage',NULL,1,'76c397c7afe6c9dea7e207a3e396e76b'),(15041,'https://engage-assets-all.s3.us-east-2.amazonaws.com/162703e8e24e72c0c9d7c758d987503b','headerImage',NULL,1,'162703e8e24e72c0c9d7c758d987503b'),(15042,'https://engage-uploads.s3.us-east-2.amazonaws.com/7672ee2759859145d9d107c3967b4739','optionImage',NULL,1,'7672ee2759859145d9d107c3967b4739'),(15043,'https://engage-uploads.s3.us-east-2.amazonaws.com/e83b308560620a39ea20b41465df6717','optionImage',NULL,1,'e83b308560620a39ea20b41465df6717'),(15044,'https://engage-uploads.s3.us-east-2.amazonaws.com/4d1b0dad0b0da252e5e3dd51f4b70b91','badgeImage',NULL,1,'4d1b0dad0b0da252e5e3dd51f4b70b91'),(15045,'https://engage-uploads.s3.us-east-2.amazonaws.com/d57297cf0ef8cfba841d4cefb9153aaf','optionImage',NULL,1,'d57297cf0ef8cfba841d4cefb9153aaf'),(15046,'https://engage-uploads.s3.us-east-2.amazonaws.com/8fbb3b17290ea7aa218d071f578f33dc','optionImage',NULL,1,'8fbb3b17290ea7aa218d071f578f33dc'),(15047,'https://engage-assets-all.s3.us-east-2.amazonaws.com/dc0d6ee3e85bc2677b15ec3de30adfc9','headerImage',NULL,1,'dc0d6ee3e85bc2677b15ec3de30adfc9'),(15048,'https://engage-uploads.s3.us-east-2.amazonaws.com/13e32b20d6f8952779e90075390afe1f','badgeImage',NULL,1,'13e32b20d6f8952779e90075390afe1f'),(15049,'https://engage-assets-all.s3.us-east-2.amazonaws.com/c1323250397c0f36cc370f93aa3a8ace','headerImage',NULL,1,'c1323250397c0f36cc370f93aa3a8ace'),(15050,'https://engage-uploads.s3.us-east-2.amazonaws.com/1fac4e2cb82987ad875308975f3e6185','optionImage',NULL,1,'1fac4e2cb82987ad875308975f3e6185'),(15051,'https://engage-uploads.s3.us-east-2.amazonaws.com/5cd90b07e15059719218424d52112c06','optionImage',NULL,1,'5cd90b07e15059719218424d52112c06'),(15052,'https://engage-uploads.s3.us-east-2.amazonaws.com/af075ed2f692db462fa379609738056a','optionImage',NULL,1,'af075ed2f692db462fa379609738056a'),(15053,'https://engage-uploads.s3.us-east-2.amazonaws.com/b9ed2f89aba3186ac3b328a176eb2882','optionImage',NULL,1,'b9ed2f89aba3186ac3b328a176eb2882'),(15054,'https://engage-assets-all.s3.us-east-2.amazonaws.com/e41e343cb9735dadff1342e5c5a99a6e','headerImage',NULL,1,'e41e343cb9735dadff1342e5c5a99a6e'),(15055,'https://engage-uploads.s3.us-east-2.amazonaws.com/5c11bb5642deb3144be112063dc15d6a','badgeImage',NULL,1,'5c11bb5642deb3144be112063dc15d6a'),(15056,'https://engage-assets-all.s3.us-east-2.amazonaws.com/12e6b73aa2e9a5ce7c2405d726cf6b51','headerImage',NULL,1,'12e6b73aa2e9a5ce7c2405d726cf6b51'),(15057,'https://engage-uploads.s3.us-east-2.amazonaws.com/31641bbb914516fe392a5f9418478dbf','optionImage',NULL,1,'31641bbb914516fe392a5f9418478dbf'),(15058,'https://engage-uploads.s3.us-east-2.amazonaws.com/ac0d33126ded572cba0134340fc577c8','optionImage',NULL,1,'ac0d33126ded572cba0134340fc577c8'),(15059,'https://engage-assets-all.s3.us-east-2.amazonaws.com/b4bbb9c7edc1ba91bee2b1c2b3c4274b','background','lkj',1,'b4bbb9c7edc1ba91bee2b1c2b3c4274b'),(15060,'https://engage-uploads.s3.us-east-2.amazonaws.com/5bfae7b6ceeda019e9e87c6c8c8d20ce','badgeImage',NULL,1,'5bfae7b6ceeda019e9e87c6c8c8d20ce'),(15061,'https://engage-uploads.s3.us-east-2.amazonaws.com/1013806ac3d672e558eef9c65cf8b46a','brandingImage',NULL,1,'1013806ac3d672e558eef9c65cf8b46a'),(15062,'https://engage-uploads.s3.us-east-2.amazonaws.com/5252e7dbdddaf2bd8a1bc3e4c66ddcfe','presentationBackground',NULL,1,'5252e7dbdddaf2bd8a1bc3e4c66ddcfe'),(15063,'https://engage-uploads.s3.us-east-2.amazonaws.com/a84c8c39fce53eff2076e47172e4b1eb','logo',NULL,1,'a84c8c39fce53eff2076e47172e4b1eb'),(15064,'https://engage-uploads.s3.us-east-2.amazonaws.com/afec8c311085eb55cbd8276b46e4719c','brandingImage',NULL,1,'afec8c311085eb55cbd8276b46e4719c'),(15065,'https://engage-assets-all.s3.us-east-2.amazonaws.com/6e8abb884559c01621d01dfce296a24c','background','a',1,'6e8abb884559c01621d01dfce296a24c'),(15066,'https://engage-assets-all.s3.us-east-2.amazonaws.com/de32a56ed46e31484cd6449db5e6d242','background','a',1,'de32a56ed46e31484cd6449db5e6d242'),(15067,'https://engage-assets-all.s3.us-east-2.amazonaws.com/880188342e8df3e3deddb70831cf9b10','background','and',1,'880188342e8df3e3deddb70831cf9b10'),(15068,'https://engage-assets-all.s3.us-east-2.amazonaws.com/fdd92ed4499719ccac195b81e0239612','background','gospel',1,'fdd92ed4499719ccac195b81e0239612'),(15069,'https://engage-assets-all.s3.us-east-2.amazonaws.com/65351bcec19decb74b9749de782517df','background','rb classic',1,'65351bcec19decb74b9749de782517df'),(15070,'https://engage-assets-all.s3.us-east-2.amazonaws.com/16169f2a26416a7e331cd5f51b9a9849','background','joy',1,'16169f2a26416a7e331cd5f51b9a9849'),(15071,'https://engage-assets-all.s3.us-east-2.amazonaws.com/68c7c24ce5ac3655a37b0740ffbecc22','background','king bey',1,'68c7c24ce5ac3655a37b0740ffbecc22'),(15072,'https://engage-uploads.s3.us-east-2.amazonaws.com/825c01949c394e404f1731b7199ea4a1','brandingImage',NULL,1,'825c01949c394e404f1731b7199ea4a1'),(15073,'https://engage-uploads.s3.us-east-2.amazonaws.com/4618a9602f7fb8a5eb9f4175083256df','logo',NULL,1,'4618a9602f7fb8a5eb9f4175083256df'),(15074,'https://engage-uploads.s3.us-east-2.amazonaws.com/56cec0503e3fbd00cefd3e3397e4b96b','brandingImage',NULL,1,'56cec0503e3fbd00cefd3e3397e4b96b'),(15075,'https://engage-uploads.s3.us-east-2.amazonaws.com/09590ee62196e5730ef65d3feebd55bf','logo',NULL,1,'09590ee62196e5730ef65d3feebd55bf'),(15076,'https://engage-uploads.s3.us-east-2.amazonaws.com/8456e09d97b7241e76e1d539cde425b9','brandingImage',NULL,1,'8456e09d97b7241e76e1d539cde425b9'),(15077,'https://engage-uploads.s3.us-east-2.amazonaws.com/80761042a321bd32a760f29b7ec30652','logo',NULL,1,'80761042a321bd32a760f29b7ec30652'),(15078,'https://engage-uploads.s3.us-east-2.amazonaws.com/da3697f56c35c0dfe8786a3a9d84afd6','brandingImage',NULL,1,'da3697f56c35c0dfe8786a3a9d84afd6'),(15079,'https://engage-assets-all.s3.us-east-2.amazonaws.com/6ac124e02b8631e44f6cabb7744cafe7','background','hyuna',1,'6ac124e02b8631e44f6cabb7744cafe7'),(15080,'https://engage-uploads.s3.us-east-2.amazonaws.com/2da3b0d49c8019b8e8a6376399ab9632','brandingImage',NULL,1,'2da3b0d49c8019b8e8a6376399ab9632'),(15081,'https://engage-uploads.s3.us-east-2.amazonaws.com/96a2f099e64fb30d1896e4243e38b00d','brandingImage',NULL,1,'96a2f099e64fb30d1896e4243e38b00d'),(15082,'https://engage-uploads.s3.us-east-2.amazonaws.com/a90bc4870343a92ec43f889dcad4fdb0','optionImage',NULL,1,'a90bc4870343a92ec43f889dcad4fdb0'),(15083,'https://engage-uploads.s3.us-east-2.amazonaws.com/d4a96f31926312a50149c1d0fc5dd72d','optionImage',NULL,1,'d4a96f31926312a50149c1d0fc5dd72d'),(15084,'https://engage-uploads.s3.us-east-2.amazonaws.com/9fc1043aff9ad6103c60536b327ae9ee','optionImage',NULL,1,'9fc1043aff9ad6103c60536b327ae9ee'),(15085,'https://engage-uploads.s3.us-east-2.amazonaws.com/7c882bbc0646a311e22675dea35c900b','optionImage',NULL,1,'7c882bbc0646a311e22675dea35c900b'),(15086,'https://engage-uploads.s3.us-east-2.amazonaws.com/bf8ccd5d5f5d46ad34b6225fafaba73c','optionImage',NULL,1,'bf8ccd5d5f5d46ad34b6225fafaba73c'),(15087,'https://engage-uploads.s3.us-east-2.amazonaws.com/cb5be5efe9fc9ce3dfbb113f7c57ad4f','badgeImage',NULL,1,'cb5be5efe9fc9ce3dfbb113f7c57ad4f'),(15088,'https://engage-uploads.s3.us-east-2.amazonaws.com/10073b96449d7af49d64051116b1f6ba','brandingImage',NULL,1,'10073b96449d7af49d64051116b1f6ba'),(15089,'https://engage-uploads.s3.us-east-2.amazonaws.com/9beb3ce5a7118e6c58cb8ebca84f9824','logo',NULL,1,'9beb3ce5a7118e6c58cb8ebca84f9824'),(15090,'https://engage-uploads.s3.us-east-2.amazonaws.com/50bac2275a4e37733f6292d9ca52dee8','brandingImage',NULL,1,'50bac2275a4e37733f6292d9ca52dee8'),(15091,'https://engage-uploads.s3.us-east-2.amazonaws.com/98d9dcaefd83ef6a81327cebfa0aacca','avatar',NULL,1,'98d9dcaefd83ef6a81327cebfa0aacca'),(15092,'https://engage-uploads.s3.us-east-2.amazonaws.com/6239555c894e4e331b4ffb7079785982','brandingImage',NULL,1,'6239555c894e4e331b4ffb7079785982'),(15093,'https://engage-uploads.s3.us-east-2.amazonaws.com/3267828b9f95a68c6d8f643895d88ba9','logo',NULL,1,'3267828b9f95a68c6d8f643895d88ba9'),(15094,'https://engage-uploads.s3.us-east-2.amazonaws.com/c1e46da15714ffcb610d860a16965e15','brandingImage',NULL,1,'c1e46da15714ffcb610d860a16965e15'),(15095,'https://engage-uploads.s3.us-east-2.amazonaws.com/d0ac91558751ada0d0bc1567410b2197','logo',NULL,1,'d0ac91558751ada0d0bc1567410b2197'),(15096,'https://engage-uploads.s3.us-east-2.amazonaws.com/bb361289def4eb6adcb87d18ef2f7ab5','brandingImage',NULL,1,'bb361289def4eb6adcb87d18ef2f7ab5'),(15097,'https://engage-uploads.s3.us-east-2.amazonaws.com/6a0151d0716e108c40c8914236c3890e','optionImage',NULL,1,'6a0151d0716e108c40c8914236c3890e'),(15098,'https://engage-uploads.s3.us-east-2.amazonaws.com/ba505f484cea2a41fff0f72321352c5b','optionImage',NULL,1,'ba505f484cea2a41fff0f72321352c5b'),(15099,'https://engage-uploads.s3.us-east-2.amazonaws.com/8edc474c49a2677421f9aacbb3eb48f5','brandingImage',NULL,1,'8edc474c49a2677421f9aacbb3eb48f5'),(15100,'https://engage-uploads.s3.us-east-2.amazonaws.com/1faedb191e0ac3044452be4270b54787','brandingImage',NULL,1,'1faedb191e0ac3044452be4270b54787'),(15101,'https://engage-uploads.s3.us-east-2.amazonaws.com/06921facea029eaaef046affddadf571','brandingImage',NULL,1,'06921facea029eaaef046affddadf571'),(15102,'https://engage-uploads.s3.us-east-2.amazonaws.com/134ab281f3ea5cf2ffeb34fec199f4fa','brandingImage',NULL,1,'134ab281f3ea5cf2ffeb34fec199f4fa'),(15103,'https://engage-uploads.s3.us-east-2.amazonaws.com/f16338c47a0a6c129b72ee3390ddbea8','brandingImage',NULL,1,'f16338c47a0a6c129b72ee3390ddbea8'),(15104,'https://engage-uploads.s3.us-east-2.amazonaws.com/1b3115e4d066f3a6458a9ec5eee6eccf','brandingImage',NULL,1,'1b3115e4d066f3a6458a9ec5eee6eccf'),(15105,'https://engage-uploads.s3.us-east-2.amazonaws.com/1b058c7533c006cbe7ee5f987f93d935','brandingImage',NULL,1,'1b058c7533c006cbe7ee5f987f93d935'),(15106,'https://engage-uploads.s3.us-east-2.amazonaws.com/805e69573177281226fa8c3f39ce6dab','avatar',NULL,1,'805e69573177281226fa8c3f39ce6dab'),(15107,'https://engage-uploads.s3.us-east-2.amazonaws.com/4caea5f6534f1afff1f4f7b79287d12b','optionImage',NULL,1,'4caea5f6534f1afff1f4f7b79287d12b'),(15108,'https://engage-uploads.s3.us-east-2.amazonaws.com/901f2f740540d1c983842522610dc43b','optionImage',NULL,1,'901f2f740540d1c983842522610dc43b'),(15109,'https://engage-uploads.s3.us-east-2.amazonaws.com/3656f1fcb9fc34c26617332032f51a4c','presentationBackground',NULL,1,'3656f1fcb9fc34c26617332032f51a4c'),(15110,'https://engage-uploads.s3.us-east-2.amazonaws.com/7f60efec02a45185f9cc16ae1d68ffe8','logo',NULL,1,'7f60efec02a45185f9cc16ae1d68ffe8'),(15111,'https://engage-uploads.s3.us-east-2.amazonaws.com/9c9a580001e7e00b6872aa4ea8574958','logo',NULL,1,'9c9a580001e7e00b6872aa4ea8574958'),(15112,'https://engage-uploads.s3.us-east-2.amazonaws.com/5fbdcf1f1df28f7d7c4dd2d099a59604','logo',NULL,1,'5fbdcf1f1df28f7d7c4dd2d099a59604'),(15113,'https://engage-uploads.s3.us-east-2.amazonaws.com/a9c9ad6412c3559965ede76ae472dbad','logo',NULL,1,'a9c9ad6412c3559965ede76ae472dbad'),(15114,'https://engage-uploads.s3.us-east-2.amazonaws.com/09a8d297d6d81d4da40c9d0603392b5f','logo',NULL,1,'09a8d297d6d81d4da40c9d0603392b5f'),(15115,'https://engage-uploads.s3.us-east-2.amazonaws.com/95a61463cf2bd0c3cf07bba78ec216f2','optionImage',NULL,1,'95a61463cf2bd0c3cf07bba78ec216f2'),(15116,'https://engage-uploads.s3.us-east-2.amazonaws.com/aff276419de555ba8269d0528ced48a5','optionImage',NULL,1,'aff276419de555ba8269d0528ced48a5'),(15117,'https://engage-uploads.s3.us-east-2.amazonaws.com/b2b47f0dbfc823db33a2fc682a9f4db1','optionImage',NULL,1,'b2b47f0dbfc823db33a2fc682a9f4db1'),(15118,'https://engage-uploads.s3.us-east-2.amazonaws.com/01e80288502d2bbb7db5356eb45ccafe','optionImage',NULL,1,'01e80288502d2bbb7db5356eb45ccafe'),(15119,'https://engage-uploads.s3.us-east-2.amazonaws.com/19b3d26c0035cf3b708ad56279a31407','optionImage',NULL,1,'19b3d26c0035cf3b708ad56279a31407'),(15120,'https://engage-uploads.s3.us-east-2.amazonaws.com/8f11561be2e3be5f524d14d83e8b2395','optionImage',NULL,1,'8f11561be2e3be5f524d14d83e8b2395'),(15121,'https://engage-uploads.s3.us-east-2.amazonaws.com/cc78b5eeffcf87e821d6f7de8500d08d','optionImage',NULL,1,'cc78b5eeffcf87e821d6f7de8500d08d'),(15122,'https://engage-uploads.s3.us-east-2.amazonaws.com/27874afa675edc11cad4ae4dd3e4b72d','optionImage',NULL,1,'27874afa675edc11cad4ae4dd3e4b72d'),(15123,'https://engage-uploads.s3.us-east-2.amazonaws.com/9ad36bd7cb1ae2b75a04d54e6fc4c6b6','presentationBackground',NULL,1,'9ad36bd7cb1ae2b75a04d54e6fc4c6b6'),(15124,'https://engage-assets-all.s3.us-east-2.amazonaws.com/5a8210a36536a9e7dea234fcfbcbe0dc','headerImage',NULL,1,'5a8210a36536a9e7dea234fcfbcbe0dc'),(15125,'https://engage-uploads.s3.us-east-2.amazonaws.com/7befc237076ea1eb7104ed5cdcf503cb','optionImage',NULL,1,'7befc237076ea1eb7104ed5cdcf503cb'),(15126,'https://engage-uploads.s3.us-east-2.amazonaws.com/f7d7a15bf63614c937b157397a0c2d56','optionImage',NULL,1,'f7d7a15bf63614c937b157397a0c2d56'),(15127,'https://engage-assets-all.s3.us-east-2.amazonaws.com/ff0eeadb228f2840f3e7feacb2559aee','headerImage',NULL,1,'ff0eeadb228f2840f3e7feacb2559aee'),(15128,'https://engage-assets-all.s3.us-east-2.amazonaws.com/75967f22c42be5c248ae11e766e9dd5c','headerImage',NULL,1,'75967f22c42be5c248ae11e766e9dd5c'),(15129,'https://engage-uploads.s3.us-east-2.amazonaws.com/27677cac13c3663fc81031c522099869','logo',NULL,1,'27677cac13c3663fc81031c522099869'),(15130,'https://engage-uploads.s3.us-east-2.amazonaws.com/fc2425125783d5cf14bc1a36765e3ed3','logo',NULL,1,'fc2425125783d5cf14bc1a36765e3ed3'),(15131,'https://engage-uploads.s3.us-east-2.amazonaws.com/f38f19915bb36fe63820f7767616a6f3','logo',NULL,1,'f38f19915bb36fe63820f7767616a6f3'),(15132,'https://engage-uploads.s3.us-east-2.amazonaws.com/9f618c6a087bfe5bdfdc76e2c691bf15','logo',NULL,1,'9f618c6a087bfe5bdfdc76e2c691bf15'),(15133,'https://engage-uploads.s3.us-east-2.amazonaws.com/d7a09da8334f138ee6ca182febe0579d','logo',NULL,1,'d7a09da8334f138ee6ca182febe0579d'),(15134,'https://engage-uploads.s3.us-east-2.amazonaws.com/ec05df154cb14ce8b43ed67a916bc756','optionImage',NULL,1,'ec05df154cb14ce8b43ed67a916bc756'),(15135,'https://engage-uploads.s3.us-east-2.amazonaws.com/cd4b0bcde31adda097570961f3c56127','optionImage',NULL,1,'cd4b0bcde31adda097570961f3c56127'),(15136,'https://engage-uploads.s3.us-east-2.amazonaws.com/73434ebd39ea300339d9bd4ce27095c9','optionImage',NULL,1,'73434ebd39ea300339d9bd4ce27095c9'),(15137,'https://engage-uploads.s3.us-east-2.amazonaws.com/bf135ace973558e3c5023aa8b5a29b14','optionImage',NULL,1,'bf135ace973558e3c5023aa8b5a29b14'),(15138,'https://engage-uploads.s3.us-east-2.amazonaws.com/561548226e41b4efd7fa85311d80b984','optionImage',NULL,1,'561548226e41b4efd7fa85311d80b984'),(15139,'https://engage-uploads.s3.us-east-2.amazonaws.com/61562557dec39c826eeecf7eac5ed1aa','optionImage',NULL,1,'61562557dec39c826eeecf7eac5ed1aa'),(15140,'https://engage-uploads.s3.us-east-2.amazonaws.com/919583aa21c496d56649e97b6b4126ab','optionImage',NULL,1,'919583aa21c496d56649e97b6b4126ab'),(15141,'https://engage-uploads.s3.us-east-2.amazonaws.com/5ace54b2dfd8789a10b312b160faed0d','optionImage',NULL,1,'5ace54b2dfd8789a10b312b160faed0d'),(15142,'https://engage-uploads.s3.us-east-2.amazonaws.com/c652bb237153bedae58e68b3a34835ab','optionImage',NULL,1,'c652bb237153bedae58e68b3a34835ab'),(15143,'https://engage-uploads.s3.us-east-2.amazonaws.com/8b722ee09b9efbca3aad16a19fa0ee9d','optionImage',NULL,1,'8b722ee09b9efbca3aad16a19fa0ee9d'),(15144,'https://engage-uploads.s3.us-east-2.amazonaws.com/23bf684848249b11a25bccdea3e33ac3','optionImage',NULL,1,'23bf684848249b11a25bccdea3e33ac3'),(15145,'https://engage-uploads.s3.us-east-2.amazonaws.com/50b5ebb3b0bf91f7cd05e620f6513758','optionImage',NULL,1,'50b5ebb3b0bf91f7cd05e620f6513758'),(15146,'https://engage-uploads.s3.us-east-2.amazonaws.com/f887eb4f6ccf63c581f1f2c5e673ebf4','optionImage',NULL,1,'f887eb4f6ccf63c581f1f2c5e673ebf4'),(15147,'https://engage-uploads.s3.us-east-2.amazonaws.com/0b1e9e19d18c41859bef2be096acfabd','optionImage',NULL,1,'0b1e9e19d18c41859bef2be096acfabd'),(15148,'https://engage-uploads.s3.us-east-2.amazonaws.com/a9312f3abb29aa1c9e941e938b876bf9','optionImage',NULL,1,'a9312f3abb29aa1c9e941e938b876bf9'),(15149,'https://engage-uploads.s3.us-east-2.amazonaws.com/c9183e5311987cc5a68ceafdb8a2e9d5','optionImage',NULL,1,'c9183e5311987cc5a68ceafdb8a2e9d5'),(15150,'https://engage-uploads.s3.us-east-2.amazonaws.com/df643ae299f7d10a748e4e5645058c38','optionImage',NULL,1,'df643ae299f7d10a748e4e5645058c38'),(15151,'https://engage-uploads.s3.us-east-2.amazonaws.com/c2cb67c88952207afe7faefef659091d','optionImage',NULL,1,'c2cb67c88952207afe7faefef659091d'),(15152,'https://engage-uploads.s3.us-east-2.amazonaws.com/6cf7e9409c60d983e08be59ce0d8b124','optionImage',NULL,1,'6cf7e9409c60d983e08be59ce0d8b124'),(15153,'https://engage-uploads.s3.us-east-2.amazonaws.com/c4efc385f4b99b763833338b25cfcfc8','optionImage',NULL,1,'c4efc385f4b99b763833338b25cfcfc8'),(15154,'https://engage-uploads.s3.us-east-2.amazonaws.com/ac77b2b933e64a7c5abf2a60feb0915c','optionImage',NULL,1,'ac77b2b933e64a7c5abf2a60feb0915c'),(15155,'https://engage-uploads.s3.us-east-2.amazonaws.com/f77c625bfb8d981538309883d34ed7d6','brandingImage',NULL,1,'f77c625bfb8d981538309883d34ed7d6'),(15156,'https://engage-assets-all.s3.us-east-2.amazonaws.com/1f0f1218234cc5f618c190fb3db5182b','background','78325400_70947391946',1,'1f0f1218234cc5f618c190fb3db5182b'),(15157,'https://engage-uploads.s3.us-east-2.amazonaws.com/3cdc8a8e9ec7a75cab50789cdfea5b51','logo','14-500-527-V06',1,'3cdc8a8e9ec7a75cab50789cdfea5b51'),(15158,'https://engage-uploads.s3.us-east-2.amazonaws.com/c1faf6984f39ed543473b29f8c1818d3','questionVideo',NULL,1,'c1faf6984f39ed543473b29f8c1818d3'),(15159,'https://engage-uploads.s3.us-east-2.amazonaws.com/e8330cd3cacc3f14d18c731127dcee48','questionVideo',NULL,1,'e8330cd3cacc3f14d18c731127dcee48'),(15160,'https://engage-uploads.s3.us-east-2.amazonaws.com/de06e6a54b7631fa30c663221cebbd32','optionImage',NULL,1,'de06e6a54b7631fa30c663221cebbd32'),(15161,'https://engage-uploads.s3.us-east-2.amazonaws.com/1e3305767b122d75d4e3edeaa122f81e','optionImage',NULL,1,'1e3305767b122d75d4e3edeaa122f81e'),(15162,'https://engage-uploads.s3.us-east-2.amazonaws.com/4ed3a8f48d2639b13e9302aac7968acc','badgeImage',NULL,1,'4ed3a8f48d2639b13e9302aac7968acc'),(15163,'https://engage-assets-all.s3.us-east-2.amazonaws.com/1c59e2d98b03619b4a3e9dd02be55a69','headerImage',NULL,1,'1c59e2d98b03619b4a3e9dd02be55a69'),(15164,'https://engage-uploads.s3.us-east-2.amazonaws.com/483c6667f383e23d04ce0d338696988f','brandingImage',NULL,1,'483c6667f383e23d04ce0d338696988f'),(15165,'https://engage-uploads.s3.us-east-2.amazonaws.com/217d8810bbe8a01e42147696b4848b45','brandingImage','78325400_70947391946',1,'217d8810bbe8a01e42147696b4848b45'),(15166,'https://engage-uploads.s3.us-east-2.amazonaws.com/45a1b21058f0063409a947150febb554','logo','14-500-527-V06',1,'45a1b21058f0063409a947150febb554'),(15167,'https://engage-assets-all.s3.us-east-2.amazonaws.com/870364216e8e94fb0a42c9f45835e615','background','78529462_17471588020',1,'870364216e8e94fb0a42c9f45835e615'),(15168,'https://engage-uploads.s3.us-east-2.amazonaws.com/8ba0cd8fe73b062593332be2f4e90ab7','presentationBackground',NULL,1,'8ba0cd8fe73b062593332be2f4e90ab7'),(15169,'https://engage-uploads.s3.us-east-2.amazonaws.com/a4cbc60018683a2b70f35af5a9790b09','presentationBackground',NULL,1,'a4cbc60018683a2b70f35af5a9790b09'),(15170,'https://engage-assets-all.s3.us-east-2.amazonaws.com/3be2c2e5a5f120cf60011b50c56fa28b','background','ImageTest',1,'3be2c2e5a5f120cf60011b50c56fa28b');
/*!40000 ALTER TABLE `assets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_user`
--

DROP TABLE IF EXISTS `auth_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_user` (
  `userId` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `accountName` varchar(255) DEFAULT NULL,
  `phoneNumber` bigint DEFAULT NULL,
  `password` char(255) NOT NULL,
  `salt` char(64) NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '0',
  `date_created` datetime NOT NULL,
  `date_updated` datetime NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `planId` int DEFAULT NULL,
  `externalToken` varchar(255) DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `countryCode` varchar(255) DEFAULT NULL,
  `socialId` varchar(255) DEFAULT NULL,
  `provider` varchar(255) DEFAULT NULL,
  `eventCode` varchar(255) DEFAULT NULL,
  `revision` int DEFAULT NULL,
  `source` varchar(255) DEFAULT NULL,
  `verified` tinyint(1) DEFAULT '1',
  `anonymityEnabled` tinyint(1) DEFAULT '0',
  `audienceQa` tinyint(1) DEFAULT '0',
  `autoShowRepliesEnabled` tinyint(1) DEFAULT '0',
  `captchaEnabled` tinyint(1) DEFAULT '0',
  `chat` tinyint(1) DEFAULT '0',
  `chatAudioEnabled` tinyint(1) DEFAULT '0',
  `chatVideoEnabled` tinyint(1) DEFAULT '0',
  `feedbackModerationEnabled` tinyint(1) DEFAULT '0',
  `feedbackUpvotingEnabled` tinyint(1) DEFAULT '0',
  `gamify` tinyint(1) DEFAULT '0',
  `gamingAuthMethods` json DEFAULT NULL,
  `gamingPollGroups` json DEFAULT NULL,
  `gamingScoringAlgorithm` varchar(255) DEFAULT NULL,
  `inviteLimit` int DEFAULT NULL,
  `isChatExpired` tinyint(1) DEFAULT '0',
  `lastActiveTemplate` varchar(255) DEFAULT NULL,
  `lastWebPollId` int DEFAULT NULL,
  `leaderboardEnabled` tinyint(1) DEFAULT '0',
  `notification` json DEFAULT NULL,
  `numPollGroups` int DEFAULT NULL,
  `planActivatingDate` datetime DEFAULT NULL,
  `planLengthName` varchar(255) DEFAULT NULL,
  `planLimit` int DEFAULT NULL,
  `profanityFilterEnabled` tinyint(1) DEFAULT '0',
  `timeZone` varchar(255) DEFAULT NULL,
  `serviceSid` varchar(255) DEFAULT NULL,
  `chatNotificationUrl` text,
  `chatAuthenticationMetadata` json DEFAULT NULL,
  `chatNotify` tinyint(1) DEFAULT NULL,
  `isPaidUser` tinyint(1) NOT NULL DEFAULT '0',
  `profile_picture` varchar(255) DEFAULT NULL,
  `onboarding_completed` tinyint(1) NOT NULL DEFAULT '0',
  `verification_reminder_sent` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`userId`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `auth_user_email_unique` (`email`),
  UNIQUE KEY `phoneNumber` (`phoneNumber`),
  UNIQUE KEY `auth_user_phoneNumber_unique` (`phoneNumber`),
  UNIQUE KEY `accountName` (`accountName`),
  UNIQUE KEY `auth_user_accountName_unique` (`accountName`),
  UNIQUE KEY `eventCode` (`eventCode`),
  KEY `idx_auth_user_isPaidUser` (`isPaidUser`),
  KEY `idx_auth_user_onboarding_completed` (`onboarding_completed`),
  KEY `idx_auth_user_verification_reminder` (`verification_reminder_sent`,`verified`,`date_created`)
) ENGINE=InnoDB AUTO_INCREMENT=172116 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_user`
--

LOCK TABLES `auth_user` WRITE;
/*!40000 ALTER TABLE `auth_user` DISABLE KEYS */;
INSERT INTO `auth_user` VALUES (172114,'sergio@digitaljoy.media','3312aa8a-2eb6-4747-8417-e67d14452ddc',NULL,'7M/sfitRD+j4AArjEN9hKZfB5b28L8gffOSFaEne3jXe9lf1LeYvo9Y++UlNeQAVD5czL1vS2D3Ted+dMh8RcgxWvlrZCTRNefM0zBIxL4HCuuNUrirEGRrcBn0djHgJ+lrXQNKL/oZtV/vimUrrKV1BcxnAUt3hgT8y2C9QLyw=','ss7wNDLx9DH7bqj0DWW+InFzPAKkCt05dmxpEXNJMMY=',1,'2026-06-25 17:39:31','2026-06-26 02:08:31','Sergio Mazzaroni',1,NULL,NULL,NULL,NULL,NULL,NULL,3,NULL,1,0,1,0,0,0,0,0,0,1,0,NULL,'[\"8b970ca2-8a0d-497e-963d-06a0fee22c0b\"]',NULL,NULL,0,NULL,NULL,0,NULL,1,NULL,NULL,150,0,NULL,NULL,NULL,NULL,NULL,0,NULL,1,0);
/*!40000 ALTER TABLE `auth_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authentication_cache`
--

DROP TABLE IF EXISTS `authentication_cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `authentication_cache` (
  `id` int NOT NULL AUTO_INCREMENT,
  `token` varchar(96) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('STATE','REFRESH') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expired` tinyint(1) DEFAULT '0',
  `userId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payload` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_token_type` (`token`,`type`),
  KEY `idx_userId` (`userId`),
  KEY `idx_expired` (`expired`),
  KEY `idx_createdAt` (`createdAt`)
) ENGINE=InnoDB AUTO_INCREMENT=96 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `authentication_cache`
--

LOCK TABLES `authentication_cache` WRITE;
/*!40000 ALTER TABLE `authentication_cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `authentication_cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authentication_users`
--

DROP TABLE IF EXISTS `authentication_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `authentication_users` (
  `userId` varchar(255) NOT NULL,
  `accountName` varchar(255) DEFAULT NULL,
  `birthday` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `externalToken` varchar(255) DEFAULT NULL,
  `extras` json DEFAULT NULL,
  `lastLoginDate` datetime DEFAULT NULL,
  `loginWithoutPass` tinyint(1) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `provider` varchar(255) DEFAULT NULL,
  `tokenExpireDate` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `picture` varchar(255) DEFAULT NULL,
  `optIn` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `authentication_users`
--

LOCK TABLES `authentication_users` WRITE;
/*!40000 ALTER TABLE `authentication_users` DISABLE KEYS */;
INSERT INTO `authentication_users` VALUES ('9488a33d-ff8b-48f7-ac0c-ac012f997689','3312aa8a-2eb6-4747-8417-e67d14452ddc','1990-01-01','voter1@example.com',NULL,'{\"zipCode\": 0, \"phoneNumber\": 0}','2026-06-26 02:15:24',NULL,'Test Voter','$2a$12$t7gg/EQ8LQX6gTEidbavu.EUAh.QlRat7zXxjgpI3EsXTA.Xjand.','email',NULL,'2026-06-26 02:15:07','2026-06-26 02:15:24',NULL,NULL);
/*!40000 ALTER TABLE `authentication_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `chat_guests`
--

DROP TABLE IF EXISTS `chat_guests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_guests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` varchar(255) DEFAULT NULL,
  `chatId` varchar(255) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `bio` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `externalId` varchar(255) DEFAULT NULL,
  `facebookUrl` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `sponsor` tinyint(1) DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `codeHash` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `chatId` (`chatId`),
  CONSTRAINT `chat_guests_ibfk_1` FOREIGN KEY (`chatId`) REFERENCES `chat_settings` (`chatId`)
) ENGINE=InnoDB AUTO_INCREMENT=58135 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_guests`
--

LOCK TABLES `chat_guests` WRITE;
/*!40000 ALTER TABLE `chat_guests` DISABLE KEYS */;
/*!40000 ALTER TABLE `chat_guests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `chat_settings`
--

DROP TABLE IF EXISTS `chat_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_settings` (
  `chatId` varchar(255) NOT NULL,
  `bodyBackgroundColor` varchar(255) DEFAULT NULL,
  `channelHeaderBackgroundColor` varchar(255) DEFAULT NULL,
  `channelHeaderBorderColor` varchar(255) DEFAULT NULL,
  `channelHeaderBorderWidth` varchar(255) DEFAULT NULL,
  `channelHeaderLabelColor` varchar(255) DEFAULT NULL,
  `chatProfanityFilter` tinyint(1) DEFAULT NULL,
  `directChannelLabel` varchar(255) DEFAULT NULL,
  `enableProtectedDomains` tinyint(1) DEFAULT NULL,
  `groupChannelLabel` varchar(255) DEFAULT NULL,
  `initializingChatLabel` varchar(255) DEFAULT NULL,
  `inputBackgroundColor` varchar(255) DEFAULT NULL,
  `messageAttachments` tinyint(1) DEFAULT NULL,
  `messageEmojis` tinyint(1) DEFAULT NULL,
  `messageQuickReactions` json DEFAULT NULL,
  `protectedDomains` json DEFAULT NULL,
  `publicMode` tinyint(1) DEFAULT NULL,
  `sidebarBackgroundColor` varchar(255) DEFAULT NULL,
  `sidebarHeadingLabelColor` varchar(255) DEFAULT NULL,
  `sidebarItemActiveBackgroundColor` varchar(255) DEFAULT NULL,
  `sidebarItemActiveLabelColor` varchar(255) DEFAULT NULL,
  `sidebarItemLabelColor` varchar(255) DEFAULT NULL,
  `sidebarLogo` varchar(255) DEFAULT NULL,
  `sidebarTagline` varchar(255) DEFAULT NULL,
  `signUpHeaderLabel` varchar(255) DEFAULT NULL,
  `userCardMetaEmail` tinyint(1) DEFAULT NULL,
  `userDirectMessaging` tinyint(1) DEFAULT NULL,
  `verifiedIconColor` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`chatId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_settings`
--

LOCK TABLES `chat_settings` WRITE;
/*!40000 ALTER TABLE `chat_settings` DISABLE KEYS */;
/*!40000 ALTER TABLE `chat_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cleared_phone_numbers`
--

DROP TABLE IF EXISTS `cleared_phone_numbers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cleared_phone_numbers` (
  `voterId` varchar(255) NOT NULL,
  `phoneNumber` bigint DEFAULT NULL,
  `userId` int DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`voterId`),
  KEY `userId` (`userId`),
  CONSTRAINT `cleared_phone_numbers_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cleared_phone_numbers`
--

LOCK TABLES `cleared_phone_numbers` WRITE;
/*!40000 ALTER TABLE `cleared_phone_numbers` DISABLE KEYS */;
/*!40000 ALTER TABLE `cleared_phone_numbers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `db-cache`
--

DROP TABLE IF EXISTS `db-cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `db-cache` (
  `cacheId` varchar(255) NOT NULL,
  `cacheVersion` int NOT NULL DEFAULT '0',
  `data` json NOT NULL,
  `createdAt` datetime NOT NULL,
  `expires` datetime NOT NULL,
  PRIMARY KEY (`cacheId`,`cacheVersion`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `db-cache`
--

LOCK TABLES `db-cache` WRITE;
/*!40000 ALTER TABLE `db-cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `db-cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `endpoint_settings`
--

DROP TABLE IF EXISTS `endpoint_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `endpoint_settings` (
  `endpointId` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `gamify` tinyint(1) DEFAULT '0',
  `loginTemplate` varchar(255) DEFAULT NULL,
  `leaderboardTemplate` varchar(255) DEFAULT NULL,
  `leaderboardEnabled` tinyint(1) NOT NULL DEFAULT '0',
  `gameName` varchar(255) DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `canGamify` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`endpointId`)
) ENGINE=InnoDB AUTO_INCREMENT=1064078 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `endpoint_settings`
--

LOCK TABLES `endpoint_settings` WRITE;
/*!40000 ALTER TABLE `endpoint_settings` DISABLE KEYS */;
INSERT INTO `endpoint_settings` VALUES (1064077,172114,0,NULL,NULL,0,NULL,NULL,0);
/*!40000 ALTER TABLE `endpoint_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `event_streams`
--

DROP TABLE IF EXISTS `event_streams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `event_streams` (
  `date_created` datetime NOT NULL,
  `date_updated` datetime NOT NULL,
  `authUserId` int NOT NULL,
  `streamId` int NOT NULL,
  PRIMARY KEY (`authUserId`,`streamId`),
  KEY `streamId` (`streamId`),
  CONSTRAINT `event_streams_ibfk_1` FOREIGN KEY (`authUserId`) REFERENCES `auth_user` (`userId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `event_streams_ibfk_2` FOREIGN KEY (`streamId`) REFERENCES `streams` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `event_streams`
--

LOCK TABLES `event_streams` WRITE;
/*!40000 ALTER TABLE `event_streams` DISABLE KEYS */;
/*!40000 ALTER TABLE `event_streams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `features`
--

DROP TABLE IF EXISTS `features`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `features` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `displayName` varchar(255) DEFAULT NULL,
  `extra` tinyint(1) DEFAULT '0',
  `description` varchar(255) DEFAULT NULL,
  `hidden` tinyint(1) DEFAULT '0',
  `default` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `features`
--

LOCK TABLES `features` WRITE;
/*!40000 ALTER TABLE `features` DISABLE KEYS */;
INSERT INTO `features` VALUES (1,'unlimitedQs','Unlimited questions',0,'No limit to the number of questions you create. The only limit is how many responses your account collects',0,0),(2,'smsVote','Text to vote (SMS) in USA, Canada & the UK',0,'Your audience will participate by texting a local phone number',0,0),(3,'webVote','Online polling (Web)',0,'Your audience will participate by going to swiftpolling.com or a shorter URL and then enter a unique event code',0,0),(4,'PPTIntegration','Powerpoint integration',0,'Add polls to your PowerPoint slides',0,0),(5,'allQsTypes','All question types',1,'Multiple choice, open ended, and word cloud',0,0),(6,'qa','Q&A',1,'Allow your audience to send in their comments or questions in an open-ended format',0,0),(7,'moderation','Moderate questions',1,'The ability to moderate questions or comments as they arrive and highlight or moderate before it is presented to your audience',0,0),(8,'analytics','Event analytics',1,'Access to all of the data of your polls during and after your event',0,0),(9,'unlimitedSurveys','Unlimited surveys',1,'The ability to link multiple choice polls to each other and form a survey. This is ideal for collecting feedback via an email after the event',0,0),(10,'exports','Data exports',0,'Your event support manager will provide you the data in an excel format upon request',0,0),(11,'branding','Event branding',1,'Add your logo to the presentation display. Please connect with your event support manager in advance',0,0),(12,'manager','Dedicated event manager',0,'Dedicated event support manager to help with tips and recommendations for your event',0,0),(13,'helpCenter','Help center',1,'Learn from tutorials, best practises, and FAQs',0,0),(14,'emailSupport','Email support',1,'Our support staff will be happy to answer any questions',0,0),(15,'phoneSupport','Phone support',1,'Ensure a great event with our premium support service',0,0),(16,'audienceQa','Audience Q&A',0,'',1,1),(17,'feedbackUpvotingEnabled','Social Voting',0,'',1,1),(18,'feedbackModerationEnabled','Moderation',0,'',1,1),(19,'profanityFilterEnabled','Profanity Filter',0,'',1,1),(20,'anonymityEnabled','Anonymous',0,'',1,1),(21,'chat','Chat',0,'',1,1),(22,'autoShowRepliesEnabled','Show replies automatically',0,'',1,1);
/*!40000 ALTER TABLE `features` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feedback`
--

DROP TABLE IF EXISTS `feedback`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feedback` (
  `feedbackId` varchar(255) NOT NULL,
  `accountId` bigint DEFAULT NULL,
  `accountIdType` varchar(255) DEFAULT NULL,
  `author` varchar(255) DEFAULT NULL,
  `authorEmail` varchar(255) DEFAULT NULL,
  `authorName` varchar(255) DEFAULT NULL,
  `isAnonymous` int DEFAULT NULL,
  `message` varchar(1000) DEFAULT NULL,
  `pollId` int DEFAULT NULL,
  `receivedTimeStamp` datetime DEFAULT NULL,
  `source` varchar(255) DEFAULT NULL,
  `starredTimeStamp` datetime DEFAULT NULL,
  `state` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `userId` int DEFAULT NULL,
  `voteCount` int DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `hasReply` int DEFAULT NULL,
  `parentFeedbackId` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`feedbackId`),
  KEY `pollId` (`pollId`),
  KEY `userId` (`userId`),
  KEY `feedback_parentFeedbackId_foreign_idx` (`parentFeedbackId`),
  CONSTRAINT `feedback_ibfk_1` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`),
  CONSTRAINT `feedback_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`),
  CONSTRAINT `feedback_parentFeedbackId_foreign_idx` FOREIGN KEY (`parentFeedbackId`) REFERENCES `feedback` (`feedbackId`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feedback`
--

LOCK TABLES `feedback` WRITE;
/*!40000 ALTER TABLE `feedback` DISABLE KEYS */;
/*!40000 ALTER TABLE `feedback` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feedback_voters`
--

DROP TABLE IF EXISTS `feedback_voters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feedback_voters` (
  `voteId` varchar(255) NOT NULL,
  `feedbackId` varchar(255) DEFAULT NULL,
  `dateTime` datetime DEFAULT NULL,
  `voterId` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`voteId`),
  KEY `feedback_voters_feedbackId_foreign_idx` (`feedbackId`),
  CONSTRAINT `feedback_voters_feedbackId_foreign_idx` FOREIGN KEY (`feedbackId`) REFERENCES `feedback` (`feedbackId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `feedback_voters_ibfk_1` FOREIGN KEY (`feedbackId`) REFERENCES `feedback` (`feedbackId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feedback_voters`
--

LOCK TABLES `feedback_voters` WRITE;
/*!40000 ALTER TABLE `feedback_voters` DISABLE KEYS */;
/*!40000 ALTER TABLE `feedback_voters` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `group_assets`
--

DROP TABLE IF EXISTS `group_assets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `group_assets` (
  `groupId` int NOT NULL DEFAULT '0',
  `assetId` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`groupId`,`assetId`),
  CONSTRAINT `group_assets_ibfk_1` FOREIGN KEY (`groupId`) REFERENCES `groups` (`groupId`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `group_assets`
--

LOCK TABLES `group_assets` WRITE;
/*!40000 ALTER TABLE `group_assets` DISABLE KEYS */;
/*!40000 ALTER TABLE `group_assets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `groups`
--

DROP TABLE IF EXISTS `groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `groups` (
  `groupId` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`groupId`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `groups`
--

LOCK TABLES `groups` WRITE;
/*!40000 ALTER TABLE `groups` DISABLE KEYS */;
INSERT INTO `groups` VALUES (1,'Hearst'),(2,'ExciteM'),(3,'Fuse'),(4,'Telemundo'),(5,'Admin'),(6,'Ace');
/*!40000 ALTER TABLE `groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invites`
--

DROP TABLE IF EXISTS `invites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invites` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `externalEmail` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `isDeleted` tinyint(1) NOT NULL DEFAULT '0',
  `invitedUserId` int DEFAULT NULL,
  `updatedAt` datetime DEFAULT NULL,
  `createdAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token` (`token`),
  KEY `invitedUserId` (`invitedUserId`),
  CONSTRAINT `invites_ibfk_1` FOREIGN KEY (`invitedUserId`) REFERENCES `auth_user` (`userId`)
) ENGINE=InnoDB AUTO_INCREMENT=77 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invites`
--

LOCK TABLES `invites` WRITE;
/*!40000 ALTER TABLE `invites` DISABLE KEYS */;
/*!40000 ALTER TABLE `invites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ivr_prompts`
--

DROP TABLE IF EXISTS `ivr_prompts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ivr_prompts` (
  `phoneNumber` bigint NOT NULL,
  `alreadyVoted` varchar(255) DEFAULT NULL,
  `callback` tinyint(1) DEFAULT NULL,
  `invalid` varchar(255) DEFAULT NULL,
  `language` tinyint(1) DEFAULT NULL,
  `noActive` varchar(255) DEFAULT NULL,
  `prevent` tinyint(1) DEFAULT NULL,
  `thankYou` varchar(255) DEFAULT NULL,
  `welcome` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`phoneNumber`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ivr_prompts`
--

LOCK TABLES `ivr_prompts` WRITE;
/*!40000 ALTER TABLE `ivr_prompts` DISABLE KEYS */;
/*!40000 ALTER TABLE `ivr_prompts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `keywords`
--

DROP TABLE IF EXISTS `keywords`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `keywords` (
  `id` int NOT NULL AUTO_INCREMENT,
  `keyword` varchar(255) DEFAULT NULL,
  `pollId` int DEFAULT NULL,
  `optionId` int DEFAULT NULL,
  `optionText` varchar(255) DEFAULT NULL,
  `userId` int DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `pollId` (`pollId`),
  KEY `optionId` (`optionId`),
  KEY `userId` (`userId`),
  CONSTRAINT `keywords_ibfk_1` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`),
  CONSTRAINT `keywords_ibfk_2` FOREIGN KEY (`optionId`) REFERENCES `poll_options` (`id`),
  CONSTRAINT `keywords_ibfk_3` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`)
) ENGINE=InnoDB AUTO_INCREMENT=6643 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `keywords`
--

LOCK TABLES `keywords` WRITE;
/*!40000 ALTER TABLE `keywords` DISABLE KEYS */;
/*!40000 ALTER TABLE `keywords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `limits`
--

DROP TABLE IF EXISTS `limits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `limits` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `displayName` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `limits`
--

LOCK TABLES `limits` WRITE;
/*!40000 ALTER TABLE `limits` DISABLE KEYS */;
INSERT INTO `limits` VALUES (1,'responses','Responses'),(2,'participants','Participants'),(3,'participants','Participants');
/*!40000 ALTER TABLE `limits` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `media`
--

DROP TABLE IF EXISTS `media`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `media` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `media`
--

LOCK TABLES `media` WRITE;
/*!40000 ALTER TABLE `media` DISABLE KEYS */;
/*!40000 ALTER TABLE `media` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `medium_tokens`
--

DROP TABLE IF EXISTS `medium_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `medium_tokens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `mediumId` int DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `secret` varchar(255) DEFAULT NULL,
  `expiryDate` datetime DEFAULT NULL,
  `requestSecret` varchar(255) DEFAULT NULL,
  `requestToken` varchar(255) DEFAULT NULL,
  `externalUserId` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `mediumId` (`mediumId`),
  CONSTRAINT `medium_tokens_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `medium_tokens_ibfk_2` FOREIGN KEY (`mediumId`) REFERENCES `media` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=534 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `medium_tokens`
--

LOCK TABLES `medium_tokens` WRITE;
/*!40000 ALTER TABLE `medium_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `medium_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `text` text,
  `url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=91 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `on_air_schedules`
--

DROP TABLE IF EXISTS `on_air_schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `on_air_schedules` (
  `userId` int NOT NULL DEFAULT '0',
  `templateId` int NOT NULL DEFAULT '0',
  `showingDateTime` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `id` int NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`),
  KEY `templateId` (`templateId`),
  CONSTRAINT `on_air_schedules_ibfk_1` FOREIGN KEY (`templateId`) REFERENCES `templates` (`templateId`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1240 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `on_air_schedules`
--

LOCK TABLES `on_air_schedules` WRITE;
/*!40000 ALTER TABLE `on_air_schedules` DISABLE KEYS */;
/*!40000 ALTER TABLE `on_air_schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `onboarding`
--

DROP TABLE IF EXISTS `onboarding`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `onboarding` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `industry` varchar(255) NOT NULL,
  `useCases` json DEFAULT NULL,
  `goals` json DEFAULT NULL,
  `completedAt` datetime DEFAULT NULL,
  `onboarding_synced_at` datetime DEFAULT NULL,
  `date_created` datetime NOT NULL,
  `date_updated` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `userId` (`userId`),
  UNIQUE KEY `idx_onboarding_userId` (`userId`),
  CONSTRAINT `onboarding_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `onboarding`
--

LOCK TABLES `onboarding` WRITE;
/*!40000 ALTER TABLE `onboarding` DISABLE KEYS */;
INSERT INTO `onboarding` VALUES (17,172114,'{\"id\":\"energy_utilities\",\"label\":\"Energy & Utilities\"}','\"[{\\\"id\\\":\\\"meeting\\\",\\\"label\\\":\\\"Meeting\\\"},{\\\"id\\\":\\\"event\\\",\\\"label\\\":\\\"Event\\\"},{\\\"id\\\":\\\"personal\\\",\\\"label\\\":\\\"Personal\\\"}]\"','\"[{\\\"id\\\":\\\"entertain_audience\\\",\\\"label\\\":\\\"Entertain your audience\\\"},{\\\"id\\\":\\\"help_people_learn\\\",\\\"label\\\":\\\"Help people learn\\\"},{\\\"id\\\":\\\"inform_and_assess\\\",\\\"label\\\":\\\"Inform people and check their understanding\\\"}]\"','2026-06-25 19:23:20',NULL,'2026-06-25 19:23:20','2026-06-25 19:23:20');
/*!40000 ALTER TABLE `onboarding` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `option_points`
--

DROP TABLE IF EXISTS `option_points`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `option_points` (
  `id` int NOT NULL AUTO_INCREMENT,
  `optionId` int DEFAULT NULL,
  `points` int DEFAULT NULL,
  `pollId` int DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `optionId` (`optionId`),
  KEY `pollId` (`pollId`),
  CONSTRAINT `option_points_ibfk_1` FOREIGN KEY (`optionId`) REFERENCES `poll_options` (`id`),
  CONSTRAINT `option_points_ibfk_2` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6495 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `option_points`
--

LOCK TABLES `option_points` WRITE;
/*!40000 ALTER TABLE `option_points` DISABLE KEYS */;
/*!40000 ALTER TABLE `option_points` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_codes`
--

DROP TABLE IF EXISTS `password_reset_codes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_codes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` varchar(255) DEFAULT NULL,
  `resetCode` varchar(255) DEFAULT NULL,
  `expireDate` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `password_reset_codes_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `authentication_users` (`userId`)
) ENGINE=InnoDB AUTO_INCREMENT=137364 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_codes`
--

LOCK TABLES `password_reset_codes` WRITE;
/*!40000 ALTER TABLE `password_reset_codes` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_codes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_resets`
--

DROP TABLE IF EXISTS `password_resets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_resets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `resetCode` varchar(255) DEFAULT NULL,
  `expireDate` datetime DEFAULT NULL,
  `valid` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `password_resets_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4467 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_resets`
--

LOCK TABLES `password_resets` WRITE;
/*!40000 ALTER TABLE `password_resets` DISABLE KEYS */;
INSERT INTO `password_resets` VALUES (4465,172114,'34d98eb67906a56ed8563db9a2a28100f5c4e1fea66cd2dd5ec8f8b4ec0b266b','2026-06-26 17:40:10',0,'2026-06-25 17:40:10','2026-06-25 17:41:23'),(4466,172114,'a223a1e6870849994e3305fcf3a34c56771c3c3a0a0a62160ce7f24e35544c93','2026-06-26 18:10:35',0,'2026-06-25 18:10:35','2026-06-25 18:11:18');
/*!40000 ALTER TABLE `password_resets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_logs`
--

DROP TABLE IF EXISTS `payment_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `planId` int DEFAULT NULL,
  `amount` int NOT NULL,
  `chargeId` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `customerId` varchar(255) DEFAULT NULL,
  `cardId` varchar(255) DEFAULT NULL,
  `brand` varchar(255) DEFAULT NULL,
  `last4` varchar(255) DEFAULT NULL,
  `fingerprint` varchar(255) DEFAULT NULL,
  `expMonth` varchar(255) DEFAULT NULL,
  `expYear` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7215 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_logs`
--

LOCK TABLES `payment_logs` WRITE;
/*!40000 ALTER TABLE `payment_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `payment_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `plan_features`
--

DROP TABLE IF EXISTS `plan_features`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `plan_features` (
  `id` int NOT NULL AUTO_INCREMENT,
  `featureId` int NOT NULL,
  `isEnabled` tinyint(1) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `tierId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `featureId` (`featureId`),
  CONSTRAINT `plan_features_ibfk_2` FOREIGN KEY (`featureId`) REFERENCES `features` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=379 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `plan_features`
--

LOCK TABLES `plan_features` WRITE;
/*!40000 ALTER TABLE `plan_features` DISABLE KEYS */;
INSERT INTO `plan_features` VALUES (41,1,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(42,2,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(43,3,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(44,4,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(45,5,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(46,6,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(47,7,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(48,8,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(49,9,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(50,10,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(51,11,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(52,12,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(53,13,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(54,14,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(55,15,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',1),(56,1,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(57,2,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(58,3,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(59,4,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(60,5,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(61,6,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(62,7,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(63,8,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(64,9,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(65,10,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(66,11,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(67,12,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(68,13,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(69,14,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(70,15,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',2),(71,1,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(72,2,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(73,3,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(74,4,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(75,5,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(76,6,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(77,7,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(78,8,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(79,9,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(80,10,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(81,11,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(82,12,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(83,13,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(84,14,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(85,15,0,'2018-12-28 00:37:18','2018-12-28 00:37:18',4),(86,1,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(87,2,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(88,3,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(89,4,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(90,5,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(91,6,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(92,7,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(93,8,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(94,9,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(95,10,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(96,11,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(97,12,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(98,13,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(99,14,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(100,15,1,'2018-12-28 00:37:18','2018-12-28 00:37:18',5),(122,1,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(123,2,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(124,3,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(125,4,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(126,5,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(127,6,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(128,7,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(129,8,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(130,9,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(131,10,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(132,11,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(133,13,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(134,14,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(135,15,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(136,12,1,'2020-12-24 17:11:19','2020-12-24 17:11:19',3),(167,1,1,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(168,2,1,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(169,3,1,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(170,4,1,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(171,5,1,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(172,6,1,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(173,7,1,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(174,8,1,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(175,9,1,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(176,10,0,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(177,11,0,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(178,12,0,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(179,13,1,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(180,14,0,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(181,15,0,'2021-03-11 21:48:31','2021-03-11 21:48:31',14),(182,1,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(183,1,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',16),(184,2,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(185,2,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',16),(186,3,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(187,3,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',16),(188,4,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(189,4,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',16),(190,5,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(191,5,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',16),(192,6,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(193,6,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',16),(194,7,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(195,7,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',16),(196,8,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(197,8,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',16),(198,9,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(199,9,1,'2021-12-02 21:52:24','2021-12-02 21:52:24',16),(200,10,0,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(201,10,0,'2021-12-02 21:52:24','2021-12-02 21:52:24',16),(202,11,0,'2021-12-02 21:52:24','2021-12-02 21:52:24',15),(203,11,0,'2021-12-02 21:52:25','2021-12-02 21:52:25',16),(204,12,0,'2021-12-02 21:52:25','2021-12-02 21:52:25',15),(205,12,0,'2021-12-02 21:52:25','2021-12-02 21:52:25',16),(206,13,1,'2021-12-02 21:52:25','2021-12-02 21:52:25',15),(207,13,1,'2021-12-02 21:52:25','2021-12-02 21:52:25',16),(208,14,0,'2021-12-02 21:52:25','2021-12-02 21:52:25',15),(209,14,0,'2021-12-02 21:52:25','2021-12-02 21:52:25',16),(210,15,0,'2021-12-02 21:52:25','2021-12-02 21:52:25',15),(211,15,0,'2021-12-02 21:52:25','2021-12-02 21:52:25',16),(212,1,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(213,2,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(214,3,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(215,4,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(216,5,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(217,6,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(218,7,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(219,8,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(220,9,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(221,10,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(222,11,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(223,12,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(224,13,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(225,14,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(226,15,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',17),(227,1,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(228,1,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(229,1,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(230,2,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(231,2,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(232,2,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(233,3,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(234,3,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(235,3,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(236,4,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(237,4,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(238,4,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(239,5,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(240,5,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(241,5,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(242,6,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(243,6,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(244,6,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(245,7,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(246,7,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(247,7,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(248,8,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(249,8,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(250,8,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(251,9,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(252,9,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(253,9,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(254,10,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(255,10,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(256,10,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(257,11,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(258,11,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(259,11,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(260,12,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(261,12,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(262,12,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(263,13,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(264,13,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(265,13,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(266,14,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(267,14,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(268,14,1,'2022-07-12 10:05:17','2022-07-12 10:05:17',20),(269,15,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',18),(270,15,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',19),(271,15,0,'2022-07-12 10:05:17','2022-07-12 10:05:17',20);
/*!40000 ALTER TABLE `plan_features` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `plan_lengths`
--

DROP TABLE IF EXISTS `plan_lengths`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `plan_lengths` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `plan_lengths`
--

LOCK TABLES `plan_lengths` WRITE;
/*!40000 ALTER TABLE `plan_lengths` DISABLE KEYS */;
INSERT INTO `plan_lengths` VALUES (1,'month'),(2,'year');
/*!40000 ALTER TABLE `plan_lengths` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `plan_limits`
--

DROP TABLE IF EXISTS `plan_limits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `plan_limits` (
  `id` int NOT NULL AUTO_INCREMENT,
  `planId` int NOT NULL,
  `limitId` int NOT NULL,
  `value` int NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `planId` (`planId`),
  KEY `limitId` (`limitId`),
  CONSTRAINT `plan_limits_ibfk_1` FOREIGN KEY (`planId`) REFERENCES `plans` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `plan_limits_ibfk_2` FOREIGN KEY (`limitId`) REFERENCES `limits` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=132 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `plan_limits`
--

LOCK TABLES `plan_limits` WRITE;
/*!40000 ALTER TABLE `plan_limits` DISABLE KEYS */;
INSERT INTO `plan_limits` VALUES (1,1,1,150,'2017-07-22 02:38:37','2020-12-22 21:47:54'),(2,2,1,3000,'2017-07-22 02:38:37','2021-02-01 18:47:45'),(3,3,1,15000,'2017-07-22 02:38:37','2019-01-08 09:49:38'),(4,4,1,10000,'2017-07-22 02:38:37','2021-02-01 18:47:20'),(5,5,1,30000,'2017-07-22 02:38:37','2021-02-01 19:01:40'),(6,6,1,500,'2017-07-22 02:38:37','2017-07-22 02:38:37'),(10,7,1,20000,'2017-08-18 12:59:55','2022-07-18 12:10:51'),(11,8,1,150,'2017-09-04 19:22:05','2017-09-04 19:22:05'),(12,12,1,9999999,'2017-09-08 06:51:26','2017-09-08 06:51:26'),(13,13,1,784,'2018-12-11 12:35:14','2018-12-11 12:35:14'),(14,14,1,234,'2018-12-11 13:19:52','2018-12-11 13:19:52'),(15,15,1,234,'2018-12-11 13:44:47','2018-12-11 13:44:47'),(16,16,1,30000,'2018-12-12 11:27:45','2021-02-02 14:11:38'),(17,17,1,3000,'2018-12-12 11:29:42','2021-02-01 18:57:20'),(19,19,1,320,'2018-12-13 20:02:22','2018-12-13 20:02:22'),(20,20,1,120,'2018-12-13 20:57:31','2018-12-13 20:59:49'),(21,21,1,15000,'2019-01-01 05:32:17','2019-01-12 09:37:57'),(22,22,1,398,'2019-01-01 05:34:37','2019-01-01 05:34:37'),(23,23,1,10000,'2019-01-04 10:38:48','2021-02-04 14:47:54'),(24,18,1,10000,'2019-01-04 10:41:51','2021-02-01 18:59:55'),(25,24,1,1333,'2019-01-06 05:59:03','2022-07-19 13:52:48'),(26,25,1,5000,'2019-01-07 03:41:46','2019-01-07 03:41:46'),(27,26,1,3000,'2019-01-08 19:57:00','2021-02-04 14:48:59'),(28,27,1,300,'2019-01-09 08:25:15','2019-01-09 08:25:15'),(29,28,1,2000,'2019-01-09 08:46:29','2019-01-09 08:46:29'),(30,29,1,150,'2019-01-09 14:32:34','2020-12-22 21:47:34'),(31,30,1,150,'2019-01-09 15:02:23','2019-01-09 15:57:06'),(32,31,1,300,'2019-01-09 16:58:44','2019-01-09 16:58:44'),(33,32,1,150,'2019-01-14 19:26:28','2020-12-22 20:12:20'),(34,33,1,150,'2019-01-14 20:27:05','2019-01-16 16:18:07'),(35,4,2,1000,'2020-12-22 19:10:00','2021-02-01 18:47:20'),(36,18,2,1000,'2020-12-22 19:11:55','2021-02-01 18:59:55'),(37,1,2,150,'2020-12-22 19:13:27','2020-12-22 21:47:54'),(38,29,2,150,'2020-12-22 19:14:21','2020-12-22 21:47:34'),(39,2,2,300,'2020-12-22 19:15:16','2021-02-01 18:47:45'),(40,17,2,300,'2020-12-22 19:17:22','2021-02-01 18:57:20'),(41,5,2,3000,'2020-12-22 19:18:15','2021-02-01 19:01:40'),(42,16,2,3000,'2020-12-22 19:18:57','2021-02-02 14:11:38'),(43,32,2,150,'2020-12-22 20:12:20','2020-12-22 20:12:20'),(44,26,2,300,'2020-12-22 20:12:57','2021-02-04 14:48:59'),(45,23,2,1000,'2020-12-22 20:13:20','2021-02-04 14:47:54'),(46,34,1,3000,'2020-12-24 09:41:23','2020-12-24 09:44:14'),(47,34,2,300,'2020-12-24 09:41:23','2020-12-24 09:44:14'),(48,35,1,10000,'2020-12-24 09:47:51','2020-12-24 09:47:51'),(49,35,2,1000,'2020-12-24 09:47:51','2020-12-24 09:47:51'),(50,36,1,50000,'2020-12-24 09:51:00','2020-12-24 09:51:00'),(51,36,2,5000,'2020-12-24 09:51:00','2020-12-24 09:51:00'),(52,37,1,3000,'2020-12-24 10:58:54','2020-12-25 11:05:54'),(53,37,2,300,'2020-12-24 10:58:54','2020-12-25 11:05:54'),(54,38,1,10000,'2020-12-24 11:06:53','2020-12-25 09:50:55'),(55,38,2,1000,'2020-12-24 11:06:53','2020-12-25 09:50:55'),(56,39,1,50000,'2020-12-24 11:08:43','2020-12-25 11:31:33'),(57,39,2,5000,'2020-12-24 11:08:43','2020-12-25 11:31:33'),(58,40,1,10000,'2020-12-25 09:12:30','2020-12-25 09:12:30'),(59,40,2,1000,'2020-12-25 09:12:30','2020-12-25 09:12:30'),(60,41,1,3000,'2020-12-25 09:13:47','2020-12-25 11:05:47'),(61,41,2,300,'2020-12-25 09:13:47','2020-12-25 11:05:47'),(62,42,1,3000,'2020-12-25 09:22:11','2020-12-25 09:22:11'),(63,42,2,300,'2020-12-25 09:22:11','2020-12-25 09:22:11'),(64,43,1,30000,'2020-12-25 09:29:07','2020-12-25 09:29:07'),(65,43,2,3000,'2020-12-25 09:29:07','2020-12-25 09:29:07'),(66,44,1,50000,'2020-12-25 10:48:21','2020-12-25 11:03:52'),(67,44,2,5000,'2020-12-25 10:48:21','2020-12-25 11:03:52'),(68,45,1,3000,'2020-12-25 17:55:18','2020-12-25 17:55:18'),(69,45,2,300,'2020-12-25 17:55:18','2020-12-25 17:55:18'),(70,46,1,50000,'2020-12-25 17:57:40','2020-12-25 17:57:40'),(71,46,2,5000,'2020-12-25 17:57:40','2020-12-25 17:57:40'),(72,47,1,10000,'2020-12-25 17:58:10','2020-12-25 17:58:10'),(73,47,2,1000,'2020-12-25 17:58:10','2020-12-25 17:58:10'),(74,48,1,10000,'2020-12-25 17:59:05','2020-12-25 17:59:05'),(75,48,2,1000,'2020-12-25 17:59:05','2020-12-25 17:59:05'),(76,49,1,50000,'2020-12-25 17:59:22','2020-12-25 17:59:22'),(77,49,2,5000,'2020-12-25 17:59:22','2020-12-25 17:59:22'),(78,50,1,3000,'2020-12-25 18:11:25','2020-12-25 18:11:25'),(79,50,2,300,'2020-12-25 18:11:25','2020-12-25 18:11:25'),(80,51,1,3000,'2020-12-25 18:15:31','2021-02-01 16:08:36'),(81,51,2,300,'2020-12-25 18:15:31','2021-02-01 16:08:36'),(82,52,1,50000,'2020-12-25 18:16:20','2021-02-01 16:08:13'),(83,52,2,5000,'2020-12-25 18:16:20','2021-02-01 16:08:13'),(84,53,1,50000,'2020-12-25 18:16:43','2020-12-29 12:17:02'),(85,53,2,5000,'2020-12-25 18:16:43','2020-12-29 12:17:02'),(86,54,1,10000,'2020-12-25 18:17:00','2020-12-29 12:16:38'),(87,54,2,1000,'2020-12-25 18:17:00','2020-12-29 12:16:38'),(88,55,1,10000,'2020-12-25 18:17:34','2021-02-01 16:08:30'),(89,55,2,1000,'2020-12-25 18:17:34','2021-02-01 16:08:30'),(90,56,1,3000,'2020-12-25 18:40:05','2020-12-29 12:16:19'),(91,56,2,300,'2020-12-25 18:40:05','2020-12-29 12:16:19'),(92,57,1,5000,'2021-02-04 15:58:51','2021-03-12 20:50:03'),(93,57,2,500,'2021-02-04 15:58:51','2021-03-12 20:50:03'),(94,58,1,60000,'2021-02-04 18:12:42','2021-03-12 20:49:50'),(95,58,2,500,'2021-02-04 18:12:42','2021-03-12 20:49:50'),(96,59,1,5000,'2021-02-04 18:18:31','2021-02-04 18:19:11'),(97,59,2,500,'2021-02-04 18:18:31','2021-02-04 18:19:11'),(104,60,1,3000,'2021-12-06 20:02:40','2021-12-06 20:02:40'),(105,61,1,3000,'2021-12-06 20:02:40','2021-12-06 20:02:40'),(106,60,2,10,'2021-12-06 20:02:40','2021-12-06 20:02:40'),(107,61,2,300,'2021-12-06 20:02:40','2021-12-06 20:02:40'),(108,62,1,150,'2022-07-12 11:15:17','2022-07-12 11:23:49'),(109,62,2,150,'2022-07-12 11:15:17','2022-07-12 11:23:49'),(110,63,1,2500,'2022-07-12 13:18:07','2023-07-03 06:39:50'),(111,63,2,2500,'2022-07-12 13:18:07','2023-07-03 06:39:50'),(112,64,1,2500,'2022-07-12 13:29:04','2023-07-03 06:55:36'),(113,64,2,2500,'2022-07-12 13:29:04','2023-07-03 06:55:36'),(114,65,1,10000,'2022-07-12 13:36:10','2022-07-14 11:07:04'),(115,65,2,2000,'2022-07-12 13:36:10','2022-07-14 11:07:04'),(116,66,1,10000,'2022-07-12 13:37:34','2022-07-12 14:07:11'),(117,66,2,2000,'2022-07-12 13:37:34','2022-07-12 14:07:11'),(118,67,1,25000,'2022-07-12 14:12:13','2022-07-12 14:12:13'),(119,67,2,5000,'2022-07-12 14:12:13','2022-07-12 14:12:13'),(120,68,1,25000,'2022-07-12 14:14:03','2022-07-12 14:14:03'),(121,68,2,5000,'2022-07-12 14:14:03','2022-07-12 14:14:03'),(122,7,2,200,'2022-07-18 12:10:51','2022-07-18 12:10:51'),(123,24,2,120,'2022-07-18 12:28:35','2022-07-19 13:52:48'),(124,69,1,0,'2022-07-21 13:59:24','2022-07-21 13:59:24'),(125,22,1,0,'2023-01-17 07:33:20','2023-01-17 07:33:20'),(126,71,1,2500,'2025-03-18 16:50:58','2025-03-18 16:50:58'),(127,71,2,2500,'2025-03-18 16:50:58','2025-03-18 16:50:58'),(128,72,1,10000,'2025-03-18 16:50:58','2025-03-18 16:50:58'),(129,72,2,2000,'2025-03-18 16:50:58','2025-03-18 16:50:58'),(130,73,1,25000,'2025-03-18 16:50:58','2025-03-18 16:50:58'),(131,73,2,5000,'2025-03-18 16:50:58','2025-03-18 16:50:58');
/*!40000 ALTER TABLE `plan_limits` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `plan_locations`
--

DROP TABLE IF EXISTS `plan_locations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `plan_locations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `plan_locations`
--

LOCK TABLES `plan_locations` WRITE;
/*!40000 ALTER TABLE `plan_locations` DISABLE KEYS */;
INSERT INTO `plan_locations` VALUES (1,'us'),(2,'ca'),(3,'gb');
/*!40000 ALTER TABLE `plan_locations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `plan_medium_configs`
--

DROP TABLE IF EXISTS `plan_medium_configs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `plan_medium_configs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `web` tinyint(1) NOT NULL,
  `sms` tinyint(1) NOT NULL,
  `twitter` tinyint(1) NOT NULL,
  `chat` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `plan_medium_configs`
--

LOCK TABLES `plan_medium_configs` WRITE;
/*!40000 ALTER TABLE `plan_medium_configs` DISABLE KEYS */;
INSERT INTO `plan_medium_configs` VALUES (1,1,0,0,0),(2,1,1,1,0),(3,0,0,0,1);
/*!40000 ALTER TABLE `plan_medium_configs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `plan_tiers`
--

DROP TABLE IF EXISTS `plan_tiers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `plan_tiers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `displayName` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `plan_tiers`
--

LOCK TABLES `plan_tiers` WRITE;
/*!40000 ALTER TABLE `plan_tiers` DISABLE KEYS */;
INSERT INTO `plan_tiers` VALUES (1,'Free',NULL),(2,'Basic',NULL),(3,'Premium',NULL),(4,'Pro',NULL),(5,'Conference',NULL),(6,'Presentation',NULL),(7,'Conference Plus',NULL),(8,'Web Only','Free Trial'),(9,'noPlan',NULL),(10,'enterprise',NULL),(14,'Engage Old',NULL),(15,'ChatFree',NULL),(16,'ChatPro',NULL),(17,'Engage','Free Trial'),(18,'Engage Plus','Plus Plan'),(19,'Engage Pro','Pro Plan'),(20,'Engage Platinum','Platinum Plan'),(21,'ChatPlus',NULL),(22,'ChatFreeExpired',NULL),(23,'Engage Plus (Limited Pricing)',NULL);
/*!40000 ALTER TABLE `plan_tiers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `plan_user_statuses`
--

DROP TABLE IF EXISTS `plan_user_statuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `plan_user_statuses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `plan_user_statuses`
--

LOCK TABLES `plan_user_statuses` WRITE;
/*!40000 ALTER TABLE `plan_user_statuses` DISABLE KEYS */;
INSERT INTO `plan_user_statuses` VALUES (1,'s'),(2,'np'),(3,'c'),(4,'edu'),(5,'chat');
/*!40000 ALTER TABLE `plan_user_statuses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `plans`
--

DROP TABLE IF EXISTS `plans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `plans` (
  `id` int NOT NULL AUTO_INCREMENT,
  `externalId` varchar(255) DEFAULT NULL,
  `price` int DEFAULT NULL,
  `featureList` text,
  `extraInfo` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `tierId` int NOT NULL,
  `locationId` int NOT NULL,
  `userStatusId` int NOT NULL,
  `lengthId` int NOT NULL,
  `recurringPrice` int DEFAULT NULL,
  `phoneNumberCount` int DEFAULT NULL,
  `mediumId` int NOT NULL DEFAULT '2',
  `needToContact` tinyint(1) DEFAULT '0',
  `SKU` varchar(255) DEFAULT NULL,
  `deprecated` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=74 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `plans`
--

LOCK TABLES `plans` WRITE;
/*!40000 ALTER TABLE `plans` DISABLE KEYS */;
INSERT INTO `plans` VALUES (1,NULL,0,NULL,NULL,'2017-07-13 16:46:34','2022-07-12 09:58:00',1,1,1,1,0,NULL,2,0,NULL,0),(2,NULL,15,NULL,NULL,'2017-07-13 16:46:34','2022-07-12 09:57:42',2,1,1,1,39,NULL,2,0,NULL,0),(3,NULL,199,NULL,NULL,'2017-07-13 16:46:34','2019-01-09 14:40:13',3,1,1,1,1185000,NULL,2,0,NULL,0),(4,NULL,45,NULL,NULL,'2017-07-13 16:46:34','2022-07-12 09:57:33',4,1,1,1,79,NULL,2,0,NULL,0),(5,NULL,95,NULL,NULL,'2017-07-13 16:46:34','2022-07-12 09:57:17',5,1,1,1,199,10,2,0,NULL,0),(6,NULL,49,NULL,NULL,'2017-07-13 16:46:34','2017-07-13 16:46:34',6,1,1,1,49,NULL,2,0,NULL,0),(7,'price_1LMsfpHAs1smfjbvAWU5jIum',NULL,NULL,NULL,'2017-08-09 09:37:41','2022-07-18 12:10:51',7,1,1,1,50,15,2,0,NULL,0),(8,NULL,0,NULL,NULL,'2017-08-03 14:58:52','2017-08-03 14:58:52',8,1,1,1,0,NULL,1,0,NULL,0),(12,NULL,1,NULL,NULL,'2017-09-08 06:51:26','2017-09-08 06:51:26',10,1,1,1,1,20,2,0,NULL,0),(13,NULL,35,NULL,NULL,'2018-12-11 12:35:14','2018-12-11 12:35:39',5,2,1,2,99,NULL,2,0,NULL,0),(14,NULL,45,NULL,NULL,'2018-12-11 13:19:52','2018-12-11 13:44:46',7,2,2,2,34,NULL,2,0,NULL,0),(15,NULL,45,NULL,NULL,'2018-12-11 13:44:47','2019-01-08 07:50:39',7,2,4,2,34,NULL,2,0,NULL,0),(16,NULL,95,NULL,NULL,'2018-12-12 11:27:45','2022-07-12 09:57:04',5,1,1,2,35,NULL,2,0,NULL,0),(17,NULL,15,NULL,NULL,'2018-12-12 11:29:42','2022-07-12 09:56:54',2,1,1,2,5,NULL,2,0,NULL,0),(18,NULL,15,NULL,NULL,'2018-12-12 11:30:21','2022-07-12 09:56:38',4,1,1,2,15,NULL,2,0,NULL,0),(19,NULL,80,NULL,NULL,'2018-12-13 20:02:22','2019-01-08 07:47:51',4,2,2,1,56,NULL,2,0,NULL,0),(20,NULL,50,NULL,NULL,'2018-12-13 20:57:31','2019-01-08 07:47:27',2,2,2,1,40,NULL,2,0,NULL,0),(21,NULL,100,NULL,NULL,'2019-01-01 05:32:17','2019-01-14 19:20:11',4,1,4,1,100,NULL,2,0,NULL,0),(22,NULL,918,NULL,NULL,'2019-01-01 05:34:37','2019-01-08 07:48:05',5,1,4,2,82,NULL,2,0,NULL,0),(23,NULL,12,NULL,NULL,'2019-01-04 10:09:25','2022-07-12 09:56:29',4,1,4,2,12,NULL,2,0,NULL,0),(24,'price_1LMt2yHAs1smfjbv1j2yhMjL',NULL,NULL,NULL,'2019-01-06 05:59:03','2022-07-19 13:52:48',7,1,1,2,625,NULL,2,0,'ConferencePlus.us.s',1),(25,NULL,500,NULL,NULL,'2019-01-07 03:41:46','2019-01-08 07:46:14',3,1,1,2,833,NULL,2,0,NULL,0),(26,NULL,NULL,NULL,NULL,'2019-01-08 19:57:00','2022-07-12 09:56:03',2,1,4,2,4,NULL,2,0,NULL,0),(27,NULL,40,NULL,NULL,'2019-01-09 08:25:15','2019-01-09 08:44:05',4,1,2,2,2,NULL,2,0,NULL,0),(28,NULL,150,NULL,NULL,'2019-01-09 08:46:29','2019-01-09 14:39:12',6,1,1,2,8,NULL,2,0,NULL,0),(29,NULL,0,NULL,NULL,'2019-01-09 14:32:34','2022-07-12 09:55:48',1,1,1,2,0,NULL,2,0,NULL,0),(30,NULL,0,NULL,NULL,'2019-01-09 15:02:23','2019-01-14 19:21:55',1,3,1,2,0,NULL,2,0,NULL,0),(31,NULL,5,NULL,NULL,'2019-01-09 16:58:44','2019-01-14 19:22:52',2,3,1,2,5,NULL,2,0,NULL,0),(32,NULL,0,NULL,NULL,'2019-01-14 19:26:28','2022-07-12 09:55:19',1,1,4,2,0,NULL,2,0,NULL,0),(33,NULL,0,NULL,NULL,'2019-01-14 20:27:05','2022-07-12 09:55:02',1,1,4,1,0,NULL,2,0,NULL,0),(34,NULL,25,NULL,NULL,'2020-12-24 09:41:23','2020-12-25 17:58:32',2,1,1,1,25,NULL,2,0,NULL,0),(35,NULL,85,NULL,NULL,'2020-12-24 09:47:51','2020-12-25 17:59:05',4,1,1,1,85,NULL,2,0,NULL,0),(36,NULL,495,NULL,NULL,'2020-12-24 09:51:00','2020-12-25 17:59:22',3,1,1,1,495,NULL,2,0,NULL,0),(37,NULL,5,NULL,NULL,'2020-12-24 10:58:54','2020-12-25 17:44:03',2,1,1,2,5,NULL,2,0,NULL,0),(38,NULL,35,NULL,NULL,'2020-12-24 11:06:53','2020-12-25 17:58:10',4,1,1,2,35,NULL,2,0,NULL,0),(39,NULL,95,NULL,NULL,'2020-12-24 11:08:43','2020-12-25 17:57:40',3,1,1,2,95,NULL,2,0,NULL,0),(40,NULL,49,NULL,NULL,'2020-12-25 09:12:30','2021-02-01 19:00:20',4,1,1,2,49,NULL,2,0,NULL,0),(41,NULL,5,NULL,NULL,'2020-12-25 09:13:47','2020-12-25 11:05:54',2,1,1,2,5,NULL,2,0,NULL,0),(42,NULL,39,NULL,NULL,'2020-12-25 09:22:11','2020-12-29 15:11:35',2,1,1,1,39,NULL,2,0,NULL,0),(43,NULL,79,NULL,NULL,'2020-12-25 09:29:07','2021-02-01 18:45:42',5,1,1,2,79,NULL,2,0,NULL,0),(44,NULL,95,NULL,NULL,'2020-12-25 10:48:20','2020-12-25 11:03:57',3,1,1,2,95,NULL,2,0,NULL,0),(45,NULL,5,NULL,NULL,'2020-12-25 17:55:18','2020-12-25 18:11:11',2,1,1,2,5,NULL,2,0,NULL,0),(46,NULL,95,NULL,NULL,'2020-12-25 17:57:40','2020-12-25 18:16:17',3,1,1,2,95,NULL,2,0,NULL,0),(47,NULL,35,NULL,NULL,'2020-12-25 17:58:10','2020-12-25 18:17:31',4,1,1,2,35,NULL,2,0,NULL,0),(48,NULL,85,NULL,NULL,'2020-12-25 17:59:05','2020-12-25 18:16:57',4,1,1,1,85,NULL,2,0,NULL,0),(49,NULL,495,NULL,NULL,'2020-12-25 17:59:22','2020-12-25 18:16:39',3,1,1,1,495,NULL,2,0,NULL,0),(50,NULL,5,NULL,NULL,'2020-12-25 18:11:25','2020-12-25 18:15:20',2,1,1,2,5,NULL,2,0,NULL,0),(51,NULL,5,NULL,NULL,'2020-12-25 18:15:31','2022-07-12 09:50:39',2,1,1,2,5,NULL,1,0,NULL,0),(52,NULL,95,NULL,NULL,'2020-12-25 18:16:20','2022-07-12 09:50:55',3,1,1,2,95,NULL,1,0,NULL,0),(53,NULL,495,NULL,NULL,'2020-12-25 18:16:43','2021-01-28 19:21:18',3,1,1,1,495,NULL,1,0,NULL,0),(54,NULL,85,NULL,NULL,'2020-12-25 18:17:00','2021-01-28 19:21:24',4,1,1,1,85,NULL,1,0,NULL,0),(55,NULL,35,NULL,NULL,'2020-12-25 18:17:34','2022-07-12 09:50:47',4,1,1,2,35,NULL,1,0,NULL,0),(56,NULL,25,NULL,NULL,'2020-12-25 18:40:05','2021-01-28 19:21:30',2,1,1,1,25,NULL,1,0,NULL,0),(57,NULL,35,NULL,NULL,'2021-02-04 15:58:51','2022-07-12 09:48:24',14,1,1,2,10,NULL,2,0,NULL,0),(58,NULL,35,NULL,NULL,'2021-02-04 18:12:42','2022-07-12 09:48:40',14,1,1,1,35,NULL,2,0,NULL,0),(59,NULL,35,NULL,NULL,'2021-02-04 18:18:31','2022-07-12 09:48:49',14,1,4,2,8,NULL,2,0,NULL,0),(60,'price_1K2ObiHAs1smfjbvQ02OwAUK',NULL,NULL,NULL,'2021-12-03 20:39:31','2021-12-03 20:39:31',15,1,5,1,0,NULL,3,0,NULL,0),(61,NULL,NULL,NULL,NULL,'2021-12-03 20:41:37','2022-07-21 13:59:15',16,1,5,1,25,NULL,3,0,NULL,0),(62,'price_1Sek0mQYxaFW6OaLvAi0rHja',NULL,NULL,NULL,'2022-07-12 11:15:17','2022-07-12 11:23:49',17,1,1,1,0,NULL,2,0,'DJ-Engage-F',0),(63,'price_1NOFj8HAs1smfjbvEgKuXPx2',NULL,NULL,NULL,'2022-07-12 13:18:07','2023-07-03 06:39:50',18,1,1,1,40,NULL,2,0,'DJ-ENGAGE-PLUS-M-2206',1),(64,'price_1NOFj8HAs1smfjbvAnIPzaBe',NULL,NULL,NULL,'2022-07-12 13:29:04','2023-07-03 06:55:36',18,1,1,2,240,NULL,2,0,'DJ-ENGAGE-PLUS-Y-2206',1),(65,'price_1LKjESHAs1smfjbvjGWJrYma',NULL,NULL,NULL,'2022-07-12 13:36:10','2022-07-14 11:07:04',19,1,1,1,750,NULL,2,1,'DJ-ENGAGE-PRO-M-2206',1),(66,'price_1LKjESHAs1smfjbvZR31TOCS',NULL,NULL,NULL,'2022-07-12 13:37:34','2022-07-12 14:07:11',19,1,1,2,900,NULL,2,0,'DJ-ENGAGE-PRO-Y-2206',1),(67,'price_1LKjmwHAs1smfjbvleSHgvky',NULL,NULL,NULL,'2022-07-12 14:12:13','2022-07-12 14:12:13',20,1,1,1,950,NULL,2,1,'DJ-ENGAGE-PLAT-M-2206',1),(68,'price_1LKjmwHAs1smfjbvzssrQs3S',NULL,NULL,NULL,'2022-07-12 14:14:03','2022-07-12 14:14:03',20,1,1,2,760,NULL,2,1,'DJ-ENGAGE-PLAT-Y-2206',1),(69,'price_1K2OcAHAs1smfjbv7S3A6Qig',NULL,NULL,NULL,'2022-07-21 13:59:24','2022-07-21 13:59:24',16,1,5,1,25,NULL,3,0,'ChatPro.us.chat',0),(70,NULL,0,NULL,NULL,'2023-01-17 07:33:20','2023-01-17 07:33:20',22,1,5,1,0,NULL,3,0,NULL,0),(71,'price_1SeheGQYxaFW6OaLWlaGw2ek',NULL,NULL,NULL,'2025-03-18 16:50:58','2025-03-18 16:50:58',18,1,1,2,240,NULL,2,0,'DJ-ENGAGE-PLUS-Y-2503',0),(72,'price_1SehdFQYxaFW6OaLGcbNthHJ',NULL,NULL,NULL,'2025-03-18 16:50:58','2025-03-18 16:50:58',19,1,1,2,900,NULL,2,0,'DJ-ENGAGE-PRO-Y-2503',0),(73,'price_1R41zsHAs1smfjbvKWjswyOf',NULL,NULL,NULL,'2025-03-18 16:50:58','2025-03-18 16:50:58',20,1,1,2,1500,NULL,2,1,'DJ-ENGAGE-PLAT-Y-2503',0);
/*!40000 ALTER TABLE `plans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `poll_groups`
--

DROP TABLE IF EXISTS `poll_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `poll_groups` (
  `id` varchar(255) NOT NULL,
  `authenticationMethods` json DEFAULT NULL,
  `badgeImage` varchar(255) DEFAULT NULL,
  `brandingImage` varchar(255) DEFAULT NULL,
  `brandingLink` varchar(255) DEFAULT NULL,
  `brandingName` varchar(255) DEFAULT NULL,
  `dateCreated` datetime DEFAULT NULL,
  `dateModified` datetime DEFAULT NULL,
  `deleted` tinyint(1) DEFAULT NULL,
  `gameLogo` json DEFAULT NULL,
  `groupArticles` tinyint(1) DEFAULT NULL,
  `groupResults` tinyint(1) DEFAULT NULL,
  `isOptInEnabled` tinyint(1) DEFAULT NULL,
  `label` varchar(255) DEFAULT NULL,
  `labelLowerCase` varchar(255) DEFAULT NULL,
  `leaderboardEnabled` tinyint(1) DEFAULT NULL,
  `optInText` varchar(255) DEFAULT NULL,
  `permitRetake` tinyint(1) DEFAULT NULL,
  `privatePoll` tinyint(1) DEFAULT NULL,
  `pollsWithCustomStyling` json DEFAULT NULL,
  `scoring` varchar(255) DEFAULT NULL,
  `showCongrats` tinyint(1) DEFAULT NULL,
  `timingContext` varchar(255) DEFAULT NULL,
  `userId` int DEFAULT NULL,
  `whitelistId` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `engagementTemplateId` varchar(255) DEFAULT NULL,
  `engagementTypeId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `whitelistId` (`whitelistId`),
  CONSTRAINT `poll_groups_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`),
  CONSTRAINT `poll_groups_ibfk_2` FOREIGN KEY (`whitelistId`) REFERENCES `whitelist` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `poll_groups`
--

LOCK TABLES `poll_groups` WRITE;
/*!40000 ALTER TABLE `poll_groups` DISABLE KEYS */;
INSERT INTO `poll_groups` VALUES ('8b970ca2-8a0d-497e-963d-06a0fee22c0b','{\"none\": true, \"email\": false, \"google\": false, \"facebook\": false, \"microsoft\": false, \"passwordFree\": false}','','','nolink','This is for test version','2026-06-26 02:08:31','2026-06-26 02:08:31',0,NULL,0,0,0,'For test','for test',0,NULL,NULL,NULL,'[]','none',0,'group',172114,NULL,'2026-06-26 02:08:31','2026-06-26 02:08:31','','tpl_live_training_support_needs_v1',2);
/*!40000 ALTER TABLE `poll_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `poll_options`
--

DROP TABLE IF EXISTS `poll_options`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `poll_options` (
  `id` int NOT NULL AUTO_INCREMENT,
  `questionId` int DEFAULT NULL,
  `optionText` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `userOptionId` int DEFAULT NULL,
  `order` int DEFAULT NULL,
  `isDeleted` tinyint(1) DEFAULT NULL,
  `optionImage` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `TWHashtag` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nextLink` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nextLinkType` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `optionImageId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `questionId` (`questionId`),
  CONSTRAINT `poll_options_ibfk_1` FOREIGN KEY (`questionId`) REFERENCES `poll_questions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1706037 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `poll_options`
--

LOCK TABLES `poll_options` WRITE;
/*!40000 ALTER TABLE `poll_options` DISABLE KEYS */;
INSERT INTO `poll_options` VALUES (1706033,1238729,'A😘',NULL,1,0,NULL,NULL,NULL,NULL,NULL),(1706034,1238729,'B😅',NULL,2,0,NULL,NULL,NULL,NULL,NULL),(1706035,1238729,'C😜',NULL,3,0,NULL,NULL,NULL,NULL,NULL),(1706036,1238729,'D🤣',NULL,4,0,NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `poll_options` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `poll_presentation_links`
--

DROP TABLE IF EXISTS `poll_presentation_links`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `poll_presentation_links` (
  `pollId` int NOT NULL DEFAULT '0',
  `link` varchar(255) DEFAULT NULL,
  `restrictToCurrentPoll` tinyint(1) DEFAULT '1',
  `canStartStopPolls` tinyint(1) DEFAULT '0',
  `expirationDays` int DEFAULT '0',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`pollId`),
  CONSTRAINT `poll_presentation_links_ibfk_1` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `poll_presentation_links`
--

LOCK TABLES `poll_presentation_links` WRITE;
/*!40000 ALTER TABLE `poll_presentation_links` DISABLE KEYS */;
/*!40000 ALTER TABLE `poll_presentation_links` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `poll_questions`
--

DROP TABLE IF EXISTS `poll_questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `poll_questions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pollId` int DEFAULT NULL,
  `question` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order` int DEFAULT NULL,
  `isDeleted` tinyint(1) DEFAULT NULL,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pollId` (`pollId`),
  CONSTRAINT `poll_questions_ibfk_1` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1238730 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `poll_questions`
--

LOCK TABLES `poll_questions` WRITE;
/*!40000 ALTER TABLE `poll_questions` DISABLE KEYS */;
INSERT INTO `poll_questions` VALUES (1238729,1243030,'What is this?',2,0,'');
/*!40000 ALTER TABLE `poll_questions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `poll_settings`
--

DROP TABLE IF EXISTS `poll_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `poll_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pollId` int DEFAULT NULL,
  `cmsEnabled` tinyint(1) DEFAULT NULL,
  `scheduled` tinyint(1) DEFAULT NULL,
  `twitterEnabled` tinyint(1) DEFAULT NULL,
  `facebookEnabled` tinyint(1) DEFAULT NULL,
  `fbPollingType` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fbPage` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fbPostId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBVotingEnabled` tinyint(1) DEFAULT NULL,
  `smsEnabled` tinyint(1) DEFAULT NULL,
  `cmsVotingLimit` int DEFAULT NULL,
  `numTweetReposts` int DEFAULT NULL,
  `numFBReposts` int DEFAULT NULL,
  `WEBTemplateName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBBackgroundURI` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBHeaderImageURI` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBOnPollClosing` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBWidgetVoting` tinyint(1) DEFAULT NULL,
  `WEBStoryLinkURL` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBStoryLinkText` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBStoryLinkImage` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `twitterRepost` tinyint(1) DEFAULT NULL,
  `textReply` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `generalLimit` int NOT NULL DEFAULT '-1',
  `WEBResultPageText` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `scheduledStart` datetime DEFAULT NULL,
  `scheduledStop` datetime DEFAULT NULL,
  `WEBNextLinkButtonTitle` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBNextPollId` int DEFAULT NULL,
  `WEBCorrectOptionId` int DEFAULT NULL,
  `WEBCorrectOptionPoints` int DEFAULT NULL,
  `WEBResultsEnabled` tinyint(1) DEFAULT '1',
  `WEBShowCorrectOption` tinyint(1) DEFAULT '0',
  `WEBNextType` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBCallToActionText` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBCallToActionSelectedBackground` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `TWText` varchar(280) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `TWLastPostDateTime` datetime DEFAULT NULL,
  `TWImage` varchar(280) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBCorrectAnswerText` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `generalLimitPeriod` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'year',
  `TWPollType` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'hashTag',
  `TWPostId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `keywordsEnabled` tinyint(1) DEFAULT NULL,
  `anonymousVoting` tinyint(1) DEFAULT NULL,
  `feedbackUpvotingEnabled` tinyint(1) NOT NULL,
  `feedbackModerationEnabled` tinyint(1) NOT NULL,
  `profanityFilterEnabled` tinyint(1) NOT NULL,
  `stayTunedTemplate` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `stayTunedBackground` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fontId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Open Sans',
  `questionTextColor` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#FFFFFF',
  `answerBackgroundColor` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#FFFFFF',
  `answerBorderColor` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#FFFFFF',
  `answerTextColor` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#FFFFFF',
  `hoverAnswerBackgroundColor` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `hoverAnswerTextColor` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBIsHorizontal` tinyint(1) NOT NULL DEFAULT '0',
  `WEBMultiSelect` tinyint(1) NOT NULL DEFAULT '0',
  `fontProvider` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'google',
  `presentationBackground` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cornerStyle` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'round',
  `WEBCanSkip` tinyint(1) DEFAULT '0',
  `WEBTimeLimit` int DEFAULT '-1',
  `product` enum('engage','pollGroup') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'engage',
  `isOptInEnabled` tinyint(1) DEFAULT '0',
  `optInText` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '',
  `isPrivate` tinyint(1) DEFAULT '0',
  `whitelistId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `authenticationEmail` tinyint(1) NOT NULL DEFAULT '0',
  `authenticationPasswordFree` tinyint(1) NOT NULL DEFAULT '0',
  `authenticationFacebook` tinyint(1) NOT NULL DEFAULT '0',
  `authenticationGoogle` tinyint(1) NOT NULL DEFAULT '0',
  `authenticationMicrosoft` tinyint(1) NOT NULL DEFAULT '0',
  `badgeImage` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBAnswerFeedbackEnabled` tinyint(1) DEFAULT '0',
  `WEBCorrectAnswerFeedback` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBIncorrectAnswerFeedback` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBAnswerFeedbackURL` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `WEBAnswerFeedbackURLLabel` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBHeaderVideoURL` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `WEBHeaderMediaType` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'image',
  `randomize` tinyint(1) DEFAULT '0',
  `correctOrder` tinyint(1) DEFAULT '0',
  `restrictedValidationEnabled` tinyint(1) DEFAULT '0',
  `restrictedValidationCount` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pollId` (`pollId`),
  CONSTRAINT `poll_settings_ibfk_1` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1236638 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `poll_settings`
--

LOCK TABLES `poll_settings` WRITE;
/*!40000 ALTER TABLE `poll_settings` DISABLE KEYS */;
INSERT INTO `poll_settings` VALUES (1236637,1243030,0,0,0,0,NULL,NULL,NULL,1,0,NULL,NULL,NULL,'nextGen','none','','tuned',NULL,'','','',NULL,'Thank you for your vote. Powered by swiftpolling.com',1,NULL,NULL,NULL,NULL,NULL,NULL,0,1,NULL,'none','','none',NULL,NULL,NULL,'','year','hashTag',NULL,0,0,1,0,0,'spectrum','none','Roboto','#FFFFFF','#FFFFFF00','#FFFFFF','#FFFFFF','#FFFFFF00','#FFFFFF',0,0,'',NULL,'round',1,-1,'pollGroup',0,'',0,NULL,0,0,0,0,0,NULL,0,NULL,NULL,NULL,NULL,NULL,'image',0,0,0,NULL);
/*!40000 ALTER TABLE `poll_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `poll_voters`
--

DROP TABLE IF EXISTS `poll_voters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `poll_voters` (
  `voterId` varchar(255) DEFAULT NULL,
  `voteId` varchar(255) NOT NULL,
  `dateTime` datetime DEFAULT NULL,
  `isAnonymous` tinyint DEFAULT NULL,
  `optionId` int DEFAULT NULL,
  `optionText` varchar(255) DEFAULT NULL,
  `pollId` int DEFAULT NULL,
  `source` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `rankingData` json DEFAULT NULL COMMENT 'JSON field to store ranking poll vote data with optionId and order',
  PRIMARY KEY (`voteId`),
  KEY `optionId` (`optionId`),
  KEY `pollId` (`pollId`),
  KEY `idx_pv_source_datetime_pollId` (`source`,`dateTime`,`pollId`),
  KEY `poll_voters_pollId_voterId_source_index` (`pollId`,`voterId`,`source`),
  CONSTRAINT `poll_voters_ibfk_1` FOREIGN KEY (`optionId`) REFERENCES `poll_options` (`id`),
  CONSTRAINT `poll_voters_ibfk_2` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `poll_voters`
--

LOCK TABLES `poll_voters` WRITE;
/*!40000 ALTER TABLE `poll_voters` DISABLE KEYS */;
/*!40000 ALTER TABLE `poll_voters` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `polls`
--

DROP TABLE IF EXISTS `polls`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `polls` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `isActive` tinyint(1) DEFAULT NULL,
  `stopDate` datetime DEFAULT NULL,
  `isDeleted` tinyint(1) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `type` enum('poll','qa','wordCloud','ranking') DEFAULT 'poll',
  `position` int DEFAULT NULL,
  `revision` int DEFAULT '0',
  `label` varchar(255) DEFAULT NULL,
  `pollGroupId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `whitelistId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `phoneNumber` varchar(255) DEFAULT NULL,
  `brandingName` varchar(255) DEFAULT NULL,
  `brandingImage` varchar(255) DEFAULT NULL,
  `brandingLink` varchar(255) DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `engagementTemplateId` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `polls_pollGroupId_foreign_idx` (`pollGroupId`),
  KEY `polls_whitelistId_foreign_idx` (`whitelistId`),
  KEY `idx_polls_phoneNumber_isActive` (`phoneNumber`,`isActive`),
  CONSTRAINT `polls_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `polls_pollGroupId_foreign_idx` FOREIGN KEY (`pollGroupId`) REFERENCES `poll_groups` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `polls_whitelistId_foreign_idx` FOREIGN KEY (`whitelistId`) REFERENCES `whitelist` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1243031 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `polls`
--

LOCK TABLES `polls` WRITE;
/*!40000 ALTER TABLE `polls` DISABLE KEYS */;
INSERT INTO `polls` VALUES (1243030,172114,0,NULL,0,'2026-06-26 02:08:30','2026-06-26 02:08:31','poll',1,0,NULL,'8b970ca2-8a0d-497e-963d-06a0fee22c0b',NULL,NULL,'This is for test version','',NULL,'',NULL);
/*!40000 ALTER TABLE `polls` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `possible_event_codes`
--

DROP TABLE IF EXISTS `possible_event_codes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `possible_event_codes` (
  `code` int NOT NULL,
  `used` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `possible_event_codes`
--

LOCK TABLES `possible_event_codes` WRITE;
/*!40000 ALTER TABLE `possible_event_codes` DISABLE KEYS */;
/*!40000 ALTER TABLE `possible_event_codes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `preset_triggers`
--

DROP TABLE IF EXISTS `preset_triggers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `preset_triggers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `type` varchar(255) NOT NULL,
  `metadata` varchar(255) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `streamId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `streamId` (`streamId`),
  CONSTRAINT `preset_triggers_ibfk_1` FOREIGN KEY (`streamId`) REFERENCES `streams` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `preset_triggers`
--

LOCK TABLES `preset_triggers` WRITE;
/*!40000 ALTER TABLE `preset_triggers` DISABLE KEYS */;
/*!40000 ALTER TABLE `preset_triggers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scheduled_tasks`
--

DROP TABLE IF EXISTS `scheduled_tasks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `scheduled_tasks` (
  `taskId` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `isProcessed` int DEFAULT NULL,
  `payload` json DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`taskId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scheduled_tasks`
--

LOCK TABLES `scheduled_tasks` WRITE;
/*!40000 ALTER TABLE `scheduled_tasks` DISABLE KEYS */;
/*!40000 ALTER TABLE `scheduled_tasks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `streams`
--

DROP TABLE IF EXISTS `streams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `streams` (
  `id` int NOT NULL AUTO_INCREMENT,
  `channelArn` varchar(255) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `streams`
--

LOCK TABLES `streams` WRITE;
/*!40000 ALTER TABLE `streams` DISABLE KEYS */;
/*!40000 ALTER TABLE `streams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `templates`
--

DROP TABLE IF EXISTS `templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `templates` (
  `templateId` int NOT NULL DEFAULT '0',
  `title` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `assetId` int DEFAULT NULL,
  `type` varchar(255) NOT NULL DEFAULT 'play',
  `hidden` tinyint(1) DEFAULT '0',
  `class` varchar(255) DEFAULT 'list',
  `isBranded` tinyint(1) NOT NULL DEFAULT '0',
  `active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`templateId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `templates`
--

LOCK TABLES `templates` WRITE;
/*!40000 ALTER TABLE `templates` DISABLE KEYS */;
INSERT INTO `templates` VALUES (0,'generalOrange','General (Orange Options)',13,'play',0,'list',0,1),(1,'general','General',11,'play',0,'list',0,1),(2,'generalWithImages','General with Images',12,'play',0,'list',0,1),(3,'generalActionnews','Popular',31,'play',0,'list',0,1),(4,'hearst_1','Hearst #1',44,'play',1,'list',0,1),(5,'hearst_2','Hearst #2',47,'play',1,'list',0,1),(6,'correctAnswerOA','3. Poll With Correct Answer',93,'on-air',1,'results',0,1),(7,'instructionsQuestionOnlyOA','2. Question with CTA',94,'on-air',1,'instructions',0,1),(8,'pollOA','2. Actual Poll',95,'on-air',1,'results',0,1),(9,'leaderboard','Leaderboard',11,'leaderboard',1,'list',0,1),(10,'thinList','Short Options',86,'play',1,'list',0,1),(11,'thinListWithImages','Short Options With Images',87,'play',1,'list',0,1),(12,'twoOption','Two Options Circular',88,'play',1,'twoOptions',0,1),(13,'YesNo','Yes / No',89,'play',1,'twoOptions',0,1),(14,'teal','Teal',90,'play',1,'list',0,1),(15,'leaderboardOA','4. Leaderboard',96,'on-air',1,'leaderboard',0,1),(16,'instructionsListOA','1. Instructions',97,'on-air',1,'instructions',0,1),(17,'tealWithImages','Teal With Images',92,'play',1,'list',0,1),(18,'twoOptionsBlueLTOA','Blue Lower Third (2 Options)',98,'on-air',1,'results',0,1),(19,'blueCityOA','Blue City',99,'on-air',1,'results',0,1),(22,'skyWithImages','Sky With Images',101,'play',1,'list',0,1),(23,'skyPlain','Sky',102,'play',1,'list',0,1),(24,'skyYesNo','Sky Yes/No',103,'play',1,'twoOptions',0,1),(25,'skyLowerThirdQuestion','Sky Lower Third Question',104,'on-air',1,'instructions',0,1),(26,'skyLowerThirdResults','Sky Lower Third Results',105,'on-air',1,'results',0,1),(27,'skyResults','Sky Results',106,'on-air',1,'results',0,1),(28,'multipleNBC','Plain Blue',107,'play',0,'list',0,1),(29,'telemundo47Instructions','Telemundo 47 Instructions',110,'on-air',1,'instructions',0,1),(30,'telemundo47Results','Telemundo 47 Results',111,'on-air',1,'results',0,1),(31,'telemundo_1','Telemundo Basic',116,'play',1,'list',0,1),(32,'telemundo_2','Telemundo Yes/No',117,'play',1,'list',0,1),(33,'feedback/generalShortResponse','Word Cloud Feedback',118,'feedback',0,'wordCloud',0,1),(34,'feedback/general','Open Ended Feedback',119,'feedback',0,'qa',0,1),(35,'custom/metlife/vote','Metlife Vote',120,'play',1,'list',0,1),(36,'custom/metlife/vote-es','Metlife Vote (ES)',123,'play',1,'list',0,1),(37,'custom/metlife/categories','Metlife Categories',122,'play',1,'list',0,1),(38,'custom/metlife/categories-es','Metlife Categories (ES)',125,'play',1,'list',0,1),(39,'custom/metlife/feedback','Metlife Feedback',121,'feedback',1,'qa',0,1),(40,'custom/metlife/feedback-es','Metlife Feedback (ES)',124,'feedback',1,'qa',0,1),(41,'NBCBA1','NBC Bay Area 1',126,'play',1,'list',0,1),(42,'NBCBALT1Instructions','NBC Bay Area LT 1 Instructions',127,'on-air',1,'instructions',0,1),(43,'NBCBALT1Results','NBC Bay Area LT 1 Results',128,'on-air',1,'results',0,1),(44,'telemundoMiamiWithFeedback','Telemundo Miami (with feedback)',129,'play',1,'list',0,1),(45,'theChoice1','The Choice 1',104,'play',1,'list',0,1),(46,'NBC10HSBResultsOA','NBC 10 HSB Results',162,'on-air',1,'results',0,1),(47,'NBC10HSBInstructionsOA','NBC 10 HSB Instructions',161,'on-air',1,'instructions',0,1),(48,'decision2018','Decision 2018',163,'play',1,'list',0,1),(49,'NBCCTLT1','NBC CT LT 1',164,'on-air',1,'results',0,1),(50,'NBCCTLT12Opts','NBC CT LT 1 (2 options)',165,'on-air',1,'results',0,1),(51,'NBCCTLT1Images','NBC CT LT 1 (images)',166,'on-air',1,'results',0,1),(52,'NBCCT1','NBC CT 1 (General)',167,'play',1,NULL,0,1),(53,'NBCCT2Opts','NBC CT 1 (2 Options)',168,'play',1,NULL,0,1),(54,'NBCCTYesNo','NBC CT 1 (Yes/No)',169,'play',1,NULL,0,1),(55,'tlmdWeather','Telemundo Weather',170,'play',1,'list',0,1),(56,'PwC','PwC 1',171,'play',1,'list',0,1),(57,'NBCCTLT2Images','NBC CT LT 2 (images)',172,'on-air',1,'results',0,1),(58,'americanBeauty','American Beauty',173,'play',1,'list',0,1),(59,'sportsAwardsResults','Sports Awards Results',174,'play',1,'list',0,1),(60,'generalPurple','General (Purple Options)',179,'play',1,'list',0,1),(61,'generalSlider','General Slider',180,'play',1,'list',0,1),(62,'PwCWeb2019','PwC Web 2019',181,'play',1,'list',0,1),(63,'uniOfOregon1','U Of Oregon 1',192,'play',1,NULL,0,1),(64,'uniOfOregonOA1','U Of Oregon Results',193,'on-air',1,'results',0,1),(65,'nbc10ClassicLight','Classic Light',194,'play',1,'list',0,1),(66,'nbc10ClassicDark','Classic Dark',195,'play',1,'list',0,1),(67,'aceGeneral','Ace General',196,'play',1,'list',0,1),(68,'rave','Rave',202,'play',1,'list',0,1),(69,'telemundo1','Telemundo1',198,'on-air',1,'results',0,1),(70,'nbc1','NBC1',199,'on-air',1,'results',0,1),(71,'telemundo1Instructions','Telemundo1 Instructions',200,'on-air',1,'instructions',0,1),(72,'nbc1Instructions','NBC1 Instructions',201,'on-air',1,'instructions',0,1),(73,'raveHorizontal','Rave Horizontal',221,'play',1,'list',0,1),(74,'powerMediaLT1','Power Media LT 1',222,'on-air',1,'results',0,1),(75,'powerMedia1','power Media 1',223,'play',1,NULL,0,1),(76,'lstar','LStar',224,'play',1,'list',0,1),(77,'telemundoPR','Telemundo PR',234,'play',1,'list',0,1),(78,'darkNBCFullScreenOA','Dark NBC FullScreen',274,'on-air',1,'results',0,1),(79,'lightNBCFullScreenOA','Light NBC FullScreen',275,'on-air',1,'results',0,1),(80,'lightNBCLowerThirdOA','Light NBC Lower Third',276,'on-air',1,'results',0,1),(81,'covenantHouse1','Covenant House 1',292,'play',1,'list',0,1),(82,'nextGen','Next Gen',477,'play',0,'list',0,1),(83,'gvHorizontal1','GV Horizontal 1',312,'play',1,'list',0,1),(84,'detuneMcdLTOA','Detune - Mcdonalds LT',344,'on-air',1,'results',0,1),(85,'nextGen','Next Gen Word Cloud',346,'feedback',0,'wordCloud',0,1),(86,'nextGen','Next Gen Open Ended',347,'feedback',0,'qa',0,1),(87,'branded','Branding Template',10,'play',0,'list',1,1),(88,'brandedPresentation','Branding Template',NULL,'presentation',0,'list',1,1),(89,'branded','Branding Template',10,'play',0,'list',1,0),(90,'brandedPresentation','Branding Template',NULL,'presentation',0,'list',1,1),(91,'branded','Branding Template',10,'play',0,'list',1,1),(92,'brandedPresentation','Branding Template',NULL,'presentation',0,'list',1,1),(93,'branded','Branding Template',10,'play',0,'list',1,1),(94,'brandedPresentation','Branding Template',NULL,'presentation',0,'list',1,1);
/*!40000 ALTER TABLE `templates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `trusted_domains`
--

DROP TABLE IF EXISTS `trusted_domains`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `trusted_domains` (
  `url` varchar(255) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`url`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `trusted_domains`
--

LOCK TABLES `trusted_domains` WRITE;
/*!40000 ALTER TABLE `trusted_domains` DISABLE KEYS */;
/*!40000 ALTER TABLE `trusted_domains` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `uptime_domains`
--

DROP TABLE IF EXISTS `uptime_domains`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `uptime_domains` (
  `url` varchar(255) NOT NULL,
  `httpStatus` int DEFAULT NULL,
  `method` varchar(255) DEFAULT NULL,
  `requestDateTime` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`url`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `uptime_domains`
--

LOCK TABLES `uptime_domains` WRITE;
/*!40000 ALTER TABLE `uptime_domains` DISABLE KEYS */;
/*!40000 ALTER TABLE `uptime_domains` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_assets`
--

DROP TABLE IF EXISTS `user_assets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_assets` (
  `userId` int NOT NULL DEFAULT '0',
  `assetId` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`userId`,`assetId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_assets`
--

LOCK TABLES `user_assets` WRITE;
/*!40000 ALTER TABLE `user_assets` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_assets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_feature_properties`
--

DROP TABLE IF EXISTS `user_feature_properties`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_feature_properties` (
  `userFeatureId` int NOT NULL DEFAULT '0',
  `key` varchar(255) NOT NULL DEFAULT '',
  `value` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`userFeatureId`,`key`),
  CONSTRAINT `user_feature_properties_ibfk_1` FOREIGN KEY (`userFeatureId`) REFERENCES `user_features` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_feature_properties`
--

LOCK TABLES `user_feature_properties` WRITE;
/*!40000 ALTER TABLE `user_feature_properties` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_feature_properties` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_features`
--

DROP TABLE IF EXISTS `user_features`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_features` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `featureId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `featureId` (`featureId`),
  CONSTRAINT `user_features_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`),
  CONSTRAINT `user_features_ibfk_2` FOREIGN KEY (`featureId`) REFERENCES `features` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1746488 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_features`
--

LOCK TABLES `user_features` WRITE;
/*!40000 ALTER TABLE `user_features` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_features` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_groups`
--

DROP TABLE IF EXISTS `user_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_groups` (
  `groupId` int NOT NULL DEFAULT '0',
  `userId` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`groupId`,`userId`),
  UNIQUE KEY `user_groups_groupId_userId_unique` (`groupId`,`userId`),
  KEY `userId` (`userId`),
  CONSTRAINT `user_groups_ibfk_1` FOREIGN KEY (`groupId`) REFERENCES `groups` (`groupId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_groups_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_groups`
--

LOCK TABLES `user_groups` WRITE;
/*!40000 ALTER TABLE `user_groups` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_notifications`
--

DROP TABLE IF EXISTS `user_notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_notifications` (
  `userId` int NOT NULL DEFAULT '0',
  `notificationId` int NOT NULL DEFAULT '0',
  `state` tinyint(1) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`userId`,`notificationId`),
  KEY `notificationId` (`notificationId`),
  CONSTRAINT `user_notifications_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`),
  CONSTRAINT `user_notifications_ibfk_2` FOREIGN KEY (`notificationId`) REFERENCES `notifications` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_notifications`
--

LOCK TABLES `user_notifications` WRITE;
/*!40000 ALTER TABLE `user_notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_poll_responses`
--

DROP TABLE IF EXISTS `user_poll_responses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_poll_responses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pollId` int DEFAULT NULL,
  `userId` int DEFAULT NULL,
  `type` varchar(255) NOT NULL,
  `CMS` json DEFAULT NULL,
  `FB` json DEFAULT NULL,
  `Overall` json DEFAULT NULL,
  `SMS` json DEFAULT NULL,
  `TW` json DEFAULT NULL,
  `WEB` json DEFAULT NULL,
  `totalCount` int NOT NULL DEFAULT '0',
  `date` date NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_poll_responses_poll_id_date_type` (`pollId`,`date`,`type`),
  UNIQUE KEY `user_poll_responses_pollId_date_type_unique` (`pollId`,`date`,`type`),
  KEY `user_poll_responses_user_id_date_type` (`userId`,`date`,`type`),
  KEY `user_poll_responses_userId_date_type_index` (`userId`,`date`,`type`),
  CONSTRAINT `user_poll_responses_ibfk_1` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `user_poll_responses_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`)
) ENGINE=InnoDB AUTO_INCREMENT=14161 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_poll_responses`
--

LOCK TABLES `user_poll_responses` WRITE;
/*!40000 ALTER TABLE `user_poll_responses` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_poll_responses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_settings`
--

DROP TABLE IF EXISTS `user_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `stripeCustomerId` varchar(255) DEFAULT NULL,
  `activatingDate` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `phoneSID` varchar(255) DEFAULT NULL,
  `timeZone` varchar(255) NOT NULL DEFAULT 'UTC',
  `customPresentationTemplate` varchar(255) DEFAULT NULL,
  `stripeSubscriptionId` varchar(255) DEFAULT NULL,
  `pollsPageLength` int NOT NULL DEFAULT '10',
  `textReplyEnabled` int NOT NULL DEFAULT '1',
  `ctaString` varchar(255) DEFAULT NULL,
  `deactivatingDate` datetime DEFAULT NULL,
  `messagingSid` varchar(255) DEFAULT NULL,
  `captchaEnabled` tinyint(1) DEFAULT '0',
  `last_login_date` datetime DEFAULT NULL,
  `cancellationDate` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `userId` (`userId`),
  UNIQUE KEY `user_settings_userId_unique` (`userId`)
) ENGINE=InnoDB AUTO_INCREMENT=1064000 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_settings`
--

LOCK TABLES `user_settings` WRITE;
/*!40000 ALTER TABLE `user_settings` DISABLE KEYS */;
INSERT INTO `user_settings` VALUES (1063999,172114,NULL,NULL,'2026-06-25 19:21:44','2026-06-26 11:16:51',NULL,'UTC',NULL,NULL,10,1,NULL,NULL,NULL,0,'2026-06-26 11:16:51',NULL);
/*!40000 ALTER TABLE `user_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_template_properties`
--

DROP TABLE IF EXISTS `user_template_properties`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_template_properties` (
  `userTemplateId` int NOT NULL DEFAULT '0',
  `key` varchar(255) NOT NULL,
  `value` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`userTemplateId`,`key`),
  CONSTRAINT `user_template_properties_ibfk_1` FOREIGN KEY (`userTemplateId`) REFERENCES `user_templates` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_template_properties`
--

LOCK TABLES `user_template_properties` WRITE;
/*!40000 ALTER TABLE `user_template_properties` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_template_properties` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_templates`
--

DROP TABLE IF EXISTS `user_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_templates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `templateId` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1002321 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_templates`
--

LOCK TABLES `user_templates` WRITE;
/*!40000 ALTER TABLE `user_templates` DISABLE KEYS */;
INSERT INTO `user_templates` VALUES (1002315,172114,0),(1002316,172114,1),(1002317,172114,2),(1002318,172114,3),(1002319,172114,28),(1002320,172114,82);
/*!40000 ALTER TABLE `user_templates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_tokens`
--

DROP TABLE IF EXISTS `user_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_tokens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `createdAt` datetime DEFAULT NULL,
  `expiresAt` datetime DEFAULT NULL,
  `producerMode` tinyint(1) DEFAULT NULL,
  `userTokenId` varchar(255) DEFAULT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `user_tokens_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`)
) ENGINE=InnoDB AUTO_INCREMENT=330 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_tokens`
--

LOCK TABLES `user_tokens` WRITE;
/*!40000 ALTER TABLE `user_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_tours`
--

DROP TABLE IF EXISTS `user_tours`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_tours` (
  `userId` int NOT NULL DEFAULT '0',
  `tour` text,
  `updatedAt` datetime DEFAULT NULL,
  `createdAt` datetime DEFAULT NULL,
  PRIMARY KEY (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_tours`
--

LOCK TABLES `user_tours` WRITE;
/*!40000 ALTER TABLE `user_tours` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_tours` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_widgets`
--

DROP TABLE IF EXISTS `user_widgets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_widgets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `widgetId` int DEFAULT NULL,
  `userId` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_widgets`
--

LOCK TABLES `user_widgets` WRITE;
/*!40000 ALTER TABLE `user_widgets` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_widgets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `views`
--

DROP TABLE IF EXISTS `views`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `views` (
  `viewId` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `type` varchar(255) DEFAULT 'play',
  `name` varchar(255) DEFAULT NULL,
  `isDeleted` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`viewId`)
) ENGINE=InnoDB AUTO_INCREMENT=64159 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `views`
--

LOCK TABLES `views` WRITE;
/*!40000 ALTER TABLE `views` DISABLE KEYS */;
INSERT INTO `views` VALUES (64108,170548,'play','poll',0),(64109,170549,'play','poll',0),(64110,170550,'play','poll',0),(64111,170551,'play','poll',0),(64112,170552,'play','poll',0),(64113,170553,'play','poll',0),(64114,170554,'play','poll',0),(64115,170555,'play','poll',0),(64116,170556,'play','poll',0),(64117,170557,'play','poll',0),(64118,170558,'play','poll',0),(64119,170559,'play','poll',0),(64120,170560,'play','poll',0),(64121,170561,'play','poll',0),(64122,170563,'play','poll',0),(64123,170564,'play','poll',0),(64124,170565,'play','poll',0),(64125,170566,'play','poll',0),(64126,170567,'play','poll',0),(64127,170568,'play','poll',0),(64128,170569,'play','poll',0),(64129,170570,'play','poll',0),(64130,172083,'play','poll',0),(64131,172084,'play','poll',0),(64132,172085,'play','poll',0),(64133,172086,'play','poll',0),(64134,172087,'play','poll',0),(64135,172088,'play','poll',0),(64136,172089,'play','poll',0),(64137,172090,'play','poll',0),(64138,172091,'play','poll',0),(64139,172092,'play','poll',0),(64140,172093,'play','poll',0),(64141,172095,'play','poll',0),(64142,172096,'play','poll',0),(64143,172097,'play','poll',0),(64144,172098,'play','poll',0),(64145,172099,'play','poll',0),(64146,172101,'play','poll',0),(64147,172102,'play','poll',0),(64148,172103,'play','poll',0),(64149,172104,'play','poll',0),(64150,172105,'play','poll',0),(64151,172106,'play','poll',0),(64152,172107,'play','poll',0),(64153,172108,'play','poll',0),(64154,172109,'play','poll',0),(64155,172110,'play','poll',0),(64156,172111,'play','poll',0),(64157,172112,'play','poll',0),(64158,172113,'play','poll',0);
/*!40000 ALTER TABLE `views` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vote_logs`
--

DROP TABLE IF EXISTS `vote_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vote_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `voterId` varchar(255) DEFAULT NULL,
  `voteId` varchar(255) DEFAULT NULL,
  `accountName` varchar(255) DEFAULT NULL,
  `answer` varchar(255) DEFAULT NULL,
  `dateTime` datetime DEFAULT NULL,
  `endTimeStamp` datetime DEFAULT NULL,
  `optionId` int DEFAULT NULL,
  `points` int DEFAULT NULL,
  `pollId` int DEFAULT NULL,
  `startTimeStamp` datetime DEFAULT NULL,
  `weight` int DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `optionId` (`optionId`),
  KEY `pollId` (`pollId`),
  KEY `idx_voterId` (`voterId`),
  KEY `idx_voterId_pollId` (`voterId`,`pollId`),
  CONSTRAINT `vote_logs_ibfk_1` FOREIGN KEY (`optionId`) REFERENCES `poll_options` (`id`),
  CONSTRAINT `vote_logs_ibfk_2` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8169981 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vote_logs`
--

LOCK TABLES `vote_logs` WRITE;
/*!40000 ALTER TABLE `vote_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `vote_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `voter_points`
--

DROP TABLE IF EXISTS `voter_points`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `voter_points` (
  `id` int NOT NULL AUTO_INCREMENT,
  `voterId` varchar(255) DEFAULT NULL,
  `accountName` varchar(255) DEFAULT NULL,
  `history` json DEFAULT NULL,
  `lastUpdatedAt` datetime DEFAULT NULL,
  `points` float DEFAULT NULL,
  `pollGroupsPoints` json DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4264 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `voter_points`
--

LOCK TABLES `voter_points` WRITE;
/*!40000 ALTER TABLE `voter_points` DISABLE KEYS */;
/*!40000 ALTER TABLE `voter_points` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `web_poll`
--

DROP TABLE IF EXISTS `web_poll`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `web_poll` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pollId` int DEFAULT NULL,
  `answerBackgroundColor` varchar(255) DEFAULT NULL,
  `answerBorderColor` varchar(255) DEFAULT NULL,
  `answerTextColor` varchar(255) DEFAULT NULL,
  `hoverAnswerBackgroundColor` varchar(255) DEFAULT NULL,
  `hoverAnswerTextColor` varchar(255) DEFAULT NULL,
  `backgroundName` varchar(255) DEFAULT NULL,
  `callToActionSelectedBackground` varchar(255) DEFAULT NULL,
  `callToActionText` varchar(255) DEFAULT NULL,
  `canSkip` tinyint(1) DEFAULT NULL,
  `cornerStyle` varchar(255) DEFAULT NULL,
  `correctAnswerText` varchar(255) DEFAULT NULL,
  `correctOptionId` bigint DEFAULT NULL,
  `correctOptionPoints` int DEFAULT NULL,
  `fontId` varchar(255) DEFAULT NULL,
  `fontProvider` varchar(255) DEFAULT NULL,
  `generalLimit` int DEFAULT NULL,
  `generalLimitPeriod` varchar(255) DEFAULT NULL,
  `headerImageURI` varchar(255) DEFAULT NULL,
  `isHorizontal` tinyint(1) DEFAULT NULL,
  `keywordsEnabled` tinyint(1) DEFAULT NULL,
  `lastModifiedDate` datetime DEFAULT NULL,
  `multiSelect` tinyint(1) DEFAULT NULL,
  `nextLinkButtonTitle` varchar(255) DEFAULT NULL,
  `nextPollId` int DEFAULT NULL,
  `nextType` varchar(255) DEFAULT NULL,
  `onPollClosing` varchar(255) DEFAULT NULL,
  `playEndpoint` varchar(255) DEFAULT NULL,
  `preloaderEnabled` tinyint(1) DEFAULT NULL,
  `product` varchar(255) DEFAULT NULL,
  `questions` json DEFAULT NULL,
  `questionTextColor` varchar(255) DEFAULT NULL,
  `resultsEnabled` tinyint(1) DEFAULT NULL,
  `resultsPageText` varchar(255) DEFAULT NULL,
  `scheduled` tinyint(1) DEFAULT NULL,
  `scheduledStart` datetime DEFAULT NULL,
  `scheduledStop` datetime DEFAULT NULL,
  `showCorrectOption` tinyint(1) DEFAULT NULL,
  `stayTunedBackground` varchar(255) DEFAULT NULL,
  `stayTunedTemplate` varchar(255) DEFAULT NULL,
  `storyLinkImage` varchar(255) DEFAULT NULL,
  `storyLinkText` varchar(255) DEFAULT NULL,
  `storyLinkUrl` varchar(255) DEFAULT NULL,
  `templateName` varchar(255) DEFAULT NULL,
  `templateType` varchar(255) DEFAULT NULL,
  `timeLimit` int DEFAULT NULL,
  `userId` int DEFAULT NULL,
  `votingEnabled` tinyint(1) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `stopTimeStamp` bigint DEFAULT NULL,
  `streamingStart` bigint DEFAULT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '0',
  `headerVideoURL` text,
  `headerMediaType` varchar(255) DEFAULT 'image',
  PRIMARY KEY (`id`),
  KEY `pollId` (`pollId`),
  KEY `userId` (`userId`),
  CONSTRAINT `web_poll_ibfk_1` FOREIGN KEY (`pollId`) REFERENCES `polls` (`id`),
  CONSTRAINT `web_poll_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`)
) ENGINE=InnoDB AUTO_INCREMENT=1063213 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `web_poll`
--

LOCK TABLES `web_poll` WRITE;
/*!40000 ALTER TABLE `web_poll` DISABLE KEYS */;
INSERT INTO `web_poll` VALUES (1063212,1243030,'#FFFFFF00','#FFFFFF','#FFFFFF','#FFFFFF00','#FFFFFF','none','none','',1,'round',NULL,NULL,0,'Roboto','google',1,'year',NULL,NULL,0,'2026-06-26 02:08:30',NULL,NULL,NULL,'none','tuned',NULL,1,'pollGroup','[{\"id\": 1238729, \"text\": \"What is this?\", \"order\": 2, \"options\": [{\"id\": 1706033, \"text\": \"A😘\", \"image\": null, \"order\": 1, \"nextLink\": null, \"nextLinkType\": null, \"optionImageId\": null}, {\"id\": 1706034, \"text\": \"B😅\", \"image\": null, \"order\": 2, \"nextLink\": null, \"nextLinkType\": null, \"optionImageId\": null}, {\"id\": 1706035, \"text\": \"C😜\", \"image\": null, \"order\": 3, \"nextLink\": null, \"nextLinkType\": null, \"optionImageId\": null}, {\"id\": 1706036, \"text\": \"D🤣\", \"image\": null, \"order\": 4, \"nextLink\": null, \"nextLinkType\": null, \"optionImageId\": null}], \"description\": \"\"}]','#FFFFFF',1,NULL,0,NULL,NULL,NULL,'none','spectrum',NULL,NULL,NULL,'nextGen','list',-1,172114,1,'2026-06-26 02:08:30','2026-06-26 02:08:30',0,NULL,0,NULL,'image');
/*!40000 ALTER TABLE `web_poll` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `websocket_connections`
--

DROP TABLE IF EXISTS `websocket_connections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `websocket_connections` (
  `connectionId` varchar(255) NOT NULL,
  `groupName` varchar(255) DEFAULT NULL,
  `createdAt` datetime DEFAULT NULL,
  `domainName` varchar(255) DEFAULT NULL,
  `expires` datetime DEFAULT NULL,
  `stage` varchar(255) DEFAULT NULL,
  `updatedAt` datetime NOT NULL,
  `id` int NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1319161 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `websocket_connections`
--

LOCK TABLES `websocket_connections` WRITE;
/*!40000 ALTER TABLE `websocket_connections` DISABLE KEYS */;
/*!40000 ALTER TABLE `websocket_connections` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `whitelist`
--

DROP TABLE IF EXISTS `whitelist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `whitelist` (
  `id` varchar(255) NOT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `dateCreated` datetime DEFAULT NULL,
  `dateModified` datetime DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `participants` json DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `whitelist`
--

LOCK TABLES `whitelist` WRITE;
/*!40000 ALTER TABLE `whitelist` DISABLE KEYS */;
/*!40000 ALTER TABLE `whitelist` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `widgets`
--

DROP TABLE IF EXISTS `widgets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `widgets` (
  `widgetId` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) DEFAULT NULL,
  `width` varchar(255) DEFAULT NULL,
  `headerId` int DEFAULT NULL,
  `footerId` int DEFAULT NULL,
  `backgroundId` int DEFAULT NULL,
  `isResponsive` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`widgetId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `widgets`
--

LOCK TABLES `widgets` WRITE;
/*!40000 ALTER TABLE `widgets` DISABLE KEYS */;
/*!40000 ALTER TABLE `widgets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `winners`
--

DROP TABLE IF EXISTS `winners`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `winners` (
  `id` int NOT NULL AUTO_INCREMENT,
  `winnerId` int DEFAULT NULL,
  `userId` int DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `winners_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `auth_user` (`userId`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=76 DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `winners`
--

LOCK TABLES `winners` WRITE;
/*!40000 ALTER TABLE `winners` DISABLE KEYS */;
/*!40000 ALTER TABLE `winners` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'ballot_local'
--
/*!50003 DROP PROCEDURE IF EXISTS `DeleteUserCascade` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = '' */ ;
DELIMITER ;;
CREATE DEFINER=`admin`@`%` PROCEDURE `DeleteUserCascade`(IN target_user_id INT)
BEGIN
    
    DECLARE deleted_count INT DEFAULT 0;
    DECLARE total_deleted INT DEFAULT 0;
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    
    START TRANSACTION;

    
    IF NOT EXISTS (SELECT 1 FROM auth_user WHERE userId = target_user_id) THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'User not found';
    END IF;

    SELECT CONCAT('Starting cascading delete for userId: ', target_user_id) AS message;

    
    
    

    
    DELETE ufp FROM user_feature_properties ufp
    INNER JOIN user_features uf ON ufp.userFeatureId = uf.id
    WHERE uf.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' user feature properties') AS message;

    
    DELETE vl FROM vote_logs vl
    INNER JOIN polls p ON vl.pollId = p.id
    WHERE p.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' vote logs for user polls') AS message;

    
    DELETE vp FROM voter_points vp
    INNER JOIN poll_voters pv ON vp.voterId = pv.voterId
    INNER JOIN polls p ON pv.pollId = p.id
    WHERE p.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' voter points for user polls') AS message;

    
    DELETE k FROM keywords k
    WHERE k.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' keywords') AS message;

    
    
    

    
    DELETE pv FROM poll_voters pv
    INNER JOIN polls p ON pv.pollId = p.id
    WHERE p.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' poll voters for user polls') AS message;

    
    DELETE f FROM feedback f
    INNER JOIN polls p ON f.pollId = p.id
    WHERE p.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' feedback for user polls') AS message;

    
    DELETE FROM feedback WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' feedback by user') AS message;

    
    DELETE op FROM option_points op
    INNER JOIN polls p ON op.pollId = p.id
    WHERE p.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' option points for user polls') AS message;

    
    DELETE po FROM poll_options po
    INNER JOIN poll_questions pq ON po.questionId = pq.id
    INNER JOIN polls p ON pq.pollId = p.id
    WHERE p.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' poll options for user polls') AS message;

    
    DELETE pq FROM poll_questions pq
    INNER JOIN polls p ON pq.pollId = p.id
    WHERE p.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' poll questions for user polls') AS message;

    
    DELETE wp FROM web_poll wp
    INNER JOIN polls p ON wp.pollId = p.id
    WHERE p.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' web polls for user polls') AS message;

    
    DELETE FROM web_poll WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' web polls owned by user') AS message;

    
    
    

    
    DELETE aos FROM analytics_option_source aos
    INNER JOIN polls p ON aos.pollId = p.id
    WHERE p.userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' analytics option source records') AS message;

    
    DELETE FROM active_poll_ids WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' active poll ids') AS message;

    
    DELETE FROM polls WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' polls') AS message;

    
    DELETE FROM poll_groups WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' poll groups') AS message;

    
    
    

    
    DELETE FROM user_notifications WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' user notifications') AS message;

    
    DELETE FROM user_features WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' user features') AS message;

    
    DELETE FROM user_groups WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' user group associations') AS message;

    
    DELETE FROM user_assets WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' user asset associations') AS message;

    
    DELETE FROM views WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' views') AS message;

    
    DELETE FROM medium_tokens WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' medium tokens') AS message;

    
    DELETE FROM endpoint_settings WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' endpoint settings') AS message;

    
    DELETE FROM password_resets WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' password resets') AS message;

    
    DELETE FROM appsumo_codes WHERE redeemingUserId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' AppSumo codes') AS message;

    
    DELETE FROM cleared_phone_numbers WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' cleared phone numbers') AS message;

    
    DELETE FROM event_streams WHERE authUserId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' event stream associations') AS message;

    
    DELETE FROM user_settings WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted ', deleted_count, ' user settings') AS message;

    
    
    

    
    DELETE FROM auth_user WHERE userId = target_user_id;
    SET deleted_count = ROW_COUNT();
    SET total_deleted = total_deleted + deleted_count;
    SELECT CONCAT('Deleted user record') AS message;

    
    COMMIT;

    SELECT CONCAT('Cascading delete completed successfully. Total records deleted: ', total_deleted) AS result;

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-29  2:10:19
