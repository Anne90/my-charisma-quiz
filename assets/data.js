export const DIMENSIONS = [
  {
    key: "presence",
    label: "Presence",
    shortLabel: "Presence",
    description: "How deeply you stay grounded in the moment and make others feel genuinely heard."
  },
  {
    key: "warmth",
    label: "Warmth",
    shortLabel: "Warmth",
    description: "How effortlessly you radiate safety, openness, and approachable goodwill."
  },
  {
    key: "power",
    label: "Power",
    shortLabel: "Power",
    description: "How strongly you project composure, conviction, and quiet or bold authority."
  },
  {
    key: "expressiveness",
    label: "Expressiveness",
    shortLabel: "Expressive",
    description: "How vividly you spark energy through wit, storytelling, and emotional range."
  }
];

export const ARCHETYPES = {
  panther: {
    id: "panther",
    slug: "panther",
    name: "The Panther",
    styleName: "Quiet Magnetism",
    animal: "Panther",
    accent: "#2d3a3a",
    badgeBg: "#edf2f1",
    tagline: "Calm, deliberate, and quietly intense — you draw people in without raising your voice.",
    traits: ["Grounded Composure", "Deep Listener", "Deliberate Pacing"],
    vibeNote: "Think of composed, slow-burn screen presence — steady eye contact, unhurried pauses, and words that carry weight because you never waste them.",
    celebrityParallels: [
      { name: "Keanu Reeves", note: "Unhurried calm and grounded sincerity" },
      { name: "Cillian Murphy", note: "Steady gaze and understated intensity" },
      { name: "Cate Blanchett", note: "Poised composure and deliberate pacing" }
    ],
    targetProfile: { presence: 92, warmth: 58, power: 84, expressiveness: 42 },
    strengths: [
      "You create instant gravity in noisy rooms simply by staying calm and unhurried.",
      "People trust you with real conversations because your attention feels undivided and sincere.",
      "Your measured pauses make your opinions land harder than louder voices around you."
    ],
    blindSpots: [
      "Strangers may misread your calm reserve as aloofness or disinterest before they get to know you.",
      "In fast-moving group discussions, waiting for the ideal opening can let louder voices steer the agenda."
    ],
    habits: [
      "Offer a brief warm smile in the first two seconds of greeting someone so your composure reads as inviting rather than guarded.",
      "Use a concise verbal bridge ('Here is the angle I see...') earlier in meetings to claim the floor without rushing.",
      "Share one small personal reaction before jumping to analysis so teammates feel your warmth as well as your depth."
    ],
    summary: "Panther charisma relies on high presence and quiet power rather than volume. You pull attention toward you by staying centered, observant, and intentional.",
    pageUrl: "/types/panther"
  },
  fox: {
    id: "fox",
    slug: "fox",
    name: "The Fox",
    styleName: "Quick-Witted Charm",
    animal: "Fox",
    accent: "#c5642a",
    badgeBg: "#fdf0e6",
    tagline: "Sharp, playful, and fast on your feet — you win rooms with timing, curiosity, and effortless banter.",
    traits: ["Quick Wit", "Socially Agile", "Playful Curiosity"],
    vibeNote: "Think of agile, quick-thinking charm — effortless banter, self-aware humor, and the instinct to read a room's vibe within seconds.",
    celebrityParallels: [
      { name: "Ryan Reynolds", note: "Self-aware banter and effortless timing" },
      { name: "Emma Stone", note: "Playful wit and conversational agility" },
      { name: "Robert Downey Jr.", note: "Razor-sharp improvisational charm" }
    ],
    targetProfile: { presence: 74, warmth: 76, power: 68, expressiveness: 90 },
    strengths: [
      "You defuse tension rapidly with sharp observations and well-timed lightness.",
      "You adapt cleanly across different crowds, from formal executives to casual friends.",
      "People remember conversations with you because they feel mentally stimulating and fun."
    ],
    blindSpots: [
      "Using humor automatically can sometimes mask what you truly think when a serious stance is needed.",
      "Moving quickly from topic to topic can leave slower processors feeling slightly outpaced."
    ],
    habits: [
      "When making a serious point, drop the joke and hold eye contact for one extra beat after your sentence ends.",
      "Ask one deeper follow-up question ('What made that click for you?') before pivoting to a witty remark.",
      "Slow your cadence by 15% during high-stakes pitches so your authority matches your agility."
    ],
    summary: "Fox charisma blends high expressiveness with sharp social intelligence. You charm people by staying nimble, observant, and playfully engaging.",
    pageUrl: "/types/fox"
  },
  lion: {
    id: "lion",
    slug: "lion",
    name: "The Lion",
    styleName: "Commanding Authority",
    animal: "Lion",
    accent: "#9e5c16",
    badgeBg: "#fbf2e3",
    tagline: "Bold, decisive, and unmistakably present — people naturally look to you when a room needs direction.",
    traits: ["Decisive Presence", "High Conviction", "Natural Room-Setter"],
    vibeNote: "Think of decisive executive or stage leadership — upright posture, clear direction, and the calm willingness to take responsibility when stakes rise.",
    celebrityParallels: [
      { name: "Denzel Washington", note: "Unmistakable command and calm authority" },
      { name: "Viola Davis", note: "High-conviction clarity and grounded power" },
      { name: "Idris Elba", note: "Decisive poise and natural room-setting gravitas" }
    ],
    targetProfile: { presence: 78, warmth: 52, power: 95, expressiveness: 76 },
    strengths: [
      "You project clarity and courage in uncertain moments, which lowers everyone else's anxiety.",
      "You communicate decisions crisply without hedging or burying the headline.",
      "People feel protected and energized when you champion a shared goal."
    ],
    blindSpots: [
      "High conviction without visible warmth can accidentally intimidate quieter teammates into holding back great ideas.",
      "Jumping swiftly into solution mode may make friends feel managed rather than heard."
    ],
    habits: [
      "Start tense meetings by inviting quieter voices first ('Before I share my take, what are you seeing?').",
      "Soften your shoulders and nod slowly while listening so people experience your strength as supportive.",
      "Celebrate specific contributions from others out loud to pair your high power with magnetic goodwill."
    ],
    summary: "Lion charisma is anchored in high power and decisive presence. You command space naturally and inspire confidence when a group needs clear leadership.",
    pageUrl: "/types/lion"
  },
  "golden-retriever": {
    id: "golden-retriever",
    slug: "golden-retriever",
    name: "The Golden Retriever",
    styleName: "Radiant Warmth",
    animal: "Golden Retriever",
    accent: "#b57c1e",
    badgeBg: "#fcf5e4",
    tagline: "Open, sincere, and disarmingly kind — you make strangers feel like old friends within minutes.",
    traits: ["Disarming Warmth", "Genuine Enthusiasm", "Trust Builder"],
    vibeNote: "Think of sunlit, heart-forward hospitality — genuine curiosity, open body language, and the rare gift of making people feel immediately safe and valued.",
    celebrityParallels: [
      { name: "Tom Hanks", note: "Universal warmth and disarming sincerity" },
      { name: "Pedro Pascal", note: "Unguarded enthusiasm and instant safety" },
      { name: "Jennifer Garner", note: "Sunlit hospitality and genuine kindness" }
    ],
    targetProfile: { presence: 86, warmth: 96, power: 48, expressiveness: 74 },
    strengths: [
      "You build rapid psychological safety, turning guarded strangers into loyal allies.",
      "Your genuine enthusiasm for other people's wins makes everyone feel energized around you.",
      "You remember small personal details that make people feel deeply seen."
    ],
    blindSpots: [
      "Over-accommodating in negotiations or meetings can cause others to underestimate your authority.",
      "Saying yes too quickly to keep harmony can quietly drain your energy."
    ],
    habits: [
      "Practice pausing two full seconds before answering a tough request — calm stillness instantly raises perceived authority.",
      "State clear boundaries warmly ('I would love to help, and Thursday afternoon is the earliest I can do it well').",
      "Lower your vocal pitch slightly at the end of key statements instead of rising like a question."
    ],
    summary: "Golden Retriever charisma leads with extraordinary warmth and sincere presence. You draw people close by radiating authenticity, loyalty, and immediate comfort.",
    pageUrl: "/types/golden-retriever"
  },
  dolphin: {
    id: "dolphin",
    slug: "dolphin",
    name: "The Dolphin",
    styleName: "Playful Connector",
    animal: "Dolphin",
    accent: "#1e6e73",
    badgeBg: "#e6f5f5",
    tagline: "Bright, inclusive, and socially buoyant — you turn awkward clusters of strangers into lively communities.",
    traits: ["Effortless Connector", "Uplifting Energy", "Group Catalyst"],
    vibeNote: "Think of effortless talk-show host energy — sparkling warmth, playful inclusivity, and a sixth sense for pulling quiet outsiders right into the conversation.",
    celebrityParallels: [
      { name: "Paul Rudd", note: "Playful ease that lifts every group" },
      { name: "Kelly Clarkson", note: "Buoyant, inclusive talk-show warmth" },
      { name: "Graham Norton", note: "Effortless connector who unites a room" }
    ],
    targetProfile: { presence: 72, warmth: 90, power: 60, expressiveness: 88 },
    strengths: [
      "You spot people standing on the edges of a group and effortlessly weave them into the conversation.",
      "Your upbeat, collaborative vibe makes teamwork and social gatherings feel lighter and more alive.",
      "You build wide, cross-pollinated networks simply by enjoying people."
    ],
    blindSpots: [
      "Keeping the energy bright for everyone can sometimes make you skim past heavy or uncomfortable topics.",
      "Spreading your attention across the whole room can leave one-on-one conversations feeling brief."
    ],
    habits: [
      "Pick one person per event to give five uninterrupted minutes of phone-free, unhurried focus.",
      "Let brief silences breathe in serious conversations instead of rushing to cheer the mood up.",
      "Pair your natural friendliness with one concrete point of view in work settings so people see your strategic edge."
    ],
    summary: "Dolphin charisma combines high warmth and buoyant expressiveness. You lift the emotional temperature of any group and connect people who would never have met.",
    pageUrl: "/types/dolphin"
  },
  peacock: {
    id: "peacock",
    slug: "peacock",
    name: "The Peacock",
    styleName: "Expressive Visionary",
    animal: "Peacock",
    accent: "#28588c",
    badgeBg: "#eaf1fa",
    tagline: "Vivid, theatrical, and unforgettable — you captivate audiences through bold ideas and standout storytelling.",
    traits: ["Magnetic Storytelling", "Unmistakable Flair", "Bold Vision"],
    vibeNote: "Think of standout stage or creative-director charisma — memorable framing, expressive delivery, and the courage to own a distinct point of view.",
    celebrityParallels: [
      { name: "Lady Gaga", note: "Fearless artistic flair and bold storytelling" },
      { name: "Zendaya", note: "Expressive poise and magnetic presence" },
      { name: "Lin-Manuel Miranda", note: "Vivid creative energy and narrative spark" }
    ],
    targetProfile: { presence: 64, warmth: 66, power: 82, expressiveness: 96 },
    strengths: [
      "You turn dry concepts into vivid stories that people quote long after the conversation ends.",
      "You aren't afraid to stand out visually or intellectually, which naturally signals confidence.",
      "You energize rooms and inspire others to think bigger."
    ],
    blindSpots: [
      "When you are excited about an idea, you can accidentally dominate airtime without noticing.",
      "High theatrical energy can feel intense to reserved listeners unless balanced with grounded listening."
    ],
    habits: [
      "After telling a compelling story, immediately pass the spotlight ('How did you experience that on your end?').",
      "Use quiet contrast — dropping your volume slightly before a key takeaway pulls people even closer.",
      "Anchor bold visions with one simple, practical next step so pragmatic listeners buy in fast."
    ],
    summary: "Peacock charisma thrives on high expressiveness and bold creative power. You command attention through vivid storytelling, originality, and unmistakable energy.",
    pageUrl: "/types/peacock"
  }
};

export const CELEBRITY_DISCLAIMER =
  "Illustrative style parallels based on public persona and screen presence; no affiliation or endorsement implied.";

export const ARCHETYPE_ORDER = [
  "panther",
  "fox",
  "lion",
  "golden-retriever",
  "dolphin",
  "peacock"
];

export const ANIMAL_SVGS = {
  panther: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#edf2f1"/>
    <path d="M18 22L22 12L29 19H35L42 12L46 22C49 27 49 36 45 43C41 49 36 52 32 52C28 52 23 49 19 43C15 36 15 27 18 22Z" fill="#222a2a"/>
    <path d="M23 29L29 31L24 33Z" fill="#f3b64c"/>
    <path d="M41 29L35 31L40 33Z" fill="#f3b64c"/>
    <path d="M29 39H35L32 43Z" fill="#6f807e"/>
    <path d="M27 45C29 47 35 47 37 45" stroke="#8fa19f" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  fox: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#fdf0e6"/>
    <path d="M16 14L27 23H37L48 14L46 33L32 50L18 33L16 14Z" fill="#cf672b"/>
    <path d="M18 33L28 35L32 50L18 33Z" fill="#fff7f0"/>
    <path d="M46 33L36 35L32 50L46 33Z" fill="#fff7f0"/>
    <circle cx="25" cy="31" r="2.2" fill="#1f2421"/>
    <circle cx="39" cy="31" r="2.2" fill="#1f2421"/>
    <circle cx="32" cy="46" r="3" fill="#1f2421"/>
  </svg>`,
  lion: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#fbf2e3"/>
    <path d="M32 9L38 14L46 13L49 20L55 25L53 33L55 41L48 46L44 53L36 52L32 56L28 52L20 53L16 46L9 41L11 33L9 25L15 20L18 13L26 14L32 9Z" fill="#a86018"/>
    <circle cx="32" cy="34" r="15" fill="#e5ad55"/>
    <circle cx="26" cy="31" r="2.2" fill="#231c15"/>
    <circle cx="38" cy="31" r="2.2" fill="#231c15"/>
    <path d="M29 37H35L32 41Z" fill="#6b3b0e"/>
    <path d="M27 43C29 45 35 45 37 43" stroke="#6b3b0e" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  "golden-retriever": `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#fcf5e4"/>
    <path d="M18 22C13 24 11 33 14 41C16 44 20 43 21 38" fill="#c78d34"/>
    <path d="M46 22C51 24 53 33 50 41C48 44 44 43 43 38" fill="#c78d34"/>
    <rect x="18" y="17" width="28" height="33" rx="14" fill="#eab75e"/>
    <circle cx="26" cy="30" r="2.3" fill="#241c14"/>
    <circle cx="38" cy="30" r="2.3" fill="#241c14"/>
    <ellipse cx="32" cy="38" rx="4.2" ry="3" fill="#3b2819"/>
    <path d="M26 43C28.5 46.5 35.5 46.5 38 43" stroke="#5c3c20" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,
  dolphin: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#e6f5f5"/>
    <path d="M14 40C17 24 31 15 44 20C49 22 52 27 54 30C49 30 46 31 44 33C42 40 34 45 25 44C21 44 18 46 14 49C15 45 16 42 14 40Z" fill="#237a80"/>
    <path d="M31 19L37 12L38 20Z" fill="#1a5e63"/>
    <path d="M23 39C28 40 36 38 41 32" stroke="#b9e6e8" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="43" cy="26" r="2" fill="#ffffff"/>
  </svg>`,
  peacock: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#eaf1fa"/>
    <path d="M32 45L14 26C19 18 26 14 32 14C38 14 45 18 50 26L32 45Z" fill="#266473"/>
    <circle cx="21" cy="25" r="4" fill="#e5ad42"/>
    <circle cx="21" cy="25" r="1.8" fill="#1e3d66"/>
    <circle cx="32" cy="19" r="4.2" fill="#e5ad42"/>
    <circle cx="32" cy="19" r="2" fill="#1e3d66"/>
    <circle cx="43" cy="25" r="4" fill="#e5ad42"/>
    <circle cx="43" cy="25" r="1.8" fill="#1e3d66"/>
    <path d="M28 46C28 38 30 33 32 31C34 33 36 38 36 46C36 50 34 52 32 52C30 52 28 50 28 46Z" fill="#214f8a"/>
    <circle cx="32" cy="31" r="4.5" fill="#214f8a"/>
    <path d="M32 32L35 33.5L32 35Z" fill="#f0b646"/>
  </svg>`
};

export const QUESTIONS = [
  {
    id: 1,
    context: "First Impressions",
    dimension: "Presence & Energy",
    prompt: "You walk into a lively gathering where you only know one person, and they are busy across the room. What is your natural first move?",
    options: [
      {
        text: "Take a slow breath, scan the room calmly, and join a smaller conversation once you spot an opening.",
        scores: { presence: 4, warmth: 2, power: 3, expressiveness: 1 },
        boost: { panther: 2 }
      },
      {
        text: "Walk up to someone standing near the drinks and open with a quick, playful observation about the event.",
        scores: { presence: 2, warmth: 3, power: 2, expressiveness: 4 },
        boost: { fox: 2, dolphin: 1 }
      },
      {
        text: "Spot the person who looks a bit unsure or alone, smile warmly, and introduce yourself right away.",
        scores: { presence: 3, warmth: 4, power: 1, expressiveness: 2 },
        boost: { "golden-retriever": 2, dolphin: 1 }
      },
      {
        text: "Step straight into the center of the room with relaxed posture and strike up a confident conversation with the host.",
        scores: { presence: 2, warmth: 1, power: 4, expressiveness: 3 },
        boost: { lion: 2, peacock: 1 }
      }
    ]
  },
  {
    id: 2,
    context: "Workplace Friction",
    dimension: "Power & Composure",
    prompt: "Midway through sharing an idea in a meeting, a colleague cuts you off to push a competing point. How do you respond?",
    options: [
      {
        text: "Hold steady eye contact, let them finish without flinching, pause for a beat, and calmly steer back to your core point.",
        scores: { presence: 4, warmth: 1, power: 4, expressiveness: 1 },
        boost: { panther: 2, lion: 1 }
      },
      {
        text: "Acknowledge their angle warmly, then clearly bridge back: 'Love that energy—here is how both pieces fit together.'",
        scores: { presence: 3, warmth: 4, power: 2, expressiveness: 2 },
        boost: { "golden-retriever": 2, dolphin: 1 }
      },
      {
        text: "Smile, drop a light, sharp quip that relaxes the room, and reframe the debate on your own terms.",
        scores: { presence: 2, warmth: 2, power: 3, expressiveness: 4 },
        boost: { fox: 2 }
      },
      {
        text: "Speak up firmly right away to finish your sentence so the team hears the full picture before debating.",
        scores: { presence: 2, warmth: 1, power: 4, expressiveness: 3 },
        boost: { lion: 2, peacock: 1 }
      }
    ]
  },
  {
    id: 3,
    context: "Deep Listening",
    dimension: "Presence",
    prompt: "A friend is venting about a stressful week at a noisy café, and your phone buzzes twice on the table. What usually happens?",
    options: [
      {
        text: "You flip the phone face down without glancing at it and stay locked into their story until they finish.",
        scores: { presence: 4, warmth: 3, power: 2, expressiveness: 1 },
        boost: { panther: 2, "golden-retriever": 1 }
      },
      {
        text: "You lean in, mirror their emotion, and immediately ask gentle questions that help them feel understood.",
        scores: { presence: 3, warmth: 4, power: 1, expressiveness: 2 },
        boost: { "golden-retriever": 2, dolphin: 1 }
      },
      {
        text: "You listen closely, then help them zoom out with a clear, practical game plan to fix the root issue.",
        scores: { presence: 3, warmth: 1, power: 4, expressiveness: 1 },
        boost: { lion: 2 }
      },
      {
        text: "You validate their frustration, then spin a vivid, relatable story that gets them laughing through the stress.",
        scores: { presence: 2, warmth: 3, power: 1, expressiveness: 4 },
        boost: { dolphin: 1, peacock: 2, fox: 1 }
      }
    ]
  },
  {
    id: 4,
    context: "Group Dynamics",
    dimension: "Warmth & Inclusion",
    prompt: "You are at a group dinner and notice one quieter guest has barely spoken for twenty minutes. What do you do?",
    options: [
      {
        text: "Casually toss them an easy, fun prompt tied to the conversation so they can jump in without feeling put on the spot.",
        scores: { presence: 3, warmth: 4, power: 2, expressiveness: 3 },
        boost: { dolphin: 2, "golden-retriever": 1 }
      },
      {
        text: "Turn to them directly during a pause and start a genuine one-on-one side conversation.",
        scores: { presence: 4, warmth: 3, power: 2, expressiveness: 1 },
        boost: { panther: 2, "golden-retriever": 1 }
      },
      {
        text: "Crack an inclusive joke aimed across the table that lowers everyone's guard and invites reactions.",
        scores: { presence: 2, warmth: 2, power: 2, expressiveness: 4 },
        boost: { fox: 2, peacock: 1 }
      },
      {
        text: "Use your voice to pause the table briefly and spotlight something interesting you know they are working on.",
        scores: { presence: 2, warmth: 2, power: 4, expressiveness: 2 },
        boost: { lion: 2 }
      }
    ]
  },
  {
    id: 5,
    context: "Storytelling",
    dimension: "Expressiveness",
    prompt: "When you recount a wild travel or work story to friends, what makes people lean in?",
    options: [
      {
        text: "Your vivid pacing, facial expressions, and dramatic build-up that make everyone feel like they were right there.",
        scores: { presence: 2, warmth: 2, power: 3, expressiveness: 4 },
        boost: { peacock: 2 }
      },
      {
        text: "Your sharp punchlines, unexpected callbacks, and dry timing.",
        scores: { presence: 2, warmth: 2, power: 2, expressiveness: 4 },
        boost: { fox: 2 }
      },
      {
        text: "Your understated delivery—you keep it brief and calm, which makes the twist land twice as hard.",
        scores: { presence: 4, warmth: 1, power: 3, expressiveness: 1 },
        boost: { panther: 2 }
      },
      {
        text: "Your infectious warmth and laughter—you pull everyone else's reactions into the story as you tell it.",
        scores: { presence: 2, warmth: 4, power: 1, expressiveness: 3 },
        boost: { dolphin: 2, "golden-retriever": 1 }
      }
    ]
  },
  {
    id: 6,
    context: "Everyday Friction",
    dimension: "Power & Tact",
    prompt: "Someone brazenly cuts right in front of you in a long coffee line. What feels most like you?",
    options: [
      {
        text: "Make calm eye contact and say firmly, 'Hey, the line actually starts right behind me.'",
        scores: { presence: 3, warmth: 1, power: 4, expressiveness: 1 },
        boost: { lion: 2, panther: 1 }
      },
      {
        text: "Smile playfully and say, 'Whoa, fast-pass lane? I think I'm right ahead of you!'",
        scores: { presence: 2, warmth: 3, power: 2, expressiveness: 4 },
        boost: { fox: 2, dolphin: 1 }
      },
      {
        text: "Give them the benefit of the doubt—maybe they are having a rough morning—and gently tap their shoulder if needed.",
        scores: { presence: 3, warmth: 4, power: 1, expressiveness: 1 },
        boost: { "golden-retriever": 2 }
      },
      {
        text: "Raise an eyebrow with calm stillness; often a quiet, direct look is enough for them to realize it on their own.",
        scores: { presence: 4, warmth: 1, power: 3, expressiveness: 1 },
        boost: { panther: 2 }
      }
    ]
  },
  {
    id: 7,
    context: "Compliments",
    dimension: "Warmth & Confidence",
    prompt: "Someone gives you a big compliment on your presentation or style in front of a group. How do you take it?",
    options: [
      {
        text: "Pause, look them in the eye, and say a grounded, sincere 'Thank you—that really means a lot.'",
        scores: { presence: 4, warmth: 3, power: 3, expressiveness: 1 },
        boost: { panther: 1, lion: 1, "golden-retriever": 1 }
      },
      {
        text: "Light up immediately, thank them warmly, and bounce genuine credit right back to the people who helped.",
        scores: { presence: 3, warmth: 4, power: 1, expressiveness: 2 },
        boost: { "golden-retriever": 2, dolphin: 1 }
      },
      {
        text: "Grin and toss back a charming one-liner ('I practiced in the mirror for three hours, glad it worked!').",
        scores: { presence: 2, warmth: 3, power: 2, expressiveness: 4 },
        boost: { fox: 2 }
      },
      {
        text: "Own the moment boldly with a big smile and share the creative story behind why you made that choice.",
        scores: { presence: 2, warmth: 2, power: 3, expressiveness: 4 },
        boost: { peacock: 2 }
      }
    ]
  },
  {
    id: 8,
    context: "Leadership",
    dimension: "Power",
    prompt: "Your group cannot decide where to go or how to start a project, and everyone is going in circles. What happens next?",
    options: [
      {
        text: "You step in crisply: 'Here are the two best options—let's pick A and get moving in five minutes.'",
        scores: { presence: 2, warmth: 1, power: 4, expressiveness: 2 },
        boost: { lion: 2 }
      },
      {
        text: "You pitch a fresh, exciting angle nobody had thought of yet that suddenly gets everyone energized.",
        scores: { presence: 2, warmth: 2, power: 3, expressiveness: 4 },
        boost: { peacock: 2, fox: 1 }
      },
      {
        text: "You quickly check what each person cares about most and weave a fun compromise everyone feels good about.",
        scores: { presence: 3, warmth: 4, power: 2, expressiveness: 3 },
        boost: { dolphin: 2, "golden-retriever": 1 }
      },
      {
        text: "You ask one sharp, clarifying question that instantly cuts through the noise and makes the answer obvious.",
        scores: { presence: 4, warmth: 1, power: 3, expressiveness: 1 },
        boost: { panther: 2 }
      }
    ]
  },
  {
    id: 9,
    context: "Personal Style",
    dimension: "Expressiveness & Aura",
    prompt: "When friends describe the 'aura' you bring into a room, which phrase sounds most accurate?",
    options: [
      {
        text: "Unforgettable, expressive, and never blends into the wallpaper.",
        scores: { presence: 2, warmth: 2, power: 3, expressiveness: 4 },
        boost: { peacock: 2 }
      },
      {
        text: "Instant comfort—like a warm cup of coffee on a cold morning.",
        scores: { presence: 3, warmth: 4, power: 1, expressiveness: 2 },
        boost: { "golden-retriever": 2 }
      },
      {
        text: "Magnetic stillness—calm, observant, and intriguing.",
        scores: { presence: 4, warmth: 2, power: 3, expressiveness: 1 },
        boost: { panther: 2 }
      },
      {
        text: "Sparkling and lively—you make every table feel more fun.",
        scores: { presence: 2, warmth: 3, power: 2, expressiveness: 4 },
        boost: { dolphin: 2, fox: 1 }
      }
    ]
  },
  {
    id: 10,
    context: "Awkward Silence",
    dimension: "Presence & Agility",
    prompt: "A sudden five-second silence falls over a group conversation with new acquaintances. What do you do?",
    options: [
      {
        text: "Stay completely relaxed in the silence—quiet beats never rattle you.",
        scores: { presence: 4, warmth: 1, power: 3, expressiveness: 1 },
        boost: { panther: 2 }
      },
      {
        text: "Drop an unexpected, witty question that makes everyone chuckle and jump back in.",
        scores: { presence: 2, warmth: 3, power: 2, expressiveness: 4 },
        boost: { fox: 2 }
      },
      {
        text: "Bring up a lively group topic or connect two people's shared interests to restart the flow.",
        scores: { presence: 2, warmth: 4, power: 2, expressiveness: 3 },
        boost: { dolphin: 2 }
      },
      {
        text: "Confidently steer the conversation toward a bold opinion or intriguing debate.",
        scores: { presence: 2, warmth: 1, power: 4, expressiveness: 3 },
        boost: { lion: 2, peacock: 1 }
      }
    ]
  },
  {
    id: 11,
    context: "On Camera or Stage",
    dimension: "Expressiveness & Power",
    prompt: "If you had to record a 60-second video introducing yourself to strangers, what would be your biggest strength?",
    options: [
      {
        text: "High visual energy, strong framing, and memorable storytelling flair.",
        scores: { presence: 2, warmth: 2, power: 3, expressiveness: 4 },
        boost: { peacock: 2 }
      },
      {
        text: "Clear authority—speaking straight to the lens with strong structure and conviction.",
        scores: { presence: 3, warmth: 1, power: 4, expressiveness: 2 },
        boost: { lion: 2 }
      },
      {
        text: "Warm, unfiltered friendliness that feels like FaceTiming a close friend.",
        scores: { presence: 3, warmth: 4, power: 1, expressiveness: 2 },
        boost: { "golden-retriever": 2, dolphin: 1 }
      },
      {
        text: "Fast, conversational charm with clever hooks and natural comedic timing.",
        scores: { presence: 2, warmth: 3, power: 2, expressiveness: 4 },
        boost: { fox: 2 }
      }
    ]
  },
  {
    id: 12,
    context: "One-on-One Chemistry",
    dimension: "Warmth & Presence",
    prompt: "When you genuinely click with someone new, what usually sparks the connection?",
    options: [
      {
        text: "Slow, unhurried depth—talking about real motivations instead of surface small talk.",
        scores: { presence: 4, warmth: 2, power: 3, expressiveness: 1 },
        boost: { panther: 2 }
      },
      {
        text: "Rapid-fire banter where you finish each other's jokes and riff off weird ideas.",
        scores: { presence: 2, warmth: 3, power: 2, expressiveness: 4 },
        boost: { fox: 2 }
      },
      {
        text: "Mutual warmth—laughing easily, sharing honest stories, and feeling zero judgment.",
        scores: { presence: 3, warmth: 4, power: 1, expressiveness: 2 },
        boost: { "golden-retriever": 2 }
      },
      {
        text: "Shared ambition—trading bold visions and challenging each other to think bigger.",
        scores: { presence: 2, warmth: 1, power: 4, expressiveness: 3 },
        boost: { lion: 1, peacock: 2 }
      }
    ]
  },
  {
    id: 13,
    context: "Persuasion",
    dimension: "Power & Expressiveness",
    prompt: "You want to convince a skeptical team to try an unconventional idea. Which approach comes naturally?",
    options: [
      {
        text: "Paint a vivid picture of what success looks and feels like so they can practically see it.",
        scores: { presence: 2, warmth: 2, power: 3, expressiveness: 4 },
        boost: { peacock: 2 }
      },
      {
        text: "Lay out the crisp logic, take ownership of the risk, and ask for a decisive green light.",
        scores: { presence: 3, warmth: 1, power: 4, expressiveness: 2 },
        boost: { lion: 2 }
      },
      {
        text: "Listen carefully to every objection first so skeptics feel respected, then address the single biggest doubt.",
        scores: { presence: 4, warmth: 3, power: 2, expressiveness: 1 },
        boost: { panther: 1, "golden-retriever": 2 }
      },
      {
        text: "Build momentum informally beforehand, rallying people one-by-one with upbeat enthusiasm.",
        scores: { presence: 2, warmth: 4, power: 2, expressiveness: 3 },
        boost: { dolphin: 2 }
      }
    ]
  },
  {
    id: 14,
    context: "Social Battery",
    dimension: "Presence & Energy",
    prompt: "At the end of a busy conference or weekend party, what leaves you feeling most energized?",
    options: [
      {
        text: "Having two unforgettable, deeply focused conversations rather than collecting twenty business cards.",
        scores: { presence: 4, warmth: 2, power: 3, expressiveness: 1 },
        boost: { panther: 2 }
      },
      {
        text: "Introducing great people to each other and watching the room come alive around you.",
        scores: { presence: 2, warmth: 4, power: 2, expressiveness: 4 },
        boost: { dolphin: 2 }
      },
      {
        text: "Knowing you nailed a big moment, led a discussion, or stood out memorably.",
        scores: { presence: 2, warmth: 1, power: 4, expressiveness: 3 },
        boost: { lion: 1, peacock: 2 }
      },
      {
        text: "Feeling genuinely appreciated by people you helped feel welcome and seen.",
        scores: { presence: 3, warmth: 4, power: 1, expressiveness: 2 },
        boost: { "golden-retriever": 2 }
      }
    ]
  },
  {
    id: 15,
    context: "Handling Mistakes",
    dimension: "Warmth & Agility",
    prompt: "You accidentally forget someone's name right as you are about to introduce them to a friend. How do you handle it?",
    options: [
      {
        text: "Laugh lightly at yourself and charm your way through: 'My brain just hit a speed bump—save me with your name again!'",
        scores: { presence: 2, warmth: 3, power: 2, expressiveness: 4 },
        boost: { fox: 2, dolphin: 1 }
      },
      {
        text: "Own it with total calm and zero fluster: 'I'm blanking on your name for a second—remind me?'",
        scores: { presence: 4, warmth: 2, power: 3, expressiveness: 1 },
        boost: { panther: 1, lion: 2 }
      },
      {
        text: "Apologize with sincere warmth and immediately make sure they feel remembered for something else they shared.",
        scores: { presence: 3, warmth: 4, power: 1, expressiveness: 1 },
        boost: { "golden-retriever": 2 }
      },
      {
        text: "Turn it into a playful theatrical moment that gets all three of you smiling right away.",
        scores: { presence: 1, warmth: 3, power: 2, expressiveness: 4 },
        boost: { peacock: 2, dolphin: 1 }
      }
    ]
  },
  {
    id: 16,
    context: "Your Superpower",
    dimension: "Overall Magnetism",
    prompt: "If people could remember just one feeling after spending ten minutes with you, which one feels most true?",
    options: [
      {
        text: "'They were completely present with me—and strangely captivating.'",
        scores: { presence: 4, warmth: 2, power: 3, expressiveness: 1 },
        boost: { panther: 2 }
      },
      {
        text: "'That was effortless and hilarious—I want to talk to them again.'",
        scores: { presence: 2, warmth: 3, power: 2, expressiveness: 4 },
        boost: { fox: 2 }
      },
      {
        text: "'I felt instantly safe, liked, and genuinely welcome.'",
        scores: { presence: 3, warmth: 4, power: 1, expressiveness: 2 },
        boost: { "golden-retriever": 2, dolphin: 1 }
      },
      {
        text: "'They have undeniable presence—you feel their energy the second they enter.'",
        scores: { presence: 2, warmth: 1, power: 4, expressiveness: 4 },
        boost: { lion: 2, peacock: 2 }
      }
    ]
  }
];
