import {
  ALTERNATIVE_PLAN_TEMPLATES,
  INITIAL_PLANNER_SESSIONS,
  SAMPLE_UPLOADED_SYLLABUS,
} from '../data/mockData';

/**
 * StudyPilot AI Service Layer (Mock Prototype)
 * --------------------------------------------
 * Designed for easy drop-in replacement with a Flask + Gemini API backend.
 * Swap the mock Promise implementations below with `fetch('/api/...')` calls.
 */

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Future endpoint: POST /api/planner/regenerate
 */
export async function regenerateStudyPlan({ energyLevel, mood, currentVariant = 0 }) {
  await delay(650);

  const nextVariant = (currentVariant + 1) % 2;
  const sourceList =
    nextVariant === 0 ? INITIAL_PLANNER_SESSIONS : ALTERNATIVE_PLAN_TEMPLATES[0];

  const durationMultiplier =
    energyLevel === 'low' ? 0.75 : energyLevel === 'high' ? 1.1 : 1.0;

  const sessions = sourceList.map((session, idx) => {
    const adjustedMin = Math.max(20, Math.round((session.durationMin * durationMultiplier) / 5) * 5);
    return {
      ...session,
      id: `ses-gen-${nextVariant}-${idx + 1}`,
      durationMin: adjustedMin,
      duration: `${adjustedMin} min`,
      completed: false,
      mode:
        energyLevel === 'low' && session.mode === 'Deep Focus'
          ? 'Guided Recall'
          : session.mode,
    };
  });

  return {
    variant: nextVariant,
    sessions,
    summary: `Optimized ${sessions.length} sessions for ${energyLevel} energy (${mood}).`,
  };
}

/**
 * Future endpoint: POST /api/syllabus/analyze
 */
export async function analyzeSyllabusFile(file) {
  await delay(900);

  const rawName = typeof file === 'string' ? file : file.name;
  const fileSize =
    typeof file === 'string'
      ? SAMPLE_UPLOADED_SYLLABUS.fileSize
      : `${Math.max(0.2, file.size / (1024 * 1024)).toFixed(1)} MB`;

  const lower = rawName.toLowerCase();

  if (lower.includes('math') || lower.includes('linear')) {
    return {
      ...SAMPLE_UPLOADED_SYLLABUS,
      id: `syl-${Date.now()}`,
      fileName: rawName,
      fileSize,
      uploadedAt: 'Just now',
    };
  }

  if (lower.includes('phys') || lower.includes('electro')) {
    return {
      id: `syl-${Date.now()}`,
      fileName: rawName,
      fileSize,
      uploadedAt: 'Just now',
      courseCode: 'PHYS 204',
      courseTitle: 'Electromagnetism & Wave Optics',
      examDate: 'Dec 24 (13 days left)',
      estimatedHours: 10,
      confidence: 92,
      units: [
        {
          id: 'p1',
          title: 'Unit 1: Electrostatics & Gauss’s Law',
          weight: '30%',
          difficulty: 'Medium',
          status: 'Mastered',
          topics: ['Electric Flux', 'Gaussian Surfaces', 'Electric Potential'],
        },
        {
          id: 'p2',
          title: 'Unit 2: Magnetostatics & Faraday Induction',
          weight: '40%',
          difficulty: 'High',
          status: 'In Progress',
          topics: ['Biot-Savart Law', 'Ampère’s Law', 'Lenz’s Law & EMF'],
        },
        {
          id: 'p3',
          title: 'Unit 3: Maxwell’s Equations & Wave Optics',
          weight: '30%',
          difficulty: 'High',
          status: 'Needs Focus',
          topics: ['Displacement Current', 'Diffraction Gratings', 'Thin-Film Interference'],
        },
      ],
      recommendations: [
        'Spend extra derivation practice on Maxwell’s displacement current and boundary conditions.',
        'Build a 1-page symmetry table for Gauss’s and Ampère’s laws before Dec 21.',
      ],
    };
  }

  // Generic intelligent extraction for any uploaded PDF filename
  const cleanTitle = rawName
    .replace(/\.pdf$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();

  return {
    id: `syl-${Date.now()}`,
    fileName: rawName,
    fileSize,
    uploadedAt: 'Just now',
    courseCode: cleanTitle.slice(0, 10).toUpperCase() || 'COURSE 101',
    courseTitle: cleanTitle || 'Uploaded Course Syllabus',
    examDate: 'Dec 22 (11 days left)',
    estimatedHours: 12,
    confidence: 93,
    units: [
      {
        id: 'g1',
        title: 'Module 1: Core Foundations & Key Definitions',
        weight: '25%',
        difficulty: 'Low',
        status: 'In Progress',
        topics: ['Fundamental Principles', 'Notation & Terminology', 'Baseline Problem Patterns'],
      },
      {
        id: 'g2',
        title: 'Module 2: Applied Methods & Analytical Frameworks',
        weight: '40%',
        difficulty: 'High',
        status: 'Needs Focus',
        topics: ['Multi-Step Derivations', 'Comparative Case Studies', 'Edge-Case Analysis'],
      },
      {
        id: 'g3',
        title: 'Module 3: Synthesis & Comprehensive Exam Prep',
        weight: '35%',
        difficulty: 'High',
        status: 'Needs Focus',
        topics: ['Cross-Unit Integration', 'Timed Mock Assessments', 'High-Yield Error Review'],
      },
    ],
    recommendations: [
      'Module 2 represents 40% of assessed material—schedule 3 deep-work blocks this week.',
      'Use AI Tutor’s "Generate a quiz" prompt on Module 2 before attempting timed past papers.',
    ],
  };
}

/**
 * Future endpoint: POST /api/tutor/chat
 */
export async function generateTutorReply({ prompt, subjectCode }) {
  await delay(720);

  const lower = prompt.toLowerCase();

  if (lower.includes('quiz') || lower.includes('test me')) {
    return {
      subjectTag: subjectCode,
      content: `Here is a quick high-yield exam check for **${subjectCode}**. Select an option below to verify your intuition:`,
      quiz: {
        question:
          subjectCode === 'MATH 240'
            ? 'For an n×n real symmetric matrix A, which statement is ALWAYS true regarding its eigenvectors?'
            : subjectCode === 'PHYS 204'
            ? 'When magnetic flux through a closed conducting loop increases upward, the induced current creates a magnetic field that points:'
            : subjectCode === 'BIO 115'
            ? 'During oxidative phosphorylation, what directly drives ATP synthase to phosphorylate ADP to ATP?'
            : 'When converting a recursive algorithm with overlapping subproblems into bottom-up Dynamic Programming, which property must hold?',
        options:
          subjectCode === 'MATH 240'
            ? [
                'All eigenvalues are strictly positive',
                'Eigenvectors from distinct eigenvalues are orthogonal',
                'The determinant must be non-zero',
                'A cannot have repeated eigenvalues',
              ]
            : subjectCode === 'PHYS 204'
            ? [
                'Upward to reinforce the flux',
                'Downward to oppose the change in flux',
                'Parallel to the electric field',
                'Zero net induced field',
              ]
            : subjectCode === 'BIO 115'
            ? [
                'Direct substrate-level transfer from NADH',
                'The electrochemical proton gradient across the inner mitochondrial membrane',
                'Passive diffusion of oxygen into the matrix',
                'Hydrolysis of GTP in the cytosol',
              ]
            : [
                'Greedy choice property without subproblem overlap',
                'Optimal substructure and a topological ordering of states',
                'Input array must already be sorted in O(n log n)',
                'Recursion depth must be logarithmic',
              ],
        correctIndex: 1,
        explanation:
          subjectCode === 'MATH 240'
            ? 'By the Spectral Theorem, real symmetric matrices have real eigenvalues and eigenvectors belonging to distinct eigenspaces are guaranteed orthogonal.'
            : subjectCode === 'PHYS 204'
            ? 'By Lenz’s Law, induced current opposes the *change* in magnetic flux—since upward flux is increasing, the induced B-field points downward.'
            : subjectCode === 'BIO 115'
            ? 'Chemiosmosis: H+ ions flowing back through the F0/F1 ATP synthase rotor down the proton-motive gradient power ATP synthesis.'
            : 'Bottom-up DP requires optimal substructure and evaluating smaller/prerequisite subproblems before dependent states (DAG/topological order).',
      },
    };
  }

  if (lower.includes('summarize') || lower.includes('summary') || lower.includes('unit')) {
    return {
      subjectTag: subjectCode,
      content: `### High-Yield Unit Summary — ${subjectCode}\n\n• **Core Mental Model:** Focus on *why* constraints dictate the method. In exams, 70% of lost points come from misidentifying which theorem or pattern applies.\n• **3 Must-Know Formulas / Rules:**\n  1. State the exact preconditions before applying a theorem (e.g., non-negative weights for Dijkstra, symmetry for Spectral Theorem).\n  2. Always check boundary/base cases first (empty set, t = 0, or λ = 0).\n  3. Verify time/space complexity or units at the final step.\n• **Common Exam Trap:** Confusing necessary vs. sufficient conditions on conceptual True/False questions.\n\nWant me to generate a 1-question diagnostic quiz on this unit next?`,
    };
  }

  if (lower.includes('explain') || lower.includes('how') || lower.includes('what')) {
    return {
      subjectTag: subjectCode,
      content: `### Step-by-Step Breakdown (${subjectCode})\n\nLet’s anchor the intuition first:\n\n1. **Define the Goal:** Identify what state or invariant we are trying to preserve at each step.\n2. **Break Down the Mechanism:** Instead of memorizing the final formula, trace a tiny 2- or 3-element example by hand—patterns immediately surface.\n3. **Exam Application Rule:** When you see a problem asking for optimal value, count of ways, or equilibrium state, write down:\n   - **Input state / variables**\n   - **Transition or governing law**\n   - **Base case / boundary condition**\n\nIf you paste a specific problem or theorem from **${subjectCode}**, I’ll walk through it line-by-line.`,
    };
  }

  return {
    subjectTag: subjectCode,
    content: `Got it — looking at **${subjectCode}**:\n\n• **Recommended approach:** Break "${prompt.slice(0, 60)}${prompt.length > 60 ? '...' : ''}" into its core definition, governing constraint, and one concrete worked example.\n• **Exam tip:** Write down your assumptions explicitly in the first line of any proof or derivation; graders award partial credit immediately for setup clarity.\n\nTry clicking **"Generate a quiz"** or **"Summarize a unit"** below if you’d like active recall practice.`,
  };
}
