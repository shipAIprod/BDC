const createTriviaTemplate = ({ id, name, questions }) => {
  const firstQuestion = questions[0] || {};

  return {
    id,
    version: 1,
    timingIntents: ['anytime'],
    category: 'education',
    pollType: 'poll',
    name,
    question: firstQuestion.question || '',
    questions,
    engagementType: 'TRIVIA_QUIZ',
    responseType: 'Trivia Quiz',
    options: firstQuestion.options || [],
    correctAnswer: firstQuestion.correctAnswer || ''
  };
};

export const TRIVIA_TEMPLATES = [
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_history_v1',
    name: 'History',
    questions: [
      {
        question: 'Who was the first woman to win a Nobel Prize?',
        options: ['Rosalind Franklin', 'Dorothy Hodgkin', 'Marie Curie', 'Lise Meitner'],
        correctAnswer: 'Marie Curie'
      },
      {
        question: 'In which year did the Titanic sink?',
        options: ['1912', '1915', '1920', '1925'],
        correctAnswer: '1912'
      },
      {
        question: 'Who was the first President of the United States?',
        options: ['Thomas Jefferson', 'George Washington', 'Benjamin Franklin', 'John Adams'],
        correctAnswer: 'George Washington'
      },
      {
        question: 'Which empire built the Great Wall of China?',
        options: ['Qin Dynasty', 'Han Dynasty', 'Ming Dynasty', 'Tang Dynasty'],
        correctAnswer: 'Ming Dynasty'
      },
      {
        question: 'In which year did the Berlin Wall fall?',
        options: ['1987', '1988', '1989', '1990'],
        correctAnswer: '1989'
      },
      {
        question: 'Who discovered penicillin?',
        options: ['Joseph Lister', 'Alexander Fleming', 'Paul Ehrlich', 'Louis Pasteur'],
        correctAnswer: 'Alexander Fleming'
      }
    ]
  }),
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_finance_credit_v1',
    name: 'Finance - Credit',
    questions: [
      {
        question: "You've just gotten your first credit card. Which behavior has the biggest impact on your credit score?",
        options: [
          'How often you check your credit score',
          'Paying your credit card bill on time every month',
          'How many subscription services (Netflix, Spotify, etc.) you have',
          'How many times you swipe your card in a month'
        ],
        correctAnswer: 'Paying your credit card bill on time every month'
      },
      {
        question: 'Your new card has an APR of 24%. What does that actually mean?',
        options: [
          "You'll pay 24% extra per purchase no matter what",
          "You'll pay up to 24% interest per year on any balance you don't pay off",
          'The bank takes 24% of your credit limit back each year',
          'Your credit score goes up 24 points per year automatically'
        ],
        correctAnswer: "You'll pay up to 24% interest per year on any balance you don't pay off"
      },
      {
        question: "Which statement about 'Buy Now, Pay Later' (BNPL) services is the most accurate?",
        options: [
          'They are always interest-free and risk-free',
          'They never affect your credit in any way',
          'They can lead to missed payments and fees if you overuse them',
          'They automatically improve your credit score'
        ],
        correctAnswer: 'They can lead to missed payments and fees if you overuse them'
      },
      {
        question: "What's a good starting goal for an emergency fund for someone in their 20s?",
        options: ['$50', 'One month of rent', '3-6 months of essential expenses', 'A full year of your salary'],
        correctAnswer: '3-6 months of essential expenses'
      },
      {
        question: 'If you invest $5 a day at a 7% average annual return for 10 years, roughly how much could you have?',
        options: ['About $2,000', 'About $10,000', 'About $20,000', 'About $50,000'],
        correctAnswer: 'About $10,000'
      },
      {
        question: 'You have a $20,000 student loan at 5% interest. Roughly how much interest will it add in one year if you made no payments?',
        options: ['$50', '$100', '$1,000', '$5,000'],
        correctAnswer: '$1,000'
      },
      {
        question: "Your credit card limit is $3,000, and your balance is $2,400. What's your credit utilization?",
        options: ['8%', '24%', '80%', '100%'],
        correctAnswer: '80%'
      },
      {
        question: 'Why might a high-yield savings account be better than a typical big-bank savings account?',
        options: [
          'It lets you invest in individual stocks',
          'It usually offers a higher interest rate on your savings',
          'It removes all withdrawal limits',
          "It guarantees you'll be a millionaire by 40"
        ],
        correctAnswer: 'It usually offers a higher interest rate on your savings'
      },
      {
        question: 'Which of these is a major red flag of payday lenders?',
        options: [
          'They require a checking account',
          "They advertise 'no credit check' and have extremely high effective interest (often 200%+ APR)",
          'They give you a free T-shirt',
          'They send monthly statements'
        ],
        correctAnswer: "They advertise 'no credit check' and have extremely high effective interest (often 200%+ APR)"
      },
      {
        question: 'You get a $500 tax refund. Which choice is usually best for your future self?',
        options: [
          'Spend it all on a weekend trip',
          'Put it into a savings account and never touch it',
          'Use it to pay down high-interest debt (like a 20%+ card)',
          'Keep it as cash in your wallet'
        ],
        correctAnswer: 'Use it to pay down high-interest debt (like a 20%+ card)'
      }
    ]
  }),
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_literature_v1',
    name: 'Literature',
    questions: [
      {
        question: "Who wrote 'To Kill a Mockingbird'?",
        options: ['F. Scott Fitzgerald', 'Harper Lee', 'Ernest Hemingway', 'Mark Twain'],
        correctAnswer: 'Harper Lee'
      },
      {
        question: "Which American author wrote 'The Great Gatsby'?",
        options: ['Harper Lee', 'Ernest Hemingway', 'F. Scott Fitzgerald', 'John Steinbeck'],
        correctAnswer: 'F. Scott Fitzgerald'
      },
      {
        question: "Who is the author of 'The Adventures of Huckleberry Finn'?",
        options: ['Mark Twain', 'Nathaniel Hawthorne', 'Henry David Thoreau', 'Walt Whitman'],
        correctAnswer: 'Mark Twain'
      },
      {
        question: 'Which novel by John Steinbeck follows migrant farm workers during the Great Depression?',
        options: ['The Pearl', 'East of Eden', 'The Grapes of Wrath', 'Of Mice and Men'],
        correctAnswer: 'The Grapes of Wrath'
      },
      {
        question: "What is the primary theme of Ralph Waldo Emerson's essay 'Self-Reliance'?",
        options: [
          'The importance of government authority',
          'Individual independence and nonconformity',
          'Religious devotion and faith',
          'Economic success and wealth'
        ],
        correctAnswer: 'Individual independence and nonconformity'
      }
    ]
  }),
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_general_knowledge_v1',
    name: 'General Knowledge',
    questions: [
      {
        question: 'Which university is the oldest in the United States?',
        options: ['Harvard University', 'Yale University', 'University of Pennsylvania', 'Princeton University'],
        correctAnswer: 'Harvard University'
      },
      {
        question: 'In what year did the internet become available to the general public?',
        options: ['1985', '1991', '1995', '2000'],
        correctAnswer: '1991'
      },
      {
        question: 'What is the name of the international standardized test commonly used for university admissions in the US?',
        options: ['TOEFL', 'SAT', 'IELTS', 'GRE'],
        correctAnswer: 'SAT'
      },
      {
        question: 'Who is known as the father of modern education?',
        options: ['Aristotle', 'Johann Friedrich Herbart', 'Paulo Freire', 'Horace Mann'],
        correctAnswer: 'Johann Friedrich Herbart'
      },
      {
        question: "What percentage of the world's population is currently in school?",
        options: ['15%', '25%', '35%', '45%'],
        correctAnswer: '35%'
      },
      {
        question: "What is the primary language of instruction in most of the world's universities?",
        options: ['English', 'Mandarin Chinese', 'Spanish', 'French'],
        correctAnswer: 'English'
      }
    ]
  }),
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_geography_medium_v1',
    name: 'Geography - Medium',
    questions: [
      {
        question: 'What is the capital of Brazil?',
        options: ['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'],
        correctAnswer: 'Brasília'
      },
      {
        question: 'What is the capital of Mongolia?',
        options: ['Hohhot', 'Ulaanbaatar', 'Harbin', 'Lanzhou'],
        correctAnswer: 'Ulaanbaatar'
      },
      {
        question: 'Which mountain range contains the highest peak in the world?',
        options: ['Andes', 'Rocky Mountains', 'Himalayas', 'Alps'],
        correctAnswer: 'Himalayas'
      },
      {
        question: 'Which is the longest river in the world?',
        options: ['Amazon River', 'Nile River', 'Yangtze River', 'Mississippi River'],
        correctAnswer: 'Nile River'
      },
      {
        question: 'Which country has the most time zones?',
        options: ['Russia', 'United States', 'France', 'China'],
        correctAnswer: 'France'
      }
    ]
  }),
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_geography_easy_v1',
    name: 'Geography - Easy',
    questions: [
      {
        question: 'What is the capital of France?',
        options: ['Lyon', 'Paris', 'Marseille', 'Nice'],
        correctAnswer: 'Paris'
      },
      {
        question: 'Which ocean is the largest?',
        options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'],
        correctAnswer: 'Pacific Ocean'
      },
      {
        question: 'How many continents are there?',
        options: ['5', '6', '7', '8'],
        correctAnswer: '7 continents'
      },
      {
        question: 'What is the capital of Japan?',
        options: ['Osaka', 'Tokyo', 'Kyoto', 'Hiroshima'],
        correctAnswer: 'Tokyo'
      },
      {
        question: 'Which country is home to the Sahara Desert?',
        options: ['Kenya', 'Egypt', 'Nigeria', 'Sudan'],
        correctAnswer: 'Egypt'
      }
    ]
  }),
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_spanish_easy_v1',
    name: 'Spanish - Easy',
    questions: [
      {
        question: "How do you say 'hello' in Spanish?",
        options: ['Adiós', 'Hola', 'Por favor', 'Gracias'],
        correctAnswer: 'Hola'
      },
      {
        question: "What does 'muchas gracias' mean in English?",
        options: ['Good morning', 'Thank you very much', 'How are you?', 'Excuse me'],
        correctAnswer: 'Thank you very much'
      },
      {
        question: "How do you say 'water' in Spanish?",
        options: ['Comida', 'Leche', 'Agua', 'Pan'],
        correctAnswer: 'Agua'
      },
      {
        question: "What does 'sí' mean in English?",
        options: ['No', 'Maybe', 'Yes', 'Please'],
        correctAnswer: 'Yes'
      },
      {
        question: "How do you say 'good night' in Spanish?",
        options: ['Buenos días', 'Buenas noches', 'Buenas tardes', 'Hasta luego'],
        correctAnswer: 'Buenas noches'
      },
      {
        question: "What is the Spanish word for 'book'?",
        options: ['Pluma', 'Libro', 'Papel', 'Lápiz'],
        correctAnswer: 'Libro'
      },
      {
        question: "How do you say 'I am happy' in Spanish?",
        options: ['Estoy triste', 'Soy feliz', 'Estoy feliz', 'Soy cansado'],
        correctAnswer: 'Estoy feliz'
      },
      {
        question: "What does 'por favor' mean?",
        options: ['Thank you', 'Excuse me', 'Please', "I'm sorry"],
        correctAnswer: 'Please'
      }
    ]
  }),
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_math_medium_v1',
    name: 'Math - Medium',
    questions: [
      {
        question: 'What is the sum of angles in a quadrilateral (four-sided shape)?',
        options: ['180 degrees', '270 degrees', '360 degrees', '540 degrees'],
        correctAnswer: '360 degrees'
      },
      {
        question: 'If a rectangle has a length of 8 cm and a width of 5 cm, what is its perimeter?',
        options: ['26 cm', '40 cm', '13 cm', '20 cm'],
        correctAnswer: '26 cm'
      },
      {
        question: 'What is 25% of 80?',
        options: ['15', '20', '25', '30'],
        correctAnswer: '20'
      },
      {
        question: 'If x + 7 = 15, what is the value of x?',
        options: ['6', '8', '9', '10'],
        correctAnswer: '8'
      },
      {
        question: 'What is the area of a triangle with a base of 10 cm and height of 6 cm?',
        options: ['30 cm²', '60 cm²', '16 cm²', '40 cm²'],
        correctAnswer: '30 cm²'
      },
      {
        question: 'What is 3^4 (3 to the power of 4)?',
        options: ['12', '27', '81', '64'],
        correctAnswer: '81'
      },
      {
        question: 'If you have a 20% discount on a $50 item, what is the final price?',
        options: ['$30', '$35', '$40', '$45'],
        correctAnswer: '$40'
      },
      {
        question: 'What is the average of these numbers: 12, 18, 24, 30?',
        options: ['18', '20', '21', '24'],
        correctAnswer: '21'
      }
    ]
  }),
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_math_easy_v1',
    name: 'Math - Easy',
    questions: [
      {
        question: 'What is half of 250?',
        options: ['125', '150', '100', '200'],
        correctAnswer: '125'
      },
      {
        question: 'What is 15 + 27?',
        options: ['32', '40', '42', '38'],
        correctAnswer: '42'
      },
      {
        question: 'What is 100 ÷ 4?',
        options: ['20', '25', '30', '35'],
        correctAnswer: '25'
      },
      {
        question: 'What is 10% of 100?',
        options: ['5', '10', '15', '20'],
        correctAnswer: '10'
      },
      {
        question: 'What is the value of pi rounded to two decimals?',
        options: ['3.12', '3.14', '3.16', '3.18'],
        correctAnswer: '3.14'
      }
    ]
  }),
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_credit_union_history_v1',
    name: 'Credit Union History',
    questions: [
      {
        question: 'When was the first credit union established in the United States?',
        options: ['1864', '1909', '1925', '1934'],
        correctAnswer: '1909'
      },
      {
        question: 'What was the name of the first U.S. credit union?',
        options: [
          'Federal Trust Cooperative',
          "St. Mary's Bank Credit Union",
          "People's Savings Cooperative",
          'Boston Community Credit'
        ],
        correctAnswer: "St. Mary's Bank Credit Union"
      },
      {
        question: 'In which state was the first U.S. credit union founded?',
        options: ['New York', 'Wisconsin', 'Massachusetts', 'Pennsylvania'],
        correctAnswer: 'Massachusetts'
      },
      {
        question: 'Which organization insures deposits at most federal credit unions today?',
        options: ['FDIC', 'SEC', 'NCUA', 'Federal Reserve'],
        correctAnswer: 'NCUA'
      },
      {
        question: 'Who is known as the "Father of Credit Unions" in the United States?',
        options: ['Andrew Carnegie', 'Edward Filene', 'J.P. Morgan', 'Henry Ford'],
        correctAnswer: 'Edward Filene'
      },
      {
        question: 'Credit unions were originally created to primarily serve:',
        options: [
          'Large corporations',
          'Wealthy investors',
          'Working-class individuals with limited access to banks',
          'Government agencies'
        ],
        correctAnswer: 'Working-class individuals with limited access to banks'
      }
    ]
  }),
  createTriviaTemplate({
    id: 'tpl_anytime_education_trivia_culture_and_facts_v1',
    name: 'Culture & Facts',
    questions: [
      {
        question: "From which country is the inventor of Rubik's Cube?",
        options: ['Poland', 'Hungary', 'Czechoslovakia', 'Romania'],
        correctAnswer: 'Hungary'
      },
      {
        question: 'Which country is the flattest?',
        options: ['Netherlands', 'Denmark', 'Maldives', 'Bangladesh'],
        correctAnswer: 'Maldives'
      },
      {
        question: 'How many strings does a standard violin have?',
        options: ['2', '4', '6', '8'],
        correctAnswer: '4 strings'
      },
      {
        question: 'What is the smallest country in the world by area?',
        options: ['Monaco', 'Vatican City', 'Liechtenstein', 'San Marino'],
        correctAnswer: 'Vatican City'
      },
      {
        question: 'Which Japanese art form involves paper folding?',
        options: ['Kabuki', 'Noh', 'Origami', 'Ikebana'],
        correctAnswer: 'Origami'
      },
      {
        question: 'In which country was coffee first cultivated on a large scale?',
        options: ['Brazil', 'Ethiopia', 'Colombia', 'Vietnam'],
        correctAnswer: 'Brazil'
      }
    ]
  })
];
