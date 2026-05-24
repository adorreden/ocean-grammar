'use strict';
// ══════════════════════════════════════════════
// AUDIO ENGINE
// ══════════════════════════════════════════════
let actx=null,mGain=null,sfxG=null,musicOn=false,loopOn=false,mSched=null;
function getCtx(){
  if(!actx){
    actx=new(window.AudioContext||window.webkitAudioContext)();
    mGain=actx.createGain();mGain.gain.value=0.2;mGain.connect(actx.destination);
    sfxG=actx.createGain();sfxG.gain.value=1;sfxG.connect(actx.destination);
  }
  if(actx.state==='suspended')actx.resume();
  return actx;
}
function hz(n){const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11};const m=n.match(/([A-G]b?)(\d)/);if(!m)return 440;let s=N[m[1][0]];if(m[1][1]==='b')s--;return 440*Math.pow(2,(s-9+(parseInt(m[2])-4)*12)/12);}
function tone(freq,t,dur,type='sine',g=0.4,bgm=false){
  const ctx=getCtx(),dest=bgm?mGain:sfxG;
  const o=ctx.createOscillator(),gn=ctx.createGain();
  o.type=type;o.frequency.value=freq;
  gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g,t+0.02);gn.gain.exponentialRampToValueAtTime(0.001,t+dur*0.9);
  o.connect(gn);gn.connect(dest);o.start(t);o.stop(t+dur+0.05);
}
const MEL=[{n:'E4',d:1},{n:'G4',d:.5},{n:'A4',d:.5},{n:'G4',d:1},{n:'E4',d:.5},{n:'D4',d:.5},{n:'C4',d:1},{n:'E4',d:.5},{n:'G4',d:1},{n:'A4',d:.5},{n:'E4',d:.5},{n:'D4',d:1},{n:'F4',d:.5},{n:'A4',d:.5},{n:'G4',d:1},{n:'E4',d:1}];
const BAS=[{n:'C2',d:2},{n:'A2',d:2},{n:'F2',d:2},{n:'G2',d:2},{n:'C2',d:2},{n:'A2',d:2},{n:'F2',d:2},{n:'G2',d:2}];
const BT=0.9;
function schedLoop(st){
  if(!loopOn)return;
  let t=st;MEL.forEach(({n,d})=>{tone(hz(n),t,d*BT*.8,'sine',.07,true);t+=d*BT;});
  let tb=st;BAS.forEach(({n,d})=>{tone(hz(n),tb,d*BT*1.1,'triangle',.055,true);tb+=d*BT;});
  const ll=MEL.reduce((s,{d})=>s+d,0)*BT;
  mSched=setTimeout(()=>schedLoop(getCtx().currentTime+0.05),(ll-.3)*1000);
}
function startMusic(){if(loopOn)return;loopOn=musicOn=true;schedLoop(getCtx().currentTime+.1);updMusicBtn();}
function stopMusic(){loopOn=musicOn=false;clearTimeout(mSched);updMusicBtn();}
function toggleMusic(){musicOn?stopMusic():startMusic();}
function updMusicBtn(){const b=document.getElementById('musicBtn');b.textContent=musicOn?'🎵':'🔇';b.classList.toggle('off',!musicOn);}

function sfxPop(){const ctx=getCtx(),t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(800,t);o.frequency.exponentialRampToValueAtTime(380,t+.12);g.gain.setValueAtTime(.45,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);g.connect(sfxG);o.start(t);o.stop(t+.2);}
function sfxCorrect(){const ctx=getCtx(),t=ctx.currentTime;[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.09,.25,'triangle',.42));tone(1568,t+.38,.22,'sine',.18);}
function sfxWrong(){const ctx=getCtx(),t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(55,t+.35);g.gain.setValueAtTime(.38,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);o.connect(g);g.connect(sfxG);o.start(t);o.stop(t+.45);}
function sfxCombo(){const ctx=getCtx(),t=ctx.currentTime;[392,523,659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.07,.3,'triangle',.38));}
function sfxHint(){const ctx=getCtx(),t=ctx.currentTime;[1200,900,700,500].forEach((f,i)=>tone(f,t+i*.06,.12,'sine',.38));}
function sfxSkip(){const ctx=getCtx(),t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(580,t);o.frequency.exponentialRampToValueAtTime(140,t+.25);g.gain.setValueAtTime(.38,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(sfxG);o.start(t);o.stop(t+.32);}
function sfxLvStart(){const ctx=getCtx(),t=ctx.currentTime;[294,392,523,659].forEach((f,i)=>tone(f,t+i*.11,.28,'triangle',.38));[523,784].forEach((f,i)=>tone(f,t+.5+i*.09,.35,'triangle',.45));}
function sfxWin(){const ctx=getCtx(),t=ctx.currentTime;[523,659,784,659,784,1047].forEach((f,i)=>tone(f,t+i*.13,.3,'triangle',.42));}
function sfxLose(){const ctx=getCtx(),t=ctx.currentTime;[440,349,294,220].forEach((f,i)=>tone(f,t+i*.16,.28,'sine',.32));}
function sfxTick(){const ctx=getCtx(),t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=580;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.06);o.connect(g);g.connect(sfxG);o.start(t);o.stop(t+.08);}

// ══════════════════════════════════════════════
// SPLASH HANDLING
// ══════════════════════════════════════════════
function hideSplash(){
  sfxLvStart();
  const s=document.getElementById('splash');
  s.classList.add('out');
  setTimeout(()=>{s.style.display='none';startMusic();},720);
}

// ══════════════════════════════════════════════
// QUESTION BANK
// ══════════════════════════════════════════════
const TOPIC_CLS = {
  'Verb Tenses':'tb-tense','Articles':'tb-article','Prepositions':'tb-prep',
  'Conjunctions':'tb-conj','Subject-Verb Agreement':'tb-sva','Punctuation':'tb-punc','Vocabulary':'tb-vocab'
};
const MG_LABEL = {arrange:'🫧 Bubble Sort',fill:'🐚 Shell Pick',match:'🐙 Tentacle Match',reel:'🎣 Reel In',duel:'⚔️ Grammar Duel',tf:'🔍 True or False',punc:'❓ Punc Pick',wmap:'🗺️ Word Map'};
const OOPS = ['💛 Almost! Try again!','🌊 Not quite — keep going!','💪 Don\'t give up, fish!','🐠 Check the hint!','😊 Keep swimming! Try again!','🐚 One more try, diver!'];

const allQ = [
// ════════ EASY ════════
// VERB TENSES
{level:'easy',type:'arrange',topic:'Verb Tenses',
 words:['I','eat','rice','every day'],answer:['I','eat','rice','every day'],decoys:['eating','ate'],
 hint:'Simple Present = Subject + base verb. Use "eat" not "eating" or "ate".',
 tip:'💡 Simple Present: I eat, You eat, He eats (add -s for he/she/it)'},
{level:'easy',type:'fill',topic:'Verb Tenses',
 sentence:'She ___ her homework every evening.',options:['does','do','did','is do','doing'],answer:'does',
 hint:'"She" = he/she/it → add -s or -es. "do" becomes "does".',
 tip:'💡 He/She/It + does ✅ | I/You/We/They + do ✅'},
{level:'easy',type:'arrange',topic:'Verb Tenses',
 words:['We','played','football','yesterday'],answer:['We','played','football','yesterday'],decoys:['play','plays'],
 hint:'"Yesterday" is a past time word. Add -ed to regular verbs.',
 tip:'💡 Yesterday/last week/ago → Simple Past (verb+ed)'},
{level:'easy',type:'fill',topic:'Verb Tenses',
 sentence:'They will ___ Grandma next Sunday.',options:['visit','visited','visiting','visits','to visit'],answer:'visit',
 hint:'"Will" is always followed by the BASE form of the verb.',
 tip:'💡 will + BASE verb: will visit ✅ | will visited ❌'},
{level:'easy',type:'tf',topic:'Verb Tenses',
 sentence:'She is reading a book right now.',isTrue:true,
 hint:'Present Continuous = is/am/are + verb-ing. "She is reading" is correct.',
 tip:'💡 Right now / at the moment → is/are + verb-ing',
 explain:'Correct! "She is reading" uses Present Continuous perfectly for an action happening RIGHT NOW.'},
{level:'easy',type:'tf',topic:'Verb Tenses',
 sentence:'He go to school every morning.',isTrue:false,
 hint:'"He" is third person singular → must add -s. "He goes" is correct.',
 tip:'💡 He/She/It → verb+s: He goes, She eats, It rains',
 explain:'Incorrect! Should be "He GOES to school every morning." (he/she/it → add -s)'},
// ARTICLES
{level:'easy',type:'fill',topic:'Articles',
 sentence:'I see ___ elephant at the zoo.',options:['an','a','the','some','—'],answer:'an',
 hint:'"Elephant" starts with a vowel sound (e). Use "an" before vowel sounds.',
 tip:'💡 a = before consonant sounds | an = before vowel sounds (a,e,i,o,u)'},
{level:'easy',type:'fill',topic:'Articles',
 sentence:'She has ___ dog and ___ cat.',options:['a / a','the / the','an / a','a / an','the / a'],answer:'a / a',
 hint:'Both "dog" and "cat" start with consonant sounds → use "a" for both.',
 tip:'💡 "a dog" ✅ | "an dog" ❌ | "a cat" ✅ | "an cat" ❌'},
{level:'easy',type:'reel',topic:'Articles',
 sentence:['She','bought','an','beautiful','dress'],wrongWord:'an',
 hint:'"Beautiful" starts with a consonant sound (b) → use "a beautiful", not "an beautiful".',
 tip:'💡 a + consonant sound: a beautiful, a big, a lovely'},
// PREPOSITIONS — NEW MINI GAMES (replaced with wmap & reel)
{level:'easy',type:'wmap',topic:'Prepositions',
 sentence:'The book is ___ the table.',answer:'on',
 clues:['Hint: surface contact','3 letters'],
 hint:'"On" is used for surfaces. The book sits ON TOP of the table.',
 tip:'💡 on = surface | in = inside | at = specific place/time'},
{level:'easy',type:'wmap',topic:'Prepositions',
 sentence:'We go to school ___ Monday.',answer:'on',
 clues:['Used with days of the week','2 letters'],
 hint:'Use "on" with specific days of the week.',
 tip:'💡 on Monday/Tuesday | in January/2024 | at 7am/noon'},
{level:'easy',type:'arrange',topic:'Prepositions',
 words:['She','lives','in','Jakarta'],answer:['She','lives','in','Jakarta'],decoys:['on','at','into'],
 hint:'Use "in" for cities and countries.',
 tip:'💡 in Jakarta | in Indonesia | in the city'},
// SUBJECT-VERB AGREEMENT
{level:'easy',type:'tf',topic:'Subject-Verb Agreement',
 sentence:'My friends loves playing video games.',isTrue:false,
 hint:'"My friends" is plural → use "love", not "loves".',
 tip:'💡 Plural subject (friends, students, cats) → no -s on verb',
 explain:'Incorrect! "My friends" is plural → should be "My friends LOVE playing video games."'},
{level:'easy',type:'fill',topic:'Subject-Verb Agreement',
 sentence:'The students ___ very hard for the exam.',options:['study','studies','studying','studied','to study'],answer:'study',
 hint:'"The students" is plural → use the base form "study" (no -s).',
 tip:'💡 They/We/You/Students → study ✅ | She/He/It → studies ✅'},
// CONJUNCTIONS
{level:'easy',type:'fill',topic:'Conjunctions',
 sentence:'I like cats ___ I\'m allergic to them.',options:['but','and','so','because','or'],answer:'but',
 hint:'We use "but" to show a contrast or contradiction between two ideas.',
 tip:'💡 and = addition | but = contrast | so = result | because = reason'},
{level:'easy',type:'fill',topic:'Conjunctions',
 sentence:'She was tired, ___ she went to sleep early.',options:['so','but','and','or','because'],answer:'so',
 hint:'"So" shows a result or consequence. She was tired → result: she slept early.',
 tip:'💡 cause → SO → result: "It rained, so we stayed inside."'},
// PUNCTUATION
{level:'easy',type:'punc',topic:'Punctuation',
 sentence:'What is your name ___',options:['?','!','.','—',','],answer:'?',
 hint:'This is a question. Questions end with a question mark (?)',
 tip:'💡 Questions → ? | Statements → . | Exclamations → !'},
{level:'easy',type:'punc',topic:'Punctuation',
 sentence:'I have three pets___ a cat, a dog, and a fish.',options:[':',',',';','—','.'],answer:':',
 hint:'A colon (:) introduces a list after a complete statement.',
 tip:'💡 colon (:) introduces lists or explanations after a full clause'},

// ════════ MEDIUM ════════
// VERB TENSES
{level:'medium',type:'arrange',topic:'Verb Tenses',
 words:['She','has','been','waiting','for an hour'],answer:['She','has','been','waiting','for an hour'],decoys:['waited','is waiting','have'],
 hint:'Present Perfect Continuous = has/have + been + verb-ing.',
 tip:'💡 has/have been + verb-ing = action that started in past and still continues'},
{level:'medium',type:'fill',topic:'Verb Tenses',
 sentence:'By the time she arrived, he ___ already left.',options:['had','has','have','was','did'],answer:'had',
 hint:'Past Perfect = had + past participle. Action finished BEFORE another past action.',
 tip:'💡 Past Perfect: had + past participle (had left, had eaten, had seen)'},
{level:'medium',type:'reel',topic:'Verb Tenses',
 sentence:['She','has','went','to the market','this morning'],wrongWord:'went',
 hint:'Present Perfect uses the PAST PARTICIPLE, not simple past. "go" → "gone".',
 tip:'💡 Present Perfect: has/have + past participle: gone ✅ | went ❌'},
{level:'medium',type:'tf',topic:'Verb Tenses',
 sentence:'I have saw that movie three times.',isTrue:false,
 hint:'"Have" in Present Perfect needs the past participle "seen", not simple past "saw".',
 tip:'💡 have + seen ✅ | have + saw ❌ (saw is simple past, not participle)',
 explain:'Wrong! "Saw" is simple past. Present Perfect needs "SEEN": I have SEEN that movie three times.'},
{level:'medium',type:'duel',topic:'Verb Tenses',
 sentence:'She ___ cooking dinner when her phone ___.',
 blank1:{label:'Blank 1 (was/were)',opts:['was','were','is','has'],answer:'was'},
 blank2:{label:'Blank 2 (rang/ring)',opts:['rang','ring','rings','was ring'],answer:'rang'},
 hint:'Past Continuous (was cooking) + Simple Past interruption (rang).',
 tip:'💡 was/were + verb-ing = past action interrupted by simple past'},
// ARTICLES
{level:'medium',type:'fill',topic:'Articles',
 sentence:'Can you pass me ___ salt, please?',options:['the','a','an','some','—'],answer:'the',
 hint:'"The" is used when both speaker and listener know which specific thing is meant.',
 tip:'💡 "the" = specific/unique thing both speaker and listener know about'},
{level:'medium',type:'reel',topic:'Articles',
 sentence:['The','sun','rises','in','a','east'],wrongWord:'a',
 hint:'"East" is a unique direction, not one of many. Use "the east".',
 tip:'💡 "the" for unique things: the sun, the moon, the north, the east'},
{level:'medium',type:'tf',topic:'Articles',
 sentence:'She wants to become a doctor.',isTrue:true,
 hint:'"Doctor" starts with a consonant sound → use "a". Correct!',
 tip:'💡 "a doctor" ✅ | "an doctor" ❌ (d is a consonant sound)',
 explain:'Correct! "Doctor" begins with a consonant sound (d) → use "a doctor".'},
// PREPOSITIONS — NEW: Word Map + Reel In instead of fill
{level:'medium',type:'wmap',topic:'Prepositions',
 sentence:'I\'ve been waiting ___ two hours.',answer:'for',
 clues:['Used with duration','3 letters'],
 hint:'"For" + duration of time (two hours, three days, a week).',
 tip:'💡 for + duration: for two hours, for a week | since + start point: since 2020'},
{level:'medium',type:'duel',topic:'Prepositions',
 sentence:'She arrived ___ the airport ___ time.',
 blank1:{label:'Blank 1 (at/in)',opts:['at','in','on','to'],answer:'at'},
 blank2:{label:'Blank 2 (on/in)',opts:['on','in','at','by'],answer:'on'},
 hint:'Arrive AT a place. "On time" = not late.',
 tip:'💡 arrive at (a point/place) | on time (not late) | in time (with time to spare)'},
{level:'medium',type:'reel',topic:'Prepositions',
 sentence:['We','met','in','Monday','at the café'],wrongWord:'in',
 hint:'Use "ON" with days of the week: on Monday, on Friday.',
 tip:'💡 on Monday ✅ | in Monday ❌'},
// SUBJECT-VERB AGREEMENT
{level:'medium',type:'fill',topic:'Subject-Verb Agreement',
 sentence:'Neither the teacher nor the students ___ aware of the change.',options:['were','was','are','is','be'],answer:'were',
 hint:'"Neither...nor" → verb agrees with the CLOSER subject (students = plural → were).',
 tip:'💡 neither...nor → verb agrees with the subject CLOSEST to the verb'},
{level:'medium',type:'tf',topic:'Subject-Verb Agreement',
 sentence:'Everyone in the class have passed the test.',isTrue:false,
 hint:'"Everyone" is singular → use "has", not "have".',
 tip:'💡 everyone/someone/anyone/nobody → singular verb (has, is, was)',
 explain:'Incorrect! "Everyone" is singular → "Everyone HAS passed the test."'},
{level:'medium',type:'reel',topic:'Subject-Verb Agreement',
 sentence:['The','news','are','very','shocking'],wrongWord:'are',
 hint:'"News" looks plural but is UNCOUNTABLE → always use singular verb "is".',
 tip:'💡 Uncountable nouns: news IS, information IS, advice IS'},
// CONJUNCTIONS
{level:'medium',type:'fill',topic:'Conjunctions',
 sentence:'___ it was raining, we decided to have the picnic.',options:['Although','Because','So','And','But'],answer:'Although',
 hint:'"Although" introduces a surprising contrast. It was raining → surprising: we still had the picnic.',
 tip:'💡 Although/Even though + surprising fact | despite + noun/gerund'},
{level:'medium',type:'match',topic:'Conjunctions',
 lefts:['She studied hard,','I wanted to go,','He was tired','We finished early,'],
 rights:['so she passed the exam.','but I was busy.','although he kept working.','so we left.'],
 answer:{'She studied hard,':'so she passed the exam.','I wanted to go,':'but I was busy.','He was tired':'although he kept working.','We finished early,':'so we left.'},
 hint:'Match each main clause with the correct conjunction + result.',
 tip:'💡 so = result | but = contrast | although = unexpected'},
// PUNCTUATION
{level:'medium',type:'punc',topic:'Punctuation',
 sentence:'Its a beautiful day today.',options:["It's","Its'","Its","It is","Itss"],answer:"It's",
 hint:'"It\'s" = "It is" (contraction with apostrophe). "Its" without apostrophe = belonging to it.',
 tip:'💡 It\'s = It is ✅ | Its = belonging to it (its tail, its color) ✅'},
{level:'medium',type:'tf',topic:'Punctuation',
 sentence:"I can't believe it's already Friday!",isTrue:true,
 hint:'"Can\'t" = cannot (correct). "It\'s" = it is (correct).',
 tip:'💡 can\'t = cannot | it\'s = it is | I\'m = I am | they\'re = they are',
 explain:'Correct! Both "can\'t" (cannot) and "it\'s" (it is) use apostrophes correctly.'},

// ════════ HARD ════════
// VERB TENSES
{level:'hard',type:'duel',topic:'Verb Tenses',
 sentence:'By 2030, scientists ___ a cure for that disease ___ many lives.',
 blank1:{label:'Blank 1 (will have / are)',opts:['will have found','found','will find','have found'],answer:'will have found'},
 blank2:{label:'Blank 2 (saving / save)',opts:['saving','save','saved','have saved'],answer:'saving'},
 hint:'Future Perfect = will have + past participle. Action completed by a future time.',
 tip:'💡 Future Perfect: will have + past participle = done before a future point'},
{level:'hard',type:'reel',topic:'Verb Tenses',
 sentence:['If','I','will win','the lottery','I\'d travel the world'],wrongWord:'will win',
 hint:'In Conditional Type 2, the IF-clause uses simple past, NOT future.',
 tip:'💡 Type 2 Conditional: If + past tense, would + base verb'},
{level:'hard',type:'tf',topic:'Verb Tenses',
 sentence:'I wish I had studied harder for the exam.',isTrue:true,
 hint:'"I wish + past perfect" is correct for regrets about the past.',
 tip:'💡 I wish + past perfect = regret about past (I wish I had done...)',
 explain:'Correct! "I wish I had studied harder" correctly expresses regret about the past using past perfect.'},
{level:'hard',type:'arrange',topic:'Verb Tenses',
 words:['Had','she','studied','she','would have passed'],answer:['Had','she','studied','she','would have passed'],decoys:['If','studied','has'],
 hint:'Inversion in Conditional Type 3: "Had + subject + past participle" replaces "If + subject + had".',
 tip:'💡 Formal inversion: "Had she studied" = "If she had studied"'},
// ARTICLES
{level:'hard',type:'duel',topic:'Articles',
 sentence:'___ Amazon is ___ longest river in South America.',
 blank1:{label:'Blank 1 (The/A)',opts:['The','A','An','—'],answer:'The'},
 blank2:{label:'Blank 2 (the/a)',opts:['the','a','an','—'],answer:'the'},
 hint:'"The Amazon" is unique. "The longest" = superlative always uses "the".',
 tip:'💡 "The" + superlative: the longest, the best, the most beautiful'},
{level:'hard',type:'reel',topic:'Articles',
 sentence:['She','plays','a','piano','beautifully'],wrongWord:'a',
 hint:'We use "the" with musical instruments: "plays the piano".',
 tip:'💡 play THE piano/guitar/violin (not a/an) — specific instrument skill'},
{level:'hard',type:'tf',topic:'Articles',
 sentence:'The gold is a valuable metal.',isTrue:false,
 hint:'"Gold" used as a general concept/material → no article. "Gold is a valuable metal."',
 tip:'💡 General materials/concepts: no article → Gold is valuable | Water is essential',
 explain:'Incorrect! When talking about a material in general, don\'t use "the". Correct: "GOLD is a valuable metal."'},
// PREPOSITIONS — NEW: Word Map challenges
{level:'hard',type:'wmap',topic:'Prepositions',
 sentence:'The report must be submitted by Friday at ___ latest.',answer:'the',
 clues:['"at ___ latest" is a fixed phrase','3 letters'],
 hint:'"At the latest" = fixed phrase. Also: "by" = deadline.',
 tip:'💡 by = deadline | until = up to that time | at the latest = fixed phrase'},
{level:'hard',type:'reel',topic:'Prepositions',
 sentence:['She','is','interested','on','learning','Japanese'],wrongWord:'on',
 hint:'"Interested" is followed by "in", not "on". "Interested in learning."',
 tip:'💡 Collocations: interested IN | good AT | afraid OF | similar TO'},
{level:'hard',type:'duel',topic:'Prepositions',
 sentence:'He apologized ___ being late and thanked everyone ___ their patience.',
 blank1:{label:'Blank 1 (for/about)',opts:['for','about','of','with'],answer:'for'},
 blank2:{label:'Blank 2 (for/of)',opts:['for','of','from','about'],answer:'for'},
 hint:'"Apologize for" and "Thank someone for" are fixed collocations.',
 tip:'💡 apologize FOR | thank FOR | blame FOR | forgive FOR'},
// SUBJECT-VERB AGREEMENT
{level:'hard',type:'fill',topic:'Subject-Verb Agreement',
 sentence:'The committee ___ still debating the new policy.',options:['is','are','were','have','had'],answer:'is',
 hint:'"The committee" is a collective noun → treated as singular in American English.',
 tip:'💡 Collective nouns (team, committee, jury) → singular verb in American English'},
{level:'hard',type:'tf',topic:'Subject-Verb Agreement',
 sentence:'A number of students was absent yesterday.',isTrue:false,
 hint:'"A number of" = many → takes PLURAL verb. "A number of students WERE absent."',
 tip:'💡 a number of = many → plural | the number of → singular',
 explain:'Incorrect! "A number of students" means many students → plural. Correct: "A number of students WERE absent."'},
// CONJUNCTIONS
{level:'hard',type:'arrange',topic:'Conjunctions',
 words:['Not only','did she win','but she also','broke the record'],answer:['Not only','did she win','but she also','broke the record'],decoys:['however','and also','but'],
 hint:'"Not only...but also" is a correlative conjunction pair. Inversion after "not only" at the start.',
 tip:'💡 Not only...but also | Either...or | Neither...nor (correlative conjunctions)'},
{level:'hard',type:'fill',topic:'Conjunctions',
 sentence:'He failed the test ___ the fact that he had studied all night.',options:['despite','although','even though','because of','however'],answer:'despite',
 hint:'"Despite" + noun/gerund (no subject+verb). "Despite the fact that" = fixed phrase.',
 tip:'💡 despite/in spite of + noun/gerund | although/even though + subject + verb'},
// PUNCTUATION
{level:'hard',type:'punc',topic:'Punctuation',
 sentence:'The students___ who studied every day___ passed the exam.',options:[',',';','—',':','('],answer:',',
 hint:'Non-restrictive relative clauses (extra info) use commas around them.',
 tip:'💡 Non-restrictive clause: The students, WHO STUDIED EVERY DAY, passed. (commas = extra info)'},
{level:'hard',type:'tf',topic:'Punctuation',
 sentence:"It's their problem, not our's.",isTrue:false,
 hint:'"Ours" is already possessive — no apostrophe needed. "Our\'s" is always wrong.',
 tip:'💡 Possessive pronouns: mine, yours, his, hers, ours, theirs — NO apostrophe!',
 explain:'Incorrect! "Our\'s" does not exist. Possessive pronouns never use apostrophes: OURS is correct.'},
{level:'hard',type:'punc',topic:'Punctuation',
 sentence:'She asked___ "Are you coming to the party?"',options:[',','—',':','!','?'],answer:',',
 hint:'A comma separates the dialogue tag from the quoted speech.',
 tip:'💡 He said, "Hello." | She asked, "Why?" — comma before opening quote'},
];

// ══════════════════════════════════════════════
// LEVEL CONFIG
// ══════════════════════════════════════════════
const LVL = {
  easy:   {time:480,qs:12,label:'Easy 🐠',pen:5,pts:8},
  medium: {time:300,qs:12,label:'Medium 🦑',pen:10,pts:10},
  hard:   {time:180,qs:12,label:'Hard 🦈',pen:15,pts:13},
};

// ══════════════════════════════════════════════
// STATE
// ══════════════════════════════════════════════
let level='easy',score=0,timer=0,combo=0,corr=0,wrong=0;
let idx=0,qs=[],hintOpen=false,gTimer=null;
let selWords=[],maxSlots=4;    // mg1
let shellSel=null;             // mg2
let tentL=null,tentM={};      // mg3
let reelSel=null;              // mg4
let duel1=null,duel2=null;    // mg5
let tfSel=null;                // mg6
let puncSel=null;              // mg7
// mg8 uses #wmapInput directly

// ══════════════════════════════════════════════
// GAME FLOW
// ══════════════════════════════════════════════
function pickQs(lv){
  const pool=allQ.filter(q=>q.level===lv);
  return [...pool].sort(()=>Math.random()-.5).slice(0,LVL[lv].qs);
}

function goHome(){
  clearInterval(gTimer);
  document.getElementById('results').style.display='none';
  document.getElementById('game').style.display='none';
  document.getElementById('game').classList.add('hidden');
  document.getElementById('menu').style.display='flex';
}

function startGame(lv){
  sfxLvStart();
  level=lv;const cfg=LVL[lv];
  timer=cfg.time;qs=pickQs(lv);
  idx=0;score=0;combo=0;corr=0;wrong=0;
  document.getElementById('menu').style.display='none';
  document.getElementById('game').classList.remove('hidden');
  document.getElementById('game').style.display='block';
  document.getElementById('lvDisp').textContent=cfg.label;
  updateHUD();loadQ();
  gTimer=setInterval(()=>{
    timer--;
    const el=document.getElementById('timeDisp');
    el.textContent=timer;
    if(timer<=30){el.classList.add('twarn');if(timer%5===0)sfxTick();}
    else el.classList.remove('twarn');
    if(timer<=0)endGame(false);
  },1000);
}

function updateHUD(){
  document.getElementById('scoreDisp').textContent=score;
  document.getElementById('qDisp').textContent=`${idx+1}/${qs.length}`;
  const pct=idx/qs.length*100;
  document.getElementById('progBar').style.width=pct+'%';
  document.getElementById('progFish').style.right=`calc(${100-pct}% - 10px)`;
}

function loadQ(){
  if(idx>=qs.length){endGame(true);return;}
  const q=qs[idx];
  hintOpen=false;selWords=[];shellSel=null;tentL=null;tentM={};reelSel=null;duel1=null;duel2=null;tfSel=null;puncSel=null;
  const fb=document.getElementById('fb');fb.textContent='';fb.className='feedback';
  document.getElementById('hintBox').classList.remove('show');
  document.getElementById('tipBar').style.display=q.tip?'flex':'none';
  if(q.tip)document.getElementById('tipText').textContent=q.tip;
  const tb=document.getElementById('topicBadge');
  tb.textContent=q.topic;tb.className='topic-badge '+(TOPIC_CLS[q.topic]||'');
  document.getElementById('mgBadge').textContent=MG_LABEL[q.type]||'';
  const titles={arrange:'Arrange the words! 🫧',fill:'Pick the right shell! 🐚',match:'Match the halves! 🐙',reel:'Find the odd word! 🎣',duel:'Fill both blanks! ⚔️',tf:'True or False? 🔍',punc:'Pick the punctuation! ❓',wmap:'Type the missing word! 🗺️'};
  const subs={arrange:'Tap word bubbles in the correct order.',fill:'Tap the shell with the right answer.',match:'Tap a starter, then tap its matching ending.',reel:'One word does NOT belong — tap it!',duel:'Choose the correct word for each blank.',tf:'Is the sentence grammatically correct?',punc:'Which punctuation completes the sentence?',wmap:'Type the exact word that fills the blank.'};
  document.getElementById('chalTitle').textContent=titles[q.type]||'';
  document.getElementById('chalSub').textContent=q.clue||subs[q.type]||'';
  for(let i=1;i<=8;i++)document.getElementById('mg'+i).classList.add('hidden');
  if(q.type==='arrange'){document.getElementById('mg1').classList.remove('hidden');maxSlots=q.answer.length;buildBubble(q);}
  else if(q.type==='fill'){document.getElementById('mg2').classList.remove('hidden');buildShell(q);}
  else if(q.type==='match'){document.getElementById('mg3').classList.remove('hidden');buildMatch(q);}
  else if(q.type==='reel'){document.getElementById('mg4').classList.remove('hidden');buildReel(q);}
  else if(q.type==='duel'){document.getElementById('mg5').classList.remove('hidden');buildDuel(q);}
  else if(q.type==='tf'){document.getElementById('mg6').classList.remove('hidden');buildTF(q);}
  else if(q.type==='punc'){document.getElementById('mg7').classList.remove('hidden');buildPunc(q);}
  else if(q.type==='wmap'){document.getElementById('mg8').classList.remove('hidden');buildWmap(q);}
  updateHUD();
}

// ── MG1: BUBBLE SORT ──
function buildBubble(q){
  document.getElementById('cShelf').innerHTML='';
  const bank=document.getElementById('wBank');bank.innerHTML='';
  const words=[...q.words,...(q.decoys||[])].sort(()=>Math.random()-.5);
  words.forEach((w,i)=>{
    const p=document.createElement('div');
    p.className=`pill p${i%10}`;p.textContent=w;p.id='pill'+i;
    p.onclick=()=>addBubble(w,p);bank.appendChild(p);
  });
}
function addBubble(w,el){
  if(selWords.length>=maxSlots||el.classList.contains('used'))return;
  sfxPop();selWords.push({w,el});el.classList.add('used');renderShelf();
}
function renderShelf(){
  const shelf=document.getElementById('cShelf');shelf.innerHTML='';
  selWords.forEach((sw,i)=>{
    const s=document.createElement('div');s.className='shelf-slot';
    s.innerHTML=`<span class="snum">${i+1}</span>${sw.w}`;
    s.onclick=()=>removeLast(i);shelf.appendChild(s);
  });
}
function removeLast(i){if(i!==selWords.length-1)return;sfxPop();const r=selWords.pop();if(r&&r.el)r.el.classList.remove('used');renderShelf();}

// ── MG2: SHELL PICK ──
function buildShell(q){
  const fill=document.getElementById('fillSent');
  fill.innerHTML=q.sentence.replace('___','<span class="blank-slot" id="bSlot">___</span>');
  const row=document.getElementById('shellRow');row.innerHTML='';
  const icos=['🐚','🦪','🐠','🐡','🦀','🐙'];
  [...q.options].sort(()=>Math.random()-.5).forEach((opt,i)=>{
    const btn=document.createElement('div');btn.className='shell-opt';
    btn.innerHTML=`<span class="shico">${icos[i%icos.length]}</span>${opt}`;
    btn.onclick=()=>selShell(opt,btn,q);row.appendChild(btn);
  });
}
function selShell(opt,el,q){
  sfxPop();shellSel=opt;
  document.querySelectorAll('.shell-opt').forEach(s=>s.classList.remove('selected','wrong'));
  el.classList.add('selected');
  const sl=document.getElementById('bSlot');if(sl){sl.textContent=opt;sl.classList.add('filled');}
}

// ── MG3: TENTACLE MATCH ──
function buildMatch(q){
  const wrap=document.getElementById('tentWrap');wrap.innerHTML='';
  const lc=document.createElement('div');lc.className='tent-col';
  lc.innerHTML='<div class="tent-col-hd">🌊 Starters</div>';
  [...q.lefts].sort(()=>Math.random()-.5).forEach(t=>{
    const el=document.createElement('div');el.className='tent-item';el.textContent=t;
    el.dataset.left=t;el.onclick=()=>selTentL(el,t,q);lc.appendChild(el);
  });
  const rc=document.createElement('div');rc.className='tent-col';
  rc.innerHTML='<div class="tent-col-hd">🐙 Endings</div>';
  [...q.rights].sort(()=>Math.random()-.5).forEach(t=>{
    const el=document.createElement('div');el.className='tent-item';el.textContent=t;
    el.dataset.right=t;el.onclick=()=>selTentR(el,t,q);rc.appendChild(el);
  });
  wrap.appendChild(lc);wrap.appendChild(rc);
}
function selTentL(el,t,q){
  if(el.classList.contains('matched'))return;sfxPop();
  document.querySelectorAll('.tent-item[data-left]').forEach(e=>e.classList.remove('sel'));
  tentL=t;el.classList.add('sel');
}
function selTentR(el,t,q){
  if(!tentL||el.classList.contains('matched'))return;sfxPop();
  if(q.answer[tentL]===t){
    sfxCorrect();tentM[tentL]=t;
    document.querySelectorAll('.tent-item[data-left]').forEach(e=>{if(e.dataset.left===tentL)e.classList.add('matched');});
    el.classList.add('matched');
    if(Object.keys(tentM).length===q.lefts.length){
      const fb=document.getElementById('fb');fb.textContent='🌊 All pairs matched!';fb.className='feedback fb-ok';
      combo++;score+=LVL[level].pts+(Math.min(combo-1,3)*4);corr++;
      document.getElementById('scoreDisp').textContent=score;spawnSparkles();
      setTimeout(()=>{idx++;updateHUD();loadQ();},1200);
    } else {document.getElementById('fb').textContent='✅ Good pair! Keep going!';document.getElementById('fb').className='feedback fb-ok';}
  } else {
    sfxWrong();el.classList.add('wrong-m');
    document.querySelectorAll('.tent-item[data-left]').forEach(e=>{if(e.dataset.left===tentL)e.classList.remove('sel');});
    const fb=document.getElementById('fb');fb.textContent=OOPS[wrong%OOPS.length];fb.className='feedback fb-no';
    wrong++;timer=Math.max(0,timer-LVL[level].pen);document.getElementById('timeDisp').textContent=timer;
    setTimeout(()=>{el.classList.remove('wrong-m');fb.textContent='';},900);
    if(!hintOpen)toggleHint();
  }
  tentL=null;document.querySelectorAll('.tent-item[data-left]').forEach(e=>e.classList.remove('sel'));
}

// ── MG4: REEL IN ──
function buildReel(q){
  const c=document.getElementById('reelSent');c.innerHTML='';
  let words=[...q.sentence];
  if(!words.includes(q.wrongWord)){const p=Math.floor(Math.random()*(words.length+1));words.splice(p,0,q.wrongWord);}
  words.forEach(w=>{
    const el=document.createElement('div');el.className='rw';el.textContent=w;
    el.onclick=()=>{sfxPop();reelSel=w;document.querySelectorAll('.rw').forEach(e=>e.classList.remove('rsel'));el.classList.add('rsel');};
    c.appendChild(el);
  });
}

// ── MG5: GRAMMAR DUEL ──
function buildDuel(q){
  const s=document.getElementById('duelSent');
  const parts=q.sentence.split('___');
  s.innerHTML=`${parts[0]}<span class="blank-slot" id="dSlot1">___</span>${parts[1]}<span class="blank-slot" id="dSlot2">___</span>${parts[2]||''}`;
  const grp=document.getElementById('duelGroups');grp.innerHTML='';
  [q.blank1,q.blank2].forEach((b,gi)=>{
    const g=document.createElement('div');g.className='duel-group';
    g.innerHTML=`<div class="duel-group-lbl">${b.label}</div><div class="duel-opts" id="dGrp${gi}"></div>`;
    grp.appendChild(g);
    [...b.opts].sort(()=>Math.random()-.5).forEach(opt=>{
      const el=document.createElement('div');el.className='duel-opt';el.textContent=opt;
      el.onclick=()=>{
        sfxPop();
        document.querySelectorAll(`#dGrp${gi} .duel-opt`).forEach(e=>e.classList.remove('sel','wrong'));
        el.classList.add('sel');
        if(gi===0){duel1=opt;const sl=document.getElementById('dSlot1');if(sl){sl.textContent=opt;sl.classList.add('filled');}}
        else{duel2=opt;const sl=document.getElementById('dSlot2');if(sl){sl.textContent=opt;sl.classList.add('filled');}}
      };
      document.getElementById('dGrp'+gi).appendChild(el);
    });
  });
}

// ── MG6: TRUE/FALSE ──
function buildTF(q){
  document.getElementById('truthSent').textContent=q.sentence;
  document.getElementById('tfTrue').classList.remove('sel-t','sel-f');
  document.getElementById('tfFalse').classList.remove('sel-t','sel-f');
  document.getElementById('truthExplain').style.display='none';
  document.getElementById('hintText').textContent=q.hint||'';
}
function selectTF(val){
  sfxPop();tfSel=val;
  document.getElementById('tfTrue').className='tf-btn tf-true'+(val?' sel-t':'');
  document.getElementById('tfFalse').className='tf-btn tf-false'+(!val?' sel-f':'');
}

// ── MG7: PUNCTUATION PICKER ──
function buildPunc(q){
  document.getElementById('puncSent').innerHTML=q.sentence.replace('___','<span style="color:var(--gold);font-size:1.3em;">___</span>');
  const opts=document.getElementById('puncOpts');opts.innerHTML='';
  [...q.options].sort(()=>Math.random()-.5).forEach(opt=>{
    const el=document.createElement('div');el.className='punc-opt';
    el.textContent=opt;
    el.onclick=()=>{sfxPop();puncSel=opt;document.querySelectorAll('.punc-opt').forEach(e=>e.classList.remove('selected'));el.classList.add('selected');};
    opts.appendChild(el);
  });
}

// ── MG8: WORD MAP (Type Answer) ──
function buildWmap(q){
  const sent=document.getElementById('wmapSent');
  sent.innerHTML=q.sentence.replace('___','<span style="color:var(--gold);border-bottom:3px dashed var(--gold);padding:0 6px;min-width:60px;display:inline-block;text-align:center;">___</span>');
  const input=document.getElementById('wmapInput');
  input.value='';input.className='wmap-input';
  input.onkeydown=(e)=>{if(e.key==='Enter')checkAnswer();};
  setTimeout(()=>input.focus(),100);
  const cluesEl=document.getElementById('wmapClues');
  cluesEl.innerHTML='';
  if(q.clues&&q.clues.length){
    q.clues.forEach(c=>{
      const el=document.createElement('div');el.className='wmap-clue';el.textContent=c;
      cluesEl.appendChild(el);
    });
  }
}

// ── CHECK ──
function checkAnswer(){
  const q=qs[idx];const fb=document.getElementById('fb');let ok=false;
  if(q.type==='arrange'){ok=JSON.stringify(selWords.map(s=>s.w))===JSON.stringify(q.answer);}
  else if(q.type==='fill'){ok=shellSel===q.answer;}
  else if(q.type==='match'){
    ok=Object.keys(tentM).length===q.lefts.length;
    if(!ok){fb.textContent='🐙 Match all pairs first!';fb.className='feedback fb-no';return;}
    return;
  }
  else if(q.type==='reel'){ok=reelSel===q.wrongWord;}
  else if(q.type==='duel'){ok=duel1===q.blank1.answer&&duel2===q.blank2.answer;}
  else if(q.type==='tf'){
    if(tfSel===null){fb.textContent='🐠 Choose True or False first!';fb.className='feedback fb-no';return;}
    ok=tfSel===q.isTrue;
    document.getElementById('truthExplain').textContent=q.explain||'';
    document.getElementById('truthExplain').style.display='block';
  }
  else if(q.type==='punc'){ok=puncSel===q.answer;}
  else if(q.type==='wmap'){
    const val=document.getElementById('wmapInput').value.trim().toLowerCase();
    ok=val===q.answer.toLowerCase();
    const inp=document.getElementById('wmapInput');
    inp.className='wmap-input '+(ok?'correct':'incorrect');
  }

  if(ok){
    combo++;const bon=Math.min(combo-1,3)*4,pts=LVL[level].pts+bon;score+=pts;corr++;
    fb.textContent=combo>=3?`🎉 On fire! x${combo} +${pts}`:['🐠 Great! +'+pts,'✅ Correct! +'+pts,'🌊 Nailed it! +'+pts,'⭐ Awesome! +'+pts][Math.floor(Math.random()*4)];
    fb.className='feedback fb-ok';
    if(combo>=2){sfxCombo();showCombo(combo>=3?`🔥 x${combo}!`:'⭐ Nice!');}else sfxCorrect();
    spawnSparkles();
    document.getElementById('scoreDisp').textContent=score;
    document.getElementById('hintBox').classList.remove('show');hintOpen=false;
    setTimeout(()=>{idx++;updateHUD();loadQ();},combo>=3?800:1100);
  } else {
    combo=0;wrong++;const pen=LVL[level].pen;
    timer=Math.max(0,timer-pen);document.getElementById('timeDisp').textContent=timer;
    fb.textContent=OOPS[wrong%OOPS.length]+' (−'+pen+'s)';fb.className='feedback fb-no';
    sfxWrong();if(!hintOpen)toggleHint();
    if(q.type==='fill')document.querySelectorAll('.shell-opt.selected').forEach(e=>e.classList.add('wrong'));
    if(q.type==='duel'){document.querySelectorAll('.duel-opt.sel').forEach(e=>e.classList.add('wrong'));}
    if(q.type==='punc')document.querySelectorAll('.punc-opt.selected').forEach(e=>{e.style.background='rgba(255,107,107,.18)';e.style.borderColor='var(--coral)';});
  }
}

function skipQ(){sfxSkip();timer=Math.max(0,timer-5);document.getElementById('timeDisp').textContent=timer;combo=0;idx++;updateHUD();if(idx>=qs.length)endGame(true);else loadQ();}

function resetRound(){
  sfxPop();const q=qs[idx];
  if(q.type==='arrange'){selWords.forEach(s=>{if(s.el)s.el.classList.remove('used');});selWords=[];renderShelf();}
  else if(q.type==='fill'){shellSel=null;document.querySelectorAll('.shell-opt').forEach(s=>s.classList.remove('selected','wrong'));const sl=document.getElementById('bSlot');if(sl){sl.textContent='___';sl.classList.remove('filled');}}
  else if(q.type==='reel'){reelSel=null;document.querySelectorAll('.rw').forEach(e=>e.classList.remove('rsel'));}
  else if(q.type==='duel'){duel1=null;duel2=null;buildDuel(q);}
  else if(q.type==='tf'){tfSel=null;document.getElementById('tfTrue').className='tf-btn tf-true';document.getElementById('tfFalse').className='tf-btn tf-false';document.getElementById('truthExplain').style.display='none';}
  else if(q.type==='punc'){puncSel=null;document.querySelectorAll('.punc-opt').forEach(e=>{e.classList.remove('selected');e.style.background='';e.style.borderColor='';});}
  else if(q.type==='match'){tentL=null;tentM={};buildMatch(q);}
  else if(q.type==='wmap'){const inp=document.getElementById('wmapInput');inp.value='';inp.className='wmap-input';inp.focus();}
  document.getElementById('fb').textContent='';document.getElementById('fb').className='feedback';
}

function toggleHint(){
  sfxHint();hintOpen=!hintOpen;
  document.getElementById('hintText').textContent=qs[idx].hint||'';
  document.getElementById('hintBox').classList.toggle('show',hintOpen);
}

// ── VISUALS ──
function spawnSparkles(){
  const em=['✨','🐠','⭐','💙','🌊','🐚','🐬'];
  for(let i=0;i<7;i++){
    const el=document.createElement('div');el.className='sparkle';
    el.textContent=em[i%em.length];el.style.left=(28+Math.random()*44)+'%';el.style.top=(18+Math.random()*64)+'%';
    el.style.setProperty('--dx',(Math.random()*100-50)+'px');el.style.setProperty('--dy',(Math.random()*-100-20)+'px');
    el.style.animationDelay=(i*.07)+'s';document.body.appendChild(el);setTimeout(()=>el.remove(),1000);
  }
}
function showCombo(txt){
  const el=document.createElement('div');el.className='combo-pop';el.textContent=txt;
  document.body.appendChild(el);setTimeout(()=>el.remove(),1300);
}
function spawnFish(){
  const fs=['🐟','🐠','🐡','🦈','🐬','🦑'];
  for(let i=0;i<5;i++){
    setTimeout(()=>{
      const el=document.createElement('div');
      el.style.cssText=`position:fixed;font-size:${14+Math.random()*18}px;top:${Math.random()*90}%;left:-50px;animation:fishA ${8+Math.random()*10}s linear forwards;opacity:${.12+Math.random()*.22};pointer-events:none;z-index:0;`;
      el.textContent=fs[Math.floor(Math.random()*fs.length)];
      if(Math.random()>.5){el.style.left='110%';el.style.animation=`fishB ${8+Math.random()*10}s linear forwards`;}
      document.getElementById('fishLayer').appendChild(el);setTimeout(()=>el.remove(),22000);
    },i*2200);
  }
}
const fStyle=document.createElement('style');
fStyle.textContent='@keyframes fishA{0%{left:-50px;opacity:.2}5%{opacity:.25}95%{opacity:.25}100%{left:110%;opacity:0}}@keyframes fishB{0%{left:110%;opacity:.2}5%{opacity:.25}95%{opacity:.25}100%{left:-50px;opacity:0}}';
document.head.appendChild(fStyle);setInterval(spawnFish,12000);spawnFish();

// ── END GAME ──
function endGame(win){
  clearInterval(gTimer);
  document.getElementById('game').style.display='none';
  const res=document.getElementById('results');res.style.display='flex';
  const pct=Math.round((corr/qs.length)*100);
  let fish='🌱',title='Good Start!',sub='Every dive makes you stronger! Keep swimming! 💪';
  if(pct>=90){fish='🏆';title='Ocean Champion!';sub='Incredible! You\'re a grammar shark! 🦈🌟';}
  else if(pct>=70){fish='🐬';title='Deep Diver!';sub='Great work! A bit more practice and you\'ll be unstoppable! 🌊';}
  else if(pct>=50){fish='🐠';title='Reef Explorer!';sub='You\'re finding your way! Keep diving for better results! 🐚';}
  else if(pct>=30){fish='🐡';title='Nice Try!';sub='Every question teaches you something — keep swimming! 💙';}
  if(!win&&timer<=0){fish='⏰';title='Time\'s Up!';sub='The current was strong — but you swam hard! Try again! 🌊';}
  document.getElementById('resFish').textContent=fish;
  document.getElementById('resTitle').textContent=title;
  document.getElementById('resSub').textContent=sub;
  document.getElementById('finScore').textContent=score;
  document.getElementById('finCor').textContent=corr;
  document.getElementById('finWr').textContent=wrong;
  document.getElementById('finTi').textContent=timer+'s';
  setTimeout(()=>{document.getElementById('resBar').style.width=pct+'%';document.getElementById('resBarLbl').textContent=pct+'%';},300);
  const rb=document.getElementById('resBubbles');
  for(let i=0;i<22;i++){
    const b=document.createElement('div');const sz=7+Math.random()*19;
    b.style.cssText=`position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;border:1.5px solid rgba(77,190,237,.28);background:radial-gradient(circle at 35% 35%,rgba(255,255,255,.28),rgba(30,144,212,.1));left:${Math.random()*100}%;bottom:-30px;animation:sbUp ${3+Math.random()*5}s ease-in ${Math.random()*3}s infinite;`;
    rb.appendChild(b);
  }
  const sbStyle=document.createElement('style');sbStyle.textContent='@keyframes sbUp{0%{bottom:-30px;opacity:.8}100%{bottom:110%;opacity:0}}';document.head.appendChild(sbStyle);
  setTimeout(()=>{pct>=70||win?sfxWin():sfxLose();},320);
}