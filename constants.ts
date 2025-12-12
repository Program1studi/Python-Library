import { Course, User } from "./types";

export const MOCK_USER: User = {
  name: "Alex Learner",
  email: "alex@example.com",
  completedCourses: [],
  badges: [
    { id: "b1", name: "Early Adopter", icon: "🌱", dateEarned: "2023-10-01" }
  ],
  bookmarks: []
};

export const MOCK_COURSES: Course[] = [
  {
    id: "c1",
    title: "Intro to Python Programming",
    instructor: "Python Library",
    description: "Learn the basics of Python from scratch. No prior experience needed. Open for everyone.",
    thumbnail: "https://img.youtube.com/vi/yyM351c24e8/maxresdefault.jpg",
    tags: ["Programming", "Beginner", "Python"],
    totalStudents: 1240,
    lessons: [
      { id: "l1", title: "Setup & Installation", description: "Getting Python ready on your machine.", type: 'video', youtubeId: "yyM351c24e8", completed: false }, 
      { id: "l2", title: "Variables & Data Types", description: "Understanding how to store data.", type: 'video', youtubeId: "kh4yxdid6n4", completed: false },
      { 
        id: "l1-quiz", 
        title: "Python Basics Quiz", 
        description: "Check your understanding of the first two lessons.", 
        type: 'quiz', 
        completed: false,
        questions: [
          { id: "q1", text: "What is the correct file extension for Python files?", options: [".pt", ".py", ".pyt", ".python"], correctAnswer: 1 },
          { id: "q2", text: "Which of these is NOT a valid variable name?", options: ["my_var", "myVar", "2var", "_var"], correctAnswer: 2 },
          { id: "q3", text: "How do you output text to the console?", options: ["echo()", "write()", "log()", "print()"], correctAnswer: 3 },
          { id: "q4", text: "Which symbol is used for comments?", options: ["//", "#", "/*", "--"], correctAnswer: 1 },
          { id: "q5", text: "What type is 'Hello'?", options: ["int", "bool", "string", "float"], correctAnswer: 2 }
        ]
      }
    ]
  },
  {
    id: "c2",
    title: "Sustainable Gardening 101",
    instructor: "Green Thumb Community",
    description: "Grow your own food and understand permaculture basics. Suitable for urban and rural settings.",
    thumbnail: "https://img.youtube.com/vi/Qp7_rN2OQcI/maxresdefault.jpg",
    tags: ["Nature", "Sustainability", "Hobby"],
    totalStudents: 850,
    lessons: [
      { id: "l3", title: "Soil Health", description: "Why soil matters.", type: 'video', youtubeId: "Qp7_rN2OQcI", completed: false },
      {
        id: "l3-quiz",
        title: "Gardening Basics Quiz",
        description: "Test your knowledge on soil and plants.",
        type: 'quiz',
        completed: false,
        questions: [
            { id: "g1", text: "What is the best time of day to water most plants?", options: ["Noon", "Early Morning", "Midnight"], correctAnswer: 1 },
            { id: "g2", text: "What is composting?", options: ["Burning trash", "Plastic recycling", "Decomposition of organic matter"], correctAnswer: 2 },
            { id: "g3", text: "Which of these is beneficial for the garden?", options: ["Aphids", "Ladybugs", "Slugs"], correctAnswer: 1 }
        ]
      }
    ]
  },
  {
    id: "c3",
    title: "Basic First Aid",
    instructor: "Red Cross Volunteers",
    description: "Essential life-saving skills everyone should know.",
    thumbnail: "https://img.youtube.com/vi/31H_430jWq0/maxresdefault.jpg",
    tags: ["Health", "Safety"],
    totalStudents: 3200,
    lessons: [
      { id: "l4", title: "CPR Basics", description: "How to perform CPR.", type: 'video', youtubeId: "31H_430jWq0", completed: false },
      {
        id: "l4-quiz",
        title: "First Aid Knowledge Check",
        description: "Verify your life-saving skills.",
        type: 'quiz',
        completed: false,
        questions: [
            { id: "f1", text: "What is the standard compression-to-breath ratio for CPR?", options: ["15:2", "30:2", "10:1"], correctAnswer: 1 },
            { id: "f2", text: "What is the first step when treating a minor burn?", options: ["Apply butter", "Apply ice directly", "Run cool water over it"], correctAnswer: 2 },
            { id: "f3", text: "The Heimlich maneuver is used for?", options: ["Choking", "Bleeding", "Broken bones"], correctAnswer: 0 }
        ]
      }
    ]
  },
  {
    id: "c4",
    title: "Mastering Prompt Engineering",
    instructor: "AI Community Experts",
    description: "Learn how to talk to AI models effectively. Master zero-shot, few-shot, and chain-of-thought prompting.",
    thumbnail: "https://img.youtube.com/vi/jC4v5AS4RIM/maxresdefault.jpg",
    tags: ["AI", "Tech", "Future Skills"],
    totalStudents: 5600,
    lessons: [
        { id: "l5", title: "Introduction to Prompting", description: "Basics of LLMs and how prompts work.", type: 'video', youtubeId: "jC4v5AS4RIM", completed: false },
        {
            id: "l5-quiz",
            title: "Prompting Quiz",
            description: "Test your AI communication skills.",
            type: 'quiz',
            completed: false,
            questions: [
                { id: "p1", text: "What does LLM stand for?", options: ["Large Logic Maker", "Large Language Model", "Learning Language Machine"], correctAnswer: 1 },
                { id: "p2", text: "What is a 'hallucination' in AI?", options: ["The AI dreaming", "Confident but false information", "A system crash"], correctAnswer: 1 },
                { id: "p3", text: "Which technique improves complex reasoning?", options: ["Being vague", "Chain-of-thought", "Repeating the question"], correctAnswer: 1 }
            ]
        }
    ]
  },
  {
    id: "c5",
    title: "Web Development: JavaScript & React",
    instructor: "Code Academy Contributors",
    description: "Build modern interactive websites using JavaScript and the React library.",
    thumbnail: "https://img.youtube.com/vi/W6NZfCO5SIk/maxresdefault.jpg",
    tags: ["Programming", "Web", "JavaScript"],
    totalStudents: 4100,
    lessons: [
        { id: "l6", title: "JavaScript Fundamentals", description: "Core concepts of JS.", type: 'video', youtubeId: "W6NZfCO5SIk", completed: false },
        {
            id: "l6-quiz",
            title: "JS & React Quiz",
            description: "Validate your coding knowledge.",
            type: 'quiz',
            completed: false,
            questions: [
                { id: "js1", text: "Which keyword creates a constant variable?", options: ["var", "let", "const"], correctAnswer: 2 },
                { id: "js2", text: "What is React mainly used for?", options: ["Server-side logic", "Building User Interfaces", "Database management"], correctAnswer: 1 },
                { id: "js3", text: "How do you output data to the console?", options: ["console.log()", "print()", "echo()"], correctAnswer: 0 }
            ]
        }
    ]
  },
  {
    id: "c6",
    title: "UI/UX Design Fundamentals",
    instructor: "Design Squad",
    description: "Understand the principles of User Interface and User Experience design.",
    thumbnail: "https://img.youtube.com/vi/ZwW79QDjH84/maxresdefault.jpg",
    tags: ["Design", "Creative", "UI/UX"],
    totalStudents: 2800,
    lessons: [
        { id: "l7", title: "What is UI/UX?", description: "Difference between UI and UX.", type: 'video', youtubeId: "ZwW79QDjH84", completed: false },
        {
            id: "l7-quiz",
            title: "Design Thinking Quiz",
            description: "Check your design terminology.",
            type: 'quiz',
            completed: false,
            questions: [
                { id: "ux1", text: "What does UX stand for?", options: ["User Xylophone", "Unique Xerox", "User Experience"], correctAnswer: 2 },
                { id: "ux2", text: "What is a wireframe?", options: ["A low-fidelity blueprint", "A finished visual design", "A code structure"], correctAnswer: 0 },
                { id: "ux3", text: "Which aspect focuses on visual look?", options: ["UX", "UI", "IXD"], correctAnswer: 1 }
            ]
        }
    ]
  }
];