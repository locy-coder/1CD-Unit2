const hobbyWords = [
  {word:'sign up for', meaning:'Put your name on a list to join.', example:'I want to sign up for the art class.', gap:'I want to ___ the art class.', audio:'word-sign-up.mp3'},
  {word:'take up', meaning:'Start a new hobby.', example:'I want to take up cycling.', gap:'I want to ___ cycling as a new hobby.', audio:'word-take-up.mp3'},
  {word:'practise', meaning:'Do something again to get better.', example:'I practise the guitar after school.', gap:'I ___ the guitar every day to get better.', audio:'word-practise.mp3'},
  {word:'collect', meaning:'Find and keep things of the same kind.', example:'My brother and I collect coins.', gap:'We find old coins and keep them. We ___ coins.', audio:'word-collect.mp3'},
  {word:'create', meaning:'Make something new.', example:'We can create a photo story.', gap:'We can ___ a new photo story about the park.', audio:'word-create.mp3'},
  {word:'gain confidence', meaning:'Start to feel more sure of yourself.', example:'I gain confidence when I speak with friends.', gap:'I feel more sure of myself every time. I ___ when I practise.', audio:'word-confidence.mp3'}
];

const practiceIdeas = {
  'pen-pal-reading': {
    prediction:'What will Noah tell you? Pick an idea or think of your own.',
    picture:'Two students with school bags near an MTR station. One holds a football.',
    guesses:['His school day','His favourite food','A trip with his family'],
    prompt:'Was Noah confident in his first week? Write one idea and one clue from the text.',
    extra:'How did his friend Yan help him? Write another sentence.'
  },
  'miniature-reading': {
    prediction:'Look at the title and picture. What might the student use to make a small world?',
    picture:'A camera next to a small toy cyclist.',
    guesses:['Things from home','Real houses','A big football pitch'],
    prompt:'Name one thing at home you could use to make a tiny Hong Kong scene. What would it become?',
    extra:'Add a second thing and explain how you would use it.'
  },
  'hobby-vocab': {
    prompt:'Write a sentence that is true for you with “sign up for”.',
    extra:'Write one sentence using two of today’s words.'
  },
  'rewriting-forums': {
    prompt:'Write one line for a school notice. Use “sign up for” to tell people how to join a hobby class.',
    extra:'Add a time and place.'
  },
  'listening-measurements': {
    conversion:'Try changing 2.4 km to metres or 1.2 L to millilitres.',
    conversionAnswer:'2.4 km = 2,400 m. 1.2 L = 1,200 mL. This extra does not count towards your listening score.'
  },
  'parts-of-speech': {
    diagram:[['Who?','A friend','names a person'],['Does what?','collects','shows the action'],['What?','old coins','names and describes the things']],
    prompt:'Write one sentence using two of today’s words. For example, choose a noun and a verb.',
    extra:'Add a word that tells us how, when or where.'
  },
  'articles': {
    diagram:[['One new thing','a dog','a + consonant sound like “d”'],['Another new thing','an owl','an + a vowel sound'],['We know which one','the dog','the dog we just read about']],
    prompt:'Write two short sentences about something you saw. Start with “I saw a …” or “I saw an …”. Use “the” for the same thing in sentence two.',
    extra:'Add a sentence about things in general, such as “I like birds”.'
  },
  'wh-questions': {
    diagram:[['What do you play?','what','asks for a thing'],['Where do you play?','where','asks for a place'],['When do you play?','when','asks for a time']],
    prompt:'Write three questions to ask a new classmate about their hobby.',
    responseCount:3,
    extra:'Add a follow-up question with “How often …?” or “Why …?”.'
  },
  'routines-and-can': {
    diagram:[['Something I do','I play chess.'],['Something my friend does','She plays chess.'],['Something she can do','She can play chess.']],
    prompt:'Write at least three things your friend usually does after school.',
    responseCount:3,
    extra:'Write more if you can. Add one thing your friend can do.'
  }
};

const speakingPhrases = {
  'pen-pal-speaking':['Hi, I’m …','I usually … after school.','I like … because …','What do you like to do?'],
  'hobby-interview':['What is your hobby?','When did you start?','Why do you like it?','What else do you like?','We both like …'],
  'hobby-opinion':['You can try …','It can help you …','For example, …','Start with …']
};
