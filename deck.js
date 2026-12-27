// The 78 cards and their meanings. Numbering: Magician 1 to World 21, Fool 22, then Wands, Cups, Swords, Pentacles.
// Saved readings store these numbers, so keep the order.
(function () {
  'use strict';
  const major = [
    ['The Magician','Intention, Ability, Initiative','You have resources and agency. Direct your attention toward what you can meaningfully create.','Scattered effort or untapped potential may be getting in your way. Check whether actions match intentions.'],
    ['The High Priestess','Intuition, Mystery, Inner knowing','Pay attention to your intuition and the information that is still unfolding. Not everything needs an immediate answer.','Your inner voice may be getting drowned out by outside opinions or uncertainty. Give yourself room to listen.'],
    ['The Empress','Abundance, Nurturing, Creativity','Make space for growth, comfort, and the things that help you flourish.','Care and creativity may be depleted or unevenly given. Consider what would nourish you.'],
    ['The Emperor','Structure, Leadership, Boundaries','A clear foundation or a thoughtful boundary may help you move forward.','Control may have become inflexible, or structure may be lacking. Find the middle ground.'],
    ['The Hierophant','Tradition, Learning, Values','Consider the guidance, rituals, and shared wisdom that support you.','An inherited rule or expectation may deserve fresh examination. Choose what aligns with your values.'],
    ['The Lovers','Connection, Alignment, Choice','Notice where your relationships and choices align with your deeper values.','Attraction or desire may not fully align with circumstances or priorities. Clarity matters.'],
    ['The Chariot','Direction, Determination, Drive','Move with conviction while keeping your competing priorities in balance.','Momentum may be unfocused or overly forced. Revisit your direction before pushing ahead.'],
    ['Strength','Courage, Patience, Compassion','Gentle persistence and self-trust are powerful forms of strength.','Self-doubt or exhaustion may be making the path feel harder. Treat yourself with compassion.'],
    ['The Hermit','Reflection, Solitude, Wisdom','Quiet reflection may reveal what noise and urgency have obscured.','Solitude may have become isolation, or reflection may have tipped into rumination.'],
    ['Wheel of Fortune','Change, Cycles, Possibility','Stay open to shifting circumstances and opportunities you cannot fully predict.','A change in timing or fortune may feel frustrating. Focus on what remains within your control.'],
    ['Justice','Fairness, Truth, Accountability','Evaluate the facts and seek balance between choices and consequences.','Something may feel unresolved or unfair. Recheck assumptions before drawing conclusions.'],
    ['The Hanged Man','Pause, Perspective, Surrender','Stepping back may offer a perspective that pushing forward cannot.','A useful pause may have become stagnation. Ask what you gain from continued waiting.'],
    ['Death','Transition, Release, Renewal','An ending can make space for a chapter better suited to who you are now.','A change may be necessary but difficult to accept. Notice what you are holding onto.'],
    ['Temperance','Balance, Integration, Patience','Progress may come through moderation, adjustment, and allowing differences to coexist.','Competing priorities or impatience may be throwing things off balance. Adjust gradually.'],
    ['The Devil','Attachment, Habit, Temptation','Examine where habits, desires, or obligations are limiting your freedom.','You may be recognizing a restrictive pattern and reclaiming a degree of choice.'],
    ['The Tower','Disruption, Revelation, Change','A surprising realization can challenge an old assumption and create room for honesty.','Resistance to an uncomfortable truth may prolong a needed adjustment.'],
    ['The Star','Hope, Renewal, Openness','Allow optimism to return without demanding certainty about the outcome.','Discouragement may be obscuring the progress and possibilities still available.'],
    ['The Moon','Ambiguity, Intuition, Dreams','Honor uncertainty while distinguishing what you know from what you imagine.','Confusion may be beginning to clear, or anxiety may be amplifying uncertain details.'],
    ['The Sun','Joy, Clarity, Vitality','Take pleasure in what is true, warm, and genuinely life-giving.','Joy may feel harder to access, or expectations may be dimming a real achievement.'],
    ['Judgement','Awakening, Reflection, Renewal','Recognize what you have learned and let it inform your next choice.','Self-criticism or hesitation may make it difficult to act on a realization.'],
    ['The World','Completion, Integration, Achievement','A cycle may be reaching meaningful completion. Recognize how far you have come.','Closure may feel incomplete, or a last loose end may be holding your attention.'],
    ['The Fool','Beginnings, Curiosity, Trust','A new possibility invites curiosity, playfulness, and an open mind.','A leap may be premature, or fear may be keeping you from trying. Balance freedom with care.']
  ];
  const ranks=['Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Page','Knight','Queen','King'];
  const minor = {
    Wands: [
      ['Inspiration, Potential, Beginnings', 'A spark has landed in your hand. Follow it while it is still warm, before you talk yourself out of it.', 'The idea is there but the fire will not catch. Ask whether it needs rest, or a different kind of fuel.'],
      ['Planning, Vision, Decision', 'You can see further than where you stand. Decide which horizon is worth leaving home for.', 'A plan stays on paper because it feels safer there. Name what you are afraid would change.'],
      ['Expansion, Foresight, Progress', 'Your ships are out. Keep watching the wider view and get ready for what your early effort brings back.', 'Returns are slower than you hoped. Check whether the delay is in the world or in the plan.'],
      ['Celebration, Home, Belonging', 'Pause and mark what you have built, with the people who helped you build it.', 'Something at home feels unsettled, or a milestone went unnoticed. It can still be honored quietly.'],
      ['Friction, Competition, Energy', 'Everyone is swinging and nobody is listening. There may be a good idea inside the noise.', 'You are tired of the argument, or avoiding one that matters. Choose the disagreement worth having.'],
      ['Recognition, Confidence, Success', 'Your effort is being seen. Accept the praise, and remember who walked beside you.', 'Applause is late or feels hollow. Measure the work by your own standard for a while.'],
      ['Conviction, Defense, Persistence', 'You hold the higher ground, though it is tiring. Stand by what you believe is worth protecting.', 'You may be defending out of habit. Not every challenge needs an answer.'],
      ['Speed, Momentum, News', 'Things are moving at last. Keep your aim simple and let the pace carry you.', 'Everything arrives at once, or nothing does. Slow down enough to see what is actually urgent.'],
      ['Resilience, Caution, Endurance', 'You are bruised but still standing, and closer to the end than it feels. Keep your guard, and keep going.', 'Old injuries can make every shadow look like a threat. Consider where you could put the staff down.'],
      ['Burden, Duty, Overwork', 'You have carried this a long way, alone. The load may be yours, but not every piece of it.', 'You are learning to set things down. Let someone else hold what was never yours.'],
      ['Enthusiasm, Discovery, Curiosity', 'Something new has your full attention. Let yourself be a beginner and see where it leads.', 'Excitement keeps scattering before it takes root. Pick one thread and stay with it a little longer.'],
      ['Adventure, Passion, Impulse', 'Bold movement suits you now. Ride out, and know roughly where you are riding to.', 'Haste is costing more than it saves. Check the direction before you add speed.'],
      ['Warmth, Confidence, Independence', 'You draw people in by being fully yourself. Trust that presence, and tend what you love.', 'Your confidence has dimmed, or been spent on others. Return to what makes you feel alive.'],
      ['Vision, Leadership, Boldness', 'You see the whole and can bring others with you. Lead by setting the direction, then trust them to walk.', 'Strong will can harden into impatience. Leave room for a pace that is not your own.']
    ],
    Cups: [
      ['Love, Openness, New feeling', 'A feeling is offering itself freely. Let it in before you decide what it is for.', 'You may be holding back something tender. Begin by being gentle with yourself.'],
      ['Partnership, Attraction, Mutual respect', 'Two people meet as equals. Offer honestly, and notice what is offered in return.', 'The exchange has slipped out of balance. A plain conversation could restore it.'],
      ['Friendship, Joy, Community', 'Raise a glass with the people who are glad for you. Shared joy is its own kind of support.', 'You feel outside the circle, or worn out by it. Seek the company that leaves you lighter.'],
      ['Apathy, Contemplation, Restlessness', 'What you have has stopped interesting you, and a new offer is easy to miss. Look up once more.', 'Your interest is waking again. Say yes to something small.'],
      ['Grief, Regret, Disappointment', 'Something has spilled and it deserves mourning. When you are ready, two cups still stand behind you.', 'You are beginning to turn around. Forgiveness, including your own, makes the bridge easier to cross.'],
      ['Memory, Innocence, Kindness', 'The past offers you something sweet. Receive it, and carry its kindness forward.', 'Nostalgia may be softening the facts. Love what was, and live where you are.'],
      ['Choice, Fantasy, Possibility', 'Every option shimmers and not all of them are real. Ask which one you would still want by daylight.', 'The mist is clearing. Choose one cup, and let the others go.'],
      ['Departure, Searching, Letting go', 'You are leaving something that is not broken, only no longer enough. That takes courage.', 'You are caught between staying and going. Be honest about what you hope will change.'],
      ['Contentment, Pleasure, Gratitude', 'A wish is close to hand. Let yourself enjoy it without apology.', 'You have what you asked for, yet something is missing. The wish itself may need revising.'],
      ['Harmony, Family, Fulfillment', 'Love feels settled and shared. Notice it while it is happening.', 'The picture of happiness and the real thing do not quite match. Tend to the real one.'],
      ['Imagination, Surprise, Sensitivity', 'An odd, lovely idea has surfaced. Listen to it before you laugh it off.', 'Feelings are arriving faster than you can name them. Give them somewhere to go, such as a page.'],
      ['Romance, Idealism, Invitation', 'An invitation comes from the heart. Accept its beauty, and ask what stands behind it.', 'The gesture is lovelier than the follow-through. Look for consistency.'],
      ['Compassion, Intuition, Care', 'You sense what others need, often before they do. Trust it, and keep some of that care for yourself.', 'You have been absorbing feelings that are not yours. Find the edge between empathy and exhaustion.'],
      ['Composure, Diplomacy, Emotional maturity', 'You can stay steady while the water moves. Your calm is useful to others now.', 'Feeling held down does not disappear. Let some of it be seen by someone you trust.']
    ],
    Swords: [
      ['Clarity, Truth, Breakthrough', 'A clear thought cuts through. Say the true thing simply.', 'The truth is blurred, or being used as a weapon. Wait until you can speak it cleanly.'],
      ['Stalemate, Indecision, Guardedness', 'You are keeping the peace by not looking. The choice will wait, but not forever.', 'The blindfold is slipping. You may already know which way you lean.'],
      ['Heartbreak, Sorrow, Honesty', 'This hurts because it mattered. Let the rain fall before you look for the lesson.', 'The wound is starting to close. Be patient with the days it aches again.'],
      ['Rest, Recovery, Stillness', 'Put the swords on the wall for a while. Rest is part of the work, not a reward for it.', 'You are returning to motion, or refusing a pause you need. Check which one it is.'],
      ['Conflict, Pride, Hollow victory', 'You could win this and still lose something. Decide what the victory is worth.', 'You are ready to stop fighting. An apology, given or received, may open a door.'],
      ['Transition, Passage, Relief', 'You are moving toward calmer water. You may bring some sorrow with you, and that is all right.', 'You keep looking back at the shore. Something unfinished may need a word before you can leave it.'],
      ['Strategy, Secrecy, Evasion', 'Cleverness will get you part of the way. Consider who would be hurt to learn how you did it.', 'A secret is growing heavy. Telling it may be simpler than carrying it.'],
      ['Restriction, Doubt, Self-limitation', 'The bindings are looser than they feel. Find one small movement that is still open to you.', 'You are seeing your way out. Take the first step before you have mapped the rest.'],
      ['Worry, Sleeplessness, Fear', 'Night makes every fear larger. Share one of them with someone in the morning.', 'The worst of the worrying is easing. Notice which fears never came true.'],
      ['Ending, Exhaustion, Release', 'Something is truly over, and there is nothing left to defend. The horizon is already growing light.', 'You are slowly getting up. Do not hurry the recovery to prove that you are fine.'],
      ['Curiosity, Alertness, Candor', 'Ask the sharp question. Stay as ready to learn as you are to speak.', 'Words are running ahead of the facts. Check the story before you pass it on.'],
      ['Drive, Directness, Haste', 'You are charging straight at it. Speed is your strength here, so make sure of the target.', 'Momentum has become recklessness, or stalled into frustration. Take one breath before the next move.'],
      ['Discernment, Independence, Honesty', 'You see plainly because you have lived through enough. Be honest, and leave a hand open.', 'Old hurt may be sharpening your words. Let some warmth back into your judgment.'],
      ['Reason, Authority, Integrity', 'Set out the facts and judge them fairly, including the ones you do not like.', 'Logic can be used to avoid a feeling, or to control a room. Ask what fairness would look like.']
    ],
    Pentacles: [
      ['Opportunity, Prosperity, Foundation', 'A solid, practical chance is within reach. Plant it properly and give it time.', 'A promising start is slipping, or costs more than it seems. Look closely before you commit.'],
      ['Balance, Flexibility, Priorities', 'You are keeping a lot in the air, and doing it with some grace. Stay loose and adjust as you go.', 'One thing too many is in motion. Choose what you can safely set down.'],
      ['Teamwork, Craft, Learning', 'Good work is being made by several pairs of hands. Offer your skill, and ask for theirs.', 'People are building from different plans. Agree on the drawing before you lay more stone.'],
      ['Security, Control, Saving', 'You are holding on tightly to what you have earned. Notice whether it still protects you or only weighs on you.', 'Your grip is loosening. Spend, share or let go where it brings you ease.'],
      ['Hardship, Isolation, Need', 'This is a cold stretch, and you may feel shut out. There is a lit window nearby, so look for the door.', 'The worst of the weather is passing. Accept help, even if it feels late.'],
      ['Generosity, Fairness, Support', 'Something is being given and received. Be clear about the terms, and kind about the need.', 'Help has strings attached, or flows only one way. Ask what balance would require.'],
      ['Patience, Assessment, Investment', 'You have tended this for a long time. Stand back and judge honestly how it is growing.', 'The harvest does not match the effort. Decide whether to keep watering or to plant elsewhere.'],
      ['Practice, Diligence, Skill', 'Mastery comes one careful piece at a time. Keep your attention on the work in front of you.', 'The work has turned mechanical, or perfection is slowing you down. Remember why you began.'],
      ['Independence, Refinement, Reward', 'You made this garden, and you may enjoy it alone or not. Take pleasure in what your discipline has grown.', 'Comfort may be hiding a cost, or your worth has become tied to what you own. Look past the wall.'],
      ['Legacy, Family, Permanence', 'What you are building could outlast you. Think in generations, and value those already at the gate.', 'Family, money or tradition is pulling at you. Decide which inheritance you want to keep.'],
      ['Study, Ambition, Focus', 'You hold a goal worth studying. Learn it slowly, and let the first steps be small and real.', 'The dream keeps getting postponed. Turn it into one task you could finish this week.'],
      ['Reliability, Routine, Responsibility', 'Steady effort will get there. There is nothing glamorous about it, and that is its strength.', 'Caution has become standing still. Change one part of the routine.'],
      ['Nurture, Practicality, Comfort', 'You make things grow by paying attention to them. Care for your home, your body and your budget alike.', 'You are looking after everyone else first. Put something back into your own soil.'],
      ['Abundance, Stability, Stewardship', 'You have built something dependable. Use it generously, and let yourself enjoy it.', 'Security may be turning into stubbornness or show. Ask what enough would look like.']
    ]
  };
  const deck = major.map(([name, keywords, upright, reversed], i) => ({ id: i + 1, name, suit: 'Major Arcana', keywords, upright, reversed }));
  for (const [suit, cards] of Object.entries(minor)) {
    cards.forEach(([keywords, upright, reversed], i) => {
      deck.push({ id: deck.length + 1, name: `${ranks[i]} of ${suit}`, suit, keywords, upright, reversed });
    });
  }
  window.ARCANA_DECK = deck;
  window.ARCANA_SUITS = {
    'Major Arcana': 'A Major Arcana card, one of the 22 that picture larger turning points.',
    Wands: 'Wands are the suit of drive, ambition and creative work.',
    Cups: 'Cups are the suit of feeling and relationships.',
    Swords: 'Swords are the suit of thought, truth and difficult decisions.',
    Pentacles: 'Pentacles are the suit of work, money, home and the body.'
  };
})();
