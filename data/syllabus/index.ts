import type { SubjectId, TopicContent } from '@/types';

export const SYLLABUS_TOPICS: TopicContent[] = [
  // MATHEMATICS
  {
    id: 'math-algebra',
    subject: 'mathematics',
    name: 'Algebra',
    description: 'Linear equations, polynomials, identities, logarithms, and algebraic manipulation for IMU CET speed.',
    keyConcepts: [
      'Remainder Theorem: f(a) is the remainder when polynomial f(x) is divided by (x − a).',
      'Factor Theorem: (x − a) is a factor of f(x) iff f(a) = 0.',
      'Logarithm laws convert products to sums and powers to coefficients.',
      'Symmetric identities like a³ + b³ + c³ − 3abc speed up numerical simplification.',
    ],
    formulas: [
      { title: 'Algebraic Identity', expression: '(a + b)³ = a³ + b³ + 3ab(a + b)' },
      { title: 'Sum of Cubes', expression: 'a³ + b³ + c³ − 3abc = (a+b+c)(a²+b²+c²−ab−bc−ca)' },
      { title: 'Logarithm Product', expression: 'logₐ(MN) = logₐM + logₐN' },
      { title: 'Change of Base', expression: 'logᵦ(a) = log(a) / log(b)' },
    ],
    solvedExamples: [
      {
        problem: 'If x + 1/x = 5, find x² + 1/x².',
        solution: 'Square both sides: (x + 1/x)² = 25 ⇒ x² + 2 + 1/x² = 25 ⇒ x² + 1/x² = 23.',
        answer: '23',
      },
      {
        problem: 'Evaluate log₂(32) + log₃(27).',
        solution: 'log₂(2⁵) = 5 and log₃(3³) = 3. Sum = 5 + 3 = 8.',
        answer: '8',
      },
    ],
    estimatedMinutes: 60,
  },
  {
    id: 'math-quadratic',
    subject: 'mathematics',
    name: 'Quadratic Equations',
    description: 'Roots, discriminant analysis, Vieta relations, and maximum/minimum value of quadratics.',
    keyConcepts: [
      'Discriminant D = b² − 4ac decides whether roots are real/distinct (D>0), equal (D=0), or complex (D<0).',
      'Sum of roots α + β = −b/a; product of roots αβ = c/a.',
      'Vertex occurs at x = −b / (2a), giving extrema directly without differentiation.',
    ],
    formulas: [
      { title: 'Quadratic Formula', expression: 'x = (−b ± √(b² − 4ac)) / 2a' },
      { title: 'Sum & Product of Roots', expression: 'α + β = −b/a,  αβ = c/a' },
      { title: 'Formation from Roots', expression: 'x² − (α + β)x + αβ = 0' },
    ],
    solvedExamples: [
      {
        problem: 'Find k so that x² − 6x + k = 0 has equal roots.',
        solution: 'For equal roots, D = 0 ⇒ (−6)² − 4(1)(k) = 0 ⇒ 36 = 4k ⇒ k = 9.',
        answer: '9',
      },
    ],
    estimatedMinutes: 50,
  },
  {
    id: 'math-trigonometry',
    subject: 'mathematics',
    name: 'Trigonometry',
    description: 'Ratios, identities, compound/multiple angles, heights & distances (crucial for navigation).',
    keyConcepts: [
      'Used directly in marine navigation for bearings, course triangles, and coastal distance calculations.',
      'Standard angles (0°, 30°, 45°, 60°, 90°) and quadrant sign rules (ASTC).',
      'Double-angle formulas simplify integration and maximum-range physics problems.',
    ],
    formulas: [
      { title: 'Pythagorean Identity', expression: 'sin²θ + cos²θ = 1' },
      { title: 'Double Angle', expression: 'sin(2θ) = 2sinθcosθ,  cos(2θ) = cos²θ − sin²θ' },
      { title: 'Compound Angle', expression: 'sin(A + B) = sinAcosB + cosAsinB' },
      { title: 'Sine Rule', expression: 'a/sinA = b/sinB = c/sinC = 2R' },
    ],
    solvedExamples: [
      {
        problem: 'A lighthouse is 50 m tall. From a ship, its top has elevation angle 30°. Find horizontal distance.',
        solution: 'tan(30°) = 50 / d ⇒ 1/√3 = 50 / d ⇒ d = 50√3 ≈ 86.6 m.',
        answer: '50√3 m',
      },
    ],
    estimatedMinutes: 65,
  },
  {
    id: 'math-geometry',
    subject: 'mathematics',
    name: 'Geometry',
    description: 'Triangles, circles, similarity, congruence, tangents, and cyclic quadrilaterals.',
    keyConcepts: [
      'Sum of interior angles of an n-gon is (n − 2) × 180°.',
      'Angle in a semicircle is 90°; opposite angles of a cyclic quadrilateral sum to 180°.',
      'Tangents from an external point to a circle have equal length.',
    ],
    formulas: [
      { title: 'Area of Triangle (Heron)', expression: 'A = √(s(s−a)(s−b)(s−c)),  s = (a+b+c)/2' },
      { title: 'Inradius', expression: 'r = Area / s' },
    ],
    solvedExamples: [
      {
        problem: 'Two tangents from P to a circle of radius 6 cm have length 8 cm each. Find distance OP.',
        solution: 'By Pythagoras in right triangle OTP: OP = √(6² + 8²) = √100 = 10 cm.',
        answer: '10 cm',
      },
    ],
    estimatedMinutes: 55,
  },
  {
    id: 'math-coord',
    subject: 'mathematics',
    name: 'Coordinate Geometry',
    description: 'Lines, slopes, distance formula, section formula, circles, parabola, and ellipse basics.',
    keyConcepts: [
      'Two lines are perpendicular when m₁·m₂ = −1 and parallel when m₁ = m₂.',
      'Distance from point (x₁, y₁) to ax + by + c = 0 is |ax₁ + by₁ + c| / √(a² + b²).',
    ],
    formulas: [
      { title: 'Distance Formula', expression: 'd = √((x₂ − x₁)² + (y₂ − y₁)²)' },
      { title: 'Slope-Intercept', expression: 'y = mx + c' },
      { title: 'Circle Equation', expression: '(x − h)² + (y − k)² = r²' },
    ],
    solvedExamples: [
      {
        problem: 'Find the slope of a line perpendicular to 3x − 4y + 7 = 0.',
        solution: 'Given slope m₁ = 3/4. Perpendicular slope m₂ = −1/m₁ = −4/3.',
        answer: '−4/3',
      },
    ],
    estimatedMinutes: 50,
  },
  {
    id: 'math-mensuration',
    subject: 'mathematics',
    name: 'Mensuration',
    description: 'Surface areas and volumes of cylinders, cones, spheres, prisms, and frustums.',
    keyConcepts: [
      'Volume of ship ballast tanks and cargo holds uses cylinder, prism, and frustum approximations.',
      'Scaling linear dimensions by k scales area by k² and volume by k³.',
    ],
    formulas: [
      { title: 'Cylinder Volume', expression: 'V = πr²h' },
      { title: 'Cone Volume', expression: 'V = (1/3)πr²h' },
      { title: 'Sphere Volume & CSA', expression: 'V = (4/3)πr³,  A = 4πr²' },
    ],
    solvedExamples: [
      {
        problem: 'If the radius of a sphere increases by 10%, how much does its surface area increase?',
        solution: 'New area = (1.1)² A = 1.21 A ⇒ 21% increase.',
        answer: '21%',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'math-prob',
    subject: 'mathematics',
    name: 'Probability',
    description: 'Classical probability, conditional probability, independent events, and Bayes theorem.',
    keyConcepts: [
      'P(A ∪ B) = P(A) + P(B) − P(A ∩ B).',
      'For independent events, P(A ∩ B) = P(A)·P(B).',
    ],
    formulas: [
      { title: 'Conditional Probability', expression: 'P(A|B) = P(A ∩ B) / P(B)' },
      { title: 'Complement Rule', expression: 'P(A′) = 1 − P(A)' },
    ],
    solvedExamples: [
      {
        problem: 'Two fair dice are rolled. Find probability that the sum is 9.',
        solution: 'Favourable pairs: (3,6), (4,5), (5,4), (6,3) → 4/36 = 1/9.',
        answer: '1/9',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'math-pnc',
    subject: 'mathematics',
    name: 'Permutation and Combination',
    description: 'Counting principles, arrangements, selections, circular permutations.',
    keyConcepts: [
      'Permutation cares about order; combination ignores order.',
      'Circular arrangement of n distinct objects is (n − 1)!. ',
    ],
    formulas: [
      { title: 'Permutation', expression: 'ⁿPᵣ = n! / (n − r)!' },
      { title: 'Combination', expression: 'ⁿCᵣ = n! / (r!(n − r)!)' },
    ],
    solvedExamples: [
      {
        problem: 'In how many ways can 3 officers be selected from 7 cadets?',
        solution: 'Order does not matter: ⁷C₃ = (7×6×5)/(3×2×1) = 35.',
        answer: '35',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'math-sequences',
    subject: 'mathematics',
    name: 'Sequences and Series',
    description: 'Arithmetic (AP), Geometric (GP), Harmonic progressions and sum of special series.',
    keyConcepts: [
      'Infinite GP converges when |r| < 1 with sum a / (1 − r).',
    ],
    formulas: [
      { title: 'AP nth Term', expression: 'aₙ = a + (n − 1)d' },
      { title: 'AP Sum', expression: 'Sₙ = (n/2)[2a + (n − 1)d]' },
      { title: 'Infinite GP Sum', expression: 'S∞ = a / (1 − r), |r| < 1' },
    ],
    solvedExamples: [
      {
        problem: 'Find the sum of the first 20 natural numbers.',
        solution: 'S₂₀ = 20 × 21 / 2 = 210.',
        answer: '210',
      },
    ],
    estimatedMinutes: 40,
  },
  {
    id: 'math-matrices',
    subject: 'mathematics',
    name: 'Matrices and Determinants',
    description: 'Matrix operations, determinant properties, adjoint, inverse, and Cramer’s rule.',
    keyConcepts: [
      'A square matrix A is invertible iff |A| ≠ 0.',
      '(AB)⁻¹ = B⁻¹A⁻¹ and (AB)ᵀ = BᵀAᵀ.',
    ],
    formulas: [
      { title: '2×2 Determinant', expression: '|a b; c d| = ad − bc' },
      { title: 'Matrix Inverse', expression: 'A⁻¹ = adj(A) / |A|' },
    ],
    solvedExamples: [
      {
        problem: 'Find |A| if A = [[3, 2], [1, 4]].',
        solution: '|A| = (3)(4) − (2)(1) = 12 − 2 = 10.',
        answer: '10',
      },
    ],
    estimatedMinutes: 50,
  },
  {
    id: 'math-calculus',
    subject: 'mathematics',
    name: 'Calculus',
    description: 'Limits, derivatives, maxima/minima, and basic definite/indefinite integration.',
    keyConcepts: [
      'Use L’Hôpital’s rule quickly for 0/0 or ∞/∞ limits in MCQs.',
      'Derivative gives instantaneous rate of change (velocity from displacement).',
    ],
    formulas: [
      { title: 'Power Rule', expression: 'd/dx(xⁿ) = nxⁿ⁻¹' },
      { title: 'Standard Limit', expression: 'lim(x→0) (sin x)/x = 1' },
      { title: 'Basic Integral', expression: '∫ xⁿ dx = xⁿ⁺¹/(n+1) + C  (n ≠ −1)' },
    ],
    solvedExamples: [
      {
        problem: 'Differentiate y = 3x⁴ − 5x² + 7.',
        solution: 'dy/dx = 12x³ − 10x.',
        answer: '12x³ − 10x',
      },
    ],
    estimatedMinutes: 65,
  },
  {
    id: 'math-stats',
    subject: 'mathematics',
    name: 'Statistics',
    description: 'Mean, median, mode, variance, and standard deviation.',
    keyConcepts: [
      'Empirical relation: Mode ≈ 3·Median − 2·Mean.',
      'Variance σ² = (Σx²)/n − (x̄)².',
    ],
    formulas: [
      { title: 'Standard Deviation', expression: 'σ = √(Σ(xᵢ − x̄)² / n)' },
    ],
    solvedExamples: [
      {
        problem: 'Find the mean of 4, 8, 12, 16, 20.',
        solution: 'Sum = 60, n = 5 ⇒ Mean = 60/5 = 12.',
        answer: '12',
      },
    ],
    estimatedMinutes: 35,
  },
  {
    id: 'math-tsd',
    subject: 'mathematics',
    name: 'Time, Speed and Distance',
    description: 'Relative speed, average speed, boats & streams (vital for ship speed & current problems).',
    keyConcepts: [
      '1 knot = 1 nautical mile per hour = 1.852 km/h.',
      'Downstream speed = u + v; upstream speed = u − v.',
    ],
    formulas: [
      { title: 'Average Speed (Equal Distance)', expression: 'v_avg = 2v₁v₂ / (v₁ + v₂)' },
      { title: 'Unit Conversion', expression: 'm/s = (km/h) × (5/18)' },
    ],
    solvedExamples: [
      {
        problem: 'A ship sails at 15 knots in still water against a 3-knot current. How long to cover 60 NM?',
        solution: 'Effective speed = 15 − 3 = 12 knots. Time = 60 / 12 = 5 hours.',
        answer: '5 hours',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'math-ratio-pct',
    subject: 'mathematics',
    name: 'Percentage, Ratio & Profit/Loss',
    description: 'Ratios, proportions, percentage change, profit, loss, and number systems.',
    keyConcepts: [
      'Successive percentage changes a% and b% combine to a + b + (ab/100)%.',
      'LCM × HCF = product of two positive numbers.',
    ],
    formulas: [
      { title: 'Profit %', expression: '((SP − CP) / CP) × 100' },
      { title: 'Successive %', expression: 'a + b + ab/100' },
    ],
    solvedExamples: [
      {
        problem: 'An item bought for ₹800 is sold at 15% profit. Find SP.',
        solution: 'SP = 800 × 1.15 = ₹920.',
        answer: '₹920',
      },
    ],
    estimatedMinutes: 40,
  },

  // PHYSICS
  {
    id: 'phy-units',
    subject: 'physics',
    name: 'Units and Measurements',
    description: 'SI units, dimensional analysis, significant figures, and percentage errors.',
    keyConcepts: [
      'In Q = AᵃBᵇ/Cᶜ, max fractional error ΔQ/Q = |a|ΔA/A + |b|ΔB/B + |c|ΔC/C.',
      'Nautical mile = 1852 m; 1 fathom = 6 feet ≈ 1.8288 m.',
    ],
    formulas: [
      { title: 'Force Dimension', expression: '[F] = [M¹L¹T⁻²]' },
      { title: 'Energy Dimension', expression: '[E] = [M¹L²T⁻²]' },
    ],
    solvedExamples: [
      {
        problem: 'Find the dimensional formula of Pressure.',
        solution: 'P = F / A = [MLT⁻²] / [L²] = [ML⁻¹T⁻²].',
        answer: '[ML⁻¹T⁻²]',
      },
    ],
    estimatedMinutes: 35,
  },
  {
    id: 'phy-motion',
    subject: 'physics',
    name: 'Motion',
    description: 'Kinematics in 1D/2D, projectiles, graphs, and relative velocity.',
    keyConcepts: [
      'Horizontal range of a projectile is maximum at θ = 45°.',
      'Slope of v–t graph gives acceleration; area gives displacement.',
    ],
    formulas: [
      { title: 'Equations of Motion', expression: 'v = u + at,  s = ut + ½at²,  v² = u² + 2as' },
      { title: 'Projectile Range', expression: 'R = (u² sin 2θ) / g' },
    ],
    solvedExamples: [
      {
        problem: 'A body starts from rest with a = 2 m/s². Find distance covered in 5 s.',
        solution: 's = 0 + ½(2)(5²) = 25 m.',
        answer: '25 m',
      },
    ],
    estimatedMinutes: 50,
  },
  {
    id: 'phy-laws',
    subject: 'physics',
    name: 'Laws of Motion',
    description: 'Newton’s laws, momentum, impulse, friction, pulleys, and circular dynamics.',
    keyConcepts: [
      'Static friction is self-adjusting up to f_max = μₛN.',
      'Angle of repose tanθ = μₛ determines limiting equilibrium on an incline.',
    ],
    formulas: [
      { title: 'Second Law', expression: 'F = dp/dt = ma' },
      { title: 'Centripetal Force', expression: 'F_c = mv² / r' },
      { title: 'Kinetic Friction', expression: 'f_k = μ_k N' },
    ],
    solvedExamples: [
      {
        problem: 'A 10 kg mass is acted on by a 25 N force with 5 N friction. Find acceleration.',
        solution: 'F_net = 25 − 5 = 20 N ⇒ a = 20 / 10 = 2 m/s².',
        answer: '2 m/s²',
      },
    ],
    estimatedMinutes: 60,
  },
  {
    id: 'phy-wep',
    subject: 'physics',
    name: 'Work, Energy and Power',
    description: 'Work-energy theorem, conservative forces, collisions, and mechanical power.',
    keyConcepts: [
      'Total mechanical energy is conserved when only conservative forces act.',
      '1 Horsepower (HP) = 746 W.',
    ],
    formulas: [
      { title: 'Kinetic Energy', expression: 'K = ½mv² = p² / (2m)' },
      { title: 'Power', expression: 'P = W/t = F·v' },
    ],
    solvedExamples: [
      {
        problem: 'If momentum of a body doubles, by what factor does kinetic energy change?',
        solution: 'K ∝ p² ⇒ 2² = 4 times.',
        answer: '4 times',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'phy-gravitation',
    subject: 'physics',
    name: 'Gravitation',
    description: 'Newton’s law of gravitation, variation of g, escape velocity, and satellites.',
    keyConcepts: [
      'Escape velocity from Earth is ~11.2 km/s (independent of projectile mass).',
      'Value of g decreases both above and below Earth’s surface.',
    ],
    formulas: [
      { title: 'Universal Gravitation', expression: 'F = Gm₁m₂ / r²' },
      { title: 'Escape Velocity', expression: 'v_e = √(2gR)' },
    ],
    solvedExamples: [
      {
        problem: 'Find the ratio of escape velocity to orbital velocity near Earth.',
        solution: 'v_e / v_o = √(2gR) / √(gR) = √2.',
        answer: '√2',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'phy-matter',
    subject: 'physics',
    name: 'Properties of Matter',
    description: 'Archimedes’ principle, buoyancy, ship stability, viscosity, surface tension, elasticity.',
    keyConcepts: [
      'Crucial for Merchant Navy interviews! A ship floats because average density (hull + air) < seawater density.',
      'Metacentric height (GM) measures initial transverse stability of a ship.',
      'Pascal’s law governs hydraulic steering gears and cranes onboard.',
    ],
    formulas: [
      { title: 'Buoyant Force', expression: 'F_b = ρ_fluid · V_submerged · g' },
      { title: 'Hydrostatic Pressure', expression: 'P = P₀ + ρgh' },
      { title: 'Young’s Modulus', expression: 'Y = (F/A) / (ΔL/L)' },
    ],
    solvedExamples: [
      {
        problem: 'A ship enters freshwater from seawater. Does its draft increase or decrease?',
        solution: 'Freshwater density (~1.000 t/m³) < seawater (~1.025 t/m³). To displace equal weight, more volume is submerged, so draft increases.',
        answer: 'Draft increases',
      },
    ],
    estimatedMinutes: 55,
  },
  {
    id: 'phy-thermo',
    subject: 'physics',
    name: 'Thermodynamics',
    description: 'Laws of thermodynamics, specific heat, isothermal/adiabatic processes, Carnot efficiency.',
    keyConcepts: [
      'Isothermal: ΔT = 0, PV = constant. Adiabatic: Q = 0, PVᵞ = constant.',
      'Carnot efficiency depends strictly on reservoir temperatures in Kelvin.',
    ],
    formulas: [
      { title: 'First Law', expression: 'ΔQ = ΔU + ΔW' },
      { title: 'Carnot Efficiency', expression: 'η = 1 − T_cold / T_hot' },
    ],
    solvedExamples: [
      {
        problem: 'Find efficiency of a Carnot engine between 600 K and 300 K.',
        solution: 'η = 1 − 300/600 = 0.5 = 50%.',
        answer: '50%',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'phy-waves-osc',
    subject: 'physics',
    name: 'Oscillations and Waves',
    description: 'SHM, simple pendulum, sound waves, resonance, Doppler effect, and SONAR basics.',
    keyConcepts: [
      'Echo-sounders and SONAR measure sea depth using d = (v × t) / 2.',
    ],
    formulas: [
      { title: 'Pendulum Time Period', expression: 'T = 2π √(L / g)' },
      { title: 'Wave Equation', expression: 'v = f · λ' },
    ],
    solvedExamples: [
      {
        problem: 'A ship’s echo-sounder receives a pulse back in 0.4 s. Sound speed in seawater = 1500 m/s. Find depth.',
        solution: 'd = (1500 × 0.4) / 2 = 300 m.',
        answer: '300 m',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'phy-optics',
    subject: 'physics',
    name: 'Optics',
    description: 'Reflection, refraction, Snell’s law, total internal reflection, lenses, and prisms.',
    keyConcepts: [
      'Total Internal Reflection (TIR) requires light traveling from denser to rarer medium with i > i_c.',
      'Power of lens P (dioptres) = 1 / f (metres).',
    ],
    formulas: [
      { title: 'Mirror Formula', expression: '1/v + 1/u = 1/f' },
      { title: 'Lens Formula', expression: '1/v − 1/u = 1/f' },
      { title: 'Snell’s Law', expression: 'n₁ sin i = n₂ sin r' },
    ],
    solvedExamples: [
      {
        problem: 'Find the power of a convex lens of focal length 25 cm.',
        solution: 'f = 0.25 m ⇒ P = 1/0.25 = +4 D.',
        answer: '+4 D',
      },
    ],
    estimatedMinutes: 50,
  },
  {
    id: 'phy-electricity',
    subject: 'physics',
    name: 'Electricity and Magnetism',
    description: 'Ohm’s law, circuits, Kirchhoff’s laws, magnetic force, Faraday’s law, and AC basics.',
    keyConcepts: [
      'Series resistance adds directly; parallel combines reciprocally.',
      'Compass needle aligns with magnetic north; shipboard steel causes deviation.',
    ],
    formulas: [
      { title: 'Ohm’s Law', expression: 'V = IR' },
      { title: 'Electric Power', expression: 'P = VI = I²R = V²/R' },
      { title: 'Lorentz Magnetic Force', expression: 'F = qvB sinθ' },
    ],
    solvedExamples: [
      {
        problem: 'Two 6 Ω resistors are in parallel across a 12 V battery. Find total current.',
        solution: 'R_eq = 3 Ω ⇒ I = 12 / 3 = 4 A.',
        answer: '4 A',
      },
    ],
    estimatedMinutes: 60,
  },
  {
    id: 'phy-modern',
    subject: 'physics',
    name: 'Modern Physics',
    description: 'Photoelectric effect, Bohr model, radioactivity, half-life, and semiconductors.',
    keyConcepts: [
      'Photoelectric stopping potential depends on frequency, not intensity.',
      'Half-life T₁/₂ = 0.693 / λ.',
    ],
    formulas: [
      { title: 'Einstein Photoelectric', expression: 'K_max = hν − φ₀' },
      { title: 'Radioactive Decay', expression: 'N = N₀ (½)^(t / T₁/₂)' },
    ],
    solvedExamples: [
      {
        problem: 'A sample has half-life 10 days. What fraction remains after 30 days?',
        solution: '3 half-lives ⇒ (1/2)³ = 1/8.',
        answer: '1/8',
      },
    ],
    estimatedMinutes: 40,
  },

  // CHEMISTRY
  {
    id: 'chem-atomic',
    subject: 'chemistry',
    name: 'Atomic Structure',
    description: 'Bohr atom, quantum numbers, electronic configuration, Pauli & Hund’s rules.',
    keyConcepts: [
      'Aufbau principle fills lower (n + l) orbitals first.',
      'Maximum electrons in a shell = 2n².',
    ],
    formulas: [
      { title: 'de Broglie Wavelength', expression: 'λ = h / (mv)' },
      { title: 'Shell Capacity', expression: '2n² electrons' },
    ],
    solvedExamples: [
      {
        problem: 'How many orbitals are in the n = 3 shell?',
        solution: 'Number of orbitals = n² = 3² = 9.',
        answer: '9',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'chem-periodic',
    subject: 'chemistry',
    name: 'Periodic Table & Bonding',
    description: 'Periodic trends, VSEPR shapes, hybridization, ionic vs covalent bonding.',
    keyConcepts: [
      'Across a period: atomic radius decreases; electronegativity & ionization energy increase.',
      'Hydrogen bonding explains water’s unusually high boiling point.',
    ],
    formulas: [
      { title: 'Bond Order (MO)', expression: 'BO = ½(N_b − N_a)' },
    ],
    solvedExamples: [
      {
        problem: 'Which element has the highest electronegativity?',
        solution: 'Fluorine (3.98 on Pauling scale).',
        answer: 'Fluorine',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'chem-mole',
    subject: 'chemistry',
    name: 'Mole Concept & Physical Chemistry',
    description: 'Stoichiometry, molarity, ideal gas law, acids/bases, pH, and redox reactions.',
    keyConcepts: [
      '1 mole of ideal gas at STP occupies ~22.4 L (or 22.7 L at bar).',
      'pH = −log₁₀[H⁺]; pH + pOH = 14 at 25 °C.',
    ],
    formulas: [
      { title: 'Ideal Gas Law', expression: 'PV = nRT' },
      { title: 'Molarity', expression: 'M = moles of solute / volume (L)' },
      { title: 'pH', expression: 'pH = −log[H⁺]' },
    ],
    solvedExamples: [
      {
        problem: 'Calculate the pH of 0.001 M HCl.',
        solution: '[H⁺] = 10⁻³ M ⇒ pH = −log(10⁻³) = 3.',
        answer: '3',
      },
    ],
    estimatedMinutes: 50,
  },
  {
    id: 'chem-organic',
    subject: 'chemistry',
    name: 'Organic & Inorganic Chemistry',
    description: 'Hydrocarbons, functional groups, IUPAC naming, corrosion, and marine fuels.',
    keyConcepts: [
      'Cathodic protection (sacrificial zinc anodes) protects ship steel hulls from saltwater corrosion.',
      'Alkanes: CₙH₂ₙ₊₂, Alkenes: CₙH₂ₙ, Alkynes: CₙH₂ₙ₋₂.',
    ],
    formulas: [
      { title: 'General Alkane Formula', expression: 'CₙH₂ₙ₊₂' },
    ],
    solvedExamples: [
      {
        problem: 'Which metal is commonly used as a sacrificial anode on ships?',
        solution: 'Zinc (or aluminium/magnesium), because it is more reactive than iron and oxidizes preferentially.',
        answer: 'Zinc',
      },
    ],
    estimatedMinutes: 45,
  },

  // ENGLISH
  {
    id: 'eng-grammar',
    subject: 'english',
    name: 'Grammar',
    description: 'Tenses, subject-verb agreement, articles, prepositions, and error detection.',
    keyConcepts: [
      'With "either…or" / "neither…nor", the verb agrees with the nearest subject.',
      'Use "an" before vowel sounds (an hour, an honest officer), not merely vowel letters.',
    ],
    formulas: [
      { title: 'Conditional Type 3', expression: 'If + past perfect, would have + V3' },
    ],
    solvedExamples: [
      {
        problem: 'Correct: "Neither the captain nor the officers was present."',
        solution: 'Nearest subject "officers" is plural → "were present".',
        answer: 'were present',
      },
    ],
    estimatedMinutes: 40,
  },
  {
    id: 'eng-vocab',
    subject: 'english',
    name: 'Vocabulary & Comprehension',
    description: 'Synonyms, antonyms, idioms, reading comprehension, cloze tests, and para jumbles.',
    keyConcepts: [
      'Learn root words (mar-/nav- sea, chron- time, bene- good, mal- bad).',
      'In para jumbles, locate the independent opener and mandatory pronoun pairs.',
    ],
    formulas: [],
    solvedExamples: [
      {
        problem: 'Choose the synonym of "Meticulous".',
        solution: 'Meticulous means showing great attention to detail → "Careful / Thorough".',
        answer: 'Thorough',
      },
    ],
    estimatedMinutes: 40,
  },

  // GK & REASONING
  {
    id: 'gk-india',
    subject: 'gk_reasoning',
    name: 'Indian Geography, History & Polity',
    description: 'Major Indian ports, rivers, coastline states, Constitution basics, and economics.',
    keyConcepts: [
      'India has 12 major ports (e.g., JNPT/Nhava Sheva, Mumbai, Kandla/Deendayal, Chennai, Vizag, Paradip, Kochi, Tuticorin).',
      'Article 51A lists Fundamental Duties; Part III lists Fundamental Rights.',
    ],
    formulas: [],
    solvedExamples: [
      {
        problem: 'Which Indian state has the longest coastline?',
        solution: 'Gujarat (approx. 1,600 km).',
        answer: 'Gujarat',
      },
    ],
    estimatedMinutes: 40,
  },
  {
    id: 'gk-reasoning',
    subject: 'gk_reasoning',
    name: 'Logical & Analytical Reasoning',
    description: 'Number series, coding-decoding, blood relations, direction sense, and data interpretation.',
    keyConcepts: [
      'Draw a quick N-E-S-W compass cross for every direction-sense question.',
      'For blood relations, map generations vertically and spouses with "=" .',
    ],
    formulas: [
      { title: 'Clock Angle', expression: '|30H − 5.5M| degrees' },
    ],
    solvedExamples: [
      {
        problem: 'Find the angle between clock hands at 3:20.',
        solution: '|30(3) − 5.5(20)| = |90 − 110| = 20°.',
        answer: '20°',
      },
    ],
    estimatedMinutes: 45,
  },

  // MARITIME
  {
    id: 'mar-basics',
    subject: 'maritime',
    name: 'Basic Shipping Knowledge',
    description: 'Ship types, deck & engine departments, cargo basics, and shipboard terminology.',
    keyConcepts: [
      'Port = left side facing forward (red light); Starboard = right side facing forward (green light).',
      'Bow = front; Stern = rear; Beam = widest width; Draft = submerged vertical depth.',
    ],
    formulas: [
      { title: '1 Nautical Mile', expression: '1 NM = 1.852 km = 1 minute of latitude' },
      { title: '1 Knot', expression: '1 knot = 1 NM / hour' },
    ],
    solvedExamples: [
      {
        problem: 'What does a green sidelight indicate when sighting a vessel at night?',
        solution: 'You are seeing her starboard side.',
        answer: 'Starboard side',
      },
    ],
    estimatedMinutes: 45,
  },
  {
    id: 'mar-geo',
    subject: 'maritime',
    name: 'Maritime Geography',
    description: 'Oceans, straits, canals, chokepoints, major global & Indian ports.',
    keyConcepts: [
      'Suez Canal connects the Mediterranean Sea to the Red Sea.',
      'Panama Canal connects the Atlantic Ocean (Caribbean Sea) to the Pacific Ocean.',
      'Strait of Malacca is the busiest maritime chokepoint connecting the Indian Ocean & South China Sea.',
    ],
    formulas: [],
    solvedExamples: [
      {
        problem: 'Which strait links the Persian Gulf to the Gulf of Oman?',
        solution: 'Strait of Hormuz — critical global oil/LNG chokepoint.',
        answer: 'Strait of Hormuz',
      },
    ],
    estimatedMinutes: 45,
  },
];

export function getTopicsBySubject(subject: SubjectId): TopicContent[] {
  return SYLLABUS_TOPICS.filter((t) => t.subject === subject);
}
