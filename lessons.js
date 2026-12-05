const choice = (prompt, options, answer, feedback) => ({prompt, options, answer, feedback});
const short = (prompt, answer, feedback) => ({prompt, answer, feedback});
const skills = [
  {
    name:'General English', art:'general', icon:'Aa', color:'#e9defd', description:'Read and learn new words',
    lessons:[
      {
        id:'pen-pal-reading', title:'Read about a pen pal',
        goal:'A pen pal is a friend you write to. Read fast to find the main idea. Then look for names, places or times.',
        tip:'To find when Evie goes home, look for a day or a time.',
        task:'Meet Noah',
        art:'pen-pal',
        passage:[
          'Meet Noah from Sha Tin',
          'Hi! I’m Noah. I’m in Form 1 in Sha Tin. After school, I usually play football with two friends. I take the MTR home at four o’clock on school days. My brother and I sometimes stop for egg waffles on the way.',
          'In my first week, the teacher asked me a question. I knew the answer, but I looked down at my desk and said nothing. Then my friend Yan asked me to sign up for Debate Club. At first, I only listened. Now I practise with Yan before our meetings. Last Wednesday, I stood up and shared my idea with the whole room!',
          'At weekends, I collect old Hong Kong coins with my brother. He wants to create a small book about them. Please write to me. What do you like doing after school? Is there a new hobby you want to take up?'
        ],
        questions:[
          choice('Why did Noah write this?', ['To show you how to play football','To tell a new pen pal about himself','To ask you to go to his school'],1,'Noah tells you about himself. He asks you to write back.'),
          choice('What time does Noah go home on school days?', ['At eight o’clock','At lunchtime','At four o’clock'],2,'Noah says, “I take the MTR home at four o’clock.”'),
          choice('Was Noah confident in his first week? Which clue helps you?', ['No. He looked down and said nothing.','Yes. He told the class the answer.','Yes. He spoke to the whole club that week.'],0,'He knew the answer but stayed quiet and looked down. That suggests he was nervous.'),
          choice('How did Debate Club help Noah?', ['It helped him get home faster.','It helped him gain confidence in speaking.','It taught him to collect coins.'],1,'At first Noah only listened. Later he shared his idea with the whole room.')
        ]
      },
      {
        id:'miniature-reading', title:'Read about a hobby',
        goal:'Read each question first. It helps you find the answer.',
        tip:'If a word is new to you, read the words near it for help.',
        task:'Tiny pictures',
        art:'miniatures',
        passage:[
          'A tiny world on a table',
          'What do you make? I create miniatures. They are very small models. Last week I used a green sponge as a hill for two toy hikers. I put a blue cup behind it to look like the sea at Sai Kung! I collect small things at home, like bottle tops, paper and old boxes.',
          'Why do you like it? I can try new ideas without spending much money. Sometimes a model falls over. I make it again and get better. My friend Bina takes snaps of the models. They are quick photos. We put our best photos on the school website.',
          'Who gives you new ideas? My older brother does. He made a bridge for a toy bike from a pencil. This month we want to make a tiny Star Ferry. Bina plans to sign up for Art Club with me. We hope to practise there and show our ferry to the class.'
        ],
        questions:[
          choice('What are miniatures?', ['Very small models','Big pictures','Photo classes'],0,'The next line says they are “very small models”.'),
          choice('What does “snaps” mean here?', ['Sounds','Photos','Toys'],1,'The next line calls them “photos”.'),
          choice('Why does the student like this hobby?', ['They can win a race.','They can buy new toys.','They can try new ideas and spend little money.'],2,'Look under “Why do you like it?”'),
          choice('Would the student tell a new maker to buy lots of things? Why?', ['Yes, because a model needs new toys.','No, because things at home can become models.','Yes, because a model must be large.'],1,'The student uses a sponge, a cup and boxes from home. A new maker can do that too.')
        ]
      },
      {
        id:'hobby-vocab', title:'Hobby words',
        goal:'Learn words you can use to talk or write about your hobbies.',
        tip:'Use “because” to say why. “I go hiking because it keeps me fit.”',
        task:'Choose the word',
        questions:[
          choice('I want to ___ for a photo class.', ['collect','sign up','create'],1,'To “sign up for” a class, you put your name on the list.'),
          choice('We use paper to ___ small models.', ['share','collect','create'],2,'“Create” means “make”.'),
          choice('I ___ the guitar every day to get better.', ['practise','form','share'],0,'When you practise, you do something again to get better.'),
          choice('Which means “feel more sure that you can do it”?', ['Feel relaxed','Gain confidence','Keep fit'],1,'When you gain confidence, you feel more sure of yourself.')
        ]
      }
    ]
  },
  {
    name:'Writing', art:'writing', icon:'✎', color:'#ffe2d9', description:'Write about yourself and your hobbies',
    lessons:[
      {
        id:'pen-pal-writing', title:'Write to a pen pal',
        goal:'Write a short message about yourself. End with a question.',
        tip:'Try “usually”, “sometimes” or “every week” to say how often.',
        task:'Write a short message',
        steps:['Use your first name or a nickname.','Write one thing you do at school.','Say what you like to do and why.','Ask one question. Try to write 30–50 words.'],
        model:'Hi! I’m Alex. I live in Kwun Tong. I’m in Form 1. I play chess after lunch. I like chess because it is fun. At weekends, I go hiking in Sai Kung with my family. What do you like doing at weekends?',
        checks:['I said my name and wrote about my school day.','I said what I like and why.','I asked a question.']
      },
      {
        id:'rewriting-forums', title:'Write clearly',
        goal:'Read messages on a forum. A forum is a place to talk online. Use words that a new reader can understand.',
        tip:'Read the earlier post too. Write “going to” for “gonna” and “Saturday” for “Sat”.',
        task:'Read two messages',
        passage:['A hobby class','Tari · Tuesday, 4:10 p.m. — I’m trying a paper art class this Sat. We’ll make bookmarks!','Kim · Tuesday, 4:35 p.m. — @Tari I’m gonna try it too. I wanna make gifts :)'],
        questions:[
          choice('Which words show that Kim is talking to Tari?', ['@Tari','4:35 p.m.','A hobby class'],0,'“@Tari” shows who Kim is talking to.'),
          choice('What does “it” mean?', ['A gift','The paper art class','The time'],1,'Tari’s post is about the paper art class.'),
          choice('Which line is best for a school notice?', ['Kim’s gonna try it too :)','Kim is going to join the paper art class too.','@Tari Kim wanna make gifts!'],1,'This line uses full words and names the class.'),
          choice('When is the class?', ['Saturday','Tuesday at 4:35 p.m.','Tuesday at 4:10 p.m.'],0,'“Sat” is short for Saturday. The times show when the students wrote their posts.')
        ]
      },
      {
        id:'leaflet-writing', title:'Write a leaflet',
        goal:'A leaflet gives short, useful information. Write a few lines to invite people to a club.',
        tip:'Look at the notes for the date, time, place and how to join.',
        task:'Invite people to a class',
        passage:['Class notes','Try calligraphy (the art of writing letters) for free. Come to Room 206 on 18 September at 4 p.m. Sign up at the library desk.','Why join? It can help you feel calm. You can make your own cards.'],
        steps:['Write a title for the leaflet.','Give two reasons to try the class.','Say when and where it is. Tell people how to sign up.'],
        model:'Try calligraphy! You can feel calm after school. You can make your own cards too. The class is free. Come to Room 206 on 18 September at 4 p.m. Sign up at the library desk.',
        checks:['I wrote a title and gave two reasons to join.','I gave the right date, time and place.','I said how to sign up.']
      }
    ]
  },
  {
    name:'Listening', art:'listening', icon:'♫', color:'#d9eeff', description:'Listen for numbers and words',
    lessons:[
      {
        id:'listening-numbers', title:'Listen for numbers',
        goal:'Read each question first. Are you listening for a date, a price, a time or a code?',
        tip:'Listen to the end. “Thirteen” and “thirty” sound a little like each other.',
        demoAudio:'hear-numbers.mp3',
        task:'A bike ride in Sha Tin',
        audio:'bike-ride.mp3',
        transcript:'Hi, everyone. Here is some news about our bike ride in Sha Tin. If you want to sign up for it, listen to these details. It is on the fourteenth of May. Write that date down before I go on. Last year we had thirteen riders. This year there are thirty. Yes, thirty riders! It costs eighty Hong Kong dollars for each rider. That price includes a helmet, but please bring your own water. Right, the code you need is B, four, oh, double six. Oh means zero. We meet at eight fifteen in the morning, or quarter past eight, near the station. Bring a friend if they want to take up cycling. We can practise together before we leave.',
        questions:[
          short('What date is the ride?',['14 May','14','14th','fourteenth','14th May','May 14','May 14th','the 14th','the 14th of May','on the 14th of May','14th of May','fourteenth of May','the fourteenth of May','May the fourteenth','14/5','14/05'],'You hear “the fourteenth of May”.'),
          short('How many riders this year?',['30','thirty','30 riders','thirty riders','30 people','thirty people'],'There were thirteen last year. There are thirty this year.'),
          short('Cost for one rider · HK$___',['80','eighty','$80','hk$80','80 HKD','80 Hong Kong dollars','eighty Hong Kong dollars','80 dollars','eighty dollars'],'It costs eighty Hong Kong dollars for one rider.'),
          short('Code',['B4066','b 4066','b 4 0 6 6','b four oh double six','b four zero double six'],'“Oh” is zero. “Double six” is 66.'),
          short('Time to meet · ___ a.m.',['8:15','08:15','8.15','8:15 am','8:15 a.m.','at 8:15','at 8:15 am','0815','815','eight fifteen','eight fifteen in the morning','quarter past eight','a quarter past eight','quarter past 8','quarter past eight in the morning','quarter past eight am','quarter past 8 am'],'“Eight fifteen in the morning” is 8:15 a.m.')
        ]
      },
      {
        id:'listening-measurements', title:'Listen for size and weight',
        goal:'Listen for the number and its unit, like metres (m) or grams (g).',
        tip:'Write the number and unit you hear. If you hear “two kilometres”, write “2 km” or “two kilometres”.',
        demoAudio:'hear-measurements.mp3',
        task:'A photo walk in Kowloon Park',
        audio:'photo-kit.mp3',
        transcript:'Guide: Tomorrow we are going to Kowloon Park to take photos. First, we will walk two point four kilometres. That is the full walk, from the gate to the place where we will stop.\nStudent: Is it a long walk? Should we bring water?\nGuide: It is not too far, but yes, please bring water. A bottle that holds one point two litres is fine. Oh, and we can share a camera stand. It weighs seven hundred and fifty grams, so it is easy to carry.\nStudent: Great. What size memory card should I bring?\nGuide: A sixty-four gigabyte memory card is fine. We can take lots of photos with that. At the end, choose two photos to share. You can create a small photo story about the park.',
        questions:[
          short('How far will you walk? Write the number and unit you hear.',['2.4 km','2.4 kilometres','two point four km','two point four kilometres'],'You hear “two point four kilometres”: 2.4 km.'),
          short('How much water can the bottle hold? Write the number and unit.',['1.2 L','1.2 litres','one point two L','one point two litres'],'The bottle holds 1.2 litres, or 1.2 L.'),
          short('How heavy is the camera stand? Write the number and unit.',['750 g','750 grams','seven hundred and fifty grams','seven hundred fifty grams','seven hundred and fifty g'],'The stand weighs 750 grams, or 750 g.'),
          short('What size memory card will they bring? Write the number and unit.',['64 GB','64 gigabytes','sixty-four GB','sixty-four gigabytes'],'The guide says “sixty-four gigabyte”: 64 GB.')
        ]
      },
      {
        id:'listening-short', title:'Give short answers',
        goal:'Read the questions first. Listen for the words you need.',
        tip:'Listen once to find the answers. Listen again to check them.',
        demoAudio:'hear-short-answers.mp3',
        task:'Mia’s hobbies',
        audio:'hobby-radio.mp3',
        transcript:'Host: Hi, Mia! Thanks for joining us. What do you do after school?\nMia: Well, on Tuesdays I go to a baking class. I love making bread. Our first loaf was very small, but we can make better bread now. If you want to sign up for the class, ask at the school office.\nHost: Is that the class your friend Karim goes to as well?\nMia: No, Karim likes chess. He plays it in the school library after lunch. He tries a new way to play every week, so he is starting to gain confidence.\nHost: You both practise a lot. What new hobby do you want to try?\nMia: I want to go ice-skating. I mean, I would like to take up skating on ice. Karim wants to learn calligraphy, so we are trying different things.',
        questions:[
          short('What class does Mia go to?',['baking','baking class','a baking class','bread making','making bread','a bread making class','learning to bake'],'Mia says “I go to a baking class”.'),
          short('What day is the class?',['Tuesday','tuesdays','on tuesday','on tuesdays','every tuesday','tuesday after school','on tuesday after school'],'Mia says “on Tuesdays”.'),
          short('Where does Karim play chess?',['library','the library','in the library','school library','the school library','in the school library','at the library','at the school library','in the library after lunch'],'Karim plays chess in the library.'),
          short('What new hobby does Mia want to try?',['ice-skating','iceskating','ice skate','go ice-skating','to go ice-skating','going ice-skating','skating on ice','skate on ice','take up ice-skating','go ice-skating in Hong Kong'],'Mia wants to go ice-skating. She also says “skating on ice”.')
        ]
      }
    ]
  },
  {
    name:'Speaking', art:'speaking', icon:'“ ”', color:'#e8f5cf', description:'Talk about school and hobbies',
    lessons:[
      {
        id:'pen-pal-speaking', title:'Say hello',
        goal:'Use short sentences. Pause after each one.',
        tip:'Write a few words to help you remember what to say.',
        demoAudio:'speaking-say-hello.mp3',
        task:'Talk to a new pen pal',
        steps:['Say your name and class.','Say one thing you often do at school.','Say what hobby you like.','Ask one question.'],
        speaking:true,
        checks:['I said my name and class.','I talked about school and a hobby.','I asked a question.']
      },
      {
        id:'hobby-interview', title:'Ask about a hobby',
        goal:'Ask questions and listen. Use the answer to ask one more question.',
        tip:'Find two things you both like. If you are on your own, record three questions for a classmate. Ask them when you meet.',
        demoAudio:'speaking-hobby-chat.mp3',
        task:'Talk with a partner',
        steps:['Ask your partner “What is your hobby?”','Ask “When did you start?” and “Why do you like it?”','Take turns. Listen and ask one more question.','Find two things you both like. End with “We both like …” and name them.','On your own? Record three questions to ask a classmate later.'],
        speaking:true,
        checks:['I asked questions with “what”, “when” and “why”.','With a partner, I asked a follow-up question. On my own, I recorded three questions.','With a partner, I named two things we both like. On my own, I chose whom to ask.']
      },
      {
        id:'hobby-opinion', title:'Suggest a hobby',
        goal:'Say which hobby is a good idea. Say why and give an example.',
        tip:'If you like someone’s idea, you can say “I agree because …”.',
        demoAudio:'speaking-hobby-idea.mp3',
        task:'Help a classmate',
        steps:['Your classmate wants to feel calm or make friends. Choose a hobby for them.','Say why it can help. Give one example.','Tell your classmate one way to start.'],
        speaking:true,
        checks:['I named a hobby and said why it can help.','I gave one example.','I said how to start.']
      }
    ]
  },
  {
    name:'Grammar', art:'grammar', icon:'✓', color:'#fff0bd', description:'Use words and ask questions',
    lessons:[
      {
        id:'parts-of-speech', title:'Word jobs',
        goal:'Words do different jobs in a sentence. We call these jobs “parts of speech”.',
        tip:'Read the whole sentence. The same word can do a different job in another sentence.',
        task:'Find the word’s job',
        questions:[
          choice('“Wow! This is a small dog.” Which word shows a feeling?', ['small','Wow','dog'],1,'“Wow!” is an interjection. It shows how you feel.'),
          choice('“She made a tiny model.” What is “tiny”?', ['Adjective','Noun','Adverb'],0,'“Tiny” tells you about the model.'),
          choice('“They talk quietly.” What is “quietly”?', ['Adjective','Preposition','Adverb'],2,'“Quietly” tells you how they talk.'),
          choice('“The cat is under the table.” What is “under”?', ['Preposition','Conjunction','Pronoun'],0,'“Under” tells you where the cat is.'),
          choice('“This book is old, but I like it.” Which word joins two ideas?', ['This','but','it'],1,'“But” joins two ideas. “This” goes before “book”. “It” stands for the book.'),
          choice('“They collect coins.” Which word is a noun?', ['They','coins','collect'],1,'“Coins” names the things they collect.'),
          choice('Which word fits? “She made a ___ card.”', ['colourfully','colour','colourful'],2,'“Colourful” is an adjective. It tells you about the card.')
        ]
      },
      {
        id:'articles', title:'A, an and the',
        goal:'Learn when to use “a”, “an”, “the” or nothing before a noun.',
        tip:'Listen to the next sound. Say “an hour” because the “h” is silent. Say “a uniform” because it starts with a “y” sound.',
        task:'Fill in the gap',
        questions:[
          choice('We waited for ___ hour.', ['a','an','the','no word'],1,'In “hour”, you do not say the “h”. The first sound is like “ow”.'),
          choice('I have ___ new school bag.', ['a','an','the','no word'],0,'Listen to the first sound in “new”. Use “a”.'),
          choice('She wears ___ uniform to school.', ['a','an','the','no word'],0,'“Uniform” starts with a “y” sound. Use “a”.'),
          choice('I got a book yesterday. ___ book is about dogs.', ['A','An','The','No word'],2,'We already know which book.'),
          choice('We mean cats in general. “___ cats like to play.”', ['A','An','The','No word'],3,'Say “Cats like to play” when you mean cats in general.'),
          choice('I usually go to school by ___ MTR.', ['a','an','the','no word'],3,'Say “by MTR”, just like “by bus”.'),
          choice('My aunt lives in ___ New Territories.', ['a','an','the','no word'],2,'We say “the New Territories”.')
        ]
      },
      {
        id:'wh-questions', title:'Question words',
        goal:'Pick a word that asks for the answer you want. Then put the other words in order.',
        tip:'Use “which” to pick from a list. Use “how many” for things you can count, like books. Use “how much” for an amount you cannot count one by one, like water.',
        task:'Choose a question',
        questions:[
          choice('“___ do you play football?” “Twice a week.”', ['How far','How long','How often'],2,'“Twice a week” tells you how often.'),
          choice('“___ water do we need?” “One litre.”', ['How many','How much','Which one'],1,'Use “how much” for an amount of water.'),
          choice('“___ hobby do you like more, baking or hiking?”', ['Which','Whose','When'],0,'Use “which” to pick one of the two hobbies.'),
          choice('Which question asks where the club is?', ['Where the club is?','Where does the club be?','Where is the club?'],2,'Put “is” after “where”.'),
          choice('Which question is right?', ['What does she collect?','What does she collects?','What she collects?'],0,'After “does she”, use “collect”.'),
          choice('Which question asks who made it?', ['Who did the model make?','Who made the model?','Who did made the model?'],1,'“Who” stands for the person who made it. Ask “Who made the model?”'),
          choice('“___ camera is this?” “It’s mine.”', ['Who','Which','Whose'],2,'“Whose” asks who owns it.')
        ]
      },
      {
        id:'routines-and-can', title:'What you do and what you can do',
        goal:'Use the present simple for things you often do. Use “can” for things you know how to do.',
        tip:'Say “I usually play” and “I am usually here”. “She can play” means she can do it. “She plays” means she does it as a hobby or habit.',
        task:'Choose the right words',
        questions:[
          choice('My friend ___ basketball after school.', ['play','playing','plays'],2,'Say “I play” and “My friend plays”.'),
          choice('Where does “usually” go in this sentence?', ['He is at usually Art Club.','He is usually at Art Club.','He is at Art usually Club.'],1,'In this sentence, put “usually” right after “is”.'),
          choice('Which sentence is right?', ['She can makes models.','She can to make models.','She can make models.'],2,'Put “make” right after “can”.'),
          choice('Which words tell you how often?', ['Every weekend','At the school gate','With my friends'],0,'“Every weekend” tells you how often.')
        ]
      }
    ]
  }
];
