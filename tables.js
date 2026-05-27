// All tables in this file are transcribed from Chapter 1 of
// Xanathar's Guide to Everything ("This Is Your Life").
//
// Shape of every table:
//   { dice: "<expression>", rows: [ { min, max, result, ...optional fields }, ... ] }
//
// `dice` is a dice expression like "d100", "2d6", "3d6", "1d4+1".
// `rows` are inclusive [min, max] ranges. The generator finds the first row
// whose range contains the rolled value.
//
// A few rows carry extra data (e.g. Family Lifestyle's modifier, Number of
// Siblings' count expression). Anything beyond min/max/result is consumed by
// the generator in app.js — keeping the data shape uniform here.

// -----------------------------------------------------------------------------
// Origins
// -----------------------------------------------------------------------------

export const RACE = {
  dice: "d100",
  rows: [
    { min:  1, max: 40, result: "Human" },
    { min: 41, max: 50, result: "Dwarf" },
    { min: 51, max: 60, result: "Elf" },
    { min: 61, max: 70, result: "Halfling" },
    { min: 71, max: 75, result: "Dragonborn" },
    { min: 76, max: 80, result: "Gnome" },
    { min: 81, max: 85, result: "Half-elf" },
    { min: 86, max: 90, result: "Half-orc" },
    { min: 91, max: 95, result: "Tiefling" },
    { min: 96, max:100, result: "DM's choice" },
  ],
};

// `key` overrides the auto-slugged URL token for this row. Without it, the
// auto-slug would be "know" / "do" — distinct but the second reads badly.
export const PARENTS = {
  dice: "d100",
  rows: [
    { min:  1, max: 95, result: "You know who your parents are or were.", key: "yes" },
    { min: 96, max:100, result: "You do not know who your parents were.", key: "no" },
  ],
};

export const HALF_ELF_PARENTS = {
  dice: "d8",
  rows: [
    { min: 1, max: 5, result: "One parent was an elf and the other was a human." },
    { min: 6, max: 6, result: "One parent was an elf and the other was a half-elf." },
    { min: 7, max: 7, result: "One parent was a human and the other was a half-elf." },
    { min: 8, max: 8, result: "Both parents were half-elves." },
  ],
};

export const HALF_ORC_PARENTS = {
  dice: "d8",
  rows: [
    { min: 1, max: 3, result: "One parent was an orc and the other was a human." },
    { min: 4, max: 5, result: "One parent was an orc and the other was a half-orc." },
    { min: 6, max: 7, result: "One parent was a human and the other was a half-orc." },
    { min: 8, max: 8, result: "Both parents were half-orcs." },
  ],
};

export const TIEFLING_PARENTS = {
  dice: "d8",
  rows: [
    { min: 1, max: 4, result: "Both parents were humans, their infernal heritage dormant until you came along." },
    { min: 5, max: 6, result: "One parent was a tiefling and the other was a human." },
    { min: 7, max: 7, result: "One parent was a tiefling and the other was a devil." },
    { min: 8, max: 8, result: "One parent was a human and the other was a devil." },
  ],
};

export const BIRTHPLACE = {
  dice: "d100",
  rows: [
    { min:  1, max: 50, result: "Home" },
    { min: 51, max: 55, result: "Home of a family friend" },
    { min: 56, max: 63, result: "Home of a healer or midwife" },
    { min: 64, max: 65, result: "Carriage, cart, or wagon" },
    { min: 66, max: 68, result: "Barn, shed, or other outbuilding" },
    { min: 69, max: 70, result: "Cave" },
    { min: 71, max: 72, result: "Field" },
    { min: 73, max: 74, result: "Forest" },
    { min: 75, max: 77, result: "Temple" },
    { min: 78, max: 78, result: "Battlefield" },
    { min: 79, max: 80, result: "Alley or street" },
    { min: 81, max: 82, result: "Brothel, tavern, or inn" },
    { min: 83, max: 84, result: "Castle, keep, tower, or palace" },
    { min: 85, max: 85, result: "Sewer or rubbish heap" },
    { min: 86, max: 88, result: "Among people of a different race" },
    { min: 89, max: 91, result: "On board a boat or a ship" },
    { min: 92, max: 93, result: "In a prison or in the headquarters of a secret organization" },
    { min: 94, max: 95, result: "In a sage's laboratory" },
    { min: 96, max: 96, result: "In the Feywild" },
    { min: 97, max: 97, result: "In the Shadowfell" },
    { min: 98, max: 98, result: "On the Astral Plane or the Ethereal Plane" },
    { min: 99, max: 99, result: "On an Inner Plane" },
    { min:100, max:100, result: "On an Outer Plane" },
  ],
};

// d10, with -2 to the roll for dwarves and elves (handled in the generator).
// The result column in the book is itself a dice expression for the number of
// siblings, so we store that as `count` for the generator to roll.
export const NUMBER_OF_SIBLINGS = {
  dice: "d10",
  rows: [
    { min: -99, max: 2,  result: "None",   count: null },
    { min:  3,  max: 4,  result: "1d3",    count: "1d3" },
    { min:  5,  max: 6,  result: "1d4+1",  count: "1d4+1" },
    { min:  7,  max: 8,  result: "1d6+2",  count: "1d6+2" },
    { min:  9,  max:99,  result: "1d8+3",  count: "1d8+3" },
  ],
};

export const BIRTH_ORDER = {
  dice: "2d6",
  rows: [
    { min:  2, max:  2, result: "Twin, triplet, or quadruplet" },
    { min:  3, max:  7, result: "Older" },
    { min:  8, max: 12, result: "Younger" },
  ],
};

export const FAMILY = {
  dice: "d100",
  rows: [
    { min:  1, max:  1, result: "None" },
    { min:  2, max:  2, result: "Institution, such as an asylum" },
    { min:  3, max:  3, result: "Temple" },
    { min:  4, max:  5, result: "Orphanage" },
    { min:  6, max:  7, result: "Guardian" },
    { min:  8, max: 15, result: "Paternal or maternal aunt, uncle, or both; or extended family such as a tribe or clan" },
    { min: 16, max: 25, result: "Paternal or maternal grandparent(s)" },
    { min: 26, max: 35, result: "Adoptive family (same or different race)" },
    { min: 36, max: 55, result: "Single father or stepfather" },
    { min: 56, max: 75, result: "Single mother or stepmother" },
    { min: 76, max:100, result: "Mother and father" },
  ],
};

export const ABSENT_PARENT = {
  dice: "d4",
  rows: [
    { min: 1, max: 1, result: "Your parent died." },
    { min: 2, max: 2, result: "Your parent was imprisoned, enslaved, or otherwise taken away." },
    { min: 3, max: 3, result: "Your parent abandoned you." },
    { min: 4, max: 4, result: "Your parent disappeared to an unknown fate." },
  ],
};

// The numeric modifier carries through to the Childhood Home roll.
export const FAMILY_LIFESTYLE = {
  dice: "3d6",
  rows: [
    { min:  3, max:  3, result: "Wretched",     modifier: -40 },
    { min:  4, max:  5, result: "Squalid",      modifier: -20 },
    { min:  6, max:  8, result: "Poor",         modifier: -10 },
    { min:  9, max: 12, result: "Modest",       modifier:   0 },
    { min: 13, max: 15, result: "Comfortable",  modifier: +10 },
    { min: 16, max: 17, result: "Wealthy",      modifier: +20 },
    { min: 18, max: 18, result: "Aristocratic", modifier: +40 },
  ],
};

// Rolled as d100, then add the Family Lifestyle modifier (which can push the
// effective value below 1 or above 100 — the open-ended rows catch that).
export const CHILDHOOD_HOME = {
  dice: "d100",
  rows: [
    { min: -999, max:   0, result: "On the streets" },
    { min:    1, max:  20, result: "Rundown shack" },
    { min:   21, max:  30, result: "No permanent residence; you moved around a lot" },
    { min:   31, max:  40, result: "Encampment or village in the wilderness" },
    { min:   41, max:  50, result: "Apartment in a rundown neighborhood" },
    { min:   51, max:  70, result: "Small house" },
    { min:   71, max:  90, result: "Large house" },
    { min:   91, max: 110, result: "Mansion" },
    { min:  111, max: 999, result: "Palace or castle" },
  ],
};

// In the book, this is rolled as 3d6 + Charisma modifier. We don't have an
// ability score here, so the generator rolls 3d6 with no modifier and notes
// the absent Cha mod in the UI.
export const CHILDHOOD_MEMORIES = {
  dice: "3d6",
  rows: [
    { min: -999, max:  3, result: "I am still haunted by my childhood, when I was treated badly by my peers." },
    { min:    4, max:  5, result: "I spent most of my childhood alone, with no close friends." },
    { min:    6, max:  8, result: "Others saw me as being different or strange, and so I had few companions." },
    { min:    9, max: 12, result: "I had a few close friends and lived an ordinary childhood." },
    { min:   13, max: 15, result: "I had several friends, and my childhood was generally a happy one." },
    { min:   16, max: 17, result: "I always found it easy to make friends, and I loved being around people." },
    { min:   18, max:999, result: "Everyone knew who I was, and I had friends everywhere I went." },
  ],
};

// -----------------------------------------------------------------------------
// Personal Decisions: Background (one d6 table per background)
// -----------------------------------------------------------------------------

export const BACKGROUNDS = {
  "Acolyte": {
    dice: "d6",
    prompt: "I became an acolyte because …",
    rows: [
      { min: 1, max: 1, result: "I ran away from home at an early age and found refuge in a temple." },
      { min: 2, max: 2, result: "My family gave me to a temple, since they were unable or unwilling to care for me." },
      { min: 3, max: 3, result: "I grew up in a household with strong religious convictions. Entering the service of one or more gods seemed natural." },
      { min: 4, max: 4, result: "An impassioned sermon struck a chord deep in my soul and moved me to serve the faith." },
      { min: 5, max: 5, result: "I followed a childhood friend, a respected acquaintance, or someone I loved into religious service." },
      { min: 6, max: 6, result: "After encountering a true servant of the gods, I was so inspired that I immediately entered the service of a religious group." },
    ],
  },
  "Charlatan": {
    dice: "d6",
    prompt: "I became a charlatan because …",
    rows: [
      { min: 1, max: 1, result: "I was left to my own devices, and my knack for manipulating others helped me survive." },
      { min: 2, max: 2, result: "I learned early on that people are gullible and easy to exploit." },
      { min: 3, max: 3, result: "I often got in trouble, but I managed to talk my way out of it every time." },
      { min: 4, max: 4, result: "I took up with a confidence artist, from whom I learned my craft." },
      { min: 5, max: 5, result: "After a charlatan fleeced my family, I decided to learn the trade so I would never be fooled by such deception again." },
      { min: 6, max: 6, result: "I was poor or I feared becoming poor, so I learned the tricks I needed to keep myself out of poverty." },
    ],
  },
  "Criminal": {
    dice: "d6",
    prompt: "I became a criminal because …",
    rows: [
      { min: 1, max: 1, result: "I resented authority in my younger days and saw a life of crime as the best way to fight against tyranny and oppression." },
      { min: 2, max: 2, result: "Necessity forced me to take up the life, since it was the only way I could survive." },
      { min: 3, max: 3, result: "I fell in with a gang of reprobates and ne'er-do-wells, and I learned my specialty from them." },
      { min: 4, max: 4, result: "A parent or relative taught me my criminal specialty to prepare me for the family business." },
      { min: 5, max: 5, result: "I left home and found a place in a thieves' guild or some other criminal organization." },
      { min: 6, max: 6, result: "I was always bored, so I turned to crime to pass the time and discovered I was quite good at it." },
    ],
  },
  "Entertainer": {
    dice: "d6",
    prompt: "I became an entertainer because …",
    rows: [
      { min: 1, max: 1, result: "Members of my family made ends meet by performing, so it was fitting for me to follow their example." },
      { min: 2, max: 2, result: "I always had a keen insight into other people, enough so that I could make them laugh or cry with my stories or songs." },
      { min: 3, max: 3, result: "I ran away from home to follow a minstrel troupe." },
      { min: 4, max: 4, result: "I saw a bard perform once, and I knew from that moment on what I was born to do." },
      { min: 5, max: 5, result: "I earned coin by performing on street corners and eventually made a name for myself." },
      { min: 6, max: 6, result: "A traveling entertainer took me in and taught me the trade." },
    ],
  },
  "Folk Hero": {
    dice: "d6",
    prompt: "I became a folk hero because …",
    rows: [
      { min: 1, max: 1, result: "I learned what was right and wrong from my family." },
      { min: 2, max: 2, result: "I was always enamored by tales of heroes and wished I could be something more than ordinary." },
      { min: 3, max: 3, result: "I hated my mundane life, so when it was time for someone to step up and do the right thing, I took my chance." },
      { min: 4, max: 4, result: "A parent or one of my relatives was an adventurer, and I was inspired by that person's courage." },
      { min: 5, max: 5, result: "A mad old hermit spoke a prophecy when I was born, saying that I would accomplish great things." },
      { min: 6, max: 6, result: "I have always stood up for those who are weaker than I am." },
    ],
  },
  "Guild Artisan": {
    dice: "d6",
    prompt: "I became a guild artisan because …",
    rows: [
      { min: 1, max: 1, result: "I was apprenticed to a master who taught me the guild's business." },
      { min: 2, max: 2, result: "I helped a guild artisan keep a secret or complete a task, and in return I was taken on as an apprentice." },
      { min: 3, max: 3, result: "One of my family members who belonged to the guild made a place for me." },
      { min: 4, max: 4, result: "I was always good with my hands, so I took the opportunity to learn a trade." },
      { min: 5, max: 5, result: "I wanted to get away from my home situation and start a new life." },
      { min: 6, max: 6, result: "I learned the essentials of my craft from a mentor but had to join the guild to finish my training." },
    ],
  },
  "Hermit": {
    dice: "d6",
    prompt: "I became a hermit because …",
    rows: [
      { min: 1, max: 1, result: "My enemies ruined my reputation, and I fled to the wilds to avoid further disparagement." },
      { min: 2, max: 2, result: "I am comfortable with being isolated, as I seek inner peace." },
      { min: 3, max: 3, result: "I never liked the people I called my friends, so it was easy for me to strike out on my own." },
      { min: 4, max: 4, result: "I felt compelled to forsake my past, but did so with great reluctance, and sometimes I regret making that decision." },
      { min: 5, max: 5, result: "I lost everything — my home, my family, my friends. Going it alone was all I could do." },
      { min: 6, max: 6, result: "Society's decadence disgusted me, so I decided to leave it behind." },
    ],
  },
  "Noble": {
    dice: "d6",
    prompt: "I became a noble because …",
    rows: [
      { min: 1, max: 1, result: "I come from an old and storied family, and it fell to me to preserve the family name." },
      { min: 2, max: 2, result: "My family has been disgraced, and I intend to clear our name." },
      { min: 3, max: 3, result: "My family recently came by its title, and that elevation thrust us into a new and strange world." },
      { min: 4, max: 4, result: "My family has a title, but none of my ancestors have distinguished themselves since we gained it." },
      { min: 5, max: 5, result: "My family is filled with remarkable people. I hope to live up to their example." },
      { min: 6, max: 6, result: "I hope to increase my family's power and influence." },
    ],
  },
  "Outlander": {
    dice: "d6",
    prompt: "I became an outlander because …",
    rows: [
      { min: 1, max: 1, result: "I spent a lot of time in the wilderness as a youngster, and I came to love that way of life." },
      { min: 2, max: 2, result: "From a young age, I couldn't abide the stink of the cities and preferred to spend my time in nature." },
      { min: 3, max: 3, result: "I came to understand the darkness that lurks in the wilds, and I vowed to combat it." },
      { min: 4, max: 4, result: "My people lived on the edges of civilization, and I learned the methods of survival from my family." },
      { min: 5, max: 5, result: "After a tragedy I retreated to the wilderness, leaving my old life behind." },
      { min: 6, max: 6, result: "My family moved away from civilization, and I learned to adapt to my new environment." },
    ],
  },
  "Sage": {
    dice: "d6",
    prompt: "I became a sage because …",
    rows: [
      { min: 1, max: 1, result: "I was naturally curious, so I packed up and went to a university to learn more about the world." },
      { min: 2, max: 2, result: "My mentor's teachings opened my mind to new possibilities in that field of study." },
      { min: 3, max: 3, result: "I was always an avid reader, and I learned much about my favorite topic on my own." },
      { min: 4, max: 4, result: "I discovered an old library and pored over the texts I found there. That experience awakened a hunger for more knowledge." },
      { min: 5, max: 5, result: "I impressed a wizard who told me I was squandering my talents and should seek out an education to take advantage of my gifts." },
      { min: 6, max: 6, result: "One of my parents or a relative gave me a basic education that whetted my appetite, and I left home to build on what I had learned." },
    ],
  },
  "Sailor": {
    dice: "d6",
    prompt: "I became a sailor because …",
    rows: [
      { min: 1, max: 1, result: "I was press-ganged by pirates and forced to serve on their ship until I finally escaped." },
      { min: 2, max: 2, result: "I wanted to see the world, so I signed on as a deckhand for a merchant ship." },
      { min: 3, max: 3, result: "One of my relatives was a sailor who took me to sea." },
      { min: 4, max: 4, result: "I needed to escape my community quickly, so I stowed away on a ship. When the crew found me, I was forced to work for my passage." },
      { min: 5, max: 5, result: "Reavers attacked my community, so I found refuge on a ship until I could seek vengeance." },
      { min: 6, max: 6, result: "I had few prospects where I was living, so I left to find my fortune elsewhere." },
    ],
  },
  "Soldier": {
    dice: "d6",
    prompt: "I became a soldier because …",
    rows: [
      { min: 1, max: 1, result: "I joined the militia to help protect my community from monsters." },
      { min: 2, max: 2, result: "A relative of mine was a soldier, and I wanted to carry on the family tradition." },
      { min: 3, max: 3, result: "The local lord forced me to enlist in the army." },
      { min: 4, max: 4, result: "War ravaged my homeland while I was growing up. Fighting was the only life I ever knew." },
      { min: 5, max: 5, result: "I wanted fame and fortune, so I joined a mercenary company, selling my sword to the highest bidder." },
      { min: 6, max: 6, result: "Invaders attacked my homeland. It was my duty to take up arms in defense of my people." },
    ],
  },
  "Urchin": {
    dice: "d6",
    prompt: "I became an urchin because …",
    rows: [
      { min: 1, max: 1, result: "Wanderlust caused me to leave my family to see the world. I look after myself." },
      { min: 2, max: 2, result: "I ran away from a bad situation at home and made my own way in the world." },
      { min: 3, max: 3, result: "Monsters wiped out my village, and I was the sole survivor. I had to find a way to survive." },
      { min: 4, max: 4, result: "A notorious thief looked after me and other orphans, and we spied and stole to earn our keep." },
      { min: 5, max: 5, result: "One day I woke up on the streets, alone and hungry, with no memory of my early childhood." },
      { min: 6, max: 6, result: "My parents died, leaving no one to look after me. I raised myself." },
    ],
  },
};

// -----------------------------------------------------------------------------
// Personal Decisions: Class Training (one d6 table per class)
// -----------------------------------------------------------------------------

export const CLASS_TRAINING = {
  "Barbarian": {
    dice: "d6",
    prompt: "I became a barbarian because …",
    rows: [
      { min: 1, max: 1, result: "My devotion to my people lifted me in battle, making me powerful and dangerous." },
      { min: 2, max: 2, result: "The spirits of my ancestors called on me to carry out a great task." },
      { min: 3, max: 3, result: "I lost control in battle one day, and it was as if something else was manipulating my body, forcing it to kill every foe I could reach." },
      { min: 4, max: 4, result: "I went on a spiritual journey to find myself and instead found a spirit animal to guide, protect, and inspire me." },
      { min: 5, max: 5, result: "I was struck by lightning and lived. Afterward, I found a new strength within me that let me push beyond my limitations." },
      { min: 6, max: 6, result: "My anger needed to be channeled into battle, or I risked becoming an indiscriminate killer." },
    ],
  },
  "Bard": {
    dice: "d6",
    prompt: "I became a bard because …",
    rows: [
      { min: 1, max: 1, result: "I awakened my latent bardic abilities through trial and error." },
      { min: 2, max: 2, result: "I was a gifted performer and attracted the attention of a master bard who schooled me in the old techniques." },
      { min: 3, max: 3, result: "I joined a loose society of scholars and orators to learn new techniques of performance and magic." },
      { min: 4, max: 4, result: "I felt a calling to recount the deeds of champions and heroes, to bring them alive in song and story." },
      { min: 5, max: 5, result: "I joined one of the great colleges to learn old lore, the secrets of magic, and the art of performance." },
      { min: 6, max: 6, result: "I picked up a musical instrument one day and instantly discovered that I could play it." },
    ],
  },
  "Cleric": {
    dice: "d6",
    prompt: "I became a cleric because …",
    rows: [
      { min: 1, max: 1, result: "A supernatural being in service to the gods called me to become a divine agent in the world." },
      { min: 2, max: 2, result: "I saw the injustice and horror in the world and felt moved to take a stand against them." },
      { min: 3, max: 3, result: "My god gave me an unmistakable sign. I dropped everything to serve the divine." },
      { min: 4, max: 4, result: "Although I was always devout, it wasn't until I completed a pilgrimage that I knew my true calling." },
      { min: 5, max: 5, result: "I used to serve in my religion's bureaucracy but found I needed to work in the world, to bring the message of my faith to the darkest corners of the land." },
      { min: 6, max: 6, result: "I realize that my god works through me, and I do as commanded, even though I don't know why I was chosen to serve." },
    ],
  },
  "Druid": {
    dice: "d6",
    prompt: "I became a druid because …",
    rows: [
      { min: 1, max: 1, result: "I saw too much devastation in the wild places, too much of nature's splendor ruined by the despoilers. I joined a circle of druids to fight back against the enemies of nature." },
      { min: 2, max: 2, result: "I found a place among a group of druids after I fled a catastrophe." },
      { min: 3, max: 3, result: "I have always had an affinity for animals, so I explored my talent to see how I could best use it." },
      { min: 4, max: 4, result: "I befriended a druid and was moved by druidic teachings. I decided to follow my friend's guidance and give something back to the world." },
      { min: 5, max: 5, result: "While I was growing up, I saw spirits all around me — entities no one else could perceive. I sought out the druids to help me understand the visions and communicate with these beings." },
      { min: 6, max: 6, result: "I have always felt disgust for creatures of unnatural origin. For this reason, I immersed myself in the study of the druidic mysteries and became a champion of the natural order." },
    ],
  },
  "Fighter": {
    dice: "d6",
    prompt: "I became a fighter because …",
    rows: [
      { min: 1, max: 1, result: "I wanted to hone my combat skills, and so I joined a war college." },
      { min: 2, max: 2, result: "I squired for a knight who taught me how to fight, care for a steed, and conduct myself with honor. I decided to take up that path for myself." },
      { min: 3, max: 3, result: "Horrible monsters descended on my community, killing someone I loved. I took up arms to destroy those creatures and others of a similar nature." },
      { min: 4, max: 4, result: "I joined the army and learned how to fight as part of a group." },
      { min: 5, max: 5, result: "I grew up fighting, and I refined my talents by defending myself against people who crossed me." },
      { min: 6, max: 6, result: "I could always pick up just about any weapon and know how to use it effectively." },
    ],
  },
  "Monk": {
    dice: "d6",
    prompt: "I became a monk because …",
    rows: [
      { min: 1, max: 1, result: "I was chosen to study at a secluded monastery. There, I was taught the fundamental techniques required to eventually master a tradition." },
      { min: 2, max: 2, result: "I sought instruction to gain a deeper understanding of existence and my place in the world." },
      { min: 3, max: 3, result: "I stumbled into a portal to the Shadowfell and took refuge in a strange monastery, where I learned how to defend myself against the forces of darkness." },
      { min: 4, max: 4, result: "I was overwhelmed with grief after losing someone close to me, and I sought the advice of philosophers to help me cope with my loss." },
      { min: 5, max: 5, result: "I could feel that a special sort of power lay within me, so I sought out those who could help me call it forth and master it." },
      { min: 6, max: 6, result: "I was wild and undisciplined as a youngster, but then I realized the error of my ways. I applied to a monastery and became a monk as a way to live a life of discipline." },
    ],
  },
  "Paladin": {
    dice: "d6",
    prompt: "I became a paladin because …",
    rows: [
      { min: 1, max: 1, result: "A fantastical being appeared before me and called on me to undertake a holy quest." },
      { min: 2, max: 2, result: "One of my ancestors left a holy quest unfulfilled, so I intend to finish that work." },
      { min: 3, max: 3, result: "The world is a dark and terrible place. I decided to serve as a beacon of light shining out against the gathering shadows." },
      { min: 4, max: 4, result: "I served as a paladin's squire, learning all I needed to swear my own sacred oath." },
      { min: 5, max: 5, result: "Evil must be opposed on all fronts. I feel compelled to seek out wickedness and purge it from the world." },
      { min: 6, max: 6, result: "Becoming a paladin was a natural consequence of my unwavering faith. In taking my vows, I became the holy sword of my religion." },
    ],
  },
  "Ranger": {
    dice: "d6",
    prompt: "I became a ranger because …",
    rows: [
      { min: 1, max: 1, result: "I found purpose while I honed my hunting skills by bringing down dangerous animals at the edge of civilization." },
      { min: 2, max: 2, result: "I always had a way with animals, able to calm them with a soothing word and a touch." },
      { min: 3, max: 3, result: "I suffer from terrible wanderlust, so being a ranger gave me a reason not to remain in one place for too long." },
      { min: 4, max: 4, result: "I have seen what happens when the monsters come out from the dark. I took it upon myself to become the first line of defense against the evils that lie beyond civilization's borders." },
      { min: 5, max: 5, result: "I met a grizzled ranger who taught me woodcraft and the secrets of the wild lands." },
      { min: 6, max: 6, result: "I served in an army, learning the precepts of my profession while blazing trails and scouting enemy encampments." },
    ],
  },
  "Rogue": {
    dice: "d6",
    prompt: "I became a rogue because …",
    rows: [
      { min: 1, max: 1, result: "I've always been nimble and quick of wit, so I decided to use those talents to help me make my way in the world." },
      { min: 2, max: 2, result: "An assassin or a thief wronged me, so I focused my training on mastering the skills of my enemy to better combat foes of that sort." },
      { min: 3, max: 3, result: "An experienced rogue saw something in me and taught me several useful tricks." },
      { min: 4, max: 4, result: "I decided to turn my natural lucky streak into the basis of a career, though I still realize that improving my skills is essential." },
      { min: 5, max: 5, result: "I took up with a group of ruffians who showed me how to get what I want through sneakiness rather than direct confrontation." },
      { min: 6, max: 6, result: "I'm a sucker for a shiny bauble or a sack of coins, as long as I can get my hands on it without risking life and limb." },
    ],
  },
  "Sorcerer": {
    dice: "d6",
    prompt: "I became a sorcerer because …",
    rows: [
      { min: 1, max: 1, result: "When I was born, all the water in the house froze solid, the milk spoiled, or all the iron turned to copper. My family is convinced that this event was a harbinger of stranger things to come for me." },
      { min: 2, max: 2, result: "I suffered a terrible emotional or physical strain, which brought forth my latent magical power. I have fought to control it ever since." },
      { min: 3, max: 3, result: "My immediate family never spoke of my ancestors, and when I asked, they would change the subject. It wasn't until I started displaying strange talents that the full truth of my heritage came out." },
      { min: 4, max: 4, result: "When a monster threatened one of my friends, I became filled with anxiety. I lashed out instinctively and blasted the wretched thing with a force that came from within me." },
      { min: 5, max: 5, result: "Sensing something special in me, a stranger taught me how to control my gift." },
      { min: 6, max: 6, result: "After I escaped from a magical conflagration, I realized that though I was unharmed, I was not unchanged. I began to exhibit unusual abilities that I am just beginning to understand." },
    ],
  },
  "Warlock": {
    dice: "d6",
    prompt: "I became a warlock because …",
    rows: [
      { min: 1, max: 1, result: "While wandering around in a forbidden place, I encountered an otherworldly being that offered to enter into a pact with me." },
      { min: 2, max: 2, result: "I was examining a strange tome I found in an abandoned library when the entity that would become my patron suddenly appeared before me." },
      { min: 3, max: 3, result: "I stumbled into the clutches of my patron after I accidentally stepped through a magical doorway." },
      { min: 4, max: 4, result: "When I was faced with a terrible crisis, I prayed to any being who would listen, and the creature that answered became my patron." },
      { min: 5, max: 5, result: "My future patron visited me in my dreams and offered great power in exchange for my service." },
      { min: 6, max: 6, result: "One of my ancestors had a pact with my patron, so that entity was determined to bind me to the same agreement." },
    ],
  },
  "Wizard": {
    dice: "d6",
    prompt: "I became a wizard because …",
    rows: [
      { min: 1, max: 1, result: "An old wizard chose me from among several candidates to serve an apprenticeship." },
      { min: 2, max: 2, result: "When I became lost in a forest, a hedge wizard found me, took me in, and taught me the rudiments of magic." },
      { min: 3, max: 3, result: "I grew up listening to tales of great wizards and knew I wanted to follow their path. I strove to be accepted at an academy of magic and succeeded." },
      { min: 4, max: 4, result: "One of my relatives was an accomplished wizard who decided I was smart enough to learn the craft." },
      { min: 5, max: 5, result: "While exploring an old tomb, library, or temple, I found a spellbook. I was immediately driven to learn all I could about becoming a wizard." },
      { min: 6, max: 6, result: "I was a prodigy who demonstrated mastery of the arcane arts at an early age. When I became old enough to set out on my own, I did so to learn more magic and expand my power." },
    ],
  },
};

// -----------------------------------------------------------------------------
// Life Events
// -----------------------------------------------------------------------------

// `count` is the dice expression for the number of life events in that band.
// `age` is a human-readable age range.
export const LIFE_EVENTS_BY_AGE = {
  dice: "d100",
  rows: [
    { min:  1, max: 20, age: "20 years or younger", count: "1" },
    { min: 21, max: 59, age: "21–30 years",         count: "1d4" },
    { min: 60, max: 69, age: "31–40 years",         count: "1d6" },
    { min: 70, max: 89, age: "41–50 years",         count: "1d8" },
    { min: 90, max: 99, age: "51–60 years",         count: "1d10" },
    { min:100, max:100, age: "61 years or older",   count: "1d12" },
  ],
};

// `tag` lets the generator know which secondary table to roll on, if any.
export const LIFE_EVENTS = {
  dice: "d100",
  rows: [
    { min:  1, max: 10, result: "You suffered a tragedy.",                                                       tag: "TRAGEDY" },
    { min: 11, max: 20, result: "You gained a bit of good fortune.",                                             tag: "BOON" },
    { min: 21, max: 30, result: "You fell in love or got married." },
    { min: 31, max: 40, result: "You made an enemy of an adventurer.",                                           tag: "ENEMY_ADVENTURER" },
    { min: 41, max: 50, result: "You made a friend of an adventurer.",                                           tag: "FRIEND_ADVENTURER" },
    { min: 51, max: 70, result: "You spent time working in a job related to your background.",                   tag: "EXTRA_GP" },
    { min: 71, max: 75, result: "You met someone important.",                                                    tag: "MET_SOMEONE" },
    { min: 76, max: 80, result: "You went on an adventure.",                                                     tag: "ADVENTURE" },
    { min: 81, max: 85, result: "You had a supernatural experience.",                                            tag: "SUPERNATURAL" },
    { min: 86, max: 90, result: "You fought in a battle.",                                                       tag: "WAR" },
    { min: 91, max: 95, result: "You committed a crime or were wrongly accused of doing so.",                    tag: "CRIME" },
    { min: 96, max: 99, result: "You encountered something magical.",                                            tag: "ARCANE" },
    { min:100, max:100, result: "Something truly strange happened to you.",                                      tag: "WEIRD" },
  ],
};

export const ADVENTURES = {
  dice: "d100",
  rows: [
    { min:  1, max: 10, result: "You nearly died. You have nasty scars on your body, and you are missing an ear, 1d3 fingers, or 1d4 toes." },
    { min: 11, max: 20, result: "You suffered a grievous injury. Although the wound healed, it still pains you from time to time." },
    { min: 21, max: 30, result: "You were wounded, but in time you fully recovered." },
    { min: 31, max: 40, result: "You contracted a disease while exploring a filthy warren. You recovered from the disease, but you have a persistent cough, pockmarks on your skin, or prematurely gray hair." },
    { min: 41, max: 50, result: "You were poisoned by a trap or a monster. You recovered, but the next time you must make a saving throw against poison, you make the saving throw with disadvantage." },
    { min: 51, max: 60, result: "You lost something of sentimental value to you during your adventure. Remove one trinket from your possessions." },
    { min: 61, max: 70, result: "You were terribly frightened by something you encountered and ran away, abandoning your companions to their fate." },
    { min: 71, max: 80, result: "You learned a great deal during your adventure. The next time you make an ability check or a saving throw, you have advantage on the roll." },
    { min: 81, max: 90, result: "You found some treasure on your adventure. You have 2d6 gp left from your share of it." },
    { min: 91, max: 99, result: "You found a considerable amount of treasure on your adventure. You have 1d20 + 50 gp left from your share of it." },
    { min:100, max:100, result: "You came across a common magic item (of the DM's choice)." },
  ],
};

export const ARCANE_MATTERS = {
  dice: "d10",
  rows: [
    { min:  1, max:  1, result: "You were charmed or frightened by a spell." },
    { min:  2, max:  2, result: "You were injured by the effect of a spell." },
    { min:  3, max:  3, result: "You witnessed a powerful spell being cast by a cleric, a druid, a sorcerer, a warlock, or a wizard." },
    { min:  4, max:  4, result: "You drank a potion (of the DM's choice)." },
    { min:  5, max:  5, result: "You found a spell scroll (of the DM's choice) and succeeded in casting the spell it contained." },
    { min:  6, max:  6, result: "You were affected by teleportation magic." },
    { min:  7, max:  7, result: "You turned invisible for a time." },
    { min:  8, max:  8, result: "You identified an illusion for what it was." },
    { min:  9, max:  9, result: "You saw a creature being conjured by magic." },
    { min: 10, max: 10, result: "Your fortune was read by a diviner. The DM picks one event as a portent of your future (which might or might not come true)." },
  ],
};

export const BOONS = {
  dice: "d10",
  rows: [
    { min:  1, max:  1, result: "A friendly wizard gave you a spell scroll containing one cantrip (of the DM's choice)." },
    { min:  2, max:  2, result: "You saved the life of a commoner, who now owes you a life debt. This individual accompanies you on your travels and performs mundane tasks for you, but will leave if neglected, abused, or imperiled." },
    { min:  3, max:  3, result: "You found a riding horse." },
    { min:  4, max:  4, result: "You found some money. You have 1d20 gp in addition to your regular starting funds." },
    { min:  5, max:  5, result: "A relative bequeathed you a simple weapon of your choice." },
    { min:  6, max:  6, result: "You found something interesting. You gain one additional trinket." },
    { min:  7, max:  7, result: "You once performed a service for a local temple. The next time you visit the temple, you can receive healing up to your hit point maximum." },
    { min:  8, max:  8, result: "A friendly alchemist gifted you with a potion of healing or a flask of acid, as you choose." },
    { min:  9, max:  9, result: "You found a treasure map." },
    { min: 10, max: 10, result: "A distant relative left you a stipend that enables you to live at the comfortable lifestyle for 1d20 years." },
  ],
};

export const CRIME = {
  dice: "d8",
  rows: [
    { min: 1, max: 1, result: "Murder" },
    { min: 2, max: 2, result: "Theft" },
    { min: 3, max: 3, result: "Burglary" },
    { min: 4, max: 4, result: "Assault" },
    { min: 5, max: 5, result: "Smuggling" },
    { min: 6, max: 6, result: "Kidnapping" },
    { min: 7, max: 7, result: "Extortion" },
    { min: 8, max: 8, result: "Counterfeiting" },
  ],
};

export const PUNISHMENT = {
  dice: "d12",
  rows: [
    { min:  1, max:  3, result: "You did not commit the crime and were exonerated after being accused." },
    { min:  4, max:  6, result: "You committed the crime or helped do so, but nonetheless the authorities found you not guilty." },
    { min:  7, max:  8, result: "You were nearly caught in the act. You had to flee and are wanted in the community where the crime occurred." },
    { min:  9, max: 12, result: "You were caught and convicted. You spent time in jail, chained to an oar, or performing hard labor. You served a sentence of 1d4 years or succeeded in escaping after that much time." },
  ],
};

export const SUPERNATURAL_EVENTS = {
  dice: "d100",
  rows: [
    { min:  1, max:  5, result: "You were ensorcelled by a fey and enslaved for 1d6 years before you escaped." },
    { min:  6, max: 10, result: "You saw a demon and ran away before it could do anything to you." },
    { min: 11, max: 15, result: "A devil tempted you. Make a DC 10 Wisdom saving throw. On a failed save, your alignment shifts one step toward evil (if it's not evil already), and you start the game with an additional 1d20 + 50 gp." },
    { min: 16, max: 20, result: "You woke up one morning miles from your home, with no idea how you got there." },
    { min: 21, max: 30, result: "You visited a holy site and felt the presence of the divine there." },
    { min: 31, max: 40, result: "You witnessed a falling red star, a face appearing in the frost, or some other bizarre happening. You are certain that it was an omen of some sort." },
    { min: 41, max: 50, result: "You escaped certain death and believe it was the intervention of a god that saved you." },
    { min: 51, max: 60, result: "You witnessed a minor miracle." },
    { min: 61, max: 70, result: "You explored an empty house and found it to be haunted." },
    { min: 71, max: 75, result: "You were briefly possessed. Roll a d6 to determine what type of creature possessed you: 1, celestial; 2, devil; 3, demon; 4, fey; 5, elemental; 6, undead." },
    { min: 76, max: 80, result: "You saw a ghost." },
    { min: 81, max: 85, result: "You saw a ghoul feeding on a corpse." },
    { min: 86, max: 90, result: "A celestial or a fiend visited you in your dreams to give a warning of dangers to come." },
    { min: 91, max: 95, result: "You briefly visited the Feywild or the Shadowfell." },
    { min: 96, max:100, result: "You saw a portal that you believe leads to another plane of existence." },
  ],
};

export const TRAGEDIES = {
  dice: "d12",
  rows: [
    { min:  1, max:  2, result: "A family member or a close friend died.", tag: "CAUSE_OF_DEATH" },
    { min:  3, max:  3, result: "A friendship ended bitterly, and the other person is now hostile to you. The cause might have been a misunderstanding or something you or the former friend did." },
    { min:  4, max:  4, result: "You lost all your possessions in a disaster, and you had to rebuild your life." },
    { min:  5, max:  5, result: "You were imprisoned for a crime you didn't commit and spent 1d6 years at hard labor, in jail, or shackled to an oar in a slave galley." },
    { min:  6, max:  6, result: "War ravaged your home community, reducing everything to rubble and ruin. In the aftermath, you either helped your town rebuild or moved somewhere else." },
    { min:  7, max:  7, result: "A lover disappeared without a trace. You have been looking for that person ever since." },
    { min:  8, max:  8, result: "A terrible blight in your home community caused crops to fail, and many starved. You lost a sibling or some other family member." },
    { min:  9, max:  9, result: "You did something that brought terrible shame to you in the eyes of your family. You might have been involved in a scandal, dabbled in dark magic, or offended someone important." },
    { min: 10, max: 10, result: "For a reason you were never told, you were exiled from your community. You then either wandered in the wilderness for a time or promptly found a new place to live." },
    { min: 11, max: 11, result: "A romantic relationship ended. Roll a d6. An odd number means it ended with bad feelings, while an even number means it ended amicably." },
    { min: 12, max: 12, result: "A current or prospective romantic partner of yours died.", tag: "CAUSE_OF_DEATH" },
  ],
};

export const WAR = {
  dice: "d12",
  rows: [
    { min:  1, max:  1, result: "You were knocked out and left for dead. You woke up hours later with no recollection of the battle." },
    { min:  2, max:  3, result: "You were badly injured in the fight, and you still bear the awful scars of those wounds." },
    { min:  4, max:  4, result: "You ran away from the battle to save your life, but you still feel shame for your cowardice." },
    { min:  5, max:  7, result: "You suffered only minor injuries, and the wounds all healed without leaving scars." },
    { min:  8, max:  9, result: "You survived the battle, but you suffer from terrible nightmares in which you relive the experience." },
    { min: 10, max: 11, result: "You escaped the battle unscathed, though many of your friends were injured or lost." },
    { min: 12, max: 12, result: "You acquitted yourself well in battle and are remembered as a hero. You might have received a medal for your bravery." },
  ],
};

export const WEIRD_STUFF = {
  dice: "d12",
  rows: [
    { min:  1, max:  1, result: "You were turned into a toad and remained in that form for 1d4 weeks." },
    { min:  2, max:  2, result: "You were petrified and remained a stone statue for a time until someone freed you." },
    { min:  3, max:  3, result: "You were enslaved by a hag, a satyr, or some other being and lived in that creature's thrall for 1d6 years." },
    { min:  4, max:  4, result: "A dragon held you as a prisoner for 1d4 months until adventurers killed it." },
    { min:  5, max:  5, result: "You were taken captive by a race of evil humanoids such as drow, kuo-toa, or quaggoths. You lived as a slave in the Underdark until you escaped." },
    { min:  6, max:  6, result: "You served a powerful adventurer as a hireling. You have only recently left that service." },
    { min:  7, max:  7, result: "You went insane for 1d6 years and recently regained your sanity. A tic or some other bit of odd behavior might linger." },
    { min:  8, max:  8, result: "A lover of yours was secretly a silver dragon." },
    { min:  9, max:  9, result: "You were captured by a cult and nearly sacrificed on an altar to the foul being the cultists served. You escaped, but you fear they will find you." },
    { min: 10, max: 10, result: "You met a demigod, an archdevil, an archfey, a demon lord, or a titan, and you lived to tell the tale." },
    { min: 11, max: 11, result: "You were swallowed by a giant fish and spent a month in its gullet before you escaped." },
    { min: 12, max: 12, result: "A powerful being granted you a wish, but you squandered it on something frivolous." },
  ],
};

// -----------------------------------------------------------------------------
// Supplemental Tables
// -----------------------------------------------------------------------------

export const ALIGNMENT = {
  dice: "3d6",
  rows: [
    { min:  3, max:  3, result: "Chaotic evil (50%) or chaotic neutral (50%)" },
    { min:  4, max:  5, result: "Lawful evil" },
    { min:  6, max:  8, result: "Neutral evil" },
    { min:  9, max: 12, result: "Neutral" },
    { min: 13, max: 15, result: "Neutral good" },
    { min: 16, max: 17, result: "Lawful good (50%) or lawful neutral (50%)" },
    { min: 18, max: 18, result: "Chaotic good (50%) or chaotic neutral (50%)" },
  ],
};

export const CAUSE_OF_DEATH = {
  dice: "d12",
  rows: [
    { min:  1, max:  1, result: "Unknown" },
    { min:  2, max:  2, result: "Murdered" },
    { min:  3, max:  3, result: "Killed in battle" },
    { min:  4, max:  4, result: "Accident related to class or occupation" },
    { min:  5, max:  5, result: "Accident unrelated to class or occupation" },
    { min:  6, max:  7, result: "Natural causes, such as disease or old age" },
    { min:  8, max:  8, result: "Apparent suicide" },
    { min:  9, max:  9, result: "Torn apart by an animal or a natural disaster" },
    { min: 10, max: 10, result: "Consumed by a monster" },
    { min: 11, max: 11, result: "Executed for a crime or tortured to death" },
    { min: 12, max: 12, result: "Bizarre event, such as being hit by a meteorite, struck down by an angry god, or killed by a hatching slaad egg" },
  ],
};

export const CLASS = {
  dice: "d100",
  rows: [
    { min:  1, max:  7, result: "Barbarian" },
    { min:  8, max: 14, result: "Bard" },
    { min: 15, max: 29, result: "Cleric" },
    { min: 30, max: 36, result: "Druid" },
    { min: 37, max: 52, result: "Fighter" },
    { min: 53, max: 58, result: "Monk" },
    { min: 59, max: 64, result: "Paladin" },
    { min: 65, max: 70, result: "Ranger" },
    { min: 71, max: 84, result: "Rogue" },
    { min: 85, max: 89, result: "Sorcerer" },
    { min: 90, max: 94, result: "Warlock" },
    { min: 95, max:100, result: "Wizard" },
  ],
};

// One row's result cascades to the CLASS table; the generator handles that.
export const OCCUPATION = {
  dice: "d100",
  rows: [
    { min:  1, max:  5, result: "Academic" },
    { min:  6, max: 10, result: "Adventurer", tag: "ROLL_CLASS" },
    { min: 11, max: 11, result: "Aristocrat" },
    { min: 12, max: 26, result: "Artisan or guild member" },
    { min: 27, max: 31, result: "Criminal" },
    { min: 32, max: 36, result: "Entertainer" },
    { min: 37, max: 38, result: "Exile, hermit, or refugee" },
    { min: 39, max: 43, result: "Explorer or wanderer" },
    { min: 44, max: 55, result: "Farmer or herder" },
    { min: 56, max: 60, result: "Hunter or trapper" },
    { min: 61, max: 75, result: "Laborer" },
    { min: 76, max: 80, result: "Merchant" },
    { min: 81, max: 85, result: "Politician or bureaucrat" },
    { min: 86, max: 90, result: "Priest" },
    { min: 91, max: 95, result: "Sailor" },
    { min: 96, max:100, result: "Soldier" },
  ],
};

export const RELATIONSHIP = {
  dice: "3d4",
  rows: [
    { min:  3, max:  4, result: "Hostile" },
    { min:  5, max: 10, result: "Friendly" },
    { min: 11, max: 12, result: "Indifferent" },
  ],
};

// One row's result cascades to Cause of Death; the generator handles that.
export const STATUS = {
  dice: "3d6",
  rows: [
    { min:  3, max:  3, result: "Dead", tag: "CAUSE_OF_DEATH" },
    { min:  4, max:  5, result: "Missing or unknown" },
    { min:  6, max:  8, result: "Alive, but doing poorly due to injury, financial trouble, or relationship difficulties" },
    { min:  9, max: 12, result: "Alive and well" },
    { min: 13, max: 15, result: "Alive and quite successful" },
    { min: 16, max: 17, result: "Alive and infamous" },
    { min: 18, max: 18, result: "Alive and famous" },
  ],
};
