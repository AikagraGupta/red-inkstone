// A Gemini draft built from the Tai Hang sources, then edited with Claude. The edits are listed at the end of the project.
globalThis.RI.geminiSample = {
  "aiGenerated": true,
  "label": {
    "en": "Made with AI assistance. Check factual claims against the listed sources before publication.",
    "zh": "本作品由人工智能輔助生成，發布前請按所列來源核對史實。",
    "pt": "Criado com apoio de IA. Confirme os factos nas fontes indicadas antes da publicação."
  },
  "title": {
    "zh": "火龍夜",
    "en": "Fire Dragon Night",
    "pt": "Noite do Dragão de Fogo"
  },
  "logline": {
    "zh": "1880年，大坑。為了病重的弟弟，一個反叛的鼓手要在頭一夜打起火龍的鼓。",
    "en": "Tai Hang, 1880. A rebellious drummer drums the first fire dragon through the village to save his sick brother.",
    "pt": "Tai Hang, 1880. Um tocador de tambor rebelde leva o primeiro dragão de fogo pela aldeia para salvar o irmão doente."
  },
  "spirit": {
    "zh": "傳承不止是火與草，更是對至親的承諾。",
    "en": "Heritage is not only fire and grass. It is a promise to the people you love.",
    "pt": "A herança não é só fogo e erva. É uma promessa a quem amamos."
  },
  "rules": [
    "Dragon body must feature exactly 32 sections bound with pearl grass.",
    "The fire dragon head must be dotted with eyes inside the Lin Fa Kung temple.",
    "Only men are permitted to carry the dragon body structure.",
    "The drummer must use traditional Hakka rhythms for the ritual.",
    "Incense must be inserted into the grass body continuously throughout the dance."
  ],
  "originals": [
    {
      "en": "The protagonist hides a forbidden medical talisman inside the dragon head to protect his brother."
    }
  ],
  "characters": [
    {
      "id": "ahkai",
      "zh": "阿啟",
      "en": "Ah-Kai",
      "role": "Drummer, 17",
      "age": 17,
      "p": "i",
      "want": "Save his brother from the epidemic.",
      "look": {
        "style": "youth",
        "wear": "tunic",
        "cloth": "#FF4500",
        "cloth2": "#8B0000",
        "trim": "#FFD700",
        "pant": "#2F4F4F"
      }
    },
    {
      "id": "unclefook",
      "zh": "福叔",
      "en": "Uncle Fook",
      "role": "Village elder, 68",
      "age": 68,
      "p": "i",
      "want": "Ensure the fire dragon ritual is performed perfectly.",
      "look": {
        "style": "elder",
        "wear": "robe",
        "beard": "long",
        "cloth": "#808080",
        "cloth2": "#556B2F",
        "trim": "#D2B48C",
        "pant": "#A9A9A9"
      }
    }
  ],
  "id": "gemini-fire-dragon-night",
  "pack": "taihang",
  "genre": "drama",
  "audience": "teen",
  "market": "uk",
  "episodes": [
    {
      "n": 1,
      "title": {
        "zh": "紮龍",
        "en": "Binding the Dragon",
        "pt": "Atar o Dragão"
      },
      "scenes": [
        {
          "id": "1.1",
          "past": false,
          "events": [
            {
              "k": "promises",
              "who": "ahkai",
              "thread": "cure"
            }
          ],
          "int": true,
          "modern": true,
          "place": {
            "zh": "擁擠的村屋",
            "en": "Crowded Village House"
          },
          "time": {
            "zh": "夜",
            "en": "NIGHT"
          },
          "cast": [
            "ahkai"
          ],
          "lines": [
            {
              "t": "a",
              "zh": "1880年，大坑。風雨過後，村裏起了疫症。",
              "en": "Tai Hang, 1880. First the storm, then an epidemic.",
              "pt": "Tai Hang, 1880. Primeiro a tempestade, depois a epidemia.",
              "p": "a",
              "cite": [
                "year",
                "storm",
                "plague"
              ]
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "阿哥，頂住。火龍一起，病就會散。",
              "en": "Brother, hold on. When the Fire Dragon rises, the sickness will fade.",
              "pt": "Irmão, aguenta. Quando o Dragão de Fogo se erguer, a doença passa.",
              "p": "i",
              "cite": []
            },
            {
              "t": "a",
              "zh": "珍珠草一把一把紮上麻繩。三十二節龍身。",
              "en": "Pearl grass, bound along a hemp rope. Thirty-two sections.",
              "pt": "Erva-pérola, atada a uma corda de cânhamo. Trinta e duas secções.",
              "p": "a",
              "cite": [
                "grass",
                "frame",
                "sections"
              ]
            }
          ],
          "shots": [
            {
              "size": "MCU",
              "move": "slow push",
              "dur": 5,
              "lens": "35mm",
              "focus": "ahkai",
              "sound": "coughing",
              "alt": "Ah-Kai looks at his brother lying in bed with a quilt.",
              "lines": [
                0,
                1
              ],
              "at": [
                400,
                605
              ],
              "stage": {
                "set": "interior",
                "time": "night",
                "items": [
                  {
                    "c": "ahkai",
                    "x": 400,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "sit",
                    "mood": "worry"
                  },
                  {
                    "p": "bed",
                    "x": 1000,
                    "y": 850,
                    "s": 1,
                    "flip": 0
                  },
                  {
                    "p": "quilt",
                    "x": 1000,
                    "y": 850,
                    "s": 1,
                    "flip": 0
                  }
                ]
              }
            },
            {
              "size": "MS",
              "move": "pan left",
              "dur": 6,
              "lens": "35mm",
              "sound": "rustling of grass",
              "alt": "Ah-Kai works on the pearl grass frame.",
              "lines": [
                2
              ],
              "at": [
                600,
                660
              ],
              "stage": {
                "set": "interior",
                "time": "night",
                "items": [
                  {
                    "c": "ahkai",
                    "x": 600,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "hold",
                    "mood": "grim",
                    "hold": "grass"
                  }
                ]
              }
            }
          ]
        },
        {
          "id": "1.2",
          "past": false,
          "events": [
            {
              "k": "learns",
              "who": "ahkai",
              "secret": "devotion"
            }
          ],
          "int": false,
          "modern": false,
          "place": {
            "zh": "村口空地",
            "en": "Village Courtyard"
          },
          "time": {
            "zh": "夜",
            "en": "NIGHT"
          },
          "cast": [
            "unclefook"
          ],
          "lines": [
            {
              "t": "d",
              "who": "unclefook",
              "zh": "阿啟，龍不是草紮的，是用血氣紮的。",
              "en": "Ah-Kai, the dragon is not made of grass, but of spirit and blood.",
              "pt": "Ah-Kai, o dragão não é feito de erva. É feito de espírito e sangue.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "unclefook",
              "zh": "沒有敬畏，龍就不會升空。",
              "en": "Without devotion, the dragon will not rise.",
              "pt": "Sem devoção, o dragão não se ergue.",
              "p": "i",
              "cite": []
            }
          ],
          "shots": [
            {
              "size": "LS",
              "move": "static",
              "dur": 8,
              "lens": "35mm",
              "focus": "unclefook",
              "sound": "wind",
              "alt": "Uncle Fook stands by the large dragon frame in the dark.",
              "lines": [
                0,
                1
              ],
              "at": [
                400,
                560
              ],
              "stage": {
                "set": "courtyard",
                "time": "night",
                "items": [
                  {
                    "p": "dragon",
                    "w": 24,
                    "lit": 1,
                    "pts": [
                      [
                        120,
                        640
                      ],
                      [
                        420,
                        560
                      ],
                      [
                        760,
                        640
                      ],
                      [
                        1080,
                        520
                      ],
                      [
                        1300,
                        560
                      ]
                    ]
                  },
                  {
                    "c": "unclefook",
                    "x": 400,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "stand",
                    "mood": "calm"
                  }
                ]
              }
            }
          ]
        },
        {
          "id": "1.3",
          "past": false,
          "events": [
            {
              "k": "uses",
              "who": "ahkai",
              "item": "inheritance"
            }
          ],
          "int": false,
          "modern": false,
          "place": {
            "zh": "市集角落",
            "en": "Market Corner"
          },
          "time": {
            "zh": "夜",
            "en": "NIGHT"
          },
          "cast": [
            "ahkai"
          ],
          "lines": [
            {
              "t": "d",
              "who": "ahkai",
              "zh": "這是家傳的玉佩，換兩紮最好的珍珠草。",
              "en": "This is my family’s jade. Trade it for your best pearl grass.",
              "pt": "Este é o jade da minha família. Troque-o pela sua melhor erva-pérola.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "只要能救他，什麼都可以。",
              "en": "As long as it saves him, anything is worth it.",
              "pt": "Se o salvar, vale tudo.",
              "p": "i",
              "cite": []
            }
          ],
          "shots": [
            {
              "size": "MCU",
              "move": "zoom in",
              "dur": 8,
              "lens": "35mm",
              "focus": "ahkai",
              "sound": "clink",
              "alt": "Ah-Kai hands over the jade pendant to an unseen merchant.",
              "lines": [
                0,
                1
              ],
              "at": [
                800,
                605
              ],
              "stage": {
                "set": "alley",
                "time": "night",
                "items": [
                  {
                    "c": "ahkai",
                    "x": 800,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "hold",
                    "mood": "grim",
                    "hold": "stick"
                  }
                ]
              }
            }
          ]
        }
      ]
    },
    {
      "n": 2,
      "title": {
        "zh": "點睛",
        "en": "Dotting the Eyes",
        "pt": "Pintar os Olhos"
      },
      "scenes": [
        {
          "id": "2.1",
          "past": false,
          "events": [
            {
              "k": "uses",
              "who": "ahkai",
              "item": "medicine"
            }
          ],
          "int": true,
          "modern": false,
          "place": {
            "zh": "蓮花宮",
            "en": "Lin Fa Kung Temple"
          },
          "time": {
            "zh": "午夜",
            "en": "MIDNIGHT"
          },
          "cast": [
            "unclefook",
            "ahkai"
          ],
          "lines": [
            {
              "t": "a",
              "zh": "蓮花宮。龍頭入廟點睛，經文用客家話唸。",
              "en": "Lin Fa Kung temple. The head comes in to have its eyes dotted. The prayers are in Hakka.",
              "pt": "Templo Lin Fa Kung. A cabeça entra para lhe pintarem os olhos. As preces são em hakka.",
              "p": "a",
              "cite": [
                "eyes",
                "prayer"
              ],
              "note": "The rite as it is done today. No source describes the first one."
            },
            {
              "t": "d",
              "who": "unclefook",
              "zh": "願這火，能驅散城中的病厄。",
              "en": "May this fire drive the epidemic from our village.",
              "pt": "Que este fogo leve a epidemia da nossa aldeia.",
              "p": "d",
              "cite": [
                "plague",
                "sulphur"
              ]
            },
            {
              "t": "d",
              "who": "unclefook",
              "zh": "阿啟，點睛之時，心要比煙霧還靜。",
              "en": "Ah-Kai, when you dot the eyes, your heart must be quieter than the smoke.",
              "pt": "Ah-Kai, ao pintar os olhos, tem o coração mais quieto do que o fumo.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "若這藥能入火龍之身，必有靈驗。",
              "en": "If this medicine goes inside the dragon, it has to work.",
              "pt": "Se este remédio for dentro do dragão, tem de resultar.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "unclefook",
              "zh": "莫再執迷於藥，唯有節奏能喚醒這條火龍。",
              "en": "Forget the medicine. Only the rhythm can wake this dragon.",
              "pt": "Esquece o remédio. Só o ritmo acorda este dragão.",
              "p": "i",
              "cite": []
            }
          ],
          "shots": [
            {
              "size": "LS",
              "move": "pan across temple",
              "dur": 8,
              "lens": "35mm",
              "focus": "unclefook",
              "sound": "faint bell ringing",
              "alt": "Ah-Kai and Uncle Fook standing before the dim temple altar.",
              "lines": [
                0,
                1,
                2
              ],
              "at": [
                650,
                560
              ],
              "stage": {
                "set": "temple",
                "time": "night",
                "items": [
                  {
                    "c": "ahkai",
                    "x": 400,
                    "y": 880,
                    "s": 1,
                    "flip": 0,
                    "pose": "kneel",
                    "mood": "worry"
                  },
                  {
                    "c": "unclefook",
                    "x": 900,
                    "y": 880,
                    "s": 1,
                    "flip": 0,
                    "pose": "stand",
                    "mood": "calm"
                  },
                  {
                    "p": "altar",
                    "x": 650,
                    "y": 400,
                    "s": 1,
                    "flip": 0
                  }
                ]
              }
            },
            {
              "size": "CU",
              "move": "static",
              "dur": 8,
              "lens": "35mm",
              "sound": "rattling of rattan",
              "alt": "Close-up on Ah-Kai's trembling hands hiding a medicine packet into the dragon frame.",
              "lines": [
                3,
                4
              ],
              "at": [
                650,
                355
              ],
              "stage": {
                "set": "temple",
                "time": "night",
                "items": [
                  {
                    "p": "dragon",
                    "w": 24,
                    "lit": 1,
                    "pts": [
                      [
                        120,
                        640
                      ],
                      [
                        420,
                        560
                      ],
                      [
                        760,
                        640
                      ],
                      [
                        1080,
                        520
                      ],
                      [
                        1300,
                        560
                      ]
                    ]
                  },
                  {
                    "c": "ahkai",
                    "x": 650,
                    "y": 600,
                    "s": 1,
                    "flip": 0,
                    "pose": "hold",
                    "mood": "worry",
                    "hold": "grass"
                  }
                ]
              }
            }
          ]
        },
        {
          "id": "2.2",
          "past": false,
          "events": [
            {
              "k": "promises",
              "who": "ahkai",
              "thread": "rhythm"
            }
          ],
          "int": false,
          "modern": false,
          "place": {
            "zh": "大坑街道",
            "en": "Tai Hang streets"
          },
          "time": {
            "zh": "夜幕",
            "en": "NIGHT"
          },
          "cast": [
            "unclefook",
            "ahkai"
          ],
          "lines": [
            {
              "t": "d",
              "who": "unclefook",
              "zh": "點火！",
              "en": "Light it!",
              "pt": "Acendam!",
              "p": "i",
              "cite": []
            },
            {
              "t": "a",
              "zh": "香枝插滿龍身，一點一點燒紅。火龍起了。",
              "en": "Incense covers the body, glowing point by point. The dragon rises.",
              "pt": "O incenso cobre o corpo e acende-se ponto a ponto. O dragão ergue-se.",
              "p": "d",
              "cite": [
                "incense"
              ],
              "note": "Published counts of the incense disagree, so no number is given."
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "這是為了他，也是為了這條村。",
              "en": "This is for him, and for this village.",
              "pt": "Isto é por ele, e por esta aldeia.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "跟上這鼓聲，莫亂了方寸。",
              "en": "Follow the drum. Don’t lose it.",
              "pt": "Sigam o tambor. Não o percam.",
              "p": "i",
              "cite": []
            }
          ],
          "shots": [
            {
              "size": "MS",
              "move": "tracking side",
              "dur": 7,
              "lens": "35mm",
              "sound": "drums thumping loud",
              "alt": "Men lifting the massive dragon frame while fire erupts along its spine.",
              "lines": [
                0,
                1
              ],
              "at": [
                500,
                660
              ],
              "stage": {
                "set": "village",
                "time": "night",
                "items": [
                  {
                    "p": "dragon",
                    "w": 24,
                    "lit": 1,
                    "pts": [
                      [
                        120,
                        640
                      ],
                      [
                        420,
                        560
                      ],
                      [
                        760,
                        640
                      ],
                      [
                        1080,
                        520
                      ],
                      [
                        1300,
                        560
                      ]
                    ]
                  },
                  {
                    "c": "ahkai",
                    "x": 500,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "strike",
                    "mood": "joy",
                    "hold": "sticks"
                  }
                ]
              }
            },
            {
              "size": "MCU",
              "move": "static",
              "dur": 5,
              "lens": "35mm",
              "focus": "ahkai",
              "sound": "firecracker popping",
              "alt": "Ah-Kai drumming with intensity as the incense smoke fills the air.",
              "lines": [
                2,
                3
              ],
              "at": [
                650,
                605
              ],
              "stage": {
                "set": "village",
                "time": "night",
                "items": [
                  {
                    "c": "ahkai",
                    "x": 650,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "drum",
                    "mood": "shout",
                    "hold": "sticks"
                  },
                  {
                    "p": "smoke",
                    "x": 750,
                    "y": 500,
                    "s": 1,
                    "flip": 0
                  }
                ]
              }
            }
          ]
        },
        {
          "id": "2.3",
          "past": false,
          "events": [
            {
              "k": "keeps",
              "who": "ahkai",
              "thread": "cure"
            },
            {
              "k": "keeps",
              "who": "ahkai",
              "thread": "rhythm"
            }
          ],
          "int": false,
          "modern": false,
          "place": {
            "zh": "村口小巷",
            "en": "Village alleyway"
          },
          "time": {
            "zh": "深夜",
            "en": "LATE NIGHT"
          },
          "cast": [
            "unclefook",
            "ahkai"
          ],
          "lines": [
            {
              "t": "d",
              "who": "unclefook",
              "zh": "火龍在飛，病邪必會退散。",
              "en": "The dragon is flying. The sickness will turn back.",
              "pt": "O dragão voa. A doença vai recuar.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "unclefook",
              "zh": "火要燃燒直到最後一刻。",
              "en": "The fire must burn until the very last moment.",
              "pt": "O fogo tem de arder até ao fim.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "我守住了。",
              "en": "I kept my word.",
              "pt": "Cumpri a minha palavra.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "unclefook",
              "zh": "還有更難的路，現在才是開始。",
              "en": "There is a harder road. This is only the start.",
              "pt": "Há um caminho mais duro. Isto é só o começo.",
              "p": "i",
              "cite": []
            }
          ],
          "shots": [
            {
              "size": "LS",
              "move": "zoom out",
              "dur": 9,
              "lens": "35mm",
              "focus": "unclefook",
              "sound": "rhythmic chanting",
              "alt": "The dragon moving through the narrow alley as incense trails weave behind.",
              "lines": [
                0,
                1
              ],
              "at": [
                650,
                560
              ],
              "stage": {
                "set": "alley",
                "time": "night",
                "items": [
                  {
                    "p": "dragon",
                    "w": 24,
                    "lit": 1,
                    "pts": [
                      [
                        120,
                        640
                      ],
                      [
                        420,
                        560
                      ],
                      [
                        760,
                        640
                      ],
                      [
                        1080,
                        520
                      ],
                      [
                        1300,
                        560
                      ]
                    ]
                  },
                  {
                    "c": "ahkai",
                    "x": 300,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "walk",
                    "mood": "calm"
                  },
                  {
                    "c": "unclefook",
                    "x": 1000,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "walk",
                    "mood": "calm"
                  }
                ]
              }
            },
            {
              "size": "ECU",
              "move": "static",
              "dur": 5,
              "lens": "35mm",
              "sound": "wind whistling",
              "alt": "Ah-Kai's face lit by flickering flames, resolute.",
              "lines": [
                2,
                3
              ],
              "at": [
                650,
                205
              ],
              "stage": {
                "set": "alley",
                "time": "night",
                "items": [
                  {
                    "c": "ahkai",
                    "x": 650,
                    "y": 450,
                    "s": 1,
                    "flip": 0,
                    "pose": "stand",
                    "mood": "calm"
                  }
                ]
              }
            }
          ]
        }
      ]
    },
    {
      "n": 3,
      "title": {
        "zh": "歸海",
        "en": "Back to the Sea",
        "pt": "De Volta ao Mar"
      },
      "scenes": [
        {
          "id": "3.1",
          "past": false,
          "events": [
            {
              "k": "keeps",
              "who": "ahkai",
              "thread": "cure"
            }
          ],
          "int": false,
          "modern": false,
          "place": {
            "zh": "大坑街道",
            "en": "Tai Hang Streets"
          },
          "time": {
            "zh": "夜",
            "en": "NIGHT"
          },
          "cast": [
            "ahkai"
          ],
          "lines": [
            {
              "t": "d",
              "who": "ahkai",
              "zh": "最後的香火，願驅散一切瘴氣。",
              "en": "The last incense. Let it drive the bad air out.",
              "pt": "O último incenso. Que leve o mau ar.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "你看，那邊的燈火已經亮了。",
              "en": "Look, the lanterns over there are lit.",
              "pt": "Olha, as lanternas ali já estão acesas.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "他還在發燒嗎？",
              "en": "Is he still running a fever?",
              "pt": "Ele ainda tem febre?",
              "p": "i",
              "cite": []
            }
          ],
          "shots": [
            {
              "size": "LS",
              "move": "pan",
              "dur": 7,
              "lens": "35mm",
              "focus": "ahkai",
              "sound": "crackling fire",
              "alt": "Ah-Kai inserts incense into the grass dragon.",
              "lines": [
                0
              ],
              "at": [
                800,
                560
              ],
              "stage": {
                "set": "village",
                "time": "night",
                "items": [
                  {
                    "p": "dragon",
                    "w": 24,
                    "lit": 1,
                    "pts": [
                      [
                        120,
                        640
                      ],
                      [
                        420,
                        560
                      ],
                      [
                        760,
                        640
                      ],
                      [
                        1080,
                        520
                      ],
                      [
                        1300,
                        560
                      ]
                    ]
                  },
                  {
                    "c": "ahkai",
                    "x": 800,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "stand",
                    "mood": "calm",
                    "hold": "incense"
                  }
                ]
              }
            },
            {
              "size": "MCU",
              "move": "static",
              "dur": 5,
              "lens": "35mm",
              "focus": "ahkai",
              "sound": "distant drum",
              "alt": "Ah-Kai looks towards the village window.",
              "lines": [
                1,
                2
              ],
              "at": [
                600,
                605
              ],
              "stage": {
                "set": "village",
                "time": "night",
                "items": [
                  {
                    "c": "ahkai",
                    "x": 600,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "stand",
                    "mood": "worry"
                  }
                ]
              }
            }
          ]
        },
        {
          "id": "3.2",
          "past": false,
          "events": [
            {
              "k": "gets",
              "who": "ahkai",
              "item": "relief"
            }
          ],
          "int": false,
          "modern": false,
          "place": {
            "zh": "大坑村屋",
            "en": "Village Hut"
          },
          "time": {
            "zh": "夜",
            "en": "NIGHT"
          },
          "cast": [
            "ahkai"
          ],
          "lines": [
            {
              "t": "d",
              "who": "ahkai",
              "zh": "汗出來了，熱度退了。",
              "en": "He’s sweating. The fever is going down.",
              "pt": "Está a suar. A febre está a baixar.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "我們終於做到了。",
              "en": "We made it.",
              "pt": "Conseguimos.",
              "p": "i",
              "cite": []
            },
            {
              "t": "a",
              "zh": "火龍舞過之後，疫症停了。",
              "en": "After the dance, the epidemic ended.",
              "pt": "Depois da dança, a epidemia acabou.",
              "p": "a",
              "cite": [
                "ended"
              ],
              "note": "The sources agree on the order of events. They do not prove the dance was the cause."
            }
          ],
          "shots": [
            {
              "size": "MS",
              "move": "dolly",
              "dur": 6,
              "lens": "35mm",
              "focus": "ahkai",
              "sound": "quiet breathing",
              "alt": "Ah-Kai wipes sweat from his brother's brow.",
              "lines": [
                0,
                1,
                2
              ],
              "at": [
                600,
                660
              ],
              "stage": {
                "set": "interior",
                "time": "night",
                "items": [
                  {
                    "c": "ahkai",
                    "x": 600,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "stand",
                    "mood": "joy"
                  },
                  {
                    "p": "bed",
                    "x": 1000,
                    "y": 850,
                    "s": 1,
                    "flip": 0
                  }
                ]
              }
            }
          ]
        },
        {
          "id": "3.3",
          "past": false,
          "events": [
            {
              "k": "leaves",
              "who": "ahkai"
            }
          ],
          "int": false,
          "modern": false,
          "place": {
            "zh": "海邊",
            "en": "Harbour Side"
          },
          "time": {
            "zh": "夜",
            "en": "NIGHT"
          },
          "cast": [
            "ahkai"
          ],
          "lines": [
            {
              "t": "a",
              "zh": "最後一夜，火龍歸於大海。",
              "en": "On the last night, the dragon is given to the sea.",
              "pt": "Na última noite, o dragão é entregue ao mar.",
              "p": "a",
              "cite": [
                "sea"
              ],
              "note": "This has stopped, to protect the harbour."
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "歸於大海，是我們的約定。",
              "en": "Back to the sea. That was our promise.",
              "pt": "De volta ao mar. Foi a nossa promessa.",
              "p": "i",
              "cite": []
            },
            {
              "t": "d",
              "who": "ahkai",
              "zh": "明天又是新的開始。",
              "en": "Tomorrow is a new start.",
              "pt": "Amanhã é um novo começo.",
              "p": "i",
              "cite": []
            }
          ],
          "shots": [
            {
              "size": "ELS",
              "move": "track",
              "dur": 8,
              "lens": "35mm",
              "focus": "ahkai",
              "sound": "waves hitting the shore",
              "alt": "The dragon body is carried toward the dark water.",
              "lines": [
                0,
                1,
                2
              ],
              "at": [
                800,
                480
              ],
              "stage": {
                "set": "harbour",
                "time": "night",
                "items": [
                  {
                    "p": "dragon",
                    "w": 24,
                    "lit": 1,
                    "pts": [
                      [
                        120,
                        640
                      ],
                      [
                        420,
                        560
                      ],
                      [
                        760,
                        640
                      ],
                      [
                        1080,
                        520
                      ],
                      [
                        1300,
                        560
                      ]
                    ]
                  },
                  {
                    "c": "ahkai",
                    "x": 400,
                    "y": 850,
                    "s": 1,
                    "flip": 0,
                    "pose": "bow",
                    "mood": "calm"
                  }
                ]
              }
            }
          ]
        }
      ]
    }
  ],
  "edits": [
    {
      "at": "2026-12-24 01:00",
      "line": "summary",
      "what": "Rewritten. It called an 1880 dance a thousand years old"
    },
    {
      "at": "2026-12-24 01:00",
      "line": "core idea",
      "what": "Changed to Traditional Chinese and tightened"
    },
    {
      "at": "2026-12-24 01:00",
      "line": "cast",
      "what": "阿启 changed to 阿啟, to match the script"
    },
    {
      "at": "2026-12-24 01:00",
      "line": "titles",
      "what": "Each episode given its own title"
    },
    {
      "at": "2026-12-24 01:00",
      "line": "1.1.1",
      "what": "Added, with three sourced facts"
    },
    {
      "at": "2026-12-24 01:00",
      "line": "1.1.3",
      "what": "Rewritten from speech to a sourced action"
    },
    {
      "at": "2026-12-24 01:00",
      "line": "2.1.1",
      "what": "Added, with two sourced facts"
    },
    {
      "at": "2026-12-24 01:00",
      "line": "2.2.2",
      "what": "Rewritten from speech to a sourced action"
    },
    {
      "at": "2026-12-24 01:00",
      "line": "3.2.3",
      "what": "Added, with one sourced fact"
    },
    {
      "at": "2026-12-24 01:00",
      "line": "3.3.1",
      "what": "Added, with one sourced fact"
    },
    {
      "at": "2026-12-24 01:00",
      "line": "all",
      "what": "Speakers named on every spoken line. Portuguese moved toward European usage"
    }
  ],
  "writer": {
    "provider": "Gemini",
    "model": "gemini-3.1-flash-lite",
    "source": "studio library"
  }
};
