// Static, versioned, read-only engagement templates (no DB persistence).
// Source: Poll_Template_Library.xlsx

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
    "description": "Support Needs",
    "question": "What challenge do you need support with right now?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Knowledge Check",
    "question": "What is the purpose of Feature X?",
    "options": [
      "Option A",
      "Option B",
      "Option C",
      "Option D"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Innovation",
    "question": "What is one word that represents innovation to you?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Process Training",
    "question": "What is the first step in our workflow?",
    "options": [
      "Understand the customer\u0092s issue",
      "Propose a solution",
      "Escalate the request",
      "Follow up and close the case"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Cybersecurity Awareness",
    "question": "Which is the safest password practice?",
    "options": [
      "Use same password",
      "Write it down",
      "Use password manager",
      "Share with team"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Learning Style Poll",
    "question": "How do you prefer to learn new content?",
    "options": [
      "Video tutorials",
      "Documentation",
      "Hands-on practice",
      "Live sessions"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Vision Alignment",
    "question": "What does success look like for you?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Topic Preference",
    "question": "Please rank the following topics based on what you\u0092d like to focus on today\n(1 = highest priority, 5 = lowest priority)",
    "options": [
      "Company Vision",
      "Customer use cases",
      "Collaboration & communication",
      "Process improvements",
      "Current priorities"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Onboarding Resources",
    "question": "Rank the resources that would help new learners most.",
    "options": [
      "Documentation",
      "Video tutorials",
      "Mentorship",
      "Practice exercises"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Future Vision",
    "question": "What's one word for where you want to be next year?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Understanding Check",
    "question": "Please rate how clear this topic is to you (1 = not clear, 5 = very clear)",
    "options": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Topic Check",
    "question": "How familiar are you with the topic?",
    "options": [
      "I\u0092m an expert",
      "I have some solid background",
      "I have some basic knowledge",
      "I\u0092m totally new"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "New User Mood",
    "question": "Describe your onboarding mood in one word.",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Company History",
    "question": "What year was the company founded?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Welcome Poll",
    "question": "How familiar are you with our product/brand?",
    "options": [
      "Never used it",
      "Used it a few times",
      "Regular user",
      "Power user"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Expectation Setting",
    "question": "What do you hope to achieve in the first month?",
    "options": [
      "Learn basics",
      "Complete a project",
      "Integrate with tools",
      "Train my team"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Onboarding Expectations",
    "question": "What is your goal for this onboarding?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "New User Insight",
    "question": "What information would help you feel more prepared?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "First Week Priorities",
    "question": "Rank the items that matter most during your first week.",
    "options": [
      "Setting up account",
      "Learning features",
      "Meeting team",
      "First project"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Learning Tools",
    "question": "Rank which tools are most important to learn first.",
    "options": [
      "Dashboard",
      "Editor",
      "Analytics",
      "Settings"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "First Impression",
    "question": "What's one word describing your first impression?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Check Session Pace",
    "question": "How are you doing so far?",
    "options": [
      "Everything is clear",
      "A bit too fast",
      "We can move faster"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Participant Mood",
    "question": "How are you feeling today?",
    "options": [
      "Energized",
      "Satisfied",
      "So-so",
      "Exhausted"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Suggestion Box",
    "question": "Which topics would you like us to cover ?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Product Story",
    "question": "How do you currently use our product?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Product Reaction",
    "question": "What word comes to mind when you think of our product?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Feature Priority Ranking",
    "question": "Rank the features that matter most.",
    "options": [
      "Speed",
      "Ease of use",
      "Customization",
      "Integrations"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Tutorial Ranking",
    "question": "Rank the tutorials you find most helpful.",
    "options": [
      "Video",
      "Written",
      "Interactive",
      "Live demo"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Event Kickoff",
    "question": "What's one word you associate with today's event?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Topic Interest Poll",
    "question": "Which topic are you most interested in learning about next?",
    "options": [
      "Option A",
      "Option B",
      "Option C",
      "Option D"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Idea Submission",
    "question": "What's one idea you'd like us to explore next?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Decision Factors",
    "question": "Rank the factors that influence your decisions most.",
    "options": [
      "Price",
      "Quality",
      "Speed",
      "Support",
      "Brand"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Learning Needs",
    "question": "Rank the topics you need the most help with.",
    "options": [
      "Topic A",
      "Topic B",
      "Topic C",
      "Topic D"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Event Timing Preference",
    "question": "What time works best for an upcoming event?",
    "options": [
      "Morning",
      "Afternoon",
      "Evening",
      "Weekend"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Brand Perception",
    "question": "What word describes our brand?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Content Preference",
    "question": "What type of content would you like more of?",
    "options": [
      "Videos",
      "Articles",
      "Podcasts",
      "Webinars"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Participant Priority",
    "question": "What is your top priority this year?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Audience Challenge",
    "question": "What challenges are you currently facing?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Service Request Box",
    "question": "What is one service you'd like us to offer?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Financial Goals Word",
    "question": "Describe your financial goal in one word.",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Product Interest Ranking",
    "question": "Rank the financial products that interest you most.",
    "options": [
      "Auto loans",
      "Mortgages",
      "Credit cards",
      "Savings accounts"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Branch Service Priorities",
    "question": "Rank the improvements you'd like to see at your branch.",
    "options": [
      "Wait times",
      "Hours",
      "Services",
      "Staff"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Loan Knowledge Check",
    "question": "Which factor most impacts your loan interest rate?",
    "options": [
      "Income",
      "Credit score",
      "Employment",
      "Age"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Money Habits",
    "question": "What savings habit has helped you the most?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Workshop Request",
    "question": "What financial workshop should we host next?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Financial Literacy Word",
    "question": "One word describing financial health.",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Financial Skills Ranking",
    "question": "Rank the financial skills you want to improve.",
    "options": [
      "Budgeting",
      "Investing",
      "Saving",
      "Debt management"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Savings Goals",
    "question": "Rank your savings goals from most to least important.",
    "options": [
      "Emergency fund",
      "Retirement",
      "Vacation",
      "Major purchase"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Session Objectives",
    "question": "What are your goals for attending this session?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Workload Check",
    "question": "How's your current workload?",
    "options": [
      "Too light",
      "Just right",
      "Heavy",
      "Overwhelming"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Customer Value",
    "question": "What word matters most to you as a customer?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Support Preferences",
    "question": "Rank the support options you prefer.",
    "options": [
      "Live chat",
      "Phone",
      "Email",
      "Self-service"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Topic Prioritization",
    "question": "Which topic would you like us to discuss at the next conference?",
    "options": [
      "Topic A",
      "Topic B",
      "Topic C",
      "Topic D"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Satisfaction Poll",
    "question": "How would you rate your overall experience today?",
    "options": [
      "Excellent",
      "Good",
      "Average",
      "Needs improvement"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Improvement Feedback",
    "question": "What's one thing we could improve?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Event Takeaway",
    "question": "What was your #1 takeaway from today's session?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Reaction Word",
    "question": "What one word describes today's session?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Event Feedback",
    "question": "Rank the parts of today's event from most to least valuable.",
    "options": [
      "Keynote",
      "Breakout sessions",
      "Networking",
      "Q&A panels"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Satisfaction Poll",
    "question": "How satisfied are you with our service?",
    "options": [
      "Very satisfied",
      "Satisfied",
      "Neutral",
      "Disappointed"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Event Suggestion",
    "question": "What would you like to see at our next event?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Team Building Idea",
    "question": "Which activity would you enjoy the most?",
    "options": [
      "Team trivia",
      "Escape room",
      "Happy hour",
      "Game tournament"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Team Culture Prompt",
    "question": "What one thing helps you stay motivated?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Team Priorities",
    "question": "Rank what the team should focus on next.",
    "options": [
      "Communication",
      "Efficiency",
      "Innovation",
      "Culture"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Reflection Day",
    "question": "What was the highlight of your day?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Team Icebreaker",
    "question": "What's your go-to productivity booster?",
    "options": [
      "Coffee",
      "Music",
      "Exercise",
      "Power naps"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Mood Check",
    "question": "Describe your mood in one word.",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Team Identity",
    "question": "What word represents our team?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "General Knowledge",
    "question": "What year did the first email get sent?",
    "options": [
      "1965",
      "1971",
      "1983",
      "1990"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Engagement Formats",
    "question": "Rank the interactive formats you enjoy most.",
    "options": [
      "Polls",
      "Quizzes",
      "Word clouds",
      "Q&A sessions"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Study Habits Poll",
    "question": "When do you usually study?",
    "options": [
      "Morning",
      "Afternoon",
      "Evening",
      "Late night"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Support Needs",
    "question": "What support would help you succeed this week?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Tutor Request",
    "question": "What topic do you need tutoring for?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Goal Setting",
    "question": "One word for your academic goal this month.",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Student Mood",
    "question": "How are you feeling today?",
    "options": [
      "Energized",
      "Satisfied",
      "So-so",
      "Exhausted"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Stress Check",
    "question": "One word describing your stress level today.",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Support Services Ranking",
    "question": "Rank the support services you value most.",
    "options": [
      "Counseling",
      "Tutoring",
      "Career services",
      "Health services"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Learning Confidence",
    "question": "How confident are you with today's lesson?",
    "options": [
      "Very confident",
      "Somewhat confident",
      "Need more practice",
      "Not confident"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Topic Review Check",
    "question": "Which topic should we review next?",
    "options": [
      "Topic A",
      "Topic B",
      "Topic C",
      "Topic D"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Learning Mood",
    "question": "One word to describe how you feel about this class.",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Subject Quiz",
    "question": "Who wrote 'The Odyssey'?",
    "options": [
      "Plato",
      "Homer",
      "Aristotle",
      "Socrates"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Math Quick Check",
    "question": "What is the next number in the sequence: 2 4 8 16?",
    "options": [
      "24",
      "28",
      "32",
      "64"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Study Priorities",
    "question": "Rank which topics you want more help with.",
    "options": [
      "Topic A",
      "Topic B",
      "Topic C",
      "Topic D"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Class Activity Preference",
    "question": "Rank the types of classroom activities you prefer.",
    "options": [
      "Group work",
      "Lectures",
      "Discussions",
      "Hands-on"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Homework Question Box",
    "question": "What question do you have about the homework?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Lesson Reflection",
    "question": "What part of today's lesson was most helpful?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Lesson Summary Word",
    "question": "Describe today's lesson in one word.",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Identify Knowledge Gap",
    "question": "Which topic should we review before the exam?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Collect Feedback on Lectures",
    "question": "How would you rate this lecture?",
    "options": [
      "I love it",
      "Pretty good",
      "It was okay",
      "Not for me"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Culture Identity",
    "question": "What word describes our culture?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Team Spirit",
    "question": "What's one word that reflects our group spirit?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Team Quizz",
    "question": "How many members joined this quarter?",
    "options": [
      "10",
      "25",
      "50",
      "1000"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Org Quizz",
    "question": "How many offices do we have?",
    "options": [
      "3",
      "5",
      "8",
      "10"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Culture Values Poll",
    "question": "Which value resonates with you the most?",
    "options": [
      "Innovation",
      "Collaboration",
      "Integrity",
      "Excellence"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Community Focus Poll",
    "question": "What should our community focus on next?",
    "options": [
      "Events",
      "Resources",
      "Networking",
      "Education"
    ],
    "icon": "bolt",
    "scope": "global"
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
    "description": "Community Input",
    "question": "What community initiative would you like to see?",
    "options": null,
    "icon": "bolt",
    "scope": "global"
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
    "description": "Community Goals",
    "question": "Rank our community goals for this year.",
    "options": [
      "Engagement",
      "Growth",
      "Quality",
      "Diversity"
    ],
    "icon": "bolt",
    "scope": "global"
  },
];
