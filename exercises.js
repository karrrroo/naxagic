// Exercise data dictionary for MediaPipe PoseLandmarker rep counter

window.EXERCISES = {
  squat: {
    name: "Squat",
    nameHy: "Կքանիստ",
    landmarks: ["hip", "knee", "ankle"],
    landmarkIndices: {
      left:  { hip: 23, knee: 25, ankle: 27 },
      right: { hip: 24, knee: 26, ankle: 28 }
    },
    up: 160,
    down: 100,
    direction: "lower",
    expectedRange: 60,
    feedback: "Go lower",
    feedbackHy: "Ավելի ցածր իջեք",
    view: "front or side",
    formChecks: [
      { description: "Keep knees behind toes", descriptionHy: "Ծնկները պահեք մատներից հետ", check: "knee_alignment" },
      { description: "Keep your back straight", descriptionHy: "Մեջքը ուղիղ պահեք", check: "back_straight" }
    ]
  },

  deadlift: {
    name: "Deadlift",
    nameHy: "Ձգում (Դեդլիֆթ)",
    landmarks: ["shoulder", "hip", "knee"],
    landmarkIndices: {
      left:  { shoulder: 11, hip: 23, knee: 25 },
      right: { shoulder: 12, hip: 24, knee: 26 }
    },
    up: 165,
    down: 110,
    direction: "lower",
    expectedRange: 55,
    feedback: "Keep your back straight",
    feedbackHy: "Մեջքը ուղիղ պահեք",
    view: "side-on",
    formChecks: [
      { description: "Maintain a neutral spine", descriptionHy: "Պահպանեք ողնաշարի չեզոք դիրքը", check: "spine_neutral" },
      { description: "Drive through the heels", descriptionHy: "Հրվեք կրունկներից", check: "heel_drive" }
    ]
  },

  pushup: {
    name: "Push-up",
    nameHy: "Հրում գետնից",
    landmarks: ["shoulder", "elbow", "wrist"],
    landmarkIndices: {
      left:  { shoulder: 11, elbow: 13, wrist: 15 },
      right: { shoulder: 12, elbow: 14, wrist: 16 }
    },
    up: 155,
    down: 90,
    direction: "lower",
    expectedRange: 65,
    feedback: "Keep your hips in line",
    feedbackHy: "Կոնքերը պահեք ուղիղ գծով",
    view: "side-on",
    formChecks: [
      { description: "Keep hips level with shoulders", descriptionHy: "Կոնքերը պահեք ուսերի հետ նույն հարթության վրա", check: "hip_alignment" },
      { description: "Lower chest to the ground", descriptionHy: "Կուրծքը իջեցրեք գետնին", check: "depth" }
    ]
  },

  bicep_curl: {
    name: "Bicep Curl",
    nameHy: "Երկգլուխ մկանի ծալում",
    landmarks: ["shoulder", "elbow", "wrist"],
    landmarkIndices: {
      left:  { shoulder: 11, elbow: 13, wrist: 15 },
      right: { shoulder: 12, elbow: 14, wrist: 16 }
    },
    up: 45,
    down: 155,
    direction: "higher",
    expectedRange: 110,
    feedback: "Do not swing",
    feedbackHy: "Մի ճոճվեք",
    view: "front or side",
    formChecks: [
      { description: "Keep elbows pinned to your sides", descriptionHy: "Արմունկները պահեք կողքերին սեղմած", check: "elbow_stable" },
      { description: "Control the lowering phase", descriptionHy: "Վերահսկեք իջեցման փուլը", check: "eccentric_control" }
    ]
  },

  shoulder_press: {
    name: "Shoulder Press",
    nameHy: "Ուսերի սեղմում վեր",
    landmarks: ["shoulder", "elbow", "wrist"],
    landmarkIndices: {
      left:  { shoulder: 11, elbow: 13, wrist: 15 },
      right: { shoulder: 12, elbow: 14, wrist: 16 }
    },
    up: 95,
    down: 165,
    direction: "higher",
    expectedRange: 70,
    feedback: "Press overhead",
    feedbackHy: "Բարձրացրեք գլխից վեր",
    view: "front",
    formChecks: [
      { description: "Fully extend arms overhead", descriptionHy: "Ձեռքերը լիովին ուղղեք վերևում", check: "full_extension" },
      { description: "Do not arch your lower back", descriptionHy: "Մեջքի ստորին հատվածը մի կորացրեք", check: "back_arch" }
    ]
  },

  lunge: {
    name: "Lunge",
    nameHy: "Առաջքայլ (Լանջ)",
    landmarks: ["hip", "knee", "ankle"],
    landmarkIndices: {
      left:  { hip: 23, knee: 25, ankle: 27 },
      right: { hip: 24, knee: 26, ankle: 28 }
    },
    up: 160,
    down: 100,
    direction: "lower",
    expectedRange: 60,
    feedback: "Keep your knee aligned",
    feedbackHy: "Ծունկը պահեք ուղիղ",
    view: "side-on",
    formChecks: [
      { description: "Front knee should not pass toes", descriptionHy: "Առջևի ծունկը չպետք է անցնի մատներից", check: "knee_over_toe" },
      { description: "Keep torso upright", descriptionHy: "Իրանը ուղիղ պահեք", check: "torso_upright" }
    ]
  },

  situp: {
    name: "Sit-up",
    nameHy: "Որովայնի բարձրացում",
    landmarks: ["shoulder", "hip", "knee"],
    landmarkIndices: {
      left:  { shoulder: 11, hip: 23, knee: 25 },
      right: { shoulder: 12, hip: 24, knee: 26 }
    },
    up: 80,
    down: 140,
    direction: "higher",
    expectedRange: 60,
    feedback: "Curl your torso",
    feedbackHy: "Բարձրացրեք իրանը",
    view: "side-on",
    formChecks: [
      { description: "Engage your core throughout", descriptionHy: "Ամբողջ ընթացքում լարեք որովայնի մկանները", check: "core_engagement" },
      { description: "Do not pull on your neck", descriptionHy: "Պարանոցից մի քաշեք", check: "neck_safe" }
    ]
  },

  jumping_jack: {
    name: "Jumping Jack",
    nameHy: "Ցատկ բացվող ձեռքերով",
    landmarks: ["hip", "shoulder", "wrist"],
    landmarkIndices: {
      left:  { hip: 23, shoulder: 11, wrist: 15 },
      right: { hip: 24, shoulder: 12, wrist: 16 }
    },
    up: 150,
    down: 45,
    direction: "lower",
    expectedRange: 105,
    feedback: "Open arms and feet",
    feedbackHy: "Բացեք ձեռքերն ու ոտքերը",
    view: "front",
    formChecks: [
      { description: "Fully extend arms overhead", descriptionHy: "Ձեռքերը լիովին բարձրացրեք վեր", check: "arm_extension" },
      { description: "Land softly on the balls of your feet", descriptionHy: "Մեղմ վայրէջք կատարեք ոտնաթաթերի վրա", check: "soft_landing" }
    ]
  },

  pullup: {
    name: "Pull-up",
    nameHy: "Ձգում ձողի վրա",
    landmarks: ["shoulder", "elbow", "wrist"],
    landmarkIndices: {
      left:  { shoulder: 11, elbow: 13, wrist: 15 },
      right: { shoulder: 12, elbow: 14, wrist: 16 }
    },
    up: 155,
    down: 70,
    direction: "lower",
    expectedRange: 85,
    feedback: "Pull your chin over the bar",
    feedbackHy: "Կզակը բարձրացրեք ձողից վեր",
    view: "front or side",
    formChecks: [
      { description: "Avoid kipping or swinging", descriptionHy: "Խուսափեք ճոճվելուց", check: "no_kip" },
      { description: "Fully extend arms at the bottom", descriptionHy: "Ներքևում ձեռքերը լիովին ուղղեք", check: "full_hang" }
    ]
  },

  glute_bridge: {
    name: "Glute Bridge",
    nameHy: "Կոնքի բարձրացում",
    landmarks: ["shoulder", "hip", "knee"],
    landmarkIndices: {
      left:  { shoulder: 11, hip: 23, knee: 25 },
      right: { shoulder: 12, hip: 24, knee: 26 }
    },
    up: 165,
    down: 120,
    direction: "lower",
    expectedRange: 45,
    feedback: "Lift your hips",
    feedbackHy: "Բարձրացրեք կոնքերը",
    view: "side-on",
    formChecks: [
      { description: "Squeeze glutes at the top", descriptionHy: "Վերևում սեղմեք նստատեղի մկանները", check: "glute_squeeze" },
      { description: "Keep feet flat on the floor", descriptionHy: "Ոտնաթաթերը հարթ պահեք գետնին", check: "feet_flat" }
    ]
  },

  lateral_raise: {
    name: "Lateral Raise",
    nameHy: "Ձեռքերի բարձրացում կողք",
    landmarks: ["elbow", "shoulder", "hip"],
    landmarkIndices: {
      left:  { elbow: 13, shoulder: 11, hip: 23 },
      right: { elbow: 14, shoulder: 12, hip: 24 }
    },
    up: 30,
    down: 80,
    direction: "higher",
    expectedRange: 50,
    feedback: "Raise to shoulder height",
    feedbackHy: "Բարձրացրեք մինչև ուսերի բարձրությունը",
    view: "front",
    formChecks: [
      { description: "Keep a slight bend in your elbows", descriptionHy: "Արմունկները թեթևակի ծալված պահեք", check: "elbow_bend" },
      { description: "Do not shrug your shoulders", descriptionHy: "Ուսերը մի բարձրացրեք", check: "no_shrug" }
    ]
  },

  high_knees: {
    name: "High Knees",
    nameHy: "Բարձր ծնկներ",
    landmarks: ["hip", "knee", "ankle"],
    landmarkIndices: {
      left:  { hip: 23, knee: 25, ankle: 27 },
      right: { hip: 24, knee: 26, ankle: 28 }
    },
    up: 165,
    down: 85,
    direction: "lower",
    expectedRange: 80,
    feedback: "Lift your knee higher",
    feedbackHy: "Ծունկը ավելի բարձր բարձրացրեք",
    view: "front",
    formChecks: [
      { description: "Drive knees to hip height", descriptionHy: "Ծնկները բարձրացրեք կոնքի բարձրության", check: "knee_height" },
      { description: "Stay on the balls of your feet", descriptionHy: "Մնացեք ոտնաթաթերի առջևի մասի վրա", check: "foot_position" }
    ]
  },

  plank: {
    name: "Plank",
    nameHy: "Պլանկա",
    landmarks: ["shoulder", "hip", "ankle"],
    landmarkIndices: {
      left:  { shoulder: 11, hip: 23, ankle: 27 },
      right: { shoulder: 12, hip: 24, ankle: 28 }
    },
    up: 180,
    down: 160,
    direction: "timer",
    expectedRange: 20,
    feedback: "Keep your body straight",
    feedbackHy: "Մարմինը ուղիղ պահեք",
    view: "side-on",
    formChecks: [
      { description: "Do not let your hips sag", descriptionHy: "Թույլ մի տվեք, որ կոնքերը կախվեն", check: "hip_sag" },
      { description: "Keep your core tight", descriptionHy: "Որովայնի մկանները լարված պահեք", check: "core_tight" }
    ]
  },

  wall_sit: {
    name: "Wall Sit",
    nameHy: "Նստած դիրք պատի մոտ",
    landmarks: ["hip", "knee", "ankle"],
    landmarkIndices: {
      left:  { hip: 23, knee: 25, ankle: 27 },
      right: { hip: 24, knee: 26, ankle: 28 }
    },
    up: 100,
    down: 80,
    direction: "timer",
    expectedRange: 20,
    feedback: "Hold the wall sit",
    feedbackHy: "Պահեք դիրքը պատի մոտ",
    view: "side-on",
    formChecks: [
      { description: "Keep thighs parallel to the floor", descriptionHy: "Ազդրերը պահեք հատակին զուգահեռ", check: "thigh_parallel" },
      { description: "Press your back flat against the wall", descriptionHy: "Մեջքը հարթ սեղմեք պատին", check: "back_flat" }
    ]
  }
};
