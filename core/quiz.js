/* Red Inkstone · quiz.js
   Five things to guess after each film. Every "real" and "nobody agrees" answer points at a fact in kb.js, and every "made up" one points at a line the writer invented, so test.js can check them all. */
(function (g) {
  const RI = (g.RI = g.RI || {});
  // [answer, what we say, why, the fact it rests on, the line it goes with]   a = real, d = nobody agrees, i = made up
  const Q = {
    'grass-dragon': [
      ['a', 'A big python came out after the storm, and the villagers killed it.', 'Three different sources tell it this way.', 'snake', '1.1.4'],
      ['i', 'A girl called Cho found the right grass for the dragon.', 'The pearl grass is real. Cho isn’t. We invented her so someone could find it.', '', '2.3.1'],
      ['d', 'The idea for the dragon came to an old man in a dream.', 'Some say it was a dream. Some say a fortune teller. The official record doesn’t name anyone.', 'dream', '2.1.1'],
      ['a', 'The dragon’s body has 32 sections.', 'It’s still made that way today.', 'sections', '3.2.1'],
      ['a', 'On the last night, they gave the dragon to the sea.', 'They really did. They’ve stopped now, to keep the harbour clean.', 'sea', '3.3.1']
    ],
    'ex-umbrella': [
      ['a', 'They meet when she asks to share his boat in the rain.', 'It’s in the book from 1624 that this film is based on.', 'boat', '1.1.2'],
      ['i', 'Lady Bai keeps the umbrella so he’ll come back.', 'We made that up. In the book, he takes it back to his boss the next day.', '', '2.2.3'],
      ['a', 'Her friend Green is a thousand-year-old fish.', 'In this old book she’s a fish, not a snake.', 'green', '2.2.4'],
      ['i', 'Lady Bai’s reflection has no feet.', 'That’s our own spooky idea.', '', '1.3.4'],
      ['d', 'The real pagoda fell down on 25 September 1924.', 'Most people say the 25th. One magazine printed the 5th.', 'fallday', '3.2.2']
    ],
    'ex-idle': [
      ['a', 'The “water plants” were only the shadows of bamboo and cypress.', 'Su Shi wrote that himself. The moon was very bright that night.', 'water', '1.1.1'],
      ['a', 'Su Shi and his friend had both been sent away from better jobs.', 'They’d both been demoted and sent to Huangzhou.', 'exile', '1.2.4'],
      ['i', 'A young woman sees the same thing under a street lamp.', 'Mei is ours. We wanted someone from today to see it too.', '', '1.3.3'],
      ['d', 'We know Su Shi’s last few words exactly.', 'Old copies don’t match. One has an extra character near the end.', 'wording', '1.3.1'],
      ['a', 'This walk happened in 1083.', 'He wrote down the date, so we know the exact night.', 'date', '1.2.1']
    ],
    'ex-fox': [
      ['a', 'The fox cries like a baby.', 'That’s how a very old book of strange creatures describes it.', 'cry', '2.3.1'],
      ['i', 'Lin gave the fox half her peach.', 'Lin and her peach are ours. We thought the fox might be hungry.', '', '3.1.1'],
      ['a', 'The fox has nine tails.', 'Yes. The same book has a sheep with nine tails too.', 'form', '2.2.1'],
      ['d', 'A nine-tailed fox means good luck.', 'One old book says it eats people. A writer who explained that book said it was a sign of peace.', 'goodbad', '3.3.1'],
      ['a', 'The fox’s mountain is full of jade.', 'It’s called Qingqiu, and the book says it’s rich in jade.', 'place', '1.3.1']
    ],
    'ex-palm': [
      ['a', 'One somersault takes the Monkey King 108,000 li.', 'It says so in the book. A li is an old Chinese mile, about half a kilometre today.', 'leap', '1.1.4'],
      ['a', 'He wrote his name on the Buddha’s finger.', 'He thought it was a pillar at the end of the sky.', 'palm', '2.1.4'],
      ['i', 'He asked for the best of three.', 'We made that up. It sounds like him, though.', '', '3.1.5'],
      ['a', 'The Buddha’s fingers turned into a mountain.', 'It landed on top of him and pinned him down.', 'mountain', '3.1.4'],
      ['d', 'A man called Wu Cheng’en wrote the book.', 'That’s what people usually say, but some experts don’t believe it. The oldest copy has no name on it.', 'author', '2.1.2']
    ],
    'ex-margin': [
      ['a', 'The writer spent ten years on this book.', 'The first chapter says so. It also says he rewrote it five times.', 'tenyears', '1.2.1'],
      ['d', 'Red Inkstone was the writer’s cousin.', 'That’s one guess. Others say an uncle, or a few people sharing one name.', 'who', '1.1.3'],
      ['i', 'Someone at the table told him, “I will. Keep writing.”', 'We made up this moment. Nobody knows if they ever sat together.', '', '1.2.4'],
      ['a', 'The writer died before the book was finished.', 'A red note in one of the old copies says so.', 'weep', '1.3.1'],
      ['a', 'Readers wrote notes in red ink on the pages.', 'Early copies were made by hand, and readers wrote on them in red or black.', 'notes', '1.1.1']
    ],
    'ex-seat': [
      ['a', 'The theatre is built out of bamboo.', 'They still put these up in Hong Kong for festivals, then take them down again.', 'shed', '1.1.1'],
      ['i', 'Little Yee left her pomelo on the empty seat.', 'Little Yee is ours, and so is the pomelo.', '', '3.2.2'],
      ['a', 'The show is a thank-you to the gods.', 'Operas really are put on to thank the gods at festivals.', 'gods', '3.1.2'],
      ['d', 'Black face paint means a character is loyal.', 'One guide says loyal. Another says brave.', 'black', '2.2.1'],
      ['a', 'The most common face is white, with red around the eyes.', 'That’s the one Auntie Fong paints on.', 'face', '2.1.1']
    ]
  };
  // A story somebody wrote here gets questions made from its own lines: a mix of real, argued over and made up
  function auto(p) {
    const all = RI.allLines(p).filter(x => x.l.t === 'a' && x.l.en.length > 18 && x.l.en.length < 150), pick = [], k = RI.packOf(p), by = { a: [], d: [], i: [] };
    all.forEach(x => by[x.l.p] && by[x.l.p].push(x)); const want = ['a', 'i', 'd', 'a', 'i', 'a', 'i', 'd', 'a', 'i'];
    for (const m of want) { if (pick.length === 5) break; const l = by[m]; if (l.length) pick.push(l.splice(Math.floor(l.length / 2), 1)[0]); }
    return pick.map(({ id, l }) => { const f = (l.cite || []).map(c => k.facts[c]).filter(Boolean)[0]; return { a: l.p, say: l.en, why: l.p === 'i' ? 'The writer made this up for the story.' : f ? f.en : l.p === 'd' ? 'The sources don’t agree on this one.' : 'It comes from one of the sources.', cite: l.cite || [], line: id }; });
  }
  RI.quiz = p => Q[p.id] ? Q[p.id].map(([a, say, why, f, line]) => ({ a, say, why, cite: f ? [f] : [], line })) : auto(p);
  RI.quiz.all = Q;
})(typeof globalThis !== 'undefined' ? globalThis : window);
