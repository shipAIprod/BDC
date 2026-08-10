// Static, versioned, read-only engagement templates (no DB persistence).
// Sources: Poll_Template_Library.csv, Trivia_Quizzes_Template(*).csv

import { TRIVIA_TEMPLATES } from './triviaTemplates';

export const TEMPLATES = [
  {
    "id": "tpl_live_training_support_needs_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "training",
    "pollType": "qa",
    "name": "Support Needs",
    "question": "What challenge do you need support with right now?",
    "questions": [
      {
        "question": "What challenge do you need support with right now?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_training_knowledge_check_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "training",
    "pollType": "poll",
    "name": "Knowledge Check",
    "question": "What is the purpose of Feature X?",
    "questions": [
      {
        "question": "What is the purpose of Feature X?",
        "options": [
          "Option A",
          "Option B",
          "Option C",
          "Option D"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Option A",
      "Option B",
      "Option C",
      "Option D"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_training_innovation_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "training",
    "pollType": "wordCloud",
    "name": "Innovation",
    "question": "What is one word that represents innovation to you?",
    "questions": [
      {
        "question": "What is one word that represents innovation to you?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_training_process_training_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "training",
    "pollType": "poll",
    "name": "Process Training",
    "question": "What is the first step in our workflow?",
    "questions": [
      {
        "question": "What is the first step in our workflow?",
        "options": [
          "Understand the customer's issue",
          "Propose a solution",
          "Escalate the request",
          "Follow up and close the case"
        ],
        "correctAnswer": "Understand the customer's issue"
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Understand the customer's issue",
      "Propose a solution",
      "Escalate the request",
      "Follow up and close the case"
    ],
    "correctAnswer": "Understand the customer's issue"
  },
  {
    "id": "tpl_live_training_cybersecurity_awareness_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "training",
    "pollType": "poll",
    "name": "Cybersecurity Awareness",
    "question": "Which is the safest password practice?",
    "questions": [
      {
        "question": "Which is the safest password practice?",
        "options": [
          "Use same password",
          "Write it down",
          "Use password manager",
          "Share with team"
        ],
        "correctAnswer": "Use password manager"
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Use same password",
      "Write it down",
      "Use password manager",
      "Share with team"
    ],
    "correctAnswer": "Use password manager"
  },
  {
    "id": "tpl_before_training_learning_style_poll_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "anytime"
    ],
    "category": "training",
    "pollType": "poll",
    "name": "Learning Style Poll",
    "question": "How do you prefer to learn new content?",
    "questions": [
      {
        "question": "How do you prefer to learn new content?",
        "options": [
          "Video tutorials",
          "Documentation",
          "Hands-on practice",
          "Live sessions"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Multiple Choice",
    "options": [
      "Video tutorials",
      "Documentation",
      "Hands-on practice",
      "Live sessions"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_training_vision_alignment_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "anytime"
    ],
    "category": "training",
    "pollType": "qa",
    "name": "Vision Alignment",
    "question": "What does success look like for you?",
    "questions": [
      {
        "question": "What does success look like for you?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_training_topic_preference_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "anytime"
    ],
    "category": "training",
    "pollType": "ranking",
    "name": "Topic Preference",
    "question": "Please rank the following topics based on what you'd like to focus on today\n(1 = highest priority, 5 = lowest priority)",
    "questions": [
      {
        "question": "Please rank the following topics based on what you'd like to focus on today\n(1 = highest priority, 5 = lowest priority)",
        "options": [
          "Company Vision",
          "Customer use cases",
          "Collaboration & communication",
          "Process improvements",
          "Current priorities"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Company Vision",
      "Customer use cases",
      "Collaboration & communication",
      "Process improvements",
      "Current priorities"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_training_onboarding_resources_v1",
    "version": 1,
    "timingIntents": [
      "before"
    ],
    "category": "training",
    "pollType": "ranking",
    "name": "Onboarding Resources",
    "question": "Rank the resources that would help new learners most.",
    "questions": [
      {
        "question": "Rank the resources that would help new learners most.",
        "options": [
          "Documentation",
          "Video tutorials",
          "Mentorship",
          "Practice exercises"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Documentation",
      "Video tutorials",
      "Mentorship",
      "Practice exercises"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_training_future_vision_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "training",
    "pollType": "wordCloud",
    "name": "Future Vision",
    "question": "What's one word for where you want to be next year?",
    "questions": [
      {
        "question": "What's one word for where you want to be next year?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_training_understanding_check_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "training",
    "pollType": "qa",
    "name": "Understanding Check",
    "question": "Please rate how clear this topic is to you (1 = not clear, 5 = very clear)",
    "questions": [
      {
        "question": "Please rate how clear this topic is to you (1 = not clear, 5 = very clear)",
        "options": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Open Ended",
    "options": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_training_topic_check_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "training",
    "pollType": "poll",
    "name": "Topic Check",
    "question": "How familiar are you with the topic?",
    "questions": [
      {
        "question": "How familiar are you with the topic?",
        "options": [
          "I'm an expert",
          "I have some solid background",
          "I have some basic knowledge",
          "I'm totally new"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Multiple Choice",
    "options": [
      "I'm an expert",
      "I have some solid background",
      "I have some basic knowledge",
      "I'm totally new"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_onboarding_new_user_mood_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "live"
    ],
    "category": "onboarding",
    "pollType": "wordCloud",
    "name": "New User Mood",
    "question": "Describe your onboarding mood in one word.",
    "questions": [
      {
        "question": "Describe your onboarding mood in one word.",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_onboarding_company_history_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "onboarding",
    "pollType": "qa",
    "name": "Company History",
    "question": "What year was the company founded?",
    "questions": [
      {
        "question": "What year was the company founded?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_onboarding_welcome_poll_v1",
    "version": 1,
    "timingIntents": [
      "before"
    ],
    "category": "onboarding",
    "pollType": "poll",
    "name": "Welcome Poll",
    "question": "How familiar are you with our product/brand?",
    "questions": [
      {
        "question": "How familiar are you with our product/brand?",
        "options": [
          "Never used it",
          "Used it a few times",
          "Regular user",
          "Power user"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Multiple Choice",
    "options": [
      "Never used it",
      "Used it a few times",
      "Regular user",
      "Power user"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_onboarding_expectation_setting_v1",
    "version": 1,
    "timingIntents": [
      "before"
    ],
    "category": "onboarding",
    "pollType": "poll",
    "name": "Expectation Setting",
    "question": "What do you hope to achieve in the first month?",
    "questions": [
      {
        "question": "What do you hope to achieve in the first month?",
        "options": [
          "Learn basics",
          "Complete a project",
          "Integrate with tools",
          "Train my team"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Multiple Choice",
    "options": [
      "Learn basics",
      "Complete a project",
      "Integrate with tools",
      "Train my team"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_onboarding_onboarding_expectations_v1",
    "version": 1,
    "timingIntents": [
      "before"
    ],
    "category": "onboarding",
    "pollType": "qa",
    "name": "Onboarding Expectations",
    "question": "What is your goal for this onboarding?",
    "questions": [
      {
        "question": "What is your goal for this onboarding?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_onboarding_new_user_insight_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "after"
    ],
    "category": "onboarding",
    "pollType": "qa",
    "name": "New User Insight",
    "question": "What information would help you feel more prepared?",
    "questions": [
      {
        "question": "What information would help you feel more prepared?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_onboarding_first_week_priorities_v1",
    "version": 1,
    "timingIntents": [
      "before"
    ],
    "category": "onboarding",
    "pollType": "ranking",
    "name": "First Week Priorities",
    "question": "Rank the items that matter most during your first week.",
    "questions": [
      {
        "question": "Rank the items that matter most during your first week.",
        "options": [
          "Setting up account",
          "Learning features",
          "Meeting team",
          "First project"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Setting up account",
      "Learning features",
      "Meeting team",
      "First project"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_onboarding_learning_tools_v1",
    "version": 1,
    "timingIntents": [
      "before"
    ],
    "category": "onboarding",
    "pollType": "ranking",
    "name": "Learning Tools",
    "question": "Rank which tools are most important to learn first.",
    "questions": [
      {
        "question": "Rank which tools are most important to learn first.",
        "options": [
          "Dashboard",
          "Editor",
          "Analytics",
          "Settings"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Dashboard",
      "Editor",
      "Analytics",
      "Settings"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_after_onboarding_first_impression_v1",
    "version": 1,
    "timingIntents": [
      "after"
    ],
    "category": "onboarding",
    "pollType": "wordCloud",
    "name": "First Impression",
    "question": "What's one word describing your first impression?",
    "questions": [
      {
        "question": "What's one word describing your first impression?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_check_session_pace_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "insights_gathering",
    "pollType": "poll",
    "name": "Check Session Pace",
    "question": "How are you doing so far?",
    "questions": [
      {
        "question": "How are you doing so far?",
        "options": [
          "Everything is clear",
          "A bit too fast",
          "We can move faster"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Everything is clear",
      "A bit too fast",
      "We can move faster"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_participant_mood_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "insights_gathering",
    "pollType": "poll",
    "name": "Participant Mood",
    "question": "How are you feeling today?",
    "questions": [
      {
        "question": "How are you feeling today?",
        "options": [
          "Energized",
          "Satisfied",
          "So-so",
          "Exhausted"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Energized",
      "Satisfied",
      "So-so",
      "Exhausted"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_insights_gathering_suggestion_box_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "qa",
    "name": "Suggestion Box",
    "question": "Which topics would you like us to cover ?",
    "questions": [
      {
        "question": "Which topics would you like us to cover ?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_insights_gathering_product_story_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "qa",
    "name": "Product Story",
    "question": "How do you currently use our product?",
    "questions": [
      {
        "question": "How do you currently use our product?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_insights_gathering_product_reaction_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "wordCloud",
    "name": "Product Reaction",
    "question": "What word comes to mind when you think of our product?",
    "questions": [
      {
        "question": "What word comes to mind when you think of our product?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_insights_gathering_feature_priority_ranking_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "ranking",
    "name": "Feature Priority Ranking",
    "question": "Rank the features that matter most.",
    "questions": [
      {
        "question": "Rank the features that matter most.",
        "options": [
          "Speed",
          "Ease of use",
          "Customization",
          "Integrations"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Speed",
      "Ease of use",
      "Customization",
      "Integrations"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_insights_gathering_tutorial_ranking_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "ranking",
    "name": "Tutorial Ranking",
    "question": "Rank the tutorials you find most helpful.",
    "questions": [
      {
        "question": "Rank the tutorials you find most helpful.",
        "options": [
          "Video",
          "Written",
          "Interactive",
          "Live demo"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Video",
      "Written",
      "Interactive",
      "Live demo"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_insights_gathering_event_kickoff_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "live"
    ],
    "category": "insights_gathering",
    "pollType": "wordCloud",
    "name": "Event Kickoff",
    "question": "What's one word you associate with today's event?",
    "questions": [
      {
        "question": "What's one word you associate with today's event?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_insights_gathering_topic_interest_poll_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "poll",
    "name": "Topic Interest Poll",
    "question": "Which topic are you most interested in learning about next?",
    "questions": [
      {
        "question": "Which topic are you most interested in learning about next?",
        "options": [
          "Option A",
          "Option B",
          "Option C",
          "Option D"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Option A",
      "Option B",
      "Option C",
      "Option D"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_insights_gathering_idea_submission_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "qa",
    "name": "Idea Submission",
    "question": "What's one idea you'd like us to explore next?",
    "questions": [
      {
        "question": "What's one idea you'd like us to explore next?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_insights_gathering_decision_factors_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "ranking",
    "name": "Decision Factors",
    "question": "Rank the factors that influence your decisions most.",
    "questions": [
      {
        "question": "Rank the factors that influence your decisions most.",
        "options": [
          "Price",
          "Quality",
          "Speed",
          "Support",
          "Brand"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Price",
      "Quality",
      "Speed",
      "Support",
      "Brand"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_insights_gathering_learning_needs_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "ranking",
    "name": "Learning Needs",
    "question": "Rank the topics you need the most help with.",
    "questions": [
      {
        "question": "Rank the topics you need the most help with.",
        "options": [
          "Topic A",
          "Topic B",
          "Topic C",
          "Topic D"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Topic A",
      "Topic B",
      "Topic C",
      "Topic D"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_insights_gathering_event_timing_preference_v1",
    "version": 1,
    "timingIntents": [
      "before"
    ],
    "category": "insights_gathering",
    "pollType": "poll",
    "name": "Event Timing Preference",
    "question": "What time works best for an upcoming event?",
    "questions": [
      {
        "question": "What time works best for an upcoming event?",
        "options": [
          "Morning",
          "Afternoon",
          "Evening",
          "Weekend"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Multiple Choice",
    "options": [
      "Morning",
      "Afternoon",
      "Evening",
      "Weekend"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_insights_gathering_brand_perception_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "wordCloud",
    "name": "Brand Perception",
    "question": "What word describes our brand?",
    "questions": [
      {
        "question": "What word describes our brand?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_insights_gathering_content_preference_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "poll",
    "name": "Content Preference",
    "question": "What type of content would you like more of?",
    "questions": [
      {
        "question": "What type of content would you like more of?",
        "options": [
          "Videos",
          "Articles",
          "Podcasts",
          "Webinars"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Videos",
      "Articles",
      "Podcasts",
      "Webinars"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_insights_gathering_participant_priority_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "qa",
    "name": "Participant Priority",
    "question": "What is your top priority this year?",
    "questions": [
      {
        "question": "What is your top priority this year?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_audience_challenge_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "qa",
    "name": "Audience Challenge",
    "question": "What challenges are you currently facing?",
    "questions": [
      {
        "question": "What challenges are you currently facing?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_service_request_box_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "qa",
    "name": "Service Request Box",
    "question": "What is one service you'd like us to offer?",
    "questions": [
      {
        "question": "What is one service you'd like us to offer?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_financial_goals_word_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "wordCloud",
    "name": "Financial Goals Word",
    "question": "Describe your financial goal in one word.",
    "questions": [
      {
        "question": "Describe your financial goal in one word.",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_product_interest_ranking_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "ranking",
    "name": "Product Interest Ranking",
    "question": "Rank the financial products that interest you most.",
    "questions": [
      {
        "question": "Rank the financial products that interest you most.",
        "options": [
          "Auto loans",
          "Mortgages",
          "Credit cards",
          "Savings accounts"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Auto loans",
      "Mortgages",
      "Credit cards",
      "Savings accounts"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_insights_gathering_branch_service_priorities_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "ranking",
    "name": "Branch Service Priorities",
    "question": "Rank the improvements you'd like to see at your branch.",
    "questions": [
      {
        "question": "Rank the improvements you'd like to see at your branch.",
        "options": [
          "Wait times",
          "Hours",
          "Services",
          "Staff"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Wait times",
      "Hours",
      "Services",
      "Staff"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_loan_knowledge_check_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "poll",
    "name": "Loan Knowledge Check",
    "question": "Which factor most impacts your loan interest rate?",
    "questions": [
      {
        "question": "Which factor most impacts your loan interest rate?",
        "options": [
          "Income",
          "Credit score",
          "Employment",
          "Age"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Income",
      "Credit score",
      "Employment",
      "Age"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_money_habits_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "qa",
    "name": "Money Habits",
    "question": "What savings habit has helped you the most?",
    "questions": [
      {
        "question": "What savings habit has helped you the most?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_workshop_request_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "qa",
    "name": "Workshop Request",
    "question": "What financial workshop should we host next?",
    "questions": [
      {
        "question": "What financial workshop should we host next?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_financial_literacy_word_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "wordCloud",
    "name": "Financial Literacy Word",
    "question": "One word describing financial health.",
    "questions": [
      {
        "question": "One word describing financial health.",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_financial_skills_ranking_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "ranking",
    "name": "Financial Skills Ranking",
    "question": "Rank the financial skills you want to improve.",
    "questions": [
      {
        "question": "Rank the financial skills you want to improve.",
        "options": [
          "Budgeting",
          "Investing",
          "Saving",
          "Debt management"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Budgeting",
      "Investing",
      "Saving",
      "Debt management"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_insights_gathering_savings_goals_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "ranking",
    "name": "Savings Goals",
    "question": "Rank your savings goals from most to least important.",
    "questions": [
      {
        "question": "Rank your savings goals from most to least important.",
        "options": [
          "Emergency fund",
          "Retirement",
          "Vacation",
          "Major purchase"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Emergency fund",
      "Retirement",
      "Vacation",
      "Major purchase"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_insights_gathering_session_objectives_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "anytime"
    ],
    "category": "insights_gathering",
    "pollType": "qa",
    "name": "Session Objectives",
    "question": "What are your goals for attending this session?",
    "questions": [
      {
        "question": "What are your goals for attending this session?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_feedback_sentiment_workload_check_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "feedback_sentiment",
    "pollType": "poll",
    "name": "Workload Check",
    "question": "How's your current workload?",
    "questions": [
      {
        "question": "How's your current workload?",
        "options": [
          "Too light",
          "Just right",
          "Heavy",
          "Overwhelming"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Multiple Choice",
    "options": [
      "Too light",
      "Just right",
      "Heavy",
      "Overwhelming"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_feedback_sentiment_customer_value_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "feedback_sentiment",
    "pollType": "wordCloud",
    "name": "Customer Value",
    "question": "What word matters most to you as a customer?",
    "questions": [
      {
        "question": "What word matters most to you as a customer?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_feedback_sentiment_support_preferences_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "feedback_sentiment",
    "pollType": "ranking",
    "name": "Support Preferences",
    "question": "Rank the support options you prefer.",
    "questions": [
      {
        "question": "Rank the support options you prefer.",
        "options": [
          "Live chat",
          "Phone",
          "Email",
          "Self-service"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Live chat",
      "Phone",
      "Email",
      "Self-service"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_feedback_sentiment_topic_prioritization_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "feedback_sentiment",
    "pollType": "poll",
    "name": "Topic Prioritization",
    "question": "Which topic would you like us to discuss at the next conference?",
    "questions": [
      {
        "question": "Which topic would you like us to discuss at the next conference?",
        "options": [
          "Topic A",
          "Topic B",
          "Topic C",
          "Topic D"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Topic A",
      "Topic B",
      "Topic C",
      "Topic D"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_feedback_sentiment_satisfaction_poll_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "feedback_sentiment",
    "pollType": "poll",
    "name": "Satisfaction Poll",
    "question": "How would you rate your overall experience today?",
    "questions": [
      {
        "question": "How would you rate your overall experience today?",
        "options": [
          "Excellent",
          "Good",
          "Average",
          "Needs improvement"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Excellent",
      "Good",
      "Average",
      "Needs improvement"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_after_feedback_sentiment_improvement_feedback_v1",
    "version": 1,
    "timingIntents": [
      "after"
    ],
    "category": "feedback_sentiment",
    "pollType": "qa",
    "name": "Improvement Feedback",
    "question": "What's one thing we could improve?",
    "questions": [
      {
        "question": "What's one thing we could improve?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_after_feedback_sentiment_event_takeaway_v1",
    "version": 1,
    "timingIntents": [
      "after"
    ],
    "category": "feedback_sentiment",
    "pollType": "qa",
    "name": "Event Takeaway",
    "question": "What was your #1 takeaway from today's session?",
    "questions": [
      {
        "question": "What was your #1 takeaway from today's session?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_after_feedback_sentiment_reaction_word_v1",
    "version": 1,
    "timingIntents": [
      "after"
    ],
    "category": "feedback_sentiment",
    "pollType": "wordCloud",
    "name": "Reaction Word",
    "question": "What one word describes today's session?",
    "questions": [
      {
        "question": "What one word describes today's session?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_after_feedback_sentiment_event_feedback_v1",
    "version": 1,
    "timingIntents": [
      "after"
    ],
    "category": "feedback_sentiment",
    "pollType": "ranking",
    "name": "Event Feedback",
    "question": "Rank the parts of today's event from most to least valuable.",
    "questions": [
      {
        "question": "Rank the parts of today's event from most to least valuable.",
        "options": [
          "Keynote",
          "Breakout sessions",
          "Networking",
          "Q&A panels"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Keynote",
      "Breakout sessions",
      "Networking",
      "Q&A panels"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_after_feedback_sentiment_satisfaction_poll_v1",
    "version": 1,
    "timingIntents": [
      "after"
    ],
    "category": "feedback_sentiment",
    "pollType": "poll",
    "name": "Satisfaction Poll",
    "question": "How satisfied are you with our service?",
    "questions": [
      {
        "question": "How satisfied are you with our service?",
        "options": [
          "Very satisfied",
          "Satisfied",
          "Neutral",
          "Disappointed"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Multiple Choice",
    "options": [
      "Very satisfied",
      "Satisfied",
      "Neutral",
      "Disappointed"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_feedback_sentiment_event_suggestion_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "after"
    ],
    "category": "feedback_sentiment",
    "pollType": "qa",
    "name": "Event Suggestion",
    "question": "What would you like to see at our next event?",
    "questions": [
      {
        "question": "What would you like to see at our next event?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_engagement_gamification_team_building_idea_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "live"
    ],
    "category": "engagement_gamification",
    "pollType": "poll",
    "name": "Team Building Idea",
    "question": "Which activity would you enjoy the most?",
    "questions": [
      {
        "question": "Which activity would you enjoy the most?",
        "options": [
          "Team trivia",
          "Escape room",
          "Happy hour",
          "Game tournament"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Team trivia",
      "Escape room",
      "Happy hour",
      "Game tournament"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_engagement_gamification_team_culture_prompt_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "engagement_gamification",
    "pollType": "qa",
    "name": "Team Culture Prompt",
    "question": "What one thing helps you stay motivated?",
    "questions": [
      {
        "question": "What one thing helps you stay motivated?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_engagement_gamification_team_priorities_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "engagement_gamification",
    "pollType": "ranking",
    "name": "Team Priorities",
    "question": "Rank what the team should focus on next.",
    "questions": [
      {
        "question": "Rank what the team should focus on next.",
        "options": [
          "Communication",
          "Efficiency",
          "Innovation",
          "Culture"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Communication",
      "Efficiency",
      "Innovation",
      "Culture"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_engagement_gamification_reflection_day_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "after"
    ],
    "category": "engagement_gamification",
    "pollType": "qa",
    "name": "Reflection Day",
    "question": "What was the highlight of your day?",
    "questions": [
      {
        "question": "What was the highlight of your day?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_engagement_gamification_team_icebreaker_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "engagement_gamification",
    "pollType": "poll",
    "name": "Team Icebreaker",
    "question": "What's your go-to productivity booster?",
    "questions": [
      {
        "question": "What's your go-to productivity booster?",
        "options": [
          "Coffee",
          "Music",
          "Exercise",
          "Power naps"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Coffee",
      "Music",
      "Exercise",
      "Power naps"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_engagement_gamification_mood_check_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "engagement_gamification",
    "pollType": "wordCloud",
    "name": "Mood Check",
    "question": "Describe your mood in one word.",
    "questions": [
      {
        "question": "Describe your mood in one word.",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_engagement_gamification_team_identity_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "engagement_gamification",
    "pollType": "wordCloud",
    "name": "Team Identity",
    "question": "What word represents our team?",
    "questions": [
      {
        "question": "What word represents our team?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_engagement_gamification_general_knowledge_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "engagement_gamification",
    "pollType": "poll",
    "name": "General Knowledge",
    "question": "What year did the first email get sent?",
    "questions": [
      {
        "question": "What year did the first email get sent?",
        "options": [
          "1965",
          "1971",
          "1983",
          "1990"
        ],
        "correctAnswer": "1971"
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "1965",
      "1971",
      "1983",
      "1990"
    ],
    "correctAnswer": "1971"
  },
  {
    "id": "tpl_before_engagement_gamification_engagement_formats_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "anytime"
    ],
    "category": "engagement_gamification",
    "pollType": "ranking",
    "name": "Engagement Formats",
    "question": "Rank the interactive formats you enjoy most.",
    "questions": [
      {
        "question": "Rank the interactive formats you enjoy most.",
        "options": [
          "Polls",
          "Quizzes",
          "Word clouds",
          "Q&A sessions"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Polls",
      "Quizzes",
      "Word clouds",
      "Q&A sessions"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_education_study_habits_poll_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "education",
    "pollType": "poll",
    "name": "Study Habits Poll",
    "question": "When do you usually study?",
    "questions": [
      {
        "question": "When do you usually study?",
        "options": [
          "Morning",
          "Afternoon",
          "Evening",
          "Late night"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Morning",
      "Afternoon",
      "Evening",
      "Late night"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_education_support_needs_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "education",
    "pollType": "qa",
    "name": "Support Needs",
    "question": "What support would help you succeed this week?",
    "questions": [
      {
        "question": "What support would help you succeed this week?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_education_tutor_request_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "education",
    "pollType": "qa",
    "name": "Tutor Request",
    "question": "What topic do you need tutoring for?",
    "questions": [
      {
        "question": "What topic do you need tutoring for?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_education_goal_setting_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "education",
    "pollType": "wordCloud",
    "name": "Goal Setting",
    "question": "One word for your academic goal this month.",
    "questions": [
      {
        "question": "One word for your academic goal this month.",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_education_student_mood_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "education",
    "pollType": "poll",
    "name": "Student Mood",
    "question": "How are you feeling today?",
    "questions": [
      {
        "question": "How are you feeling today?",
        "options": [
          "Energized",
          "Satisfied",
          "So-so",
          "Exhausted"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Energized",
      "Satisfied",
      "So-so",
      "Exhausted"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_education_stress_check_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "education",
    "pollType": "wordCloud",
    "name": "Stress Check",
    "question": "One word describing your stress level today.",
    "questions": [
      {
        "question": "One word describing your stress level today.",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_education_support_services_ranking_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "education",
    "pollType": "ranking",
    "name": "Support Services Ranking",
    "question": "Rank the support services you value most.",
    "questions": [
      {
        "question": "Rank the support services you value most.",
        "options": [
          "Counseling",
          "Tutoring",
          "Career services",
          "Health services"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Counseling",
      "Tutoring",
      "Career services",
      "Health services"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_education_learning_confidence_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "after"
    ],
    "category": "education",
    "pollType": "poll",
    "name": "Learning Confidence",
    "question": "How confident are you with today's lesson?",
    "questions": [
      {
        "question": "How confident are you with today's lesson?",
        "options": [
          "Very confident",
          "Somewhat confident",
          "Need more practice",
          "Not confident"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Very confident",
      "Somewhat confident",
      "Need more practice",
      "Not confident"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_education_topic_review_check_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "education",
    "pollType": "poll",
    "name": "Topic Review Check",
    "question": "Which topic should we review next?",
    "questions": [
      {
        "question": "Which topic should we review next?",
        "options": [
          "Topic A",
          "Topic B",
          "Topic C",
          "Topic D"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Topic A",
      "Topic B",
      "Topic C",
      "Topic D"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_education_learning_mood_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "education",
    "pollType": "wordCloud",
    "name": "Learning Mood",
    "question": "One word to describe how you feel about this class.",
    "questions": [
      {
        "question": "One word to describe how you feel about this class.",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_education_subject_quiz_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "education",
    "pollType": "poll",
    "name": "Subject Quiz",
    "question": "Who wrote 'The Odyssey'?",
    "questions": [
      {
        "question": "Who wrote 'The Odyssey'?",
        "options": [
          "Plato",
          "Homer",
          "Aristotle",
          "Socrates"
        ],
        "correctAnswer": "Homer"
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Plato",
      "Homer",
      "Aristotle",
      "Socrates"
    ],
    "correctAnswer": "Homer"
  },
  {
    "id": "tpl_live_education_math_quick_check_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "education",
    "pollType": "poll",
    "name": "Math Quick Check",
    "question": "What is the next number in the sequence: 2 4 8 16?",
    "questions": [
      {
        "question": "What is the next number in the sequence: 2 4 8 16?",
        "options": [
          "24",
          "28",
          "32",
          "64"
        ],
        "correctAnswer": "32"
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "24",
      "28",
      "32",
      "64"
    ],
    "correctAnswer": "32"
  },
  {
    "id": "tpl_before_education_study_priorities_v1",
    "version": 1,
    "timingIntents": [
      "before",
      "anytime"
    ],
    "category": "education",
    "pollType": "ranking",
    "name": "Study Priorities",
    "question": "Rank which topics you want more help with.",
    "questions": [
      {
        "question": "Rank which topics you want more help with.",
        "options": [
          "Topic A",
          "Topic B",
          "Topic C",
          "Topic D"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Topic A",
      "Topic B",
      "Topic C",
      "Topic D"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_before_education_class_activity_preference_v1",
    "version": 1,
    "timingIntents": [
      "before"
    ],
    "category": "education",
    "pollType": "ranking",
    "name": "Class Activity Preference",
    "question": "Rank the types of classroom activities you prefer.",
    "questions": [
      {
        "question": "Rank the types of classroom activities you prefer.",
        "options": [
          "Group work",
          "Lectures",
          "Discussions",
          "Hands-on"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Group work",
      "Lectures",
      "Discussions",
      "Hands-on"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_education_homework_question_box_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "education",
    "pollType": "qa",
    "name": "Homework Question Box",
    "question": "What question do you have about the homework?",
    "questions": [
      {
        "question": "What question do you have about the homework?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_after_education_lesson_reflection_v1",
    "version": 1,
    "timingIntents": [
      "after"
    ],
    "category": "education",
    "pollType": "qa",
    "name": "Lesson Reflection",
    "question": "What part of today's lesson was most helpful?",
    "questions": [
      {
        "question": "What part of today's lesson was most helpful?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "MULTIPLE_QUESTION",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_after_education_lesson_summary_word_v1",
    "version": 1,
    "timingIntents": [
      "after"
    ],
    "category": "education",
    "pollType": "wordCloud",
    "name": "Lesson Summary Word",
    "question": "Describe today's lesson in one word.",
    "questions": [
      {
        "question": "Describe today's lesson in one word.",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_education_identify_knowledge_gap_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "education",
    "pollType": "qa",
    "name": "Identify Knowledge Gap",
    "question": "Which topic should we review before the exam?",
    "questions": [
      {
        "question": "Which topic should we review before the exam?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_education_collect_feedback_on_lectures_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "education",
    "pollType": "poll",
    "name": "Collect Feedback on Lectures",
    "question": "How would you rate this lecture?",
    "questions": [
      {
        "question": "How would you rate this lecture?",
        "options": [
          "I love it",
          "Pretty good",
          "It was okay",
          "Not for me"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "I love it",
      "Pretty good",
      "It was okay",
      "Not for me"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_community_culture_culture_identity_v1",
    "version": 1,
    "timingIntents": [
      "live",
      "anytime"
    ],
    "category": "community_culture",
    "pollType": "wordCloud",
    "name": "Culture Identity",
    "question": "What word describes our culture?",
    "questions": [
      {
        "question": "What word describes our culture?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_community_culture_team_spirit_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "community_culture",
    "pollType": "wordCloud",
    "name": "Team Spirit",
    "question": "What's one word that reflects our group spirit?",
    "questions": [
      {
        "question": "What's one word that reflects our group spirit?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "WORD_CLOUD",
    "responseType": "Word Cloud",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_community_culture_team_quizz_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "community_culture",
    "pollType": "poll",
    "name": "Team Quizz",
    "question": "How many members joined this quarter?",
    "questions": [
      {
        "question": "How many members joined this quarter?",
        "options": [
          "10",
          "25",
          "50",
          "1000"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "10",
      "25",
      "50",
      "1000"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_live_community_culture_org_quizz_v1",
    "version": 1,
    "timingIntents": [
      "live"
    ],
    "category": "community_culture",
    "pollType": "poll",
    "name": "Org Quizz",
    "question": "How many offices do we have?",
    "questions": [
      {
        "question": "How many offices do we have?",
        "options": [
          "3",
          "5",
          "8",
          "10"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "3",
      "5",
      "8",
      "10"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_community_culture_culture_values_poll_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "community_culture",
    "pollType": "poll",
    "name": "Culture Values Poll",
    "question": "Which value resonates with you the most?",
    "questions": [
      {
        "question": "Which value resonates with you the most?",
        "options": [
          "Innovation",
          "Collaboration",
          "Integrity",
          "Excellence"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Innovation",
      "Collaboration",
      "Integrity",
      "Excellence"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_community_culture_community_focus_poll_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "community_culture",
    "pollType": "poll",
    "name": "Community Focus Poll",
    "question": "What should our community focus on next?",
    "questions": [
      {
        "question": "What should our community focus on next?",
        "options": [
          "Events",
          "Resources",
          "Networking",
          "Education"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Multiple Choice",
    "options": [
      "Events",
      "Resources",
      "Networking",
      "Education"
    ],
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_community_culture_community_input_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "community_culture",
    "pollType": "qa",
    "name": "Community Input",
    "question": "What community initiative would you like to see?",
    "questions": [
      {
        "question": "What community initiative would you like to see?",
        "options": null,
        "correctAnswer": ""
      }
    ],
    "engagementType": "LIVE_ENGAGEMENT",
    "responseType": "Open Ended",
    "options": null,
    "correctAnswer": ""
  },
  {
    "id": "tpl_anytime_community_culture_community_goals_v1",
    "version": 1,
    "timingIntents": [
      "anytime"
    ],
    "category": "community_culture",
    "pollType": "ranking",
    "name": "Community Goals",
    "question": "Rank our community goals for this year.",
    "questions": [
      {
        "question": "Rank our community goals for this year.",
        "options": [
          "Engagement",
          "Growth",
          "Quality",
          "Diversity"
        ],
        "correctAnswer": ""
      }
    ],
    "engagementType": "RANKING_POLL",
    "responseType": "Ranking",
    "options": [
      "Engagement",
      "Growth",
      "Quality",
      "Diversity"
    ],
    "correctAnswer": ""
  },
  ...TRIVIA_TEMPLATES
];
