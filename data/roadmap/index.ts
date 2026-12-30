import type { RoadmapDay, RoadmapPhase, SubjectId } from '@/types';

const PHASE_NAMES: Record<RoadmapPhase, string> = {
  1: 'Foundation (Days 1–30)',
  2: 'Concept Building (Days 31–60)',
  3: 'Exam Intensive (Days 61–90)',
  4: 'Final Selection Preparation (Days 91–120)',
};

const PHASE_TOPICS: Record<RoadmapPhase, { math: string[]; phy: string[]; chem: string[]; eng: string[]; gk: string[]; mar: string[] }> = {
  1: {
    math: ['Number Systems & Algebra', 'Quadratic Equations', 'Trigonometry Basics', 'Linear & Coordinate Geometry', 'Percentage & Ratios'],
    phy: ['Units & Measurements', '1D & 2D Motion', 'Laws of Motion & Friction', 'Work, Energy & Power', 'Gravitation'],
    chem: ['Atomic Structure', 'Periodic Table Trends', 'Chemical Bonding', 'Mole Concept', 'Acids, Bases & Salts'],
    eng: ['Tenses & Subject-Verb Agreement', 'Articles & Prepositions', 'Core Vocabulary Roots', 'Error Detection Drills', 'Idioms & Phrases'],
    gk: ['Indian Geography & Coastline', 'Major Indian Ports', 'Number Series & Coding', 'Direction Sense', 'Indian Polity Basics'],
    mar: ['What is Merchant Navy?', 'Types of Ships', 'Deck vs Engine Dept', 'Bow/Stern/Port/Starboard', 'Major Oceans & Seas'],
  },
  2: {
    math: ['Advanced Trigonometry', 'Matrices & Determinants', 'Sequences & Series', 'Permutation & Combination', 'Probability'],
    phy: ['Properties of Matter & Buoyancy', 'Thermodynamics', 'Oscillations & Waves', 'Ray & Wave Optics', 'Electricity & Circuits'],
    chem: ['Gas Laws & Physical Chemistry', 'Redox & Electrochemistry', 'Organic Hydrocarbons', 'Functional Groups', 'Corrosion & Marine Fuels'],
    eng: ['Reading Comprehension', 'Cloze Tests', 'Para Jumbles', 'Sentence Improvement', 'Synonyms & Antonyms'],
    gk: ['Indian History Overview', 'Basic Economics', 'Blood Relations', 'Data Interpretation', 'Clock & Calendar Reasoning'],
    mar: ['Major Straits & Chokepoints', 'Suez & Panama Canals', 'IMO, SOLAS & MARPOL', 'STCW & COLREG Basics', 'Global Shipping Routes'],
  },
  3: {
    math: ['Calculus: Limits & Derivatives', 'Integration Essentials', 'Mensuration & 3D Geometry', 'Time, Speed & Distance', 'Weak-Topic Math Intensive'],
    phy: ['Magnetism & EMI', 'Modern Physics & Radioactivity', 'RADAR & Echo-Sounder Numericals', 'Mixed Physics Speed Drills', 'Weak-Topic Physics Recovery'],
    chem: ['High-Yield Chemistry Formulas', 'NCERT Reaction Recap', 'Physical Chem Numericals', 'Organic Naming Marathon', 'Mixed Chemistry Quiz'],
    eng: ['Timed RC Passages', 'High-Frequency Error Patterns', 'Maritime & Formal Vocab', 'Full English Sectional', 'Company Verbal Pattern'],
    gk: ['Maritime Current Affairs', 'Logical Puzzle Marathon', 'Company Aptitude Patterns', 'Synergy-Style Reasoning', 'Full GK/Reasoning Sectional'],
    mar: ['MLC 2006, ISM & ISPS Code', 'DG Shipping & IMU Rules', 'Ship Stability & Plimsoll Line', 'Personal Interview Prep', 'Technical Interview Prep'],
  },
  4: {
    math: ['Full-Syllabus Math Revision', 'Formula Speed Recall', 'Mistake Notebook Math', 'Difficult Question Sets', 'Final Math Confidence Drill'],
    phy: ['Full-Syllabus Physics Revision', 'Technical Interview Physics', 'Buoyancy & Optics Recap', 'Mistake Notebook Physics', 'Final Physics Polish'],
    chem: ['Quick Formula & Trend Sweep', 'Chemistry Mistake Cleanup', 'Mixed High-Yield Test', 'Gas/Fuel Concepts Recap', 'Light Revision'],
    eng: ['Timed Verbal Simulation', 'Grammar Final Sweep', 'Spoken Interview Fluency', 'Vocabulary Flashcards', 'Final English Check'],
    gk: ['Current Affairs Final Sweep', 'Indian & World Ports Quiz', 'Mental Aptitude Warmup', 'Company Awareness Recap', 'Final GK Polish'],
    mar: ['Synergy Marine Mock Interview', 'Anglo-Eastern/GE Mock Interview', 'Situational Ethics Drills', 'DG Medical & Docs Audit', 'Final Calm Readiness'],
  },
};

export function generate120DayRoadmap(): RoadmapDay[] {
  const days: RoadmapDay[] = [];

  for (let day = 1; day <= 120; day++) {
    const week = Math.ceil(day / 7);
    const phase: RoadmapPhase =
      day <= 30 ? 1 : day <= 60 ? 2 : day <= 90 ? 3 : 4;
    const topics = PHASE_TOPICS[phase];
    const idx = (day - 1) % 5;
    const isMockDay = day % 7 === 0;
    const isRevisionDay = day % 7 === 6;

    const focusSubjects: SubjectId[] =
      day % 2 === 1
        ? ['mathematics', 'physics', 'english', 'maritime']
        : ['mathematics', 'chemistry', 'gk_reasoning', 'maritime'];

    const tasks = isMockDay
      ? [
          {
            id: `d${day}-t1`,
            title: phase >= 3 ? `Full-Length CBT Mock Test (Week ${week})` : `Weekly Sectional Mock Assessment (Week ${week})`,
            subject: 'mock' as const,
            durationMinutes: phase >= 3 ? 180 : 60,
            completed: false,
            type: 'mock' as const,
          },
          {
            id: `d${day}-t2`,
            title: 'Post-Mock Mistake Analysis & Weakness Log',
            subject: 'revision' as const,
            durationMinutes: 45,
            completed: false,
            type: 'revision' as const,
          },
          {
            id: `d${day}-t3`,
            title: `Update Weekly Strategy & Maritime Briefing`,
            subject: 'maritime' as const,
            durationMinutes: 25,
            completed: false,
            type: 'maritime' as const,
          },
        ]
      : isRevisionDay
      ? [
          {
            id: `d${day}-t1`,
            title: `Spaced Repetition: Math & Physics Formulas (Week ${week})`,
            subject: 'revision' as const,
            durationMinutes: 60,
            completed: false,
            type: 'revision' as const,
          },
          {
            id: `d${day}-t2`,
            title: 'Retake Unresolved Mistake Notebook Questions',
            subject: 'mathematics' as const,
            durationMinutes: 45,
            completed: false,
            type: 'practice' as const,
          },
          {
            id: `d${day}-t3`,
            title: 'Maritime Geography & Terminology Flashcards',
            subject: 'maritime' as const,
            durationMinutes: 30,
            completed: false,
            type: 'maritime' as const,
          },
          {
            id: `d${day}-t4`,
            title: phase >= 2 ? 'AI Mock Interview Practice (1 Session)' : 'Read Interview Basics & Company Profile',
            subject: 'interview' as const,
            durationMinutes: 25,
            completed: false,
            type: 'interview' as const,
          },
        ]
      : [
          {
            id: `d${day}-t1`,
            title: `Math: ${topics.math[idx]} (Concept + 25 MCQs)`,
            subject: 'mathematics' as const,
            durationMinutes: 60,
            completed: false,
            type: 'study' as const,
          },
          {
            id: `d${day}-t2`,
            title:
              day % 2 === 1
                ? `Physics: ${topics.phy[idx]} (Notes + Drills)`
                : `Chemistry: ${topics.chem[idx]} (Notes + Drills)`,
            subject: (day % 2 === 1 ? 'physics' : 'chemistry') as SubjectId,
            durationMinutes: 55,
            completed: false,
            type: 'study' as const,
          },
          {
            id: `d${day}-t3`,
            title:
              day % 2 === 1
                ? `English: ${topics.eng[idx]}`
                : `GK & Reasoning: ${topics.gk[idx]}`,
            subject: (day % 2 === 1 ? 'english' : 'gk_reasoning') as SubjectId,
            durationMinutes: 35,
            completed: false,
            type: 'practice' as const,
          },
          {
            id: `d${day}-t4`,
            title: `Maritime: ${topics.mar[idx]}`,
            subject: 'maritime' as const,
            durationMinutes: 25,
            completed: false,
            type: 'maritime' as const,
          },
          {
            id: `d${day}-t5`,
            title: phase === 4 ? 'Spoken Interview + Documents Check' : 'Evening Mistake Review & Flashcards',
            subject: phase === 4 ? ('interview' as const) : ('revision' as const),
            durationMinutes: 25,
            completed: false,
            type: phase === 4 ? ('interview' as const) : ('revision' as const),
          },
        ];

    const milestone =
      day === 30
        ? 'Phase 1 Complete — Foundation Diagnostic'
        : day === 60
        ? 'Phase 2 Complete — Mid-Program Readiness Check'
        : day === 90
        ? 'Phase 3 Complete — Full CBT Readiness Gate'
        : day === 120
        ? 'Mission Complete — IMU CET & DNS Sponsorship Ready'
        : undefined;

    days.push({
      day,
      week,
      phase,
      phaseName: PHASE_NAMES[phase],
      title: isMockDay
        ? `Week ${week} Mock & Debrief`
        : isRevisionDay
        ? `Week ${week} Revision & Recovery`
        : day % 2 === 1
        ? `${topics.math[idx]} + ${topics.phy[idx]}`
        : `${topics.math[idx]} + ${topics.chem[idx]}`,
      focusSubjects,
      tasks,
      isMockDay,
      isRevisionDay,
      milestone,
      studyHoursTarget: isMockDay ? 4.2 : 3.5,
    });
  }

  return days;
}

export const ROADMAP_120_DAYS = generate120DayRoadmap();
