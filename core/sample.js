/* Red Inkstone · sample.js
   A finished project: The Grass Dragon, three micro-drama episodes on the Tai Hang fire dragon.
   Line = [type, speaker, zh, en, pt, mark, cites, note]. Dialogue is written in Cantonese. */
(function (g) {
  const RI = (g.RI = g.RI || {});
  const A = (zh, en, pt, p, cite, note) => ({ t: 'a', zh, en, pt, p, cite: cite || [], note });
  const S = (who, zh, en, pt, p, cite, note) => ({ t: 'd', who, zh, en, pt, p: p || 'i', cite: cite || [], note });
  const T = (zh, en, pt) => ({ zh, en, pt }), night = T('夜', 'NIGHT', 'Noite'), dawn = T('黎明', 'DAWN', 'Amanhecer');
  const sh = (size, move, dur, lens, lines, alt, sound, stage, at, x) => ({ size, move, dur, lens, lines, alt, sound, stage, at, ...x });
  const body = [[-120, 640], [120, 560], [380, 620], [640, 540], [860, 560]];
  RI.sample = {
    id: 'grass-dragon', pack: 'taihang', genre: 'drama', audience: 'teen', market: 'uk',
    title: T('草龍', 'The Grass Dragon', 'O Dragão de Erva'),
    logline: T('一場瘟疫，一個夢，和一個沒人留意的割草女孩。', 'A plague, a dream, and the grass-cutter nobody was looking at.', 'Uma peste, um sonho e a menina da erva em quem ninguém reparava.'),
    spirit: T('救全村的，不是龍，是一起紮龍的手。', 'The dragon does not save the village. The hands that build it do.', 'Não é o dragão que salva a aldeia. São as mãos que o fazem.'),
    rules: ['1880 look: men wear the queue, no electric light', 'The Bodhisattva is light and a lotus, never a face', 'Only men carry the body, so Cho makes, leads and lights', 'We never explain what the illness was', 'Ritual words are spoken in Hakka, everything else in Cantonese'],
    characters: [
      { id: 'cho', zh: '阿草', en: 'Cho', role: 'Grass-cutter, 12', age: 12, p: 'i', want: 'To be useful to someone', not: ['阿早', 'Chow', 'Tso'], look: { style: 'braids', cloth: '#e2574c', cloth2: '#a8323a', trim: '#ffd98a', pant: '#2d4a7c', patch: '#f0b440' } },
      { id: 'hoi', zh: '阿海', en: 'Hoi', role: 'Her brother, 22', age: 22, p: 'i', want: 'To not be the reason people died', not: ['阿開', 'Hoy'], look: { style: 'queue', cloth: '#2f7f86', cloth2: '#1d5560', trim: '#cfeee6', pant: '#25305c', strap: '#c89b52' } },
      { id: 'chung', zh: '鍾伯', en: 'Uncle Chung', role: 'Village elder, 71', age: 71, p: 'i', want: 'To get the dream right', not: ['鐘伯', 'Uncle Chong'], look: { style: 'elder', beard: 'long', wear: 'robe', cloth: '#5b5fa8', cloth2: '#3c3f80', trim: '#e9c45c' } },
      { id: 'voice', zh: '菩薩（聲）', en: 'The Bodhisattva (voice)', role: 'Heard once, never seen', age: 40, p: 'd', want: '', care: 'Show with restraint. The temple is a working place of worship.' },
      { id: 'yan', zh: '小欣', en: 'Yan', role: 'Drummer, today', age: 13, p: 'i', want: 'To set the beat', look: { style: 'bob', cloth: '#ffffff', cloth2: '#c8cfe8', trim: '#e0263f', pant: '#e0263f' } }
    ],
    originals: [{ en: 'The plot turn: a girl’s everyday grass becomes the dragon’s body' }, { en: 'The closing match cut from the harbour to a girl drumming today' }],
    edits: [],
    episodes: [
      { n: 1, title: T('蛇', 'The Snake', 'A Serpente'), scenes: [
        { id: '1.1', place: T('大坑村', 'Tai Hang village', 'Aldeia de Tai Hang'), time: night, cast: ['cho', 'hoi'], lines: [
          A('一八八〇年，大坑。風雨夜，客家村屋關緊了門。', '1880, Tai Hang. A Hakka village bolts its doors against the storm.', '1880, Tai Hang. Uma aldeia hakka tranca as portas contra a tempestade.', 'a', ['year', 'hakka', 'storm']),
          A('豬欄裏一聲慘叫，然後靜了。', 'A squeal from the pigpen. Then nothing.', 'Um guincho no curral. Depois, nada.', 'd', ['livestock'], 'Only one oral account says the snake was eating animals. We hear it and never show it.'),
          S('cho', '哥，欄入面有嘢。', 'Brother. Something’s in the pen.', 'Mano. Está alguma coisa no curral.'),
          A('一條大蟒蛇滑出泥地。', 'A great python slides out across the mud.', 'Uma grande pitão desliza pela lama.', 'a', ['snake']),
          S('hoi', '企喺我後面，唔好郁。', 'Get behind me. Don’t move.', 'Põe-te atrás de mim. Não te mexas.'),
          A('村民圍上。阿海舉棍，落手。', 'The villagers close in. Hoi raises his pole and brings it down.', 'Os aldeões cercam-na. Hoi levanta a vara e desfere o golpe.', 'a', ['snake'], 'That villagers killed the snake is well attested. That it was Hoi is ours: it gives him something to carry.')
        ], shots: [
          sh('ELS', 'Slow push in', 5, '24mm', [0], 'Three village houses in heavy rain, mountains behind', 'Rain, one loose shutter', { set: 'village', time: 'storm', items: [{ p: 'lightning' }, { p: 'rain' }] }, [780, 500], { to: .9 }),
          sh('MS', 'Handheld', 4, '50mm', [1, 2], 'Cho at the door with a lantern, listening', 'Squeal, then rain only', { set: 'village', time: 'storm', items: [{ c: 'cho', x: 470, y: 870, pose: 'hold', hold: 'lantern', mood: 'worry', s: 1.15 }, { p: 'rain' }] }, [500, 700]),
          sh('LS', 'Whip pan, cut on the raised pole', 6, '35mm', [3, 4, 5], 'Hoi raises a pole against a python while Cho stands behind him', 'Shouting. Cut to silence', { set: 'village', time: 'storm', items: [{ p: 'lightning' }, { p: 'python', x: 960, y: 850, flip: 1 }, { c: 'cho', x: 400, y: 850, pose: 'stand', mood: 'worry' }, { c: 'hoi', x: 560, y: 865, pose: 'strike', hold: 'stick', mood: 'grim' }, { p: 'rain' }] }, [720, 600], { atv: [655, 560] })
        ] },
        { id: '1.2', place: T('大坑村', 'Tai Hang village', 'Aldeia de Tai Hang'), time: dawn, cast: ['cho', 'hoi', 'chung'], lines: [
          A('天亮。蛇屍不見了，泥上只剩一道拖痕。', 'Dawn. The body is gone. Only a drag mark in the mud.', 'Amanhece. O corpo desapareceu. Só resta um rasto na lama.', 'd', ['body'], 'A police station or a ruined hut? The two accounts differ, so the scene shows only what both agree on: it was gone.'),
          S('chung', '你哋將佢擺喺邊？', 'Where did you leave it?', 'Onde é que o deixaram?'),
          S('hoi', '就喺呢度。死咗㗎。', 'Right here. It was dead.', 'Mesmo aqui. Estava morta.'),
          S('cho', '死咗，點識走？', 'If it was dead, how did it leave?', 'Se estava morta, como é que se foi embora?')
        ], shots: [
          sh('LS', 'Static', 7, '35mm', [0, 1, 2], 'Three villagers look at an empty drag mark at dawn', 'Birdsong, too cheerful', { set: 'village', time: 'dawn', items: [{ p: 'track', x: 560, y: 880 }, { c: 'chung', x: 390, y: 860, pose: 'point', mood: 'grim' }, { c: 'hoi', x: 1130, y: 860, pose: 'stand', mood: 'worry', flip: 1 }, { c: 'cho', x: 1270, y: 855, pose: 'stand', mood: 'worry', flip: 1 }] }, [820, 620], { atv: [1190, 560] }),
          sh('CU', 'Slow push in', 4, '85mm', [3], 'Close on Cho, worried', 'Birdsong stops', { set: 'village', time: 'dawn', items: [{ c: 'cho', x: 800, y: 850, pose: 'think', mood: 'worry', s: 1.2 }] }, [815, 610], { to: .86 })
        ] },
        { id: '1.3', int: true, place: T('阿海家', 'Hoi’s house', 'Casa de Hoi'), time: night, cast: ['cho', 'hoi'], lines: [
          A('幾日之內，家家閉戶。咳聲由一間屋傳到另一間。', 'Within days every door is shut. A cough passes from house to house.', 'Em poucos dias todas as portas se fecham. Uma tosse passa de casa em casa.', 'a', ['plague'], 'The epidemic is attested. The cough is ours, since no source describes the symptoms.'),
          S('cho', '哥，你隻手好熱。', 'Your hand is burning.', 'A tua mão está a arder.'),
          S('hoi', '唔關條蛇事。你信我。', 'It wasn’t the snake. Believe me.', 'Não foi a serpente. Acredita em mim.'),
          A('阿草望着他。她不信。', 'Cho looks at him. She doesn’t.', 'Cho olha para ele. Não acredita.', 'i')
        ], shots: [
          sh('LS', 'Static', 6, '35mm', [0, 1], 'Hoi lies ill under a red quilt, Cho kneels beside him with a bowl', 'A cough through the wall', { set: 'interior', time: 'night', items: [{ p: 'bed', x: 720, y: 880 }, { c: 'hoi', x: 694, y: 812, pose: 'lie', mood: 'shut' }, { p: 'quilt', x: 740, y: 880 }, { c: 'cho', x: 1020, y: 890, pose: 'kneel', hold: 'bowl', mood: 'worry', flip: 1 }] }, [830, 700], { w: 900, atv: [960, 640] }),
          sh('MCU', 'Static, hold after the line', 5, '85mm', [2, 3], 'Close on Cho in lamplight', 'Lamp flame', { set: 'interior', time: 'night', items: [{ c: 'cho', x: 1010, y: 860, pose: 'stand', mood: 'worry', s: 1.15, flip: 1 }] }, [1040, 620])
        ] }
      ] },
      { n: 2, title: T('夢', 'The Dream', 'O Sonho'), scenes: [
        { id: '2.1', events: [{ k: 'learns', who: 'chung', secret: 'the dream' }], int: true, place: T('鍾伯家', 'Uncle Chung’s house', 'Casa do Tio Chung'), time: night, cast: ['chung', 'voice'], lines: [
          A('鍾伯在燈下睡着。房裏忽然亮了。', 'Uncle Chung is asleep by the lamp. The room fills with light.', 'O Tio Chung dorme junto à candeia. O quarto enche-se de luz.', 'd', ['dream'], 'Three tellings disagree about who gave the instruction. We follow the two heritage sources and let the figure stay unseen.'),
          S('voice', '紮一條火龍，繞村而行，沿途燒炮竹。', 'Build a dragon of fire. Walk it round the village. Burn firecrackers all the way.', 'Façam um dragão de fogo. Levem-no à volta da aldeia. Queimem panchões por todo o caminho.', 'd', ['dream', 'crackers'], '“Panchões” is the Macao Portuguese word for firecrackers.'),
          S('chung', '火龍……用乜嘢紮？', 'A dragon of fire. Made of what?', 'Um dragão de fogo. Feito de quê?')
        ], shots: [
          sh('MS', 'Static', 4, '50mm', [0], 'Uncle Chung asleep beside an oil lamp', 'Snoring, crickets', { set: 'interior', time: 'night', items: [{ c: 'chung', x: 980, y: 880, pose: 'sit', mood: 'shut' }] }, [1030, 690]),
          sh('LS', 'Slow crane up', 8, '28mm', [1], 'A lotus of light opens in the room above the sleeping elder', 'Everything goes quiet. One bell', { set: 'interior', time: 'night', items: [{ p: 'vision', x: 660, y: 370 }, { c: 'chung', x: 1000, y: 880, pose: 'kneel', mood: 'shut', flip: 1 }] }, [790, 540], { atv: [830, 500] }),
          sh('CU', 'Static', 4, '85mm', [2], 'Uncle Chung awake, thinking', 'Crickets return', { set: 'interior', time: 'night', items: [{ c: 'chung', x: 960, y: 860, pose: 'think', mood: 'worry' }] }, [975, 625])
        ] },
        { id: '2.2', place: T('大坑村', 'Tai Hang village', 'Aldeia de Tai Hang'), time: T('日', 'DAY', 'Dia'), cast: ['cho', 'hoi', 'chung'], lines: [
          A('男人用禾稈紮龍。一提起，斷了。', 'The men bind a dragon out of rice straw. They lift it. It snaps.', 'Os homens atam um dragão de palha de arroz. Levantam-no. Parte-se.', 'd', ['straw'], 'Straw was tried and dropped, but the account gives no date. Setting it in 1880 is our choice.'),
          S('chung', '禾稈一乾就縮，一縮就斷。', 'Straw shrinks when it dries. When it shrinks, it breaks.', 'A palha encolhe quando seca. Quando encolhe, parte.', 'd', ['straw']),
          S('hoi', '仲有乜可以用？', 'What else is there?', 'Que mais temos?')
        ], shots: [
          sh('LS', 'Tilt down with the fall', 6, '35mm', [0, 1], 'A straw dragon body lies snapped in two between Hoi and Uncle Chung', 'A dry crack', { set: 'village', time: 'day', items: [{ p: 'straw', x: 760, y: 850 }, { c: 'hoi', x: 480, y: 870, pose: 'bow', mood: 'worry' }, { c: 'chung', x: 1080, y: 870, pose: 'think', mood: 'grim', flip: 1 }] }, [780, 610], { atv: [900, 560] }),
          sh('MS', 'Rack focus to Cho behind', 4, '50mm', [2], 'Hoi asks the question while Cho stands behind him holding grass nobody notices', 'Cicadas', { set: 'village', time: 'day', items: [{ c: 'cho', x: 900, y: 850, pose: 'hold', hold: 'grass', mood: 'calm', flip: 1 }, { c: 'hoi', x: 660, y: 890, pose: 'call', mood: 'worry', s: 1.1, flip: 1 }] }, [750, 680])
        ] },
        { id: '2.3', events: [{ k: 'gets', who: 'cho', item: 'pearl grass' }, { k: 'reveals', who: 'cho', to: 'hoi', secret: 'pearl grass holds' }], place: T('後山草坡', 'The hill behind the village', 'A encosta atrás da aldeia'), time: dawn, cast: ['cho', 'hoi'], lines: [
          A('阿草走入草坡。割一把，用力扭。不斷。', 'Cho walks into the grass. She cuts a handful and twists it hard. It holds.', 'Cho entra na erva. Corta uma mão-cheia e torce-a com força. Aguenta.', 'i', [], 'The discovery is ours. The material is real.'),
          S('cho', '珍珠草。日日割，冇人望過佢一眼。', 'Pearl grass. I cut it every day. Nobody ever looks at it.', 'Erva-pérola. Corto-a todos os dias. Nunca ninguém olha para ela.', 'a', ['grass'], '珍珠草, literally “pearl grass”, is what the dragon is still made of.'),
          S('hoi', '龍骨要粗麻繩，龍頭要藤。你識紮？', 'Hemp rope for the spine. Rattan for the head. Can you tie it?', 'Corda de cânhamo para a espinha. Rota para a cabeça. Sabes atá-lo?', 'a', ['frame']),
          S('cho', '識。', 'Yes.', 'Sei.')
        ], shots: [
          sh('ELS', 'Drone rise', 6, '24mm', [0], 'Cho is small in a wide slope of tall grass at sunrise', 'Wind in grass', { set: 'mountain', time: 'dawn', items: [{ c: 'cho', x: 760, y: 850, pose: 'hold', hold: 'sickle', mood: 'calm' }, { p: 'grassfield', y: 860 }] }, [780, 540]),
          sh('CU', 'Static', 5, '85mm', [1], 'Close on Cho smiling at a bundle of pearl grass', 'Wind drops', { set: 'mountain', time: 'dawn', items: [{ c: 'cho', x: 770, y: 850, pose: 'hold', hold: 'grass', mood: 'joy', s: 1.2 }] }, [815, 610]),
          sh('LS', 'Track along the body', 6, '35mm', [2, 3], 'The unlit grass dragon takes shape between Hoi and Cho', 'Rope pulled tight, laughter', { set: 'village', time: 'dusk', items: [{ p: 'dragon', pts: [[-60, 800], [200, 830], [460, 780], [700, 820], [900, 740]], lit: 0, w: 32 }, { c: 'hoi', x: 420, y: 905, pose: 'hold', mood: 'joy' }, { c: 'cho', x: 1130, y: 890, pose: 'hold', hold: 'grass', mood: 'joy', flip: 1 }] }, [760, 640], { atv: [1010, 560] })
        ] }
      ] },
      { n: 3, title: T('三夜', 'Three Nights', 'Três Noites'), scenes: [
        { id: '3.1', place: T('蓮花宮', 'Lin Fa Kung temple', 'Templo Lin Fa Kung'), time: T('黃昏', 'DUSK', 'Crepúsculo'), cast: ['cho', 'chung'], lines: [
          A('農曆八月十四。龍頭抬到蓮花宮點睛。', 'The fourteenth of the eighth moon. The head is carried to Lin Fa Kung to have its eyes dotted.', 'Dia catorze da oitava lua. A cabeça é levada a Lin Fa Kung para lhe pintarem os olhos.', 'a', ['nights', 'eyes'], 'Dotting the eyes wakes the figure. It is attested in the rite as performed today.'),
          S('chung', '開光點睛，合境平安。', 'Open your eyes. Peace on every house.', 'Abre os olhos. Paz a todas as casas.', 'a', ['prayer'], 'Spoken in Hakka. The custom is attested. The wording is ours, so ask the troupe to check it.'),
          S('cho', '鍾伯，我可唔可以抬？', 'Uncle Chung. Can I carry it?', 'Tio Chung. Posso levá-lo?'),
          S('chung', '規矩係男人抬。但條龍，係你嘅。', 'The rule is that men carry it. But the dragon is yours.', 'A regra é serem os homens a levá-lo. Mas o dragão é teu.', 'd', ['men'], 'An earlier idea had Cho under the dragon. The custom rules that out, and the refusal made a better scene.')
        ], shots: [
          sh('LS', 'Slow arc left', 7, '35mm', [0, 1], 'Uncle Chung lifts his hand to the grass dragon’s eye in front of the temple', 'One drum, slow', { set: 'temple', time: 'dusk', items: [{ p: 'altar', x: 1250, y: 860 }, { p: 'dragon', pts: [[120, 830], [330, 770], [520, 830], [690, 760], [850, 670]], lit: 0, w: 30 }, { c: 'chung', x: 1085, y: 870, pose: 'point', mood: 'calm', flip: 1 }] }, [820, 590], { atv: [990, 540] }),
          sh('MS', 'Two-shot, static', 6, '50mm', [2, 3], 'Cho looks up at Uncle Chung outside the temple', 'Drum stops', { set: 'temple', time: 'dusk', items: [{ c: 'cho', x: 700, y: 880, pose: 'stand', mood: 'worry' }, { c: 'chung', x: 900, y: 885, pose: 'hold', mood: 'joy', flip: 1 }] }, [800, 690])
        ] },
        { id: '3.2', events: [{ k: 'gets', who: 'cho', item: 'lantern' }], place: T('大坑街巷', 'The lanes of Tai Hang', 'As ruelas de Tai Hang'), time: night, cast: ['cho', 'hoi'], lines: [
          A('龍身三十二節，插滿香，一點一點亮起。', 'Thirty-two sections of dragon, planted with incense, catch light one point at a time.', 'Trinta e duas secções de dragão, cravadas de incenso, acendem-se ponto a ponto.', 'a', ['sections'], 'Published incense counts run from 12,000 to 72,000, so the script gives none.'),
          A('炮竹炸開。硫磺味壓過藥味。', 'Firecrackers. Sulphur drowns the smell of medicine.', 'Panchões. O enxofre abafa o cheiro a remédio.', 'd', ['sulphur'], 'One account credits the sulphur with ending the illness. The script lets us smell it and claims nothing.'),
          S('hoi', '唔好停！仲有一條巷！', 'Don’t stop! One more lane!', 'Não parem! Falta uma ruela!'),
          A('阿草提燈走在最前，替龍引路。', 'Cho walks in front with a lantern, showing the dragon the way.', 'Cho vai à frente com uma lanterna, a mostrar o caminho ao dragão.', 'd', ['lanterns'], 'Lanterns lead the parade. A girl holding the first one is our invention.')
        ], shots: [
          sh('ELS', 'Crane up', 6, '24mm', [0], 'The lit fire dragon coils through a lantern-hung lane carried by villagers', 'A single flame, then hundreds', { set: 'alley', time: 'night', items: [{ p: 'dragon', pts: [[860, 560], [640, 556], [410, 590], [400, 660], [700, 664], [1050, 650], [1210, 690], [1080, 760], [720, 750], [430, 720]], men: 16, w: 25 }] }, [800, 500], { atv: [690, 520] }),
          sh('LS', 'Fast track left', 5, '28mm', [1, 2], 'Firecrackers burst around the dragon’s head as Hoi shouts', 'Drums, firecrackers', { set: 'alley', time: 'night', items: [{ p: 'dragon', pts: [[1700, 560], [1400, 610], [1130, 540], [860, 590], [620, 540]], men: 14, w: 34 }, { p: 'crackers', x: 700, y: 640, n: 4 }, { c: 'hoi', x: 1010, y: 905, pose: 'raise', mood: 'shout', flip: 1 }] }, [800, 600], { atv: [810, 540] }),
          sh('MS', 'Lead the subject', 5, '50mm', [3], 'Cho leads with a lantern, the dragon’s head behind her', 'Drums under breath', { set: 'alley', time: 'night', items: [{ p: 'dragon', pts: [[-200, 600], [60, 540], [300, 600], [470, 560]], men: 0, w: 32 }, { c: 'cho', x: 860, y: 880, pose: 'hold', hold: 'lantern', mood: 'joy', s: 1.2 }] }, [720, 660])
        ] },
        { id: '3.3', events: [{ k: 'promises', who: 'cho', thread: 'build it again' }], place: T('銅鑼灣海邊', 'The shore at Causeway Bay', 'A margem em Causeway Bay'), time: night, cast: ['cho', 'hoi', 'chung'], lines: [
          A('第三夜。火龍送到海邊，歸入水中。', 'The third night. They carry the dragon to the shore and give it to the sea.', 'Terceira noite. Levam o dragão até à margem e entregam-no ao mar.', 'a', ['sea'], 'No longer done, to keep the harbour clean. Shoot this as VFX.'),
          S('chung', '龍歸滄海。', 'The dragon goes home to the sea.', 'O dragão regressa ao mar.', 'a', ['sea'], '龍歸滄海: the set phrase for this farewell.'),
          S('hoi', '今晚，冇人咳。', 'Nobody coughed tonight.', 'Esta noite ninguém tossiu.', 'a', ['ended']),
          S('cho', '出年，再紮過。', 'Next year we build it again.', 'Para o ano fazemos outro.')
        ], shots: [
          sh('ELS', 'Slow pull back', 7, '24mm', [0, 1], 'The burning dragon swims out across a moonlit harbour between two junks', 'Drums fade into water', { set: 'harbour', time: 'night', items: [{ p: 'dragon', pts: [[380, 760], [560, 690], [760, 730], [930, 660], [1090, 700], [1220, 610]], w: 20 }] }, [800, 500], { atv: [1090, 520] }),
          sh('MS', 'Static, hold on the three faces', 7, '50mm', [2, 3], 'Hoi, Cho and Uncle Chung watch from the shore', 'Waves', { set: 'harbour', time: 'night', items: [{ c: 'hoi', x: 580, y: 920, pose: 'stand', mood: 'calm' }, { c: 'cho', x: 735, y: 915, pose: 'stand', mood: 'joy' }, { c: 'chung', x: 890, y: 920, pose: 'stand', mood: 'joy' }] }, [745, 715])
        ] },
        { id: '3.4', events: [{ k: 'keeps', who: 'yan', thread: 'build it again' }], modern: true, place: T('今日大坑', 'Tai Hang, today', 'Tai Hang, hoje'), time: night, cast: ['yan'], lines: [
          A('今日。一個女孩舉起鼓棍。', 'Today. A girl raises her drumsticks.', 'Hoje. Uma rapariga ergue as baquetas.', 'd', ['men'], 'Women as lead drummers are recent, by one 2017 report.'),
          A('火龍轉入街角。字幕：二〇一一年，列入國家級非物質文化遺產名錄。', 'The fire dragon turns the corner. Card: listed as national intangible cultural heritage, 2011.', 'O dragão de fogo dobra a esquina. Legenda: património cultural imaterial nacional desde 2011.', 'a', ['national'])
        ], shots: [
          sh('MS', 'Match cut from Cho’s smile', 4, '50mm', [0], 'Yan raises her drumsticks over a red drum on a neon street', 'First beat', { set: 'modern', time: 'neon', items: [{ p: 'drum', x: 930, y: 900, s: 1.1 }, { c: 'yan', x: 760, y: 900, pose: 'drum', hold: 'sticks', mood: 'joy', s: 1.12 }] }, [840, 690]),
          sh('ELS', 'Crane up and out', 6, '24mm', [1], 'The fire dragon turns through modern Tai Hang above the crowd', 'Full drums, cut to black', { set: 'modern', time: 'neon', items: [{ p: 'dragon', pts: [[-140, 420], [160, 470], [430, 420], [720, 520], [980, 470], [1210, 560]], men: 13, w: 32 }, { p: 'crowd', y: 900 }] }, [800, 500], { atv: [1060, 500] })
        ] }
      ] }
    ]
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
