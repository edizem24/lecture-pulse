import { Lecture } from "@/types/lecture";

export const DEMO_LECTURES: Lecture[] = [
  {
    id: "pw-phy-rotational-moi",
    title: "Rotational Motion L-03: Moment of Inertia, Axis Theorems & Cavity Tricks",
    batch: "Lakshya / Arjuna JEE Backlog Express",
    instructor: "Physics Concept Lab (PW Style)",
    subject: "Physics",
    exam: "JEE Main & Adv",
    durationSec: 6840,
    durationLabel: "1h 54m",
    sourceMode: "demo",
    validationReport: {
      totalCheckpoints: 5,
      groundedTimestamps: 5,
      fixedDrifts: 0,
      schemaValid: true,
      notes: [
        "All 5 checkpoint spans verified monotonically within 00:00 – 1:54:00",
        "10 JEE Main/Adv calibrated MCQs with distractor diagnostics loaded",
      ],
    },
    checkpoints: [
      {
        id: "phy-cp-1",
        index: 1,
        title: "Mass Distribution vs Total Mass (I = Σ mᵢrᵢ²)",
        startSec: 0,
        endSec: 1160,
        timestampLabel: "00:00 – 19:20",
        boardSnapshot: {
          heading: "Rotational Inertia Ranking (Same M, Same R)",
          keyEquations: [
            "I_ring = MR²",
            "I_disc = ½ MR²",
            "I_hollow_sphere = ⅔ MR²",
            "I_solid_sphere = ⅖ MR²",
          ],
          visualNote:
            "Concentrating mass farther from the axis multiplies I by r² — ring > hollow sphere > disc > solid sphere.",
          diagramType: "inertia-axis",
        },
        summary:
          "Moment of inertia depends on both mass and how far that mass sits from the axis of rotation (r²). For identical mass M and radius R, shapes with mass concentrated near the rim resist angular acceleration the most.",
        hinglishIntuition:
          "Mass axis se jitna door bhaagega, r² ke saath rotational aalsi-pan (I) utna tez badhega — ring ka poora mass boundary pe hai, isliye I = MR² sabse zyada!",
        trapAlert:
          "Students confuse Hollow Sphere (2/3 MR²) with Solid Cylinder/Disc (1/2 MR²). Remember 0.67 > 0.50!",
        examWeightage: "High",
        questions: [
          {
            id: "phy-q-1a",
            prompt:
              "Four uniform bodies — a ring, a disc, a hollow sphere, and a solid sphere — all have identical mass M and radius R. Which has the SECOND HIGHEST moment of inertia about its central axis?",
            options: [
              "Disc (½ MR²)",
              "Hollow Sphere (⅔ MR²)",
              "Solid Sphere (⅖ MR²)",
              "Ring (MR²)",
            ],
            correctIndex: 1,
            distractorTraps: [
              "Disc is ½ = 0.50 MR², which ranks 3rd, not 2nd.",
              "Correct! Ranking: Ring (1.0) > Hollow Sphere (0.67) > Disc (0.50) > Solid Sphere (0.40).",
              "Solid sphere has the lowest I (0.40 MR²) because mass is packed near the center.",
              "Ring is the highest (1.0 MR²), not the second highest.",
            ],
            explanation:
              "Comparing coefficients of MR² about central axes: Ring = 1, Hollow Sphere = 2/3 (0.67), Disc = 1/2 (0.50), Solid Sphere = 2/5 (0.40). Hence Hollow Sphere is second highest.",
            hinglishHook: "1 > 0.67 > 0.50 > 0.40 — Ring, Hollow, Disc, Solid!",
            pyqTag: "JEE Main Concept Check",
          },
          {
            id: "phy-q-1b",
            prompt:
              "If a uniform circular disc is melted and recast into a thin circular ring of the SAME mass M and SAME radius R, what happens to its moment of inertia about the central perpendicular axis?",
            options: [
              "Remains ½ MR²",
              "Doubles from ½ MR² to MR²",
              "Halves from MR² to ½ MR²",
              "Becomes ¼ MR²",
            ],
            correctIndex: 1,
            distractorTraps: [
              "Mass moved outward from interior to the rim, so I must increase.",
              "Correct! Recasting shifts interior mass to distance R, doubling I from 0.5 MR² to 1.0 MR².",
              "Reversed the ratio — ring is always higher than disc for same M, R.",
              "¼ MR² is for a disc about its diameter, not central perpendicular axis.",
            ],
            explanation:
              "Moving every particle from r < R out to r = R increases ∫r²dm from ½MR² (disc) to MR² (ring).",
            hinglishHook: "Andar ka mass border pe gaya → I double ho gaya!",
            pyqTag: "NEET / JEE Conceptual",
          },
        ],
      },
      {
        id: "phy-cp-2",
        index: 2,
        title: "Parallel Axis Theorem & The Non-COM Trap",
        startSec: 1160,
        endSec: 2530,
        timestampLabel: "19:20 – 42:10",
        boardSnapshot: {
          heading: "Parallel Axis Theorem: I = I_com + Md²",
          keyEquations: [
            "I_any = I_com + Md²  (Anchor MUST be COM!)",
            "Rod (COM): I_com = ML²/12",
            "Rod (End): I_end = ML²/12 + M(L/2)² = ML²/3",
          ],
          visualNote:
            "Never jump directly between two non-COM axes with +Md². Always go Axis 1 → COM → Axis 2.",
          diagramType: "inertia-axis",
        },
        summary:
          "The Parallel Axis Theorem (I = I_com + Md²) strictly requires one of the two parallel axes to pass through the Center of Mass (COM). Jumping directly between two arbitrary off-center axes is mathematically invalid.",
        hinglishIntuition:
          "COM beech ka railway junction hai! Ek non-COM axis se doosre non-COM axis pe seedha flight nahi milti — pehle COM pe aao (-Md₁²), fir aage jao (+Md₂²).",
        trapAlert:
          "80% students apply I₂ = I₁ + Md² directly from a rod's end instead of shifting back to COM first!",
        examWeightage: "Must-Know",
        questions: [
          {
            id: "phy-q-2a",
            prompt:
              "A uniform rod of mass M and length L has I_end = ML²/3 about an axis perpendicular to the rod at one end. What is its moment of inertia about a parallel axis at distance L/4 from that end (towards the center)?",
            options: [
              "ML²/3 + M(L/4)² = 19ML²/48",
              "ML²/12 + M(L/4)² = 7ML²/48",
              "ML²/12 + M(L/2)² = ML²/3",
              "ML²/3 − M(L/4)² = 13ML²/48",
            ],
            correctIndex: 1,
            distractorTraps: [
              "Classic trap! You applied +Md² from the end instead of from the COM, and even moved closer to COM!",
              "Correct! Distance from COM is L/2 − L/4 = L/4, so I = I_com + M(L/4)² = ML²/12 + ML²/16 = 7ML²/48.",
              "That gives I_end again, not the axis at L/4 from the end.",
              "You cannot subtract Md² directly from a non-COM axis — always anchor at I_com.",
            ],
            explanation:
              "COM is at L/2 from the end. The new axis at L/4 from the end is at distance d = L/2 − L/4 = L/4 from COM. Thus I = ML²/12 + M(L/4)² = 7ML²/48.",
            hinglishHook: "Formula sirf I_com se chalta hai — end se mat lagana!",
            pyqTag: "JEE Main 2022 Trap",
          },
        ],
      },
      {
        id: "phy-cp-3",
        index: 3,
        title: "Perpendicular Axis Theorem (2D Planar Lamina Only)",
        startSec: 2530,
        endSec: 3990,
        timestampLabel: "42:10 – 1:06:30",
        boardSnapshot: {
          heading: "Perpendicular Axis: I_z = I_x + I_y (2D Only)",
          keyEquations: [
            "Valid ONLY for flat 2D planar bodies",
            "Disc diameter: I_d + I_d = ½MR² ⇒ I_d = ¼MR²",
            "Ring diameter: I_d + I_d = MR² ⇒ I_d = ½MR²",
          ],
          visualNote:
            "X and Y axes must lie IN the plane of the lamina; Z must be perpendicular and intersect both at the same point.",
          diagramType: "inertia-axis",
        },
        summary:
          "Perpendicular Axis Theorem (I_z = I_x + I_y) applies exclusively to flat 2D objects (ring, disc, square plate, triangular lamina) where x and y lie in the plane. Applying it to 3D bodies like spheres or cones fails because z-coordinates are non-zero.",
        hinglishIntuition:
          "Ye theorem sirf 'papad' (2D flat plates) ke liye bana hai! Laddu (3D sphere) pe lagaya toh negative marking pakki.",
        trapAlert:
          "Checking if a problem asks about a tangent IN the plane vs tangent PERPENDICULAR to the plane of a disc: 5/4 MR² vs 3/2 MR²!",
        examWeightage: "High",
        questions: [
          {
            id: "phy-q-3a",
            prompt:
              "What is the moment of inertia of a uniform disc (mass M, radius R) about a tangent lying IN THE PLANE of the disc?",
            options: [
              "(3/2) MR²",
              "(5/4) MR²",
              "(1/4) MR²",
              "(3/4) MR²",
            ],
            correctIndex: 1,
            distractorTraps: [
              "(3/2) MR² is for a tangent PERPENDICULAR to the disc plane (½MR² + MR²).",
              "Correct! First get diameter via Perp Axis (¼MR²), then shift by R via Parallel Axis: ¼MR² + MR² = 5/4 MR².",
              "¼MR² is about the diameter, before shifting to the tangent.",
              "Check arithmetic: ¼ + 1 = 5/4, not 3/4.",
            ],
            explanation:
              "Step 1 (Perpendicular Axis): I_diameter = ½ × I_central = ¼MR². Step 2 (Parallel Axis to tangent in plane): I_tangent = ¼MR² + MR² = (5/4)MR².",
            hinglishHook: "In plane tangent = Diameter (1/4) + Shift (1) = 5/4 MR²!",
            pyqTag: "JEE Main Classic",
          },
        ],
      },
      {
        id: "phy-cp-4",
        index: 4,
        title: "Cavity Problems via Superposition (I_rem = I_whole − I_cavity)",
        startSec: 3990,
        endSec: 5460,
        timestampLabel: "1:06:30 – 1:31:00",
        boardSnapshot: {
          heading: "Cavity Superposition Method",
          keyEquations: [
            "I_remaining = I_whole(about O) − I_cavity(about O)",
            "Mass of hole m = M × (Area_hole / Area_whole)",
            "I_hole(about O) = I_hole_cm + m·d²",
          ],
          visualNote:
            "Always compute BOTH I_whole and I_cavity about the SAME target axis O — don't forget the m·d² shift on the cavity!",
          diagramType: "inertia-axis",
        },
        summary:
          "Treat a cavity as negative mass superposed onto the intact body. Find the removed mass using area/volume ratio (surface density σ = const), compute the cavity's I about its own COM, shift it to the target axis O via Parallel Axis Theorem, and subtract.",
        hinglishIntuition:
          "Cavity ka matlab 'negative mass' chipka do! Bas dhyan rakhna — original disc ki mass M hai, toh hole ki mass m area ratio se niklegi, aur hole ka I bhi O ke about shift hoga.",
        trapAlert:
          "Forgetting to use m (hole's mass = M/4) instead of full M, or forgetting the +m(R/2)² term for the off-center hole!",
        examWeightage: "Must-Know",
        questions: [
          {
            id: "phy-q-4a",
            prompt:
              "From a uniform disc of mass M and radius R, a circular hole of radius R/2 is cut such that its edge passes through the center O of the disc. What is the moment of inertia of the remaining disc about O (perpendicular to plane)?",
            options: [
              "(15/32) MR²",
              "(13/32) MR²",
              "(7/16) MR²",
              "(3/8) MR²",
            ],
            correctIndex: 1,
            distractorTraps: [
              "You subtracted ½(M/4)(R/2)² = MR²/32, forgetting the Parallel Axis +m(R/2)² shift!",
              "Correct! m = M/4. I_hole(O) = ½(M/4)(R/2)² + (M/4)(R/2)² = 3MR²/32. Remaining = ½MR² − 3MR²/32 = 13MR²/32.",
              "Check the cavity shift term: ½(M/4)(R/2)² + (M/4)(R/2)² gives 3/32, leaving 13/32.",
              "3/8 = 12/32 — you used m·d² twice or miscalculated the hole's own I_cm.",
            ],
            explanation:
              "Hole radius = R/2 ⇒ Area = ¼ of original ⇒ removed mass m = M/4. Hole center is at d = R/2 from O. I_hole(O) = ½m(R/2)² + m(R/2)² = (3/2)(M/4)(R²/4) = 3MR²/32. Subtract from ½MR² (16/32) = 13MR²/32.",
            hinglishHook: "16/32 mein se 3/32 gaya → 13/32 MR²! Shift bhoolna mana hai.",
            pyqTag: "JEE Advanced / Main PYQ",
          },
        ],
      },
      {
        id: "phy-cp-5",
        index: 5,
        title: "Radius of Gyration (k) & Rolling Race Shortcut",
        startSec: 5460,
        endSec: 6840,
        timestampLabel: "1:31:00 – 1:54:00",
        boardSnapshot: {
          heading: "Pure Rolling Down an Incline",
          keyEquations: [
            "I = Mk²  ⇒  β = k²/R²",
            "a = g·sinθ / (1 + k²/R²)",
            "Smaller k²/R² ⇒ Faster acceleration ⇒ Wins race!",
          ],
          visualNote:
            "Solid Sphere (β=0.40) wins, Ring (β=1.00) finishes last — independent of mass M and radius R!",
          diagramType: "inertia-axis",
        },
        summary:
          "Radius of gyration k captures how effectively mass is spread (I = Mk²). On an incline with pure rolling, acceleration depends ONLY on the dimensionless factor β = k²/R², not on mass or radius.",
        hinglishIntuition:
          "Rolling race mein M aur R se koi farak nahi padta — chahe haathi jaisa solid sphere ho ya choti goli, k²/R² chota toh acceleration tez!",
        trapAlert:
          "Students think a heavier cylinder beats a lighter solid sphere down an incline. Mass cancels out completely!",
        examWeightage: "High",
        questions: [
          {
            id: "phy-q-5a",
            prompt:
              "A solid sphere (mass 5 kg, radius 10 cm) and a hollow cylinder (mass 1 kg, radius 20 cm) start from rest and roll without slipping down the same incline. Which reaches the bottom FIRST?",
            options: [
              "Both reach together because g·sinθ is the same",
              "Hollow cylinder, because it has larger radius (20 cm)",
              "Solid sphere, because its k²/R² (2/5) is smaller than hollow cylinder's (1)",
              "Solid sphere, only because its mass (5 kg) is larger",
            ],
            correctIndex: 2,
            distractorTraps: [
              "That's only true for frictionless sliding, not pure rolling!",
              "Radius R cancels inside k²/R² — geometry factor β decides the winner.",
              "Correct! a = g·sinθ / (1 + k²/R²). Solid sphere has β = 0.4 vs hollow cylinder β = 1.0.",
              "Mass cancels out! Even a 0.1 kg solid sphere beats a 100 kg hollow cylinder.",
            ],
            explanation:
              "Acceleration in pure rolling is a = g·sinθ / (1 + k²/R²). Solid sphere has k²/R² = 2/5 = 0.4, while a hollow cylinder (ring cross-section) has k²/R² = 1. Smaller β means higher acceleration.",
            hinglishHook: "M aur R cancel! Sirf k²/R² dekho — 2/5 sabse chota, Solid Sphere champion!",
            pyqTag: "JEE Main 2024 Pattern",
          },
        ],
      },
    ],
  },
  {
    id: "pw-chem-sn1-sn2",
    title: "Organic Chem L-05: SN1 vs SN2 & Carbocation Rearrangement Traps",
    batch: "Yakeen NEET / Prayas JEE",
    instructor: "Organic Reaction Lab (PW Style)",
    subject: "Chemistry",
    exam: "NEET UG",
    durationSec: 6120,
    durationLabel: "1h 42m",
    sourceMode: "demo",
    validationReport: {
      totalCheckpoints: 4,
      groundedTimestamps: 4,
      fixedDrifts: 0,
      schemaValid: true,
      notes: [
        "All 4 reaction mechanism blocks grounded within 00:00 – 1:42:00",
        "NCERT & NEET PYQ distractor traps verified",
      ],
    },
    checkpoints: [
      {
        id: "chem-cp-1",
        index: 1,
        title: "SN2 Backside Attack & Steric Hindrance Rule",
        startSec: 0,
        endSec: 1500,
        timestampLabel: "00:00 – 25:00",
        boardSnapshot: {
          heading: "SN2 Kinetics & Stereochemistry",
          keyEquations: [
            "Rate = k [Substrate][Nucleophile]",
            "Reactivity: CH₃X > 1° > 2° >> 3° (No SN2!)",
            "100% Walden Inversion (Umbrella flip)",
          ],
          visualNote:
            "Single-step concerted transition state; Polar Aprotic solvents (DMSO, Acetone) boost Nu⁻ speed.",
          diagramType: "carbocation",
        },
        summary:
          "SN2 proceeds in a single concerted step via 180° backside attack, giving complete inversion of configuration. Because the nucleophile must squeeze behind the carbon, steric crowding kills the rate on 3° substrates.",
        hinglishIntuition:
          "SN2 matlab 'peeche se entry' — jitni kam bheed (CH₃ > 1° > 2°), utni fast reaction! 3° pe toh bodyguards khade hain, backside attack impossible.",
        trapAlert:
          "Thinking 'Inversion' always turns (R) into (S)! Priority changes can keep (R) as (R) even after physical inversion.",
        examWeightage: "Must-Know",
        questions: [
          {
            id: "chem-q-1a",
            prompt:
              "Which solvent maximizes the rate of an SN2 reaction between 1-bromobutane and NaCN?",
            options: [
              "Water (H₂O)",
              "Ethanol (C₂H₅OH)",
              "DMSO (Dimethyl sulfoxide)",
              "Acetic acid (CH₃COOH)",
            ],
            correctIndex: 2,
            distractorTraps: [
              "Water is polar protic — it cages CN⁻ via H-bonding and slows SN2.",
              "Ethanol is polar protic and solvates the nucleophile strongly.",
              "Correct! DMSO is polar aprotic: it solvates Na⁺ cleanly while leaving CN⁻ 'naked' and hyper-nucleophilic.",
              "Acetic acid is protic and reduces nucleophile strength.",
            ],
            explanation:
              "Polar aprotic solvents (DMSO, DMF, Acetone) lack O-H/N-H protons, so they cannot H-bond to anions, leaving the nucleophile unencumbered for fast SN2 attack.",
            hinglishHook: "SN2 ko chahiye 'Naked Nucleophile' → Polar Aprotic (DMSO/Acetone/DMF)!",
            pyqTag: "NEET UG 2023 Pattern",
          },
        ],
      },
      {
        id: "chem-cp-2",
        index: 2,
        title: "SN1 Carbocation Stability & Polar Protic Solvents",
        startSec: 1500,
        endSec: 3180,
        timestampLabel: "25:00 – 53:00",
        boardSnapshot: {
          heading: "SN1 Two-Step Mechanism",
          keyEquations: [
            "Rate = k [Substrate]  (Independent of [Nu⁻]!)",
            "Reactivity: Benzyl/Allyl > 3° > 2° >> 1°",
            "Racemization (Retention + Inversion)",
          ],
          visualNote:
            "Rate-determining step (RDS) is C–X bond cleavage to form a planar sp² carbocation.",
          diagramType: "carbocation",
        },
        summary:
          "In SN1, leaving group departure is the slow rate-determining step, forming a planar sp² carbocation. Reactivity mirrors carbocation stability (resonance > 3° > 2° > 1°), and doubling nucleophile concentration does NOT change the rate.",
        hinglishIntuition:
          "SN1 mein nucleophile baad mein aata hai — slow step sirf C⁺ banna hai! Isliye Nu⁻ ki concentration badhane se speed 0% badhegi.",
        trapAlert:
          "Bridgehead halides (like 1-bromobicyclo[2.2.1]heptane) resist BOTH SN1 and SN2 because they can't flatten to sp² nor allow backside attack!",
        examWeightage: "Must-Know",
        questions: [
          {
            id: "chem-q-2a",
            prompt:
              "In the solvolysis of tert-butyl bromide in aqueous ethanol (SN1), if the concentration of the nucleophile (OH⁻) is doubled while keeping substrate constant, the initial rate of reaction will:",
            options: [
              "Double",
              "Quadruple",
              "Remain unchanged",
              "Halve",
            ],
            correctIndex: 2,
            distractorTraps: [
              "Rate = k[R-X]¹ — nucleophile is NOT in the rate-determining step!",
              "Not second-order in nucleophile.",
              "Correct! SN1 is unimolecular; RDS is C–Br ionization only.",
              "Adding OH⁻ never halves an SN1 ionization rate.",
            ],
            explanation:
              "SN1 rate depends solely on substrate concentration (Rate = k[t-BuBr]) because the nucleophile attacks only AFTER the slow carbocation formation step.",
            hinglishHook: "SN1 mein '1' ka matlab sirf 1 molecule (Substrate) slow step mein!",
            pyqTag: "NCERT Exemplar / NEET",
          },
        ],
      },
      {
        id: "chem-cp-3",
        index: 3,
        title: "1,2-Hydride & Methyl Shifts (Rearrangement Trap)",
        startSec: 3180,
        endSec: 4740,
        timestampLabel: "53:00 – 1:19:00",
        boardSnapshot: {
          heading: "Carbocation Rearrangement Rules",
          keyEquations: [
            "2° C⁺ → 3° C⁺ via 1,2-H⁻ or 1,2-CH₃⁻ shift",
            "Migratory aptitude: H⁻ > Ph⁻ > CH₃⁻",
            "Ring expansion: 4-member → 5-member relieves strain",
          ],
          visualNote:
            "Always pause after forming ANY carbocation in SN1/E1 and check adjacent carbons for a more stable C⁺!",
          diagramType: "carbocation",
        },
        summary:
          "Whenever an SN1 reaction forms a carbocation, check adjacent carbons for 1,2-hydride shift, 1,2-methyl shift, or ring expansion if it yields a more stable (3°, benzylic, or less strained) carbocation.",
        hinglishIntuition:
          "Carbocation bante hi 'padosi' ko dekho! Agar 1,2-shift se 2° se 3° ya resonance-stabilized C⁺ mil raha hai, toh bina rearrangement ke product banana sabse bada paap hai!",
        trapAlert:
          "Forgetting that hydride (H⁻) migrates faster than methyl (CH₃⁻) when both are available on the same adjacent carbon!",
        examWeightage: "High",
        questions: [
          {
            id: "chem-q-3a",
            prompt:
              "When 3-methylbutan-2-ol is heated with HBr (SN1 conditions), what is the MAJOR alkyl bromide formed?",
            options: [
              "2-bromo-3-methylbutane (unrearranged)",
              "2-bromo-2-methylbutane (rearranged via 1,2-H⁻ shift)",
              "1-bromo-3-methylbutane",
              "2-bromo-3-methylbut-1-ene",
            ],
            correctIndex: 1,
            distractorTraps: [
              "Direct substitution ignores the 2° → 3° carbocation rearrangement!",
              "Correct! Initial 2° carbocation at C2 undergoes 1,2-hydride shift from C3 to form a much more stable 3° carbocation, yielding 2-bromo-2-methylbutane.",
              "Primary halide cannot form here.",
              "Question asks for the major alkyl bromide under HBr substitution.",
            ],
            explanation:
              "Protonation + loss of H₂O gives a 2° carbocation at C2. A 1,2-H⁻ shift from C3 converts it to a stable 3° carbocation at C3, which Br⁻ attacks to give 2-bromo-2-methylbutane.",
            hinglishHook: "2° C⁺ bana → bagal wale C3 se H⁻ shift → 3° C⁺ major product!",
            pyqTag: "JEE / NEET Classic",
          },
        ],
      },
      {
        id: "chem-cp-4",
        index: 4,
        title: "Leaving Group Ability & Allylic/Benzylic Edge Cases",
        startSec: 4740,
        endSec: 6120,
        timestampLabel: "1:19:00 – 1:42:00",
        boardSnapshot: {
          heading: "Leaving Group & Hybridization Traps",
          keyEquations: [
            "LG order: I⁻ > Br⁻ > Cl⁻ >> F⁻",
            "Vinyl / Aryl halides: NO SN1, NO SN2 (partial double bond!)",
            "Allyl / Benzyl halides: Fast in BOTH SN1 & SN2",
          ],
          visualNote:
            "Weakest base = Best leaving group. Resonance in C–Cl of chlorobenzene blocks cleavage.",
          diagramType: "carbocation",
        },
        summary:
          "Weak bases are superior leaving groups (I⁻ > Br⁻ > Cl⁻ >> F⁻). Vinyl and aryl halides resist both SN1 and SN2 at normal conditions due to sp² C–X partial double-bond character.",
        hinglishIntuition:
          "Jo akela khush reh sake wahi best Leaving Group (I⁻ sabse bada aur shant). Aur chlorobenzene mein resonance ke kaaran C–Cl bond toote hi nahi!",
        trapAlert:
          "Confusing Allyl chloride (CH₂=CH–CH₂Cl, super reactive!) with Vinyl chloride (CH₂=CH–Cl, dead unreactive!).",
        examWeightage: "High",
        questions: [
          {
            id: "chem-q-4a",
            prompt:
              "Which compound undergoes SN1 solvolysis with AgNO₃/EtOH FASTEST at room temperature?",
            options: [
              "Chlorobenzene (C₆H₅Cl)",
              "Vinyl chloride (CH₂=CHCl)",
              "Benzyl chloride (C₆H₅CH₂Cl)",
              "1-Chloropropane (CH₃CH₂CH₂Cl)",
            ],
            correctIndex: 2,
            distractorTraps: [
              "Aryl halide has partial double-bond character and unstable phenyl cation.",
              "Vinyl cation is highly unstable and C–Cl has resonance double-bond character.",
              "Correct! Benzyl chloride forms the resonance-stabilized benzyl carbocation instantly, giving white AgCl precipitate.",
              "Primary alkyl chloride forms an unstable 1° carbocation very slowly.",
            ],
            explanation:
              "Benzyl chloride forms C₆H₅CH₂⁺ stabilized by 4 resonance structures across the benzene ring, reacting far faster than 1° alkyl, vinyl, or aryl halides.",
            hinglishHook: "Benzyl vs Phenyl confuse mat karna — Benzyl C⁺ resonance hero hai!",
            pyqTag: "NCERT / NEET Favorite",
          },
        ],
      },
    ],
  },
  {
    id: "pw-bio-cardiac-cycle",
    title: "Human Physiology L-04: Cardiac Cycle, ECG Waves & Double Circulation",
    batch: "Yakeen / Arjuna NEET UG",
    instructor: "NEET Bio Mastery Lab (PW Style)",
    subject: "Biology",
    exam: "NEET UG",
    durationSec: 5280,
    durationLabel: "1h 28m",
    sourceMode: "demo",
    validationReport: {
      totalCheckpoints: 4,
      groundedTimestamps: 4,
      fixedDrifts: 0,
      schemaValid: true,
      notes: [
        "All 4 NCERT-aligned physiology timestamps verified within 00:00 – 1:28:00",
        "Exact NCERT values (0.8s cycle, 70 mL SV, 5040 mL CO) validated",
      ],
    },
    checkpoints: [
      {
        id: "bio-cp-1",
        index: 1,
        title: "0.8s Cardiac Cycle Timing & Joint Diastole",
        startSec: 0,
        endSec: 1380,
        timestampLabel: "00:00 – 23:00",
        boardSnapshot: {
          heading: "Cardiac Cycle Phase Breakdown (0.8 sec)",
          keyEquations: [
            "Atrial Systole = 0.1 s  |  Atrial Diastole = 0.7 s",
            "Ventricular Systole = 0.3 s  |  Ventricular Diastole = 0.5 s",
            "Joint Diastole = 0.4 s (All 4 chambers relaxed)",
          ],
          visualNote:
            "70% of ventricular filling happens PASSIVELY during joint diastole; atrial systole adds only the final ~30%!",
          diagramType: "cardiac-ecg",
        },
        summary:
          "At 72 beats/min, one cardiac cycle lasts 0.8 seconds. Joint diastole occupies 0.4 s during which AV valves are open and semilunar valves are closed, passively filling ~70% of ventricles before atrial systole contributes the remaining ~30%.",
        hinglishIntuition:
          "Atrial systole bas 'final push' (30%) deta hai — 70% khoon toh Joint Diastole mein hi gravity/pressure se ventricles mein bhar chuka hota hai!",
        trapAlert:
          "NCERT Trap: Thinking atrial systole pumps 100% of blood into ventricles. It only increases ventricular flow by ~30%!",
        examWeightage: "Must-Know",
        questions: [
          {
            id: "bio-q-1a",
            prompt:
              "According to NCERT, during a normal 0.8 second cardiac cycle, for how long do all four chambers remain in a relaxed state (Joint Diastole), and what fraction of ventricular filling is added by Atrial Systole?",
            options: [
              "0.4 s; adds ~70% of ventricular filling",
              "0.4 s; increases flow into ventricles by ~30%",
              "0.3 s; adds ~50% of ventricular filling",
              "0.1 s; adds ~30% of ventricular filling",
            ],
            correctIndex: 1,
            distractorTraps: [
              "70% happens passively BEFORE atrial systole!",
              "Correct! Joint diastole = 0.4 s; Atrial systole (0.1 s) increases ventricular filling by ~30%.",
              "0.3 s is ventricular systole duration.",
              "0.1 s is atrial systole duration, not joint diastole.",
            ],
            explanation:
              "Joint diastole lasts 0.4 s (first half of ventricular diastole). Most (~70%) filling is passive; atrial systole (0.1 s) boosts ventricular filling by ~30%.",
            hinglishHook: "0.4s aaram (Joint Diastole) + 30% extra dhakka (Atrial Systole)!",
            pyqTag: "NCERT Line-by-Line NEET",
          },
        ],
      },
      {
        id: "bio-cp-2",
        index: 2,
        title: "Heart Sounds (Lub vs Dub) & Valve Closure Events",
        startSec: 1380,
        endSec: 2640,
        timestampLabel: "23:00 – 44:00",
        boardSnapshot: {
          heading: "Heart Sounds = Valve CLOSURE (Never Opening!)",
          keyEquations: [
            "1st Sound (LUB): Closure of Tricuspid & Bicuspid (AV) valves",
            "2nd Sound (DUB): Closure of Semilunar valves",
            "Stroke Volume (SV) = 70 mL  |  CO = 72 × 70 ≈ 5 L/min",
          ],
          visualNote:
            "LUB marks start of ventricular systole; DUB marks start of ventricular diastole.",
          diagramType: "cardiac-ecg",
        },
        summary:
          "Heart sounds are strictly produced by valve CLOSURES, never valve openings. LUB (S1) occurs at the onset of ventricular systole when AV valves snap shut; DUB (S2) occurs at the onset of ventricular diastole when semilunar valves snap shut.",
        hinglishIntuition:
          "Darwaza khulne pe aawaz nahi hoti, band hone pe 'THUD' hota hai! AV band = LUB, Semilunar band = DUB.",
        trapAlert:
          "Options saying 'opening of semilunar valves' are classic NEET distractors — valves NEVER make normal sounds when opening.",
        examWeightage: "Must-Know",
        questions: [
          {
            id: "bio-q-2a",
            prompt:
              "The second heart sound ('DUB') is heard at the beginning of ventricular diastole due to:",
            options: [
              "Opening of tricuspid and bicuspid valves",
              "Closure of tricuspid and bicuspid valves",
              "Closure of semilunar valves",
              "Opening of semilunar valves",
            ],
            correctIndex: 2,
            distractorTraps: [
              "Opening of valves does not produce normal heart sounds.",
              "Closure of AV (tricuspid & bicuspid) valves produces the FIRST sound (LUB).",
              "Correct! As ventricular pressure drops below aortic/pulmonary pressure, semilunar valves snap shut → DUB.",
              "Opening of valves never produces heart sounds.",
            ],
            explanation:
              "S1 (LUB) = closure of AV valves at start of ventricular systole. S2 (DUB) = closure of semilunar valves at start of ventricular diastole.",
            hinglishHook: "1st = AV band (LUB), 2nd = Semilunar band (DUB)!",
            pyqTag: "NEET 2020 / 2023 Repeat",
          },
        ],
      },
      {
        id: "bio-cp-3",
        index: 3,
        title: "ECG Waves (P, QRS, T) — Electrical vs Mechanical Trap",
        startSec: 2640,
        endSec: 4020,
        timestampLabel: "44:00 – 1:07:00",
        boardSnapshot: {
          heading: "Standard ECG Lead Interpretation",
          keyEquations: [
            "P-wave: Depolarisation of Atria (leads to atrial contraction)",
            "QRS complex: Depolarisation of Ventricles",
            "T-wave: Repolarisation of Ventricles (END of T = end of systole)",
          ],
          visualNote:
            "Count number of QRS complexes in a given time period to measure Heart Rate! (Atrial repolarisation is masked by QRS).",
          diagramType: "cardiac-ecg",
        },
        summary:
          "Each ECG peak reflects electrical depolarisation or repolarisation that precedes mechanical contraction/relaxation. P = atrial depolarisation, QRS = ventricular depolarisation, and the END of the T-wave marks the end of ventricular systole.",
        hinglishIntuition:
          "ECG bijli (electrical) dikhata hai, pump (mechanical) uske turant baad hota hai! Aur dhyaan rakhna: T-wave ka END ventricular systole ke khatam hone ka signal hai.",
        trapAlert:
          "NEET Favorite Trap: Confusing 'end of T-wave' (end of systole) with 'start of T-wave', or claiming ECG shows atrial repolarisation clearly (it's hidden inside QRS).",
        examWeightage: "Must-Know",
        questions: [
          {
            id: "bio-q-3a",
            prompt:
              "In a standard electrocardiogram (ECG), which event marks the END of ventricular systole?",
            options: [
              "Beginning of the P-wave",
              "Peak of the R-wave in QRS complex",
              "End of the T-wave",
              "Q-wave onset",
            ],
            correctIndex: 2,
            distractorTraps: [
              "P-wave represents atrial depolarisation.",
              "QRS complex initiates ventricular contraction (systole).",
              "Correct! T-wave represents ventricular repolarisation; NCERT explicitly states the end of T-wave marks the end of systole.",
              "Q-wave marks the start of ventricular depolarisation (start of systole).",
            ],
            explanation:
              "T-wave represents return of ventricles from excited to normal state (repolarisation), and the end of the T-wave marks the end of ventricular systole.",
            hinglishHook: "QRS = Systole shuru, End of T-wave = Systole khatam!",
            pyqTag: "NEET 2019 / 2024 Trap",
          },
        ],
      },
      {
        id: "bio-cp-4",
        index: 4,
        title: "Double Circulation & Hepatic Portal Bypass",
        startSec: 4020,
        endSec: 5280,
        timestampLabel: "1:07:00 – 1:28:00",
        boardSnapshot: {
          heading: "Pulmonary + Systemic + Hepatic Portal",
          keyEquations: [
            "Pulmonary: RV → Pulmonary Artery (Deoxy) → Lungs → Pulmonary Vein (Oxy) → LA",
            "Systemic: LV → Aorta → Tissues → Vena Cava → RA",
            "Hepatic Portal Vein: Intestine → Liver (before systemic vena cava!)",
          ],
          visualNote:
            "Arteries usually carry oxygenated blood EXCEPT Pulmonary Artery (and Umbilical Artery).",
          diagramType: "cardiac-ecg",
        },
        summary:
          "Human double circulation separates pulmonary (RV → Lungs → LA) and systemic (LV → Body → RA) circuits completely, preventing mixing of oxygenated and deoxygenated blood. The hepatic portal vein delivers nutrient-rich blood from the digestive tract to the liver before entering systemic circulation.",
        hinglishIntuition:
          "Portal matlab 'Shortcut bridge between two capillary beds' — khana absorb karke seedha dil pe mat bhejo, pehle Liver mein check-post (detox + storage) lagao!",
        trapAlert:
          "Hepatic Portal Vein carries blood FROM intestine TO liver (not from liver to vena cava — that's the Hepatic Vein!).",
        examWeightage: "Medium",
        questions: [
          {
            id: "bio-q-4a",
            prompt:
              "The hepatic portal vein drains blood directly into the liver from the:",
            options: [
              "Heart (right atrium)",
              "Intestine / digestive tract",
              "Kidneys",
              "Lungs",
            ],
            correctIndex: 1,
            distractorTraps: [
              "Hepatic vein (not hepatic portal vein) drains from liver into inferior vena cava toward the right atrium.",
              "Correct! Hepatic portal system connects the digestive tract (intestine) directly to the liver before systemic return.",
              "Renal vein drains kidneys directly to inferior vena cava.",
              "Pulmonary veins drain lungs to left atrium.",
            ],
            explanation:
              "NCERT states: A unique vascular connection exists between the digestive tract and liver called the hepatic portal system; the hepatic portal vein carries blood from intestine to liver.",
            hinglishHook: "Intestine → Hepatic PORTAL Vein → Liver → Hepatic Vein → IVC!",
            pyqTag: "NCERT Direct / NEET",
          },
        ],
      },
    ],
  },
];
