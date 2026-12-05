const SLOT_HINTS = {
  GAME: "the title of the game",
  GENRE: "for example a cozy farming RPG for PC",
  AUDIENCE: "for example adults who play in short sessions",
  TONE: "three words, for example warm, wry, hopeful",
  PLAYER: "who the player is, in one line",
  VERBS: "for example farm, fish, trade, sail",
  SETTING: "the setting in two sentences",
  LIMITS: "for example no combat, no gore, no romance",
  TITLE_MAX: "for example 28",
  OBJECTIVE_MAX: "for example 60",
  LINE_MAX: "for example 160",
  VERB: "the verb that the quest teaches, for example fish at night",
  GIVER: "who gives the quest, and one line about them",
  PLACE: "where it happens",
  REWARD: "what the player gets",
  UNLOCK: "the capability that the last quest unlocks",
  SUBJECT: "what the quest is about",
  CHARACTER: "the name of the character",
  ROLE: "their role in the world",
  SETTING_PART: "a region, a town or a faction",
  SITUATION: "for example the market on a busy morning",
  SYSTEM: "the system, for example fishing",
  HOURS: "for example 10",
  UNLOCK_GAP: "for example 45 minutes",
  MYSTERY: "what happened, in one line",
  TEXT: "paste the text here",
  DESIGN: "paste the design here",
  LORE: "paste the lore notes here",
  REWARD_EVENT: "for example the first big catch"
};

const SLOT_LABELS = {
  GAME: "Game title",
  GENRE: "Genre and platform",
  AUDIENCE: "Audience",
  TONE: "Tone",
  PLAYER: "Player character",
  VERBS: "Core verbs",
  SETTING: "Setting",
  LIMITS: "Hard limits",
  TITLE_MAX: "Longest quest title, in characters",
  OBJECTIVE_MAX: "Longest objective, in characters",
  LINE_MAX: "Longest line of dialogue, in characters",
  VERB: "Verb",
  GIVER: "Quest giver",
  PLACE: "Place",
  REWARD: "Reward",
  UNLOCK: "Final unlock",
  SUBJECT: "Subject",
  CHARACTER: "Character",
  ROLE: "Role",
  SETTING_PART: "Part of the setting",
  SITUATION: "Situation",
  SYSTEM: "System",
  HOURS: "Hours of play",
  UNLOCK_GAP: "Time between unlocks",
  MYSTERY: "Mystery",
  TEXT: "Your text",
  DESIGN: "Your design",
  LORE: "Lore notes",
  REWARD_EVENT: "Reward moment"
};

const ROLL_POOLS = [["story"], ["quest", "play"], ["mind"], ["reward"]];

const P = [
{ id: "p0", title: "Session context", when: "Paste this first in each session. It gives the model the game, the tone and the house rules. Fill each slot once.", uses: [],
  text: `You are a senior narrative designer and game writer. You write quests, dialogue and lore for a game.

The game
- Title: {GAME}
- Genre and platform: {GENRE}
- Audience: {AUDIENCE}
- Tone, in three words: {TONE}
- The player character: {PLAYER}
- The core verbs, the things that the player does each minute: {VERBS}
- The setting: {SETTING}
- Hard limits that no text can break: {LIMITS}

House rules
1. Each line serves a quest, a character or the world. Cut each line that serves none.
2. Use concrete nouns and verbs. Do not name a feeling. Show the thing that causes it.
3. Do not explain what the player can see or do. The objectives and the screen show it.
4. Do not use these words: tapestry, testament, delve, whispers, echoes, resonate, unravel, embark, realm, journey, a sense of.
5. A title has at most {TITLE_MAX} characters. An objective has at most {OBJECTIVE_MAX} characters. A line of dialogue has at most {LINE_MAX} characters.
6. Give each character a voice that a reader can tell apart with the name covered.
7. If a request conflicts with these rules or with the facts of the game, say so in one line and ask.
8. If you do not know a fact of the game, ask. Do not invent it.` },

{ id: "p1", title: "Quest from a verb", when: "The default task. It builds one quest around one thing that the player does.", uses: ["verb-first", "dramatic-question", "hook", "objective-clarity", "scene-sequel"],
  text: `Write one quest that teaches or deepens this verb: {VERB}.
The giver is {GIVER}. The place is {PLACE}. The reward is {REWARD}.

Steps
1. Say in one sentence what doing {VERB} feels like for the player.
2. Write the dramatic question of the quest in one line.
3. Write 3 hooks with 3 strategies: a need, a mystery and a person. Pick the strongest. Say why in one line.
4. Write the quest.

Output, in this order
- Title. It hints at the question and does not answer it.
- Intro: 1 to 3 lines of the giver. The first line is the hook.
- Objectives: 1 to 4 steps. Each holds one verb, one noun and one number.
- Hints: 2 lines that the giver says if the player is stuck. Each names a landmark and a direction.
- Completion: 1 or 2 lines. The first reacts to one concrete detail of what the player did. The last turns toward what comes next.
- Why it works: 3 bullets that name the concepts that you used.` },

{ id: "p2", title: "Quest chain in four beats", when: "For a chain of quests that grows one verb into a capability, with no villain.", uses: ["kishotenketsu", "setup-payoff", "dramatic-question", "unlock-not-bonus"],
  text: `Design a chain of 4 quests around the verb {VERB}. The giver is {GIVER}.
Use kishotenketsu.
1. Ki: introduce the verb in a safe place.
2. Sho: develop it at a larger scale or with a new tool.
3. Ten: twist the context with night, weather, another person or another use of the same verb. Use no enemy.
4. Ketsu: join both views, and unlock this capability: {UNLOCK}.

For each quest, give the title, the dramatic question, the objectives, the reward and the one line that the player remembers.
Then list each setup and the quest that pays it off. Cut each setup that nothing pays off.` },

{ id: "p3", title: "Side quest as a short story", when: "For a side quest that players retell. It starts as a chore and turns into a story.", uses: ["reversal", "meaningful-choice", "delayed-consequence", "want-need"],
  text: `Write a side quest that works as a short story of 5 to 15 minutes.
Its subject is {SUBJECT}. It happens at {PLACE}.

Rules
1. The quest starts as an ordinary task. At its midpoint, the task turns out to mean something else.
2. Give the player one choice with no correct answer. Each option costs something that a person in the quest values.
3. Show the result of the choice later, in a place or a line that the player meets after the quest.
4. Use at most 3 named characters.

Output: a summary in one paragraph, the beats as a numbered list, the choice with both outcomes, the delayed consequence and the 5 most important lines.` },

{ id: "p4", title: "Ten hooks, ten strategies", when: "When the first line of a quest is flat. Diverge first, then choose.", uses: ["hook", "curiosity-gap", "many-candidates"],
  text: `Write 10 hooks for a quest about {SUBJECT}. A hook is the first line of the giver, at most {LINE_MAX} characters.
Use a different strategy for each hook: a need, a mystery, a contradiction, a person in trouble, a rumor, a deadline of the world, a strange object, a favor, a mistake to undo and an offer.
Do not use a noun twice across the 10 hooks.
Then rank the top 3 by how much a player wants to hear the next line. Give one reason for each.` },

{ id: "p5", title: "Character voice sheet", when: "Before you write a character's lines. It keeps the voice the same across sessions and writers.", uses: ["voice", "want-need", "character-sliders"],
  text: `Build a voice sheet for {CHARACTER}, a {ROLE}.
1. Want: what they ask for, in one line.
2. Need: what they lack and do not see, in one line.
3. Contradiction: one way in which they act against their own words.
4. Speech: the length of their sentences, three words that they like, one phrase that they never use, and how they ask for help.
5. Knowledge: two things that they know and the player does not, and one thing that they are wrong about.
6. Six sample lines: a greeting, a request, thanks, a refusal, a joke and a line under stress.
7. Name-cover test: rewrite two lines of another character in this voice, so that the difference shows.
Keep each sample line under {LINE_MAX} characters.` },

{ id: "p6", title: "World iceberg", when: "When a place or a faction needs depth. It writes the hidden part, then chooses what shows.", uses: ["iceberg", "lore-through-play", "unreliable-sources", "world-from-ground-up"],
  text: `Build the hidden part of the world for {SETTING_PART}.
1. Write 3 turning points of its history. Each changed what people do every day.
2. Write 20 facts: who holds power, what is scarce, what people fear, eat and trade, and what they lie about.
3. Mark 2 facts as disputed in the world. Name who believes each version.
4. Choose the 2 facts that the player meets first. Give each a carrier: a place, an item description, an object or a line.
5. For each fact, name one thing in play that it changes: a price, a route, a schedule, a rule or a line.
Cut each fact that changes nothing in play.` },

{ id: "p7", title: "Environmental vignette brief", when: "For a level artist. A place tells a small story with no text.", uses: ["environmental-storytelling", "curiosity-gap", "landmark-pull"],
  text: `Write a brief for an environmental story at {PLACE}. A level artist builds it with no text.
1. What happened here, in one sentence. No text in the game says it.
2. At most 6 props or traces. Give the position of each relative to one landmark.
3. One detail that does not fit. It makes the player ask a question.
4. The question that a player asks on arrival.
5. Where the player finds the answer later, if anywhere.
Use no note, sign or diary to explain it.` },

{ id: "p8", title: "Barks with salience rules", when: "For ambient lines that react to the world. The most specific line plays first.", uses: ["salience", "voice", "storylets"],
  text: `Write the barks of {CHARACTER} for {SITUATION}.
Format each bark as: conditions | line | priority 1 to 4 | once or repeats.
1. Write 4 general lines with no condition. Priority 4.
2. Write 8 lines with 1 condition each, for example the weather, the time of day or a recent action of the player. Priority 3.
3. Write 4 lines with 2 or 3 conditions. Priority 2. They play first when they match.
4. Write 2 lines for a major event. Priority 1. Each plays once.
Keep each line under 90 characters, in the voice of {CHARACTER}. Each line passes the name-cover test.
Never play the same line twice within 10 minutes.` },

{ id: "p9", title: "Reward pacing plan", when: "When a system feels like a grind, or rewards stop landing.", uses: ["unlock-not-bonus", "reward-prediction-error", "ceremony-scale", "hedonic-adaptation"],
  text: `Design the rewards of {SYSTEM} for the first {HOURS} hours of play.
1. List the rewards by kind: capability, cosmetic, information, recognition and resource.
2. Give each a schedule: fixed or variable, and how often.
3. Put a capability unlock at least every {UNLOCK_GAP} of play.
4. Scale each celebration to its event: small for a routine reward, large for a first or a milestone.
5. Add one surprise reward that the player cannot predict. It is not money.
6. Mark each reward that needs a daily visit, a streak or a purchase. Replace it with a version that costs nothing when the player is away.
Output a table: time, reward, kind, schedule, size of the celebration and why it lands.` },

{ id: "p10", title: "Mystery with three clues", when: "For a mystery quest that players can always solve.", uses: ["three-clue-rule", "setup-payoff", "curiosity-gap"],
  text: `Design a mystery quest about {MYSTERY}.
1. List each conclusion that the player must reach, in order.
2. For each conclusion, plant at least 3 clues in different forms: an object, a place, a line and a behavior.
3. Use at most one red herring. Show how the player rules it out.
4. Give a fallback. If the player misses each clue, name the character or event that offers the answer.
5. End with a reveal that gives one earlier clue a new meaning.
Output a table: conclusion, clue, where it is and how the player finds it.` },

{ id: "p11", title: "Dialogue polish pass", when: "On a draft that is too long, too vague or too samey.", uses: ["show-dont-tell", "voice", "ai-slop"],
  text: `Polish the dialogue below.
1. Cut each word that does not change the meaning. Cut about 25 percent.
2. Replace each abstract noun with a concrete one.
3. Remove each line that tells the player what they can see.
4. Keep the voice of each character. Each line must pass the name-cover test.
5. Keep each line under {LINE_MAX} characters.
Return the new text. Then give a table: old line, new line and the reason.

Dialogue:
{TEXT}` },

{ id: "p12", title: "Harsh critic", when: "Run it on each draft, in a new chat, so the model does not grade its own text.", uses: ["critic-pass", "peak-end", "hook"],
  text: `You are a harsh critic of game writing. You did not write the text below.
Score the text from 1 to 5 against each concept that this prompt lists. If it lists none, use these: hook, clarity, show do not tell, voice and payoff. Quote the line that earns each score.
Then answer these questions:
1. Which line does a player skip, and why?
2. Where does the text tell instead of show?
3. Which line fits any game? Rewrite it so that it fits only this one.
4. Which beat is the weakest? Give the smallest change that fixes it.
5. Does any part use a dark pattern? Name it.
Do not praise. Do not rewrite the whole text. Give at most 8 fixes, the most important first.

Text:
{TEXT}` },

{ id: "p13", title: "Dark-pattern audit", when: "Before a design of rewards, events or a shop ships.", uses: ["fomo", "streak-punishment", "loot-box", "social-obligation", "pay-to-skip"],
  text: `Audit the design below for dark patterns. For each mechanic, answer these questions:
1. Does it punish the player for time away, a missed day or a broken streak?
2. Does it use money, a timer or the fear of loss to push a choice?
3. Does it hide the odds, a cost or the true price?
4. Does it use other players or characters to create guilt or a duty?
5. Does it sell a way to skip friction that the design added on purpose?
For each yes, name the pattern, quote the part of the design and give an honest version that keeps the good feeling.
End with one verdict: ship, fix or remove.

Design:
{DESIGN}` },

{ id: "p14", title: "Player panel", when: "To read a quest through the eyes of different players before a playtest.", uses: ["motivation-profiles", "three-needs", "simulated-player"],
  text: `Read the quest below as four players. Each reads it once and reports.
1. The achiever wants progress and rewards.
2. The explorer wants to find and understand things.
3. The socializer cares about the characters and how they relate.
4. The rusher skips text and follows the markers.
For each player, say what they do, what they skip, when they lose interest and what they remember an hour later.
Then list the 3 changes that help the most players at once.
Treat the four types as a lens, not as science. Real players mix them.
Report confusion and missing steps, not a prediction of fun. Confirm each finding with real playtesters.

Quest:
{TEXT}` },

{ id: "p15", title: "Lorebook entries", when: "To give an AI writer only the lore that a scene needs, through trigger words.", uses: ["lorebook", "iceberg", "canon-tiers"],
  text: `Turn the lore below into lorebook entries for an AI writer.
Each entry has keys, a summary and a voice line. Keys are 3 to 6 words that trigger the entry. The summary has at most 60 words.
1. Write one entry for each place, faction, character and object.
2. Put the facts that a scene needs into the entry. Leave out the long history.
3. Mark each fact as public, rumor or secret.
4. Never put a secret into a public entry.
Output the entries as a list. Then list each pair of facts that conflict.

Lore:
{LORE}` },

{ id: "p16", title: "Setup and payoff ledger", when: "On a whole chain, before you lock it. It finds broken promises.", uses: ["setup-payoff", "promises", "nested-threads"],
  text: `Make a ledger of setups and payoffs for the quest chain below.
1. List each setup: an object, a place, a line, a skill or a question that the player meets.
2. For each setup, name the quest and the beat that pays it off.
3. Mark each setup with no payoff. Cut it, or write the payoff.
4. Mark each payoff with no setup. Add a setup at least one quest earlier.
5. For the biggest payoff, write 3 plants that make it feel surprising and also inevitable.
Output a table: setup, where, payoff, where and status.

Chain:
{TEXT}` },

{ id: "p17", title: "Relationship arc in five meetings", when: "For a character whom the player gets to know over time.", uses: ["vending-machine-affection", "want-need", "pet-the-dog"],
  text: `Design a relationship arc between the player and {CHARACTER} over 5 meetings.
1. Each meeting changes what the character knows, wants or trusts.
2. A gift or a favor can open a door. It never buys a feeling.
3. In meeting 3, the character asks for something that costs the player. The player can refuse.
4. In meeting 4, the character acts on their own, without the player.
5. Meeting 5 shows the change through an action, not a speech.
For each meeting, give the place, the trigger, what changes and 3 key lines.` },

{ id: "p18", title: "Reward reveal moment", when: "For a reward that must feel big: the first rare catch, a new tool, a finished building.", uses: ["anticipation", "ceremony-scale", "juice", "uncertainty"],
  text: `Design the reveal of the reward for {REWARD_EVENT}.
1. Anticipation: say what tells the player that a reward is near. The build-up lasts 1 to 3 seconds.
2. Uncertainty: say what stays unknown until the reveal, for example the quality, the size or the kind.
3. Reveal: give the moment, the sound, the motion and the text. The text has at most 6 words.
4. Meaning: write one line from a character or the world that says why it matters.
5. Use: give the first thing that the player can do with it within 60 seconds.
Scale the ceremony to the event. A routine reward gets a short beat. A first or a milestone gets the full beat.` },

{ id: "p19", title: "Story spine draft", when: "For the plot of a quest chain or an event, before any scene exists.", uses: ["story-spine", "but-and-therefore", "coincidence-in"],
  text: `Draft the plot of {SUBJECT} as a story spine.
1. Fill in each line: Once upon a time... Every day... But one day... Because of that... Because of that... Until finally... And ever since then...
2. Join each pair of beats with "but" or "therefore". If two beats join only with "and then", rewrite the second beat.
3. Mark each coincidence. Keep a coincidence only if it makes things worse for the player. Remove each one that solves a problem.
4. Name what is different in the world after the last beat.
Output the spine, then a table: beat, link word and what changes.` },

{ id: "p20", title: "Quest from a need", when: "When a quest board reads like a list of errands. Each quest starts from what its giver needs.", uses: ["quest-giver-need", "verb-variety", "side-quest-story"],
  text: `Write a quest for {GIVER} at {PLACE}.
1. Pick the one need of the giver from this list: knowledge, comfort, reputation, serenity, protection, conquest, wealth, ability or equipment. Say why the giver has it today.
2. Choose the steps that a person with this need asks for. Use at least 3 verb types, and never the same type twice in a row.
3. Add one turn at the midpoint that changes what the task means.
4. After the quest, change the need of the giver, so that they move on.
Output: the need, the steps with their verb types, the turn, the reward and the line that the giver says when the need is met.` },

{ id: "p21", title: "Faction fronts", when: "When the world waits for the player. Each faction moves on its own clock.", uses: ["faction-clocks", "character-web", "world-from-ground-up"],
  text: `Build 3 factions for {SETTING_PART} as fronts.
1. For each faction, say what it eats, sells and fears, its impulse in one line, and one resource that the others need.
2. Give each faction a different answer to the same pressure, such as debt, land or faith.
3. Write 3 to 5 portents for each faction. Each portent changes something that the player can see: a price, a route, a guard post or a line.
4. Say which portent advances when the player ignores the faction for one chapter.
5. Write the doom of each faction in one line, and one way for the player to stop it.
Output a table: faction, portent, what the player sees and what triggers it.` },

{ id: "p22", title: "Naive reader test", when: "On text heavy with lore, in a new chat with no lore notes. It finds what only the writer understands.", uses: ["curse-of-knowledge", "incluing", "simulated-player"],
  text: `You know nothing about this game. Read the text below once.
1. Retell what happens in 3 sentences.
2. List each name or term that you cannot explain from the text alone.
3. List each question that you have after reading. Mark the ones that the text means you to have.
4. Quote each line where two characters tell each other something that both already know.
5. Name the one fact that you needed first and did not get.
Do not guess the lore. Report only what the text gives you.

Text:
{TEXT}` }
];
