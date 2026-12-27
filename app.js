// Arcana: no dependencies, no telemetry, and no backend.
// Deck numbering deliberately matches our existing 1–78 tarot tracking convention.
const major = [
  ['The Magician','Intention · Ability · Initiative','You have resources and agency. Direct your attention toward what you can meaningfully create.','Scattered effort or untapped potential may be getting in your way. Check whether actions match intentions.','✦'],
  ['The High Priestess','Intuition · Mystery · Inner knowing','Pay attention to your intuition and the information that is still unfolding. Not everything needs an immediate answer.','Your inner voice may be getting drowned out by outside opinions or uncertainty. Give yourself room to listen.','☾'],
  ['The Empress','Abundance · Nurturing · Creativity','Make space for growth, comfort, and the things that help you flourish.','Care and creativity may be depleted or unevenly given. Consider what would nourish you.','❀'],
  ['The Emperor','Structure · Leadership · Boundaries','A clear foundation or a thoughtful boundary may help you move forward.','Control may have become inflexible, or structure may be lacking. Find the middle ground.','♜'],
  ['The Hierophant','Tradition · Learning · Values','Consider the guidance, rituals, and shared wisdom that support you.','An inherited rule or expectation may deserve fresh examination. Choose what aligns with your values.','✥'],
  ['The Lovers','Connection · Alignment · Choice','Notice where your relationships and choices align with your deeper values.','Attraction or desire may not fully align with circumstances or priorities. Clarity matters.','♡'],
  ['The Chariot','Direction · Determination · Drive','Move with conviction while keeping your competing priorities in balance.','Momentum may be unfocused or overly forced. Revisit your direction before pushing ahead.','✺'],
  ['Strength','Courage · Patience · Compassion','Gentle persistence and self-trust are powerful forms of strength.','Self-doubt or exhaustion may be making the path feel harder. Treat yourself with compassion.','♌'],
  ['The Hermit','Reflection · Solitude · Wisdom','Quiet reflection may reveal what noise and urgency have obscured.','Solitude may have become isolation, or reflection may have tipped into rumination.','☼'],
  ['Wheel of Fortune','Change · Cycles · Possibility','Stay open to shifting circumstances and opportunities you cannot fully predict.','A change in timing or fortune may feel frustrating. Focus on what remains within your control.','☸'],
  ['Justice','Fairness · Truth · Accountability','Evaluate the facts and seek balance between choices and consequences.','Something may feel unresolved or unfair. Recheck assumptions before drawing conclusions.','⚖'],
  ['The Hanged Man','Pause · Perspective · Surrender','Stepping back may offer a perspective that pushing forward cannot.','A useful pause may have become stagnation. Ask what you gain from continued waiting.','⌛'],
  ['Death','Transition · Release · Renewal','An ending can make space for a chapter better suited to who you are now.','A change may be necessary but difficult to accept. Notice what you are holding onto.','✹'],
  ['Temperance','Balance · Integration · Patience','Progress may come through moderation, adjustment, and allowing differences to coexist.','Competing priorities or impatience may be throwing things off balance. Adjust gradually.','⚗'],
  ['The Devil','Attachment · Habit · Temptation','Examine where habits, desires, or obligations are limiting your freedom.','You may be recognizing a restrictive pattern and reclaiming a degree of choice.','⛓'],
  ['The Tower','Disruption · Revelation · Change','A surprising realization can challenge an old assumption and create room for honesty.','Resistance to an uncomfortable truth may prolong a needed adjustment.','⚡'],
  ['The Star','Hope · Renewal · Openness','Allow optimism to return without demanding certainty about the outcome.','Discouragement may be obscuring the progress and possibilities still available.','✧'],
  ['The Moon','Ambiguity · Intuition · Dreams','Honor uncertainty while distinguishing what you know from what you imagine.','Confusion may be beginning to clear, or anxiety may be amplifying uncertain details.','☽'],
  ['The Sun','Joy · Clarity · Vitality','Take pleasure in what is true, warm, and genuinely life-giving.','Joy may feel harder to access, or expectations may be dimming a real achievement.','☀'],
  ['Judgement','Awakening · Reflection · Renewal','Recognize what you have learned and let it inform your next choice.','Self-criticism or hesitation may make it difficult to act on a realization.','♬'],
  ['The World','Completion · Integration · Achievement','A cycle may be reaching meaningful completion. Recognize how far you have come.','Closure may feel incomplete, or a last loose end may be holding your attention.','◎'],
  ['The Fool','Beginnings · Curiosity · Trust','A new possibility invites curiosity, playfulness, and an open mind.','A leap may be premature, or fear may be keeping you from trying. Balance freedom with care.','✻']
];
const ranks=['Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Page','Knight','Queen','King'];
const minorMeaning={
  Ace:['a fresh spark or opportunity','an opportunity may be stalled or overlooked'],
  Two:['finding balance or considering two paths','hesitation or an unsettled choice'],
  Three:['growth through shared effort','a plan or partnership needing adjustment'],
  Four:['a need for stability and reflection','stability becoming restrictive'],
  Five:['tension that calls for perspective','moving toward resolution after difficulty'],
  Six:['progress through support and exchange','an uneven exchange or difficulty moving forward'],
  Seven:['patience, strategy, and standing by your priorities','doubt about whether your effort is well placed'],
  Eight:['attention, movement, and sustained practice','delays or misdirected effort'],
  Nine:['experience, resilience, and nearing fulfillment','fatigue or a need to reconsider expectations'],
  Ten:['the culmination of a cycle','strain from carrying or expecting too much'],
  Page:['curiosity and a new lesson','uncertainty about how to start'],
  Knight:['movement, pursuit, and conviction','impulsiveness or stalled momentum'],
  Queen:['mature awareness and thoughtful care','imbalance in self-trust or emotional energy'],
  King:['leadership grounded in experience','control or confidence out of balance']
};
const suitData={
  Wands:{symbol:'♧',keywords:'Creativity · Passion · Action',focus:'energy, ambition, and creative drive'},
  Cups:{symbol:'♡',keywords:'Emotion · Relationships · Intuition',focus:'feelings, connection, and emotional needs'},
  Swords:{symbol:'⚔',keywords:'Thought · Truth · Communication',focus:'ideas, decisions, and communication'},
  Pentacles:{symbol:'⬡',keywords:'Work · Security · Growth',focus:'resources, practical life, and long-term growth'}
};
const deck=major.map((m,i)=>({id:i+1,name:m[0],suit:'Major Arcana',keywords:m[1],upright:m[2],reversed:m[3],symbol:m[4]}));
for(const suit of Object.keys(suitData)){
  ranks.forEach((rank,i)=>{
    const [up,down]=minorMeaning[rank];
    deck.push({id:deck.length+1,name:`${rank} of ${suit}`,suit,keywords:suitData[suit].keywords,
      upright:`This card highlights ${up} in matters of ${suitData[suit].focus}. Notice what feels most relevant to your circumstances.`,
      reversed:`This card can suggest ${down} in matters of ${suitData[suit].focus}. Consider whether a different approach would serve you.`,
      symbol:suitData[suit].symbol});
  });
}
const STORAGE='arcana-history-v1', PREF='arcana-settings-v1';
const $=id=>document.getElementById(id);
const slots=[...document.querySelectorAll('.card-slot')];
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let current=null, currentSaved=false, busy=false;
let entries=readHistory();
function readHistory(){try{const v=JSON.parse(localStorage.getItem(STORAGE)||'[]');return Array.isArray(v)?v.filter(x=>x&&Array.isArray(x.cards)&&x.cards.length===3).slice(-10000):[]}catch{return []}}
function readPref(){try{return JSON.parse(localStorage.getItem(PREF)||'{}')||{}}catch{return {}}}
const preferences=readPref();
$('remember').checked=preferences.remember===true;
$('art-style').value=preferences.art==='marseille'?'marseille':'rws';
$('year').textContent=new Date().getFullYear();
function setPrefs(){try{localStorage.setItem(PREF,JSON.stringify({remember:$('remember').checked,art:$('art-style').value}))}catch{status('Browser storage is unavailable; preferences cannot be saved.')}}
function status(message){$('status').textContent=message}
// Unbiased integer from cryptographic randomness via rejection sampling.
function secureInt(max){if(!Number.isSafeInteger(max)||max<1||max>4294967296)throw Error('Bad range');const bound=Math.floor(4294967296/max)*max;const bytes=new Uint32Array(1);let n;do{crypto.getRandomValues(bytes);n=bytes[0]}while(n>=bound);return n%max}
function draw(){const pool=Array.from({length:78},(_,i)=>i+1);const cards=[];for(let i=0;i<3;i++){const j=i+secureInt(78-i);[pool[i],pool[j]]=[pool[j],pool[i]];cards.push({id:pool[i],upright:secureInt(2)===1})}return{date:new Date().toISOString(),cards,style:$('art-style').value}}
function artworkUrl(name){const filename=`${name} (Rider-Waite Smith tarot deck).png`;return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=440`}
function fallback(card,style){const node=document.createElement('div');node.className=`art-fallback ${style==='marseille'?'marseille':''}`;const glyph=document.createElement('span');glyph.className='glyph';glyph.textContent=card.symbol;const label=document.createElement('span');label.className='card-name';label.textContent=card.name;const mark=document.createElement('span');mark.className='mark';mark.textContent=style==='marseille'?'Decorative Marseille-inspired':'Artwork unavailable';node.append(glyph,label,mark);return node}
function makeFace(pick,style){const card=deck[pick.id-1],face=document.createDocumentFragment();if(style==='marseille'){face.append(fallback(card,style))}else{const image=document.createElement('img');image.className='art'+(pick.upright?'':' reversed-image');image.alt=`${card.name} tarot illustration`;image.loading='eager';image.decoding='async';image.src=artworkUrl(card.name);image.onerror=()=>{image.replaceWith(fallback(card,style))};face.append(image)}return face}
function renderFaces(reading){slots.forEach((slot,i)=>{const face=slot.querySelector('.card-front');face.replaceChildren(makeFace(reading.cards[i],reading.style))})}
function renderReading(reading){const holder=$('readings');holder.replaceChildren();reading.cards.forEach((pick,i)=>{const card=deck[pick.id-1],item=document.createElement('article');item.className='reading-item';const kicker=document.createElement('div');kicker.className='kicker';kicker.textContent=`Card ${i+1} · #${card.id} · ${pick.upright?'Upright':'Reversed'}`;const h=document.createElement('h3');h.textContent=card.name;const k=document.createElement('div');k.className='keywords';k.textContent=card.keywords;const desc=document.createElement('p');desc.textContent=pick.upright?card.upright:card.reversed;item.append(kicker,h,k,desc);holder.append(item)});$('results').hidden=false;$('save-reading').hidden=!$('remember').checked||currentSaved}
function saveCurrent(){if(!current||currentSaved)return;try{entries.push(structuredClone(current));localStorage.setItem(STORAGE,JSON.stringify(entries));currentSaved=true;$('save-reading').hidden=true;renderHistory();status('Reading saved privately on this device.')}catch{entries.pop();status('Could not save: browser storage may be disabled or full.')}}
async function doDraw(){if(busy)return;busy=true;$('draw').disabled=true;$('results').hidden=true;$('reset').hidden=true;slots.forEach(s=>s.classList.remove('is-flipped'));$('deck').classList.add('is-shuffling');status('Shuffling the deck…');try{await delay(reduced?30:1150);current=draw();currentSaved=false;renderFaces(current);$('deck').classList.remove('is-shuffling');status('Turning the cards…');for(let i=0;i<3;i++){if(!reduced)await delay(310);slots[i].classList.add('is-flipped')}await delay(reduced?20:700);renderReading(current);if($('remember').checked)saveCurrent();else status('Your reading is ready. History is off.');$('reset').hidden=false}catch(e){console.error(e);status('Could not draw. Please refresh and try again.')}finally{busy=false;$('draw').disabled=false;$('deck').classList.remove('is-shuffling')}}
$('draw').addEventListener('click',doDraw);
$('reset').addEventListener('click',()=>{if(busy)return;current=null;currentSaved=false;slots.forEach(s=>s.classList.remove('is-flipped'));$('results').hidden=true;$('reset').hidden=true;status('Ready for a new reading.')});
$('art-style').addEventListener('change',()=>{setPrefs();if(current){current.style=$('art-style').value;renderFaces(current)}});
$('remember').addEventListener('change',()=>{setPrefs();renderHistory();$('save-reading').hidden=!current||!$('remember').checked||currentSaved;status($('remember').checked?'History enabled. Future pulls will be saved locally.':'History off. Existing saved readings remain until deleted.');});
$('save-reading').addEventListener('click',saveCurrent);
function readingText(reading){return `Tarot pull — ${new Date(reading.date).toLocaleString()}\n`+reading.cards.map((c,i)=>{const card=deck[c.id-1];return `${i+1}. #${c.id} ${card.name} — ${c.upright?'Upright':'Reversed'}\n${c.upright?card.upright:card.reversed}`}).join('\n\n')}
$('copy').addEventListener('click',async()=>{if(!current)return;try{await navigator.clipboard.writeText(readingText(current));status('Reading copied.')}catch{status('Copy is unavailable here. Select the reading text to copy it manually.')}});
function renderHistory(){const enabled=$('remember').checked;$('no-history').hidden=enabled;$('history-content').hidden=!enabled;if(!enabled)return;const picks=entries.flatMap(e=>e.cards).filter(p=>Number.isInteger(p.id)&&p.id>=1&&p.id<=78);$('stat-pulls').textContent=entries.length;$('stat-cards').textContent=picks.length;$('stat-upright').textContent=picks.length?`${Math.round(picks.filter(p=>p.upright).length/picks.length*100)}%`:'—';const frequencies=new Map();picks.forEach(p=>frequencies.set(p.id,(frequencies.get(p.id)||0)+1));const high=Math.max(0,...frequencies.values());const top=[...frequencies].filter(([,count])=>count===high).map(([id])=>deck[id-1].name);$('stat-top').textContent=top.length?(top.slice(0,2).join(', ')+(top.length>2?` +${top.length-2} tied`:'')):'—';const suits=$('suits');suits.replaceChildren();const counts={'Major Arcana':0,Wands:0,Cups:0,Swords:0,Pentacles:0};picks.forEach(p=>counts[deck[p.id-1].suit]++);Object.entries(counts).forEach(([name,count])=>{const row=document.createElement('div');row.className='suit-row';const label=document.createElement('span');label.className='suit-label';label.textContent=name;const track=document.createElement('div');track.className='bar-track';const bar=document.createElement('div');bar.className='bar-fill';bar.style.width=picks.length?`${count/picks.length*100}%`:'0%';track.append(bar);const num=document.createElement('span');num.className='suit-count';num.textContent=count;row.append(label,track,num);suits.append(row)});const recent=$('recent');recent.replaceChildren();[...entries].reverse().slice(0,7).forEach(reading=>{const li=document.createElement('li');const date=document.createElement('strong');date.textContent=new Date(reading.date).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});li.append(date,document.createTextNode(' — '+reading.cards.map(p=>`${deck[p.id-1]?.name||'Unknown'} ${p.upright?'↑':'↓'}`).join(' · ')));recent.append(li)});if(entries.length===0){const li=document.createElement('li');li.textContent='No saved readings yet. Your next draw will appear here.';recent.append(li)}}
function download(filename,content,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('export-json').addEventListener('click',()=>download('arcana-readings.json',JSON.stringify(entries,null,2),'application/json'));
$('export-csv').addEventListener('click',()=>{const rows=[['date','draw','card_number','card','suit','orientation']];entries.forEach((e,i)=>e.cards.forEach(p=>{const c=deck[p.id-1];rows.push([e.date,i+1,p.id,c?.name||'',c?.suit||'',p.upright?'upright':'reversed'])}));download('arcana-readings.csv',rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv')});
$('clear').addEventListener('click',()=>{if(!confirm('Permanently delete all saved readings from this browser? Export first if you want a backup.'))return;entries=[];try{localStorage.removeItem(STORAGE)}catch{}renderHistory();status('Saved history deleted from this browser.')});
renderHistory();
