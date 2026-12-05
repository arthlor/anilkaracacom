const CHAPTERS = [
  { id: "story", name: "Story craft", short: "Story", color: "var(--c-story)", tile: "Questions, stakes, turns and payoffs",
    blurb: "How a quest becomes a story and not a list of tasks: the question, the stakes, the turns and the payoff." },
  { id: "play", name: "Story through play", short: "Play", color: "var(--c-play)", tile: "Verbs and places that tell the story",
    blurb: "How the verbs, the places and the systems carry the story, so that the player lives it instead of reading it." },
  { id: "quest", name: "Quest design", short: "Quests", color: "var(--c-quest)", tile: "Objectives, clues, choices and consequences",
    blurb: "How a quest is built: the need behind it, the objective, the choices, the clues, the failures and the consequences." },
  { id: "mind", name: "Psychology of motivation", short: "Motivation", color: "var(--c-mind)", tile: "Why players start, stay and return",
    blurb: "Why players start, keep going and come back. Each card names its research and how well that research holds up.",
    noteTitle: "Famous effects not to build on",
    note: `<p>These effects are famous, but large replications did not find them, or found them much smaller. Do not cite them in a design document.</p>
<ul>
<li>Ego depletion, the idea that willpower runs out like fuel. A preregistered test in 36 labs with 3,531 people found an effect near zero (d = 0.06). Vohs and others, Psychological Science, 2021.</li>
<li>The Zeigarnik memory advantage, the idea that people remember unfinished tasks better. A 2025 meta-analysis found no such advantage. The urge to resume a task (the Ovsiankina effect) did hold. Ghibellini and Meier, 2025.</li>
<li>Choice overload as a general law. Across 63 conditions with 5,036 people, the mean effect was near zero (d = 0.02). Overload appears only when options are complex and preferences are unclear. Scheibehenne and others, 2010. Chernev and others, 2015.</li>
<li>Power posing. In a large sample, poses changed no hormones and no risk taking. Ranehill and others, 2015.</li>
<li>Growth mindset lessons as a reliable fix. Across 63 studies with 97,672 people, the effect was d = 0.05, and it was not significant after a correction for bias. Macnamara and Burgoyne, 2023.</li>
<li>Bartle's four player types as a measurement. They come from an essay that summed up a debate among about 30 players of one game. Use them as a lens only. Bartle, 1996.</li>
<li>Spoilers make stories better. One study found that spoiled stories were enjoyed more. A later study found that spoilers at the start reduced enjoyment. Leavitt and Christenfeld, 2011. Levine and others, 2016.</li>
</ul>` },
  { id: "reward", name: "Reward and the dopamine loop", short: "Reward", color: "var(--c-reward)", tile: "How a reward lands, and why",
    blurb: "How a reward lands. Dopamine tracks surprise and expectation more than pleasure, so timing and meaning beat size.",
    noteTitle: "Dopamine, said right",
    note: `<p>Most talk about dopamine in games is wrong. Use these words instead.</p>
<ul>
<li>Dopamine is not the pleasure chemical. It drives wanting, the pull toward a reward and its cues. Rats with up to 99 percent of their striatal dopamine destroyed still showed normal liking of sweet taste. Say “wanting” for the pull and “liking” for the joy. Berridge and Robinson, 1998.</li>
<li>A reward gives no fixed dopamine hit. Dopamine cells fire more for a reward that is better than expected, do not change for an expected one, and dip for a worse one. After learning, the burst moves to the cue. Say “a better than expected reward”. Schultz, 1998.</li>
<li>A dopamine detox does not reset the brain. The brain makes dopamine all the time. The original “dopamine fast” was a behavior therapy method to cut cues for habits. Say “a break from cues”. Harvard Health, 2020.</li>
<li>Dopamine is not only a reward signal. Some dopamine cells also respond to unpleasant and alerting events, and dopamine supports effort. Bromberg-Martin and others, 2010. Salamone and Correa, 2012.</li>
<li>Random rewards do not “hack the brain”. One monkey study found a slow dopamine ramp that peaks at 50 percent odds, and a rival model calls that ramp an artifact. In people, uncertain rewards motivated only when people focused on the chase. Fiorillo and others, 2003. Niv and others, 2005. Shen and others, 2015.</li>
</ul>` },
  { id: "cast", name: "Characters and dialogue", short: "Characters", color: "var(--c-cast)", tile: "Wants, voices and bonds",
    blurb: "Tools for a cast that players remember: what each character wants, how each one sounds, and how a bond grows." },
  { id: "lore", name: "Worlds and lore", short: "Lore", color: "var(--c-lore)", tile: "A world older than the screen",
    blurb: "Tools for a world that feels older and larger than the screen, with no info dump." },
  { id: "craft", name: "Prompt craft", short: "Prompt craft", color: "var(--c-craft)", tile: "How to ask a model for story work",
    blurb: "How to ask a language model for story work, and how to catch its usual failures before a player does." },
  { id: "refuse", name: "Dark patterns to refuse", short: "Dark patterns", color: "var(--c-refuse)", tile: "Harmful hooks and their honest swaps",
    blurb: "Reward psychology that works against the player. Each card names the honest pattern that gives a similar good feeling without the harm." }
];

const C = [];
