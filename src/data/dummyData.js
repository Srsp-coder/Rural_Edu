// ==========================================================================
// VidyaSetu Dummy Data Fixtures for Offline AI Tutor
// Curriculum, Quizzes, Student Profiles, Badges & AI Mock Knowledge
// ==========================================================================

export const INITIAL_STUDENT_PROFILES = [
  {
    id: 'student_1',
    name: 'Aarav Sharma',
    avatar: '👨‍🎓',
    grade: 'Class 5',
    school: 'Rampur Primary School',
    village: 'Rampur, Dist. Satna',
    points: 480,
    streakDays: 5,
    completedLessons: 12,
    quizzesTaken: 8,
    averageQuizScore: 88,
    badges: [
      { id: 'b1', name: 'Offline Explorer', icon: '📡', desc: 'Studied without internet for 3 days' },
      { id: 'b2', name: 'Math Star', icon: '⭐', desc: 'Scored 100% in Fractions Quiz' },
      { id: 'b3', name: 'AI Scholar', icon: '🤖', desc: 'Asked 15 questions to Vidya AI' }
    ]
  },
  {
    id: 'student_2',
    name: 'Priya Patel',
    avatar: '👩‍🎓',
    grade: 'Class 6',
    school: 'Govt Middle School, Anand',
    village: 'Kheda Village',
    points: 620,
    streakDays: 9,
    completedLessons: 18,
    quizzesTaken: 12,
    averageQuizScore: 92,
    badges: [
      { id: 'b1', name: 'Offline Explorer', icon: '📡', desc: 'Studied without internet for 3 days' },
      { id: 'b4', name: 'Science Genius', icon: '🔬', desc: 'Mastered Photosynthesis topic' },
      { id: 'b5', name: 'Streak Master', icon: '🔥', desc: '7 Day continuous study streak' }
    ]
  }
];

export const SUBJECTS_DATA = [
  {
    id: 'math',
    title: 'Mathematics',
    icon: '📐',
    color: 'var(--primary)',
    bgColor: 'var(--primary-light)',
    chaptersCount: 6,
    completedPercentage: 75,
    description: 'Fractions, Decimals, Basic Geometry & Practical Problem Solving',
    lessons: [
      {
        id: 'math_101',
        title: 'Understanding Fractions & Equal Parts',
        duration: '10 mins',
        downloaded: true,
        summary: 'A fraction represents a part of a whole. Learn how to divide pizzas, land, and numbers into equal shares.',
        content: `
### What is a Fraction?
A **fraction** represents a numerical value that is a part of a whole object or set.

When you divide a whole roti or pizza into 4 equal slices and eat 1 slice, you have eaten **1/4 (one-fourth)** of the roti.

#### Key Terms:
- **Numerator (Top Number)**: Shows how many parts you have. (e.g., 1)
- **Denominator (Bottom Number)**: Shows total equal parts in the whole. (e.g., 4)

#### Real World Example:
If a farmer has 1 acre of land and divides it equally among 2 children, each child gets **1/2 (half)** an acre.
        `,
        audioText: 'A fraction represents a part of a whole. The top number is the numerator and bottom number is the denominator.',
        keyPoints: [
          'Numerator = Parts you take',
          'Denominator = Total equal parts',
          '1/2 is greater than 1/4'
        ]
      },
      {
        id: 'math_102',
        title: 'Perimeter & Area of Shapes',
        duration: '15 mins',
        downloaded: true,
        summary: 'Calculate boundary lengths and surface area of fields and rectangular plots.',
        content: `
### Perimeter vs. Area
Understanding boundary and surface calculation for farmland and rooms.

#### 1. Perimeter (Boundary Length)
Perimeter is the total distance around the outside of a 2D shape.
- **Formula for Rectangle**: Perimeter = 2 × (Length + Width)

#### 2. Area (Space Inside)
Area measures the total surface enclosed inside a boundary.
- **Formula for Rectangle**: Area = Length × Width
        `,
        audioText: 'Perimeter is the total boundary distance around a shape. Area is the space enclosed inside it.',
        keyPoints: [
          'Perimeter = Sum of all outer sides',
          'Area = Length times Width'
        ]
      }
    ]
  },
  {
    id: 'science',
    title: 'Science & Nature',
    icon: '🌱',
    color: 'var(--accent-green)',
    bgColor: 'var(--accent-green-light)',
    chaptersCount: 5,
    completedPercentage: 60,
    description: 'Photosynthesis, Water Cycle, Solar System & Human Physiology',
    lessons: [
      {
        id: 'sci_101',
        title: 'How Plants Prepare Food (Photosynthesis)',
        duration: '12 mins',
        downloaded: true,
        summary: 'Plants are autotrophs that manufacture food using sunlight, water, and carbon dioxide.',
        content: `
### What is Photosynthesis?
**Photosynthesis** is the chemical process by which green plants make their own food using sunlight, chlorophyll, water, and carbon dioxide.

#### Ingredients Required:
1. **Sunlight**: Energy source from the sun.
2. **Chlorophyll**: Green pigment present in leaves that captures light energy.
3. **Water (H₂O)**: Absorbed from the soil by roots.
4. **Carbon Dioxide (CO₂)**: Absorbed from surrounding air through tiny leaf pores called *stomata*.

#### Oxygen Release:
During this process, plants release oxygen gas (O₂) into the air, which human beings and animals breathe!
        `,
        audioText: 'Photosynthesis is how green plants make food using sunlight, water, chlorophyll, and carbon dioxide.',
        keyPoints: [
          'Chlorophyll is the green pigment in leaves',
          'Plants absorb Carbon Dioxide and release Oxygen',
          'Sunlight provides the energy'
        ]
      },
      {
        id: 'sci_102',
        title: 'The Water Cycle & Conservation',
        duration: '14 mins',
        downloaded: true,
        summary: 'Evaporation, Condensation, Precipitation, and Groundwater Recharge in rural ecosystems.',
        content: `
### The Continuous Water Cycle
Water moves constantly between Earth's surface and the atmosphere in 4 main steps:

1. **Evaporation**: Sun heats river & lake water, turning it into invisible water vapour gas.
2. **Condensation**: Vapour cools high in the sky to form clouds.
3. **Precipitation**: Clouds become heavy and rain falls down.
4. **Collection & Recharge**: Rain fills ponds, rivers, and percolates into underground aquifers.
        `,
        audioText: 'The water cycle consists of Evaporation, Condensation, Precipitation, and Collection.',
        keyPoints: [
          'Sun rays drive evaporation',
          'Rainwater harvesting recharges groundwater wells'
        ]
      }
    ]
  },
  {
    id: 'english',
    title: 'English & Speaking',
    icon: '🗣️',
    color: 'var(--secondary)',
    bgColor: 'var(--secondary-light)',
    chaptersCount: 4,
    completedPercentage: 40,
    description: 'Daily Communication, Simple Tenses, Vocabulary & Reading Comprehension',
    lessons: [
      {
        id: 'eng_101',
        title: 'Everyday Greetings & Introductions',
        duration: '8 mins',
        downloaded: true,
        summary: 'Learn how to confidently introduce yourself, greet elders, teachers, and friends in English.',
        content: `
### Introducing Yourself
Practice speaking these key sentences aloud:

- **Greeting**: "Good morning, Teacher!" / "Hello, my name is Aarav."
- **Asking how someone is**: "How are you today?"
- **Stating your age and class**: "I am 10 years old and I study in Class 5."
- **Sharing hobbies**: "My favourite subject is Mathematics and I love playing kabaddi."
        `,
        audioText: 'Good morning. My name is Aarav. I am ten years old and I study in Class five.',
        keyPoints: [
          'Use "Good Morning" before noon',
          'Say "Nice to meet you" after introductions'
        ]
      }
    ]
  },
  {
    id: 'social',
    title: 'Social Studies',
    icon: '🌍',
    color: 'var(--accent-amber)',
    bgColor: 'var(--accent-amber-light)',
    chaptersCount: 5,
    completedPercentage: 50,
    description: 'Indian Geography, Panchayati Raj System, History & Rights',
    lessons: [
      {
        id: 'soc_101',
        title: 'The Gram Panchayat & Village Governance',
        duration: '15 mins',
        downloaded: true,
        summary: 'How local village councils work, Sarpanch responsibilities, and civic development.',
        content: `
### What is a Gram Panchayat?
In rural India, the **Gram Panchayat** is the fundamental local self-government body at the village level.

#### Key Functions:
1. **Clean Water Supply**: Maintenance of village tube wells, handpumps, and tanks.
2. **Local Schools & Healthcare**: Assisting primary school facilities and health centers.
3. **Roads & Sanitation**: Building street lights, village roads, and drainage channels.
        `,
        audioText: 'Gram Panchayat is the local village self government led by the Sarpanch.',
        keyPoints: [
          'Gram Sabha consists of all adult village voters',
          'Sarpanch heads the Gram Panchayat'
        ]
      }
    ]
  },
  {
    id: 'tech',
    title: 'Digital Literacy',
    icon: '💻',
    color: 'var(--accent-purple)',
    bgColor: 'var(--accent-purple-light)',
    chaptersCount: 3,
    completedPercentage: 30,
    description: 'Basic Computer Parts, Typing Skills, Safe Smartphone & Internet Usage',
    lessons: [
      {
        id: 'tech_101',
        title: 'Parts of a Computer & Mobile Smartphone',
        duration: '10 mins',
        downloaded: true,
        summary: 'Identify Input devices (Keyboard, Mouse, Mic) and Output devices (Screen, Speaker, Printer).',
        content: `
### Input vs Output Devices

#### Input Devices (Entering Information):
- **Keyboard / Touchscreen**: Typing letters and numbers.
- **Mouse / Touchpad**: Pointing and selecting icons.
- **Microphone**: Recording voice input for offline AI.

#### Output Devices (Showing Results):
- **Display Screen / Monitor**: Displays text, pictures, and videos.
- **Speakers**: Emits audio explanations and voice responses.
        `,
        audioText: 'Input devices like keyboard enter data. Output devices like screen display results.',
        keyPoints: [
          'Keyboard and Mouse are Input devices',
          'Screen and Speaker are Output devices'
        ]
      }
    ]
  }
];

export const MOCK_QUIZZES = [
  {
    id: 'quiz_math_1',
    subjectId: 'math',
    title: 'Fractions & Shapes Master Quiz',
    totalQuestions: 3,
    timeMinutes: 5,
    questions: [
      {
        id: 'q1',
        text: 'If a chapati is divided into 4 equal pieces and you take 3 pieces, what fraction did you get?',
        options: ['1/4', '3/4', '4/3', '2/4'],
        correctIndex: 1,
        explanation: '3 pieces out of 4 total equal pieces equals 3/4 (three-fourths).'
      },
      {
        id: 'q2',
        text: 'What is the perimeter of a rectangular farm field with length 10 meters and width 5 meters?',
        options: ['15 meters', '50 meters', '30 meters', '25 meters'],
        correctIndex: 2,
        explanation: 'Perimeter = 2 × (Length + Width) = 2 × (10 + 5) = 2 × 15 = 30 meters.'
      },
      {
        id: 'q3',
        text: 'Which fraction is equal to 1/2?',
        options: ['2/4', '1/3', '3/5', '4/10'],
        correctIndex: 0,
        explanation: '2/4 simplifies to 1/2 when both top and bottom are divided by 2.'
      }
    ]
  },
  {
    id: 'quiz_sci_1',
    subjectId: 'science',
    title: 'Photosynthesis & Plant Science Quiz',
    totalQuestions: 3,
    timeMinutes: 5,
    questions: [
      {
        id: 'q1',
        text: 'Which green pigment in plant leaves absorbs energy from sunlight?',
        options: ['Stomata', 'Chlorophyll', 'Oxygen', 'Glucose'],
        correctIndex: 1,
        explanation: 'Chlorophyll is the green pigment in leaves that traps solar light energy.'
      },
      {
        id: 'q2',
        text: 'Which gas do plants release into the air during photosynthesis?',
        options: ['Carbon Dioxide', 'Nitrogen', 'Oxygen', 'Methane'],
        correctIndex: 2,
        explanation: 'Plants absorb Carbon Dioxide and release clean Oxygen gas for us to breathe.'
      },
      {
        id: 'q3',
        text: 'What are the tiny breathing pores on the underside of plant leaves called?',
        options: ['Stomata', 'Roots', 'Veins', 'Petals'],
        correctIndex: 0,
        explanation: 'Stomata are tiny microscopic pores through which gases enter and exit leaves.'
      }
    ]
  }
];

export const MOCK_AI_PROMPTS = [
  "Explain photosynthesis in simple Hindi/English with an example.",
  "How do I add two fractions with different denominators?",
  "What is the difference between perimeter and area?",
  "Tell me a fun science fact about rain and clouds!"
];

export const MOCK_AI_KNOWLEDGE_BASE = {
  "photosynthesis": "Photosynthesis is how plants make food using sunlight, water, and carbon dioxide. Green leaves use a pigment called chlorophyll like a solar panel!",
  "photon": "A **photon** is a tiny packet or particle of light energy! Sunbeams reaching Earth are made of moving photons that carry light and heat energy.",
  "atom": "An **atom** is the fundamental microscopic building block of all matter in the universe. Everything around us—air, water, rocks, and trees—is composed of atoms!",
  "gravity": "**Gravity** is the invisible pulling force exerted by Earth that draws objects downward toward its center. It is why apples fall from trees and why planets orbit stars!",
  "energy": "**Energy** is the ability to do work! It exists in forms such as solar energy, electrical energy, heat energy, and chemical energy stored in food.",
  "magnet": "A **magnet** is a material that produces a magnetic field, attracting iron and steel. Every magnet has a North Pole and a South Pole!",
  "water cycle": "The **water cycle** moves water through 4 main stages: Evaporation (sun heats water), Condensation (clouds form), Precipitation (rain falls), and Collection (groundwater recharges).",
  "fraction": "A **fraction** represents equal parts of a whole. For example, half a glass of milk is 1/2. The top number (numerator) is what you have; the bottom (denominator) is total equal parts.",
  "perimeter": "**Perimeter** is the total boundary distance around a shape. Just add all outer side lengths together! (e.g. 2 × [Length + Width] for a field).",
  "area": "**Area** measures the surface space inside a shape. For a rectangular farm plot, Area = Length × Width.",
  "triangle": "A **triangle** is a 3-sided shape. The sum of all three internal angles inside any triangle is always 180 degrees!",
  "solar system": "Our **solar system** consists of the Sun at the center and 8 orbiting planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune.",
  "cell": "A **cell** is the basic living unit of all plants and animals. Your body contains trillions of microscopic cells working together!",
  "h2o": "**H₂O** is the chemical formula for water—composed of 2 Hydrogen atoms bonded to 1 Oxygen atom.",
  "panchayat": "The **Gram Panchayat** is the local village self-government team led by the Sarpanch. They manage drinking water, village lighting, roads, and local schools.",
  "computer": "A **computer** processes inputs (from keyboard, touchscreen, or mic), computes data in the CPU, and displays outputs on a screen or speaker.",
  "grammar": "**Grammar** provides the rules of language, helping us combine words, tenses, and punctuation to build complete, clear sentences.",
  "verb": "A **verb** is an action word in a sentence (like *run*, *study*, *write*, or *learn*) that expresses what a subject is doing.",
  "noun": "A **noun** is a naming word for a person, place, animal, or object (such as *Aarav*, *Rampur*, *school*, or *book*)."
};

