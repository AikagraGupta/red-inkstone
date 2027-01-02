/* Red Inkstone · more.js
   Three more finished stories: the reader the app is named after, a seat at the opera that only looks empty, and the fire dragon with nothing invented. */
(function (g) {
  const RI = (g.RI = g.RI || {});
  const T = (zh, en, pt) => ({ zh, en, pt }), a = (zh, en, pt, p = 'i', cite = [], note) => ({ t: 'a', zh, en, pt, p, cite, ...(note ? { note } : {}) }), d = (who, zh, en, pt, p = 'i', cite = [], note) => ({ t: 'd', who, zh, en, pt, p, cite, ...(note ? { note } : {}) });
  const shot = (size, move, dur, lens, sound, alt, lines, at, atv, set, time, items, focus) => ({ size, move, dur, lens, sound, alt, lines, at, atv, ...(focus ? { focus } : {}), stage: { set, time, items: items.map(i => ({ s: 1, flip: 0, ...i })) } });
  const scene = (id, place, time, cast, lines, shots, o = {}) => ({ id, past: false, events: [], int: false, modern: false, place, time, cast, lines, shots, ...o });
  const NIGHT = { zh: '夜', en: 'NIGHT' }, DUSK = { zh: '黃昏', en: 'DUSK' };
  RI.examples.push(
    {
      id: 'ex-margin', pack: 'redchamber', genre: 'video', audience: 'teen', market: 'uk',
      title: T('頁邊的人', 'The Reader in the Margin', 'O Leitor à Margem'),
      logline: T('有人在《紅樓夢》的頁邊寫滿紅字。沒有人知道那是誰。', 'Someone filled the margins of a great novel with red notes. Nobody knows who it was.', 'Alguém encheu de notas vermelhas as margens de um grande romance. Ninguém sabe quem foi.'),
      spirit: T('書有人讀，才算寫完。', 'A book needs one good reader.', 'Um livro precisa de um bom leitor.'),
      rules: ['Red Inkstone is never drawn. Nobody knows what he or she looked like, so we show a chair and a red brush.', 'Wen appears only today.', 'Cao Xueqin wears a plain blue robe and writes in black. Only Red Inkstone writes in red.', 'Never say who Red Inkstone was.', 'The book is never shown as finished.'],
      originals: [{ en: 'Red Inkstone is shown only as an empty chair and a red brush.' }, { en: 'The two of them talk while he writes.' }],
      characters: [
        { id: 'wen', zh: '阿雯', en: 'Wen', role: 'Mends old books, 26', age: 26, p: 'i', want: 'To know who wrote the red notes', look: { style: 'bob', wear: 'tunic', specs: 'round', cloth: '#c01d0c', cloth2: '#7a1430', trim: '#ffd0e2', pant: '#2b0716' } },
        { id: 'cao', zh: '曹雪芹', en: 'Cao Xueqin', role: 'Novelist', age: 45, p: 'a', want: 'To be understood by someone', look: { style: 'youth', wear: 'robe', beard: 'short', cloth: '#5b8bd9', cloth2: '#1b2f8f', trim: '#fff6e0', pant: '#1b2f8f' } },
        { id: 'zhi', zh: '脂硯齋', en: 'Red Inkstone', role: 'The reader, heard and never shown', age: 40, p: 'd', want: 'To read the next page', unseen: true }
      ],
      episodes: [{ n: 1, title: T('頁邊', 'The Margin', 'A Margem'), scenes: [
        scene('1.1', { zh: '修書室', en: 'A book-mending room' }, NIGHT, ['wen'], [
          a('一本手抄的舊書。黑字旁邊，擠滿了紅字。', 'An old book, copied by hand. Red words are squeezed in beside the black ones.', 'Um livro antigo, copiado à mão. Palavras vermelhas apertam-se ao lado das pretas.', 'a', ['notes']),
          d('wen', '《紅樓夢》還沒印成書，已經有人讀了，還不停在旁邊寫字。', 'Before this novel was ever printed, somebody read it. And couldn’t stop writing on it.', 'Antes de este romance ser impresso, alguém o leu. E não conseguiu parar de escrever nele.', 'a', ['notes', 'eighty']),
          d('wen', '署名脂硯齋。是誰？沒有人知道。', 'The notes are signed Red Inkstone. Who was that? Nobody knows.', 'As notas são assinadas por Red Inkstone. Quem era? Ninguém sabe.', 'd', ['who'])
        ], [
          shot('ELS', 'Slow push in', 7, '35mm', 'Silence, then paper turning', 'A page of black writing with red notes beside every column', [0], [800, 480], [1060, 480], 'interior', 'night', [{ p: 'page', x: 800, y: 850 }]),
          shot('MS', 'Hold still', 12, '35mm', 'A page turns', 'Wen holds the page up to the lamp', [1, 2], [700, 650], [660, 660], 'interior', 'night', [{ c: 'wen', x: 610, y: 880, pose: 'hold', hold: 'scroll', mood: 'worry' }, { p: 'desk', x: 900, y: 890 }], 'wen')
        ], { modern: true }),
        scene('1.2', { zh: '作者的書房', en: 'The writer’s room' }, NIGHT, ['cao', 'zhi'], [
          d('cao', '十年了。我改了五次。', 'Ten years. I’ve rewritten it five times.', 'Dez anos. Já o reescrevi cinco vezes.', 'a', ['tenyears'], 'The numbers are in chapter one. The conversation is ours.'),
          d('cao', '誰解其中味？', 'Who will ever know how it tastes?', 'Quem lhe conhecerá o sabor?', 'a', ['taste'], 'This is the last line of the poem in chapter one.'),
          a('對面一張空椅子，一枝紅筆。', 'Across the table, an empty chair and a red brush.', 'Do outro lado da mesa, uma cadeira vazia e um pincel vermelho.'),
          d('zhi', '我來讀。你寫下去。', 'I will. Keep writing.', 'Eu. Continua a escrever.')
        ], [
          shot('LS', 'Drift right', 9, '35mm', 'A brush on paper', 'Cao Xueqin writes by lamplight, facing an empty red chair', [0, 1], [820, 640], [640, 640], 'interior', 'night', [{ p: 'chair', x: 1130, y: 880, flip: 1, red: 1 }, { c: 'cao', x: 540, y: 880, pose: 'sit', mood: 'worry' }, { p: 'desk', x: 830, y: 890 }]),
          shot('MS', 'Slow push in', 8, '35mm', 'Quiet, then one brush stroke', 'The empty chair and the red brush', [2, 3], [1040, 700], [1080, 700], 'interior', 'night', [{ p: 'chair', x: 1130, y: 880, flip: 1, red: 1 }, { p: 'desk', x: 830, y: 890 }])
        ]),
        scene('1.3', { zh: '修書室', en: 'The book-mending room' }, DUSK, ['zhi', 'wen'], [
          d('zhi', '書未成，芹為淚盡而逝。', 'The book was not finished. He died when his tears ran out.', 'O livro não estava acabado. Morreu quando se lhe acabaram as lágrimas.', 'a', ['weep'], 'A real note, from the jiaxu copy.'),
          d('wen', '有人把這句寫下來，又繼續讀。', 'Somebody wrote that down, and kept reading.', 'Alguém escreveu isto, e continuou a ler.'),
          a('花瓣落下來。她把書合上，又打開。', 'Blossom falls. She closes the book, then opens it again.', 'Caem pétalas. Ela fecha o livro e volta a abri-lo.')
        ], [
          shot('ELS', 'Pull back', 8, '35mm', 'Wind', 'The red signature on the old page', [0], [560, 480], [420, 480], 'interior', 'dusk', [{ p: 'page', x: 800, y: 850, notes: 0 }]),
          shot('LS', 'Pull back', 11, '35mm', 'Wind in bamboo', 'Wen stands in falling blossom with the book', [1, 2], [760, 560], [760, 600], 'courtyard', 'dusk', [{ c: 'wen', x: 760, y: 880, pose: 'hold', hold: 'scroll', mood: 'joy' }, { p: 'petals', x: 800, y: 850 }])
        ], { modern: true })
      ] }], edits: []
    },
    {
      id: 'ex-seat', pack: 'opera', genre: 'picture', audience: 'family', market: 'hk',
      title: T('空位', 'The Empty Seat', 'O Lugar Vazio'),
      logline: T('戲棚最前面有一個空位。小儀想知道，那是誰的。', 'The best seat at the opera is empty, and Little Yee wants to know whose it is.', 'O melhor lugar da ópera está vazio, e a pequena Yee quer saber de quem é.'),
      spirit: T('看不見的客人，也是客人。', 'A guest you can’t see is still a guest.', 'Um convidado que não se vê também é convidado.'),
      rules: ['The red seat is never sat on.', 'We never draw the gods.', 'Auntie Fong keeps her face paint on from Part 2 to the end.', 'The gong line comes back word for word in every part.', 'Nobody laughs at the custom.'],
      originals: [{ en: 'Little Yee leaves her pomelo on the red seat.' }, { en: 'Someone nobody can see claps at the end.' }],
      characters: [
        { id: 'yee', zh: '小儀', en: 'Little Yee', role: 'Seven, and always asking', age: 7, p: 'i', want: 'The best seat', look: { style: 'twinbuns', wear: 'tunic', mark: 'blush', cloth: '#ffd42e', cloth2: '#c98a10', trim: '#e8230f', pant: '#1b35b5' } },
        { id: 'por', zh: '婆婆', en: 'Por Por', role: 'Her grandmother, 70', age: 70, p: 'i', want: 'To hear the first gong', look: { style: 'lady', wear: 'tunic', hair: '#e4dfe8', cloth: '#7a3fa8', cloth2: '#4a2368', trim: '#ffd0e2', pant: '#241d3a' } },
        { id: 'fong', zh: '芳姨', en: 'Auntie Fong', role: 'Plays the general, 41', age: 41, p: 'i', want: 'To sing it well for whoever came', look: { style: 'topknot', wear: 'robe', hat: 'general', mark: 'opera', over: 'armour', skin: '#fffaf0', cloth: '#12867a', cloth2: '#0b5a52', trim: '#ffd92e', pant: '#0b5a52' } }
      ],
      episodes: [
        { n: 1, title: T('搭棚', 'Bamboo', 'Bambu'), scenes: [
          scene('1.1', { zh: '海邊空地', en: 'By the sea' }, { zh: '日', en: 'DAY' }, [], [a('竹接竹，竹接竹。戲棚搭好了。', 'Bamboo on bamboo on bamboo. Now it is a theatre.', 'Bambu sobre bambu sobre bambu. Agora é um teatro.', 'a', ['shed'])], [shot('ELS', 'Slow push in', 6, '35mm', 'Gulls, hammering', 'A bamboo theatre by day, its curtain bright red', [0], [800, 420], [800, 420], 'shed', 'day', [{ p: 'lantern', x: 520, y: 170 }, { p: 'lantern', x: 1080, y: 170 }])]),
          scene('1.2', { zh: '戲棚', en: 'The theatre' }, NIGHT, ['yee', 'por'], [d('yee', '婆婆，那個位沒有人坐！', 'Por Por, nobody is in that seat!', 'Por Por, não está ninguém naquele lugar!'), a('咚、篤、鏘。', 'Boom, tock, clang.', 'Bum, toc, clang.')], [shot('LS', 'Track right', 7, '35mm', 'One gong', 'Little Yee points at a red seat in the front row', [0, 1], [820, 620], [660, 640], 'shed', 'night', [{ c: 'por', x: 390, y: 880, pose: 'stand', mood: 'calm' }, { c: 'yee', x: 580, y: 880, pose: 'point', mood: 'joy' }, { p: 'seats', x: 1060, y: 892 }])]),
          scene('1.3', { zh: '戲棚', en: 'The theatre' }, NIGHT, ['yee', 'por'], [a('婆婆搖搖頭。', 'Por Por shakes her head.', 'Por Por abana a cabeça.'), d('por', '有人坐的。', 'Yes, there is.', 'Está, sim.')], [shot('MS', 'Hold still', 6, '35mm', 'Crowd murmur', 'Por Por bends down to Little Yee', [0, 1], [760, 660], [700, 660], 'shed', 'night', [{ c: 'por', x: 640, y: 880, pose: 'think', mood: 'joy' }, { c: 'yee', x: 880, y: 880, pose: 'stand', mood: 'worry', flip: 1 }], 'por')])
        ] },
        { n: 2, title: T('後台', 'Backstage', 'Bastidores'), scenes: [
          scene('2.1', { zh: '後台', en: 'Backstage' }, NIGHT, ['fong'], [a('芳姨先塗白臉，再把眼睛四周塗紅。', 'Auntie Fong paints her face white. Then red, all round her eyes.', 'A tia Fong pinta a cara de branco. Depois vermelho, à volta dos olhos.', 'a', ['face'])], [shot('MCU', 'Slow push in', 7, '85mm', 'A small brush in a pot', 'Auntie Fong in full face paint and a general’s headdress', [0], [800, 640], [800, 640], 'interior', 'neon', [{ c: 'fong', x: 800, y: 880, pose: 'stand', mood: 'calm' }], 'fong')]),
          scene('2.2', { zh: '後台', en: 'Backstage' }, NIGHT, ['yee', 'fong'], [a('小儀問，那個位是不是她的。', 'Little Yee asks if the seat is hers.', 'A pequena Yee pergunta se o lugar é dela.'), d('fong', '不是。我唱給坐在那裡的人聽。', 'No. I sing to whoever is in it.', 'Não. Eu canto para quem lá está.')], [shot('MS', 'Hold still', 7, '35mm', 'Strings tuning', 'The general leans down to a small girl', [0, 1], [800, 640], [760, 640], 'interior', 'neon', [{ c: 'fong', x: 690, y: 880, pose: 'point', mood: 'joy' }, { c: 'yee', x: 960, y: 880, pose: 'think', mood: 'worry', flip: 1 }], 'fong')]),
          scene('2.3', { zh: '台邊', en: 'The side of the stage' }, NIGHT, ['yee'], [a('咚、篤、鏘。', 'Boom, tock, clang.', 'Bum, toc, clang.'), a('小儀偷偷望出去。那個位還是空空的。', 'Little Yee peeps out. The seat still looks empty.', 'A pequena Yee espreita. O lugar ainda parece vazio.')], [shot('LS', 'Drift left', 7, '35mm', 'Gong and drum', 'Little Yee looks at the red seat', [0, 1], [860, 640], [900, 660], 'shed', 'night', [{ c: 'yee', x: 470, y: 880, pose: 'think', mood: 'worry' }, { p: 'seats', x: 1000, y: 892 }])])
        ] },
        { n: 3, title: T('頭位', 'The Front Row', 'A Primeira Fila'), scenes: [
          scene('3.1', { zh: '戲棚', en: 'The theatre' }, NIGHT, ['por', 'yee'], [a('最前面的位，是留給神明的。', 'The seats at the front are for the gods.', 'Os lugares da frente são para os deuses.', 'd', ['seats']), a('這台戲，是多謝他們的。', 'The show is a thank-you.', 'O espetáculo é um agradecimento.', 'a', ['gods'])], [shot('LS', 'Slow push in', 7, '35mm', 'Drums', 'The general sings to the front row', [0, 1], [820, 560], [820, 600], 'shed', 'night', [{ c: 'fong', x: 800, y: 660, s: .8, pose: 'raise', mood: 'joy' }, { p: 'seats', x: 800, y: 892 }])]),
          scene('3.2', { zh: '戲棚', en: 'The theatre' }, NIGHT, ['yee'], [d('yee', '你餓不餓？', 'Are you hungry?', 'Tens fome?'), a('她把柚子放在椅子上。', 'She puts her pomelo on the seat.', 'Ela põe o pomelo no lugar.')], [shot('MS', 'Slow push in', 7, '35mm', 'One soft gong', 'Little Yee holds a pomelo out to the red seat', [0, 1], [900, 690], [900, 690], 'shed', 'night', [{ p: 'seats', x: 1010, y: 892 }, { c: 'yee', x: 830, y: 885, pose: 'hold', hold: 'pomelo', mood: 'joy' }], 'yee')], { events: [{ k: 'uses', who: 'yee', item: 'pomelo' }] }),
          scene('3.3', { zh: '戲棚', en: 'The theatre' }, NIGHT, ['yee', 'por'], [a('咚、篤、鏘。', 'Boom, tock, clang.', 'Bum, toc, clang.'), a('有人拍手。是誰呢？', 'Somebody claps. Who was that?', 'Alguém bate palmas. Quem foi?')], [shot('ELS', 'Pull back', 8, '35mm', 'Gong, then one pair of hands', 'The whole theatre, the red seat glowing in the front row', [0, 1], [800, 480], [800, 560], 'shed', 'night', [{ c: 'fong', x: 800, y: 660, s: .8, pose: 'bow', mood: 'joy' }, { c: 'por', x: 340, y: 880, pose: 'stand', mood: 'joy' }, { c: 'yee', x: 500, y: 880, pose: 'raise', mood: 'joy' }, { p: 'seats', x: 1000, y: 892 }])])
        ] }
      ], edits: []
    },
    // Nothing in this one is invented: no characters, no new ideas, and every line rests on a fact in kb.js
    {
      id: 'ex-metres', pack: 'taihang', genre: 'video', audience: 'teen', market: 'hk',
      title: T('六十七米', 'Sixty-Seven Metres', 'Sessenta e Sete Metros'),
      logline: T('火龍的故事，每一句都有出處。', 'The fire dragon’s story, using only what the sources say.', 'A história do dragão de fogo, só com o que dizem as fontes.'),
      spirit: T('真事，已經夠精彩。', 'The real story is good enough.', 'A história verdadeira já chega.'),
      rules: ['Every line rests on a listed source.', 'No invented people speak.', 'Where sources disagree, the line says so.', 'The dragon is always measured in metres.', 'Nobody explains the faith away.'],
      originals: [], characters: [],
      episodes: [
        { n: 1, title: T('火龍', 'The Fire Dragon', 'O Dragão de Fogo'), scenes: [
          scene('1.1', T('大坑村', 'Tai Hang village'), NIGHT, [], [
            a('大坑原是一條客家村。', 'Tai Hang was a Hakka village.', 'Tai Hang era uma aldeia hacá.', 'a', ['hakka']),
            a('風暴過後，來了一條大蟒蛇，村民把牠打死。', 'After a storm came a large python. The villagers killed it.', 'Depois de uma tempestade veio uma grande pitão. Os aldeões mataram-na.', 'a', ['storm', 'snake']),
            a('之後瘟疫來了，很多村民死去。', 'Then an epidemic came, and many villagers died.', 'Depois veio uma epidemia, e muitos aldeões morreram.', 'a', ['plague']),
            a('是誰叫他們舞龍？有人說是報夢，有人說是相士。', 'Who told them to dance a dragon? Some say a dream, some say a soothsayer.', 'Quem lhes disse para dançar um dragão? Uns dizem um sonho, outros um adivinho.', 'd', ['dream'])
          ], [
            shot('LS', 'Slow push in', 11, '35mm', 'Rain on tiled roofs', 'A python crosses the village in the storm', [0, 1], [860, 620], [960, 620], 'village', 'storm', [{ p: 'lightning' }, { p: 'python', x: 960, y: 850 }, { p: 'rain' }]),
            shot('ELS', 'Hold still', 11, '35mm', 'Wind, then nothing', 'The village houses are shut and quiet', [2, 3], [800, 560], [520, 560], 'village', 'night', [{ p: 'moonlight', x: 760, y: 560 }])
          ]),
          scene('1.2', T('大坑村', 'Tai Hang village'), NIGHT, [], [
            a('1880年，他們舞起火龍，沿路燒炮仗。', 'In 1880 they danced a fire dragon, with firecrackers along the way.', 'Em 1880 dançaram um dragão de fogo, com panchões pelo caminho.', 'a', ['year', 'crackers']),
            a('瘟疫停了。', 'The epidemic ended.', 'A epidemia acabou.', 'a', ['ended']),
            a('龍身插滿香。有多少枝？各種說法由12,000至72,000枝。', 'The body is full of burning incense. How many sticks? Counts run from 12,000 to 72,000.', 'O corpo está cheio de incenso aceso. Quantos pauzinhos? As contas vão de 12 000 a 72 000.', 'd', ['incense'])
          ], [
            shot('LS', 'Fast track left', 10, '28mm', 'Drums, firecrackers', 'Firecrackers burst around the fire dragon', [0, 1], [800, 600], [810, 540], 'alley', 'night', [{ p: 'dragon', pts: [[1700, 560], [1400, 610], [1130, 540], [860, 590], [620, 540]], men: 14, w: 34 }, { p: 'crackers', x: 700, y: 640, n: 4 }]),
            shot('ELS', 'Crane up', 9, '24mm', 'A single flame, then hundreds', 'The lit dragon coils through the lane', [2], [800, 500], [690, 520], 'alley', 'night', [{ p: 'dragon', pts: [[860, 560], [640, 556], [410, 590], [400, 660], [700, 664], [1050, 650], [1210, 690], [1080, 760], [720, 750], [430, 720]], men: 16, w: 25 }])
          ]),
          scene('1.3', T('今日大坑', 'Tai Hang today'), NIGHT, [], [
            a('這條龍長六十七米，共三十二節，用珍珠草紮成。', 'The dragon is 67 metres long, in 32 sections, bound with pearl grass.', 'O dragão tem 67 metros, em 32 secções, atado com erva-pérola.', 'a', ['length', 'sections', 'grass']),
            a('先到蓮花宮點睛。', 'First its eyes are dotted at Lin Fa Kung temple.', 'Primeiro pintam-lhe os olhos no templo Lin Fa Kung.', 'a', ['eyes']),
            a('每年中秋，一連舞三晚。', 'Every Mid-Autumn it dances for three nights.', 'Todos os anos, no Meio do Outono, dança três noites.', 'a', ['nights']),
            a('2011年，它列入國家級非物質文化遺產。', 'In 2011 it joined China’s national list of living heritage.', 'Em 2011 entrou na lista nacional chinesa de património vivo.', 'a', ['national'])
          ], [
            shot('LS', 'Slow arc left', 10, '35mm', 'One drum, slow', 'The grass dragon waits outside the temple, unlit', [0, 1], [820, 590], [850, 640], 'temple', 'dusk', [{ p: 'altar', x: 1250, y: 860 }, { p: 'dragon', pts: [[120, 830], [330, 770], [520, 830], [690, 760], [850, 670]], lit: 0, w: 30 }]),
            shot('ELS', 'Crane up and out', 9, '24mm', 'Full drums, cut to black', 'The fire dragon turns through modern Tai Hang above the crowd', [2, 3], [800, 500], [1060, 500], 'modern', 'neon', [{ p: 'dragon', pts: [[-140, 420], [160, 470], [430, 420], [720, 520], [980, 470], [1210, 560]], men: 13, w: 32 }, { p: 'crowd', y: 900 }])
          ], { modern: true })
        ] }
      ], edits: []
    }
  );
})(typeof globalThis !== 'undefined' ? globalThis : window);
