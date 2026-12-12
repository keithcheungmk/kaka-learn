(() => {
  // 「← 學寫字」沿用全站逐級返回：有上一頁就 history.back()，直接開頁先 fallback 去學寫字頁。
  // 唔好重新載入學寫字頁，否則佢嘅 referrer 會變成救火頁，形成返唔到主頁嘅 loop。
  document.querySelectorAll?.('a[href="hanzi-write-demo.html"]')?.forEach(link => {
    window.KakaNav?.bindBackLink?.(link, 'hanzi-write-demo.html');
  });
  const $=id=>document.getElementById(id), data={...window.KAKA_HANZI_WRITE_CHARS,...window.KAKA_FIRE_RESCUE_EXTRA_CHARS,...window.KAKA_FAMILY_NAME_CHARS};
  const bank=(window.KAKA_HANZI_WRITE_BANK||[]).filter(item=>data[item.char]);
  const groups=[...(window.KAKA_HANZI_WRITE_CHAPTERS||[]).filter(g=>g.open).map(g=>({title:g.title,tier:'basic',chars:g.charIds.map(id=>bank.find(item=>item.id===id)?.char).filter(Boolean)})),...(window.KAKA_FIRE_RESCUE_EXTRA_GROUPS||[]).map(g=>({title:g.title,tier:'advanced',chars:g.chars.filter(c=>data[c])}))];
  const allChars=[...new Set(groups.flatMap(g=>g.chars))];
  const defaultChars=[...new Set(groups.slice(0,3).flatMap(g=>g.chars))];
  const chapters=[
    {id:'estate',name:'屋邨',subtitle:'救小貓・打開門',image:'assets/fire-rescue/corridor-clean.webp'},
    {id:'factory',name:'工廠大廈',subtitle:'工廈貨廊・貨倉・工場',image:'assets/fire-rescue/chapter-factory.webp'},
    {id:'office',name:'寫字樓',subtitle:'辦公走廊・會議室・茶水間',image:'assets/fire-rescue/chapter-office.webp'},
    {id:'school',name:'學校',subtitle:'課室走廊・圖書角・操場',image:'assets/fire-rescue/chapter-school.webp'},
    {id:'restaurant',name:'餐廳',subtitle:'茶餐廳・廚房通道・後廊',image:'assets/fire-rescue/chapter-restaurant.webp'},
    {id:'farm',name:'農場',subtitle:'一齊救農場動物',image:'assets/fire-rescue/farm-entry.webp'}
  ];
  const multiZoneRoutes={
    factory:{
      turns:[
        {at:4,direction:'左',scene:'chapter-factory',place:'貨架轉角'},
        {at:7,direction:'右',scene:'factory-warehouse',place:'工場轉角'}
      ],
      zones:[
        {before:4,scene:'chapter-factory',place:'工廈貨廊'},
        {before:7,scene:'factory-warehouse',place:'貨倉通道'},
        {before:10,scene:'factory-workshop',place:'包裝工場'}
      ],
      finish:{scene:'factory-workshop',place:'工廈安全出口'}
    },
    office:{
      turns:[
        {at:4,direction:'右',scene:'chapter-office',place:'會議室轉角'},
        {at:7,direction:'左',scene:'office-meeting',place:'茶水間轉角'}
      ],
      zones:[
        {before:4,scene:'chapter-office',place:'辦公走廊'},
        {before:7,scene:'office-meeting',place:'會議室走廊'},
        {before:10,scene:'office-pantry',place:'茶水間與出口廊'}
      ],
      finish:{scene:'office-pantry',place:'寫字樓安全出口'}
    },
    school:{
      turns:[
        {at:4,direction:'左',scene:'chapter-school',place:'圖書角轉角'},
        {at:7,direction:'右',scene:'school-library',place:'操場轉角'}
      ],
      zones:[
        {before:4,scene:'chapter-school',place:'課室走廊'},
        {before:7,scene:'school-library',place:'圖書活動室'},
        {before:10,scene:'school-playground',place:'有蓋操場'}
      ],
      finish:{scene:'school-playground',place:'校園安全集合點'}
    },
    restaurant:{
      turns:[
        {at:4,direction:'右',scene:'chapter-restaurant',place:'水吧轉角'},
        {at:7,direction:'左',scene:'restaurant-kitchen',place:'後門轉角'}
      ],
      zones:[
        {before:4,scene:'chapter-restaurant',place:'茶餐廳大堂'},
        {before:7,scene:'restaurant-kitchen',place:'廚房通道'},
        {before:10,scene:'restaurant-exit',place:'廚房安全後廊'}
      ],
      finish:{scene:'restaurant-exit',place:'餐廳安全出口'}
    },
    farm:{
      turns:[
        {at:4,direction:'左',scene:'farm-entry',place:'禾稈草堆'},
        {at:7,direction:'右',scene:'farm-barn',place:'牛棚轉角'}
      ],
      zones:[
        {before:4,scene:'farm-entry',place:'農場入口'},
        {before:7,scene:'farm-barn',place:'牛棚附近'},
        {before:10,scene:'farm-pasture',place:'羊欄附近'}
      ],
      finish:{scene:'farm-pasture',place:'農場安全出口'}
    }
  };
  // 已補齊多區域圖的升級章節（工廠／寫字樓／學校／餐廳）；屋邨同農場各用自己路線。
  const upgradedChapters=new Set(['factory','office','school','restaurant']);
  const storage=window.KakaStorage, speech=window.KakaSpeech||{};
  const pets={cat:'小貓',dog:'小狗',parrot:'鸚鵡',hamster:'倉鼠'};
  const farmAnimals={calf:'小牛',lamb:'小羊',piglet:'小豬',chick:'小雞'};
  const animals={...pets,...farmAnimals};
  const usesMultiZone=(chapterId,round)=>chapterId==='farm'||(upgradedChapters.has(chapterId)&&round?.routeVersion===2);
  const finishIndex=(c,round=rounds[c.id])=>usesMultiZone(c.id,round)?12:c.id==='estate'?11:10;
  function validEvents(events,chapterId){return Array.isArray(events)&&events.length===3&&events.every(e=>e&&typeof e==='object')&&new Set(events.map(e=>e.after)).size===3&&events.every(e=>Number.isInteger(e.after)&&e.after>=1&&e.after<=9&&(e.kind==='door'||e.kind==='pet'&&Object.prototype.hasOwnProperty.call(chapterId==='farm'?farmAnimals:pets,e.pet)&&(e.rescuer===undefined||e.rescuer==='kaka'||e.rescuer==='heihei')))&&events.filter(e=>e.kind==='door').length===1&&events.filter(e=>e.kind==='pet').length===2&&new Set(events.filter(e=>e.kind==='pet').map(e=>e.pet)).size===2}
  let settings={selected:defaultChars,priority:[]},rounds={},chapter=chapters[0],index=0,phase='intro',writer=null,epoch=0,writerToken=0,resizeTimer,draftSelected,draftPriority,draftPractice,poolMode='pool',difficulty='all',profileId=null,rewardResult=null,practice=null,pendingChapter=null;
  function loadProfile(){
    settings={selected:defaultChars,priority:[]};rounds={};
    const saved=storage.loadState()?.fireRescueProgress;
    const selected=Array.isArray(saved?.selected)?[...new Set(saved.selected.filter(c=>allChars.includes(c)))]:[];
    if(selected.length>=10)settings.selected=selected;
    if(Array.isArray(saved?.priority))settings.priority=[...new Set(saved.priority.filter(c=>settings.selected.includes(c)))];
    if(saved?.rounds&&typeof saved.rounds==='object')for(const c of chapters){const r=saved.rounds[c.id];const hasV2Route=upgradedChapters.has(c.id)&&r?.routeVersion===2;const max=finishIndex(c,hasV2Route?{routeVersion:2}:null);if(r&&typeof r.id==='string'&&r.id&&Array.isArray(r.chars)&&r.chars.length===10&&new Set(r.chars).size===10&&r.chars.every(ch=>allChars.includes(ch))&&Number.isInteger(r.index)&&r.index>=0&&r.index<=max){const v2=r.missionVersion===2&&validEvents(r.events,c.id);const pending=v2&&r.pendingEvent&&r.events.find(e=>e.after===r.pendingEvent.after&&e.kind===r.pendingEvent.kind&&e.pet===r.pendingEvent.pet);rounds[c.id]={id:r.id,chars:r.chars,index:r.index,missionVersion:v2?2:r.missionVersion===1?1:0,...(hasV2Route?{routeVersion:2}:{}),...(v2?{events:r.events,pendingEvent:pending||null}:{})}}}
  }
  function isCurrentProfile(){return profileId&&storage.getActiveProfileId()===profileId}
  function persist(){if(!isCurrentProfile())return false;storage.updateState({fireRescueProgress:{selected:settings.selected,priority:settings.priority,rounds}});return true}
  function shuffle(items){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
  function newRound(c){const preferred=shuffle(settings.priority.filter(ch=>settings.selected.includes(ch))).slice(0,5);const others=shuffle(settings.selected.filter(ch=>!preferred.includes(ch))).slice(0,10-preferred.length);let chars=shuffle([...preferred,...others]);const previous=rounds[c.id]?.chars;if(previous&&chars.every(ch=>previous.includes(ch))){const alternatives=settings.selected.filter(ch=>!chars.includes(ch));const replaceAt=chars.findIndex(ch=>!preferred.includes(ch));if(alternatives.length&&replaceAt>=0)chars[replaceAt]=shuffle(alternatives)[0];else if(chars.every((ch,i)=>ch===previous[i]))chars=[...chars.slice(1),chars[0]]}const positions=shuffle([2,3,4,5,6,7,8,9]).slice(0,3),animals=shuffle(Object.keys(c.id==='farm'?farmAnimals:pets)).slice(0,2);rounds[c.id]={id:`${Date.now()}-${Math.random().toString(36).slice(2)}`,chars,index:0,missionVersion:2,...(upgradedChapters.has(c.id)?{routeVersion:2}:{}),events:[{after:positions[0],kind:'pet',pet:animals[0]},{after:positions[1],kind:'pet',pet:animals[1]},{after:positions[2],kind:'door'}],pendingEvent:null};persist()}
  function route(){const round=rounds[chapter.id],chars=round?.chars||defaultChars.slice(0,10);if(usesMultiZone(chapter.id,round)){const cfg=multiZoneRoutes[chapter.id],steps=[];chars.forEach((char,i)=>{const turn=cfg.turns.find(t=>t.at===i);if(turn)steps.push({type:'turn',direction:turn.direction,scene:turn.scene,place:turn.place});const zone=cfg.zones.find(z=>i<z.before)||cfg.zones[cfg.zones.length-1];steps.push({type:'fire',char,scene:zone.scene,place:zone.place})});return [...steps,{type:'finish',scene:cfg.finish.scene,place:cfg.finish.place}]}if(chapter.id==='estate'){const first=chars.slice(0,5).map((char,i)=>({type:'fire',char,objective:round?.missionVersion===1&&i===2?'cat':'fire',scene:'first',place:i?'第一段走廊':'走廊入口'}));const second=chars.slice(5).map((char,i)=>({type:'fire',char,objective:round?.missionVersion===1&&i===2?'door':'fire',scene:'second',place:i===4?'居民門前':'轉角後的走廊'}));return [...first,{type:'turn',scene:'corner',place:'走廊轉角'},...second,{type:'finish',scene:'second',place:'居民門前'}]}return [...chars.map((char,i)=>({type:'fire',char,scene:'chapter',place:i===0?'場景入口':i===9?'安全出口附近':'救援途中'})),{type:'finish',scene:'chapter',place:'安全出口'}]}
  function save(){rounds[chapter.id].index=index;persist()}
  function say(text){speech.unlockSpeech?.();speech.speakTerm?.(text,{muted:!!storage.loadState()?.muted,rate:.92,pitch:1.08,lang:'zh-HK'})}
  function setScene(name){const el=$('scene');el.className='scene'+(name==='corner'?' at-corner':name==='second'?' second-hall':'');el.style.background='';el.style.backgroundImage='';if(name==='first'||name==='corner'||name==='second')return;const url=name==='chapter'?chapter.image:`assets/fire-rescue/${name}.webp`;el.style.background=`center / cover no-repeat url("${url}")`}
  function updateHud(){const count=route().slice(0,index).filter(step=>step.type==='fire').length;$('chapter-name').textContent=chapter.name;$('count').textContent=count;$('bar').style.transform=`scaleX(${count/10})`;$('location').textContent=route()[index].place}
  function cancelWriter(){writerToken++;if(writer){try{writer.cancelQuiz()}catch(_){}}writer=null;$('target').replaceChildren()}
  function makeFire(char){
    const objective=route()[index].objective||'fire';
    const b=document.createElement('button');b.type='button';b.className='fire route-fire';b.setAttribute('aria-label',`寫${char}，${objective==='cat'?'救小貓':objective==='door'?'打開門':'撲熄火堆'}`);
    const glyph=document.createElement('span');glyph.className='character';glyph.textContent=char;
    if(objective!=='fire'){const prop=document.createElement('span');prop.className=`rescue-object ${objective}`;prop.setAttribute('aria-hidden','true');prop.textContent=objective==='cat'?'🐈':'🚪';b.append(glyph,prop);b.addEventListener('click',openWrite);$('fires').replaceChildren(b);return}
    const pile=document.createElement('span');pile.className='flame-pile';pile.setAttribute('aria-hidden','true');pile.innerHTML='<svg viewBox="0 0 500 240" width="100%"><defs><linearGradient id="outerFire" x1="0" x2="0" y1="1" y2="0"><stop stop-color="#b52812"/><stop offset=".45" stop-color="#f15a18"/><stop offset="1" stop-color="#ffb12c"/></linearGradient><linearGradient id="innerFire" x1="0" x2="0" y1="1" y2="0"><stop stop-color="#ff8c1c"/><stop offset="1" stop-color="#fff2a1"/></linearGradient></defs><path fill="url(#outerFire)" d="M20 220 Q-5 175 39 123 Q40 154 57 160 Q42 104 91 64 Q84 110 110 121 Q115 61 163 18 Q151 75 187 100 Q201 61 228 0 Q230 60 266 97 Q275 63 316 29 Q307 86 339 117 Q352 88 384 57 Q379 114 405 139 Q417 113 450 98 Q435 154 475 171 Q508 204 480 230 Q250 253 20 220Z"/><path fill="url(#innerFire)" d="M83 224 Q59 182 100 146 Q99 174 123 180 Q125 141 167 105 Q161 153 191 170 Q204 139 235 92 Q243 138 273 166 Q288 130 329 108 Q315 153 347 177 Q362 157 397 148 Q384 187 428 208 L435 231 Q250 247 83 224Z"/></svg>';
    b.append(glyph,pile);b.addEventListener('click',openWrite);$('fires').replaceChildren(b)
  }
  function showCurrent(){const step=route()[index];updateHud();$('nozzle').classList.remove('is-walking');$('scene-message').textContent='';$('route-action').hidden=true;$('fires').replaceChildren();if(step.type==='fire'){phase='fire';$('tip-text').textContent=step.objective==='cat'?'小貓在安全位置等幫忙，寫個字救小貓！':step.objective==='door'?'前面道門卡住咗，寫個字幫手打開！':'前面有火！撳個字一齊救火。';makeFire(step.char)}else if(step.type==='turn'){phase='turn';const direction=step.direction||'左';$('turn').textContent=`${direction==='左'?'↶':'↷'}　轉${direction}繼續救援`;$('tip-text').textContent=`前面係轉角，轉${direction}繼續救援！`;$('route-action').hidden=false;say(`我哋轉${direction}繼續救援！`)}else{phase='finish';$('tip-text').textContent='太好啦！大家安全啦！';$('scene').style.background=chapter.id==='farm'?'center / cover no-repeat url("assets/fire-rescue/farm-rescue-team.webp")':'center / cover no-repeat url("assets/fire-rescue/kaka-heihei-rescue-team.webp")';$('scene').classList.add('team-scene');$('scene').style.transition='none';$('scene').style.transform='scale(1)';$('nozzle').hidden=true;$('residents').hidden=true;$('reward-note').textContent=rewardResult?.gained?'＋1 AEON 幣':rewardResult?.already?'今日已取得救火幣':'';$('win').hidden=false;say('大家安全啦，多謝小小消防員！')}}
  function walk(){const token=++epoch,step=route()[index];phase='walking';updateHud();$('route-action').hidden=true;$('fires').replaceChildren();$('scene-message').textContent='';$('tip-text').textContent='向前行，繼續救援！';$('nozzle').classList.remove('is-walking');setScene(step.scene);const zoneStep=usesMultiZone(chapter.id,rounds[chapter.id])?(index<5?index:index<9?index-5:index-9):index;const base=step.scene==='first'?1.05+index*.05:step.scene==='corner'?1.07:step.scene==='second'?1.05+(index-6)*.05:usesMultiZone(chapter.id,rounds[chapter.id])?1.05+zoneStep*.04:1.05+index*.03;const scene=$('scene');scene.style.transition='none';scene.style.transform=`scale(${base})`;void scene.offsetWidth;scene.style.transition='transform 2.2s ease-in-out, opacity .3s ease';requestAnimationFrame(()=>{if(token!==epoch)return;scene.style.transform=`scale(${base+.06})`;$('nozzle').classList.add('is-walking')});setTimeout(()=>{if(token===epoch)showCurrent()},2200)}
  function quiz(token){if(!writer||token!==writerToken)return;$('status').textContent='跟住筆畫，一筆一筆寫。';writer.quiz({onMistake(){if(token===writerToken)$('status').textContent='再試一次，你可以㗎！'},onCorrectStroke(){if(token===writerToken)$('status').textContent='好叻，繼續寫！'},onComplete(){if(token===writerToken&&phase==='writing')finishFire()}})}
  function drawingWidthFor(size){const scale=Math.max(.12,(Number(size)-24)/1024);return Math.max(56,Math.round(26/scale))}
  function mount(){if(phase!=='writing')return;cancelWriter();const char=practice?practice.chars[practice.index]:route()[index].char,size=Math.floor($('board').getBoundingClientRect().width);writer=HanziWriter.create('target',char,{width:size,height:size,padding:12,showOutline:true,outlineColor:'#a9c7bd',strokeColor:'#f08a36',drawingColor:'#173441',drawingWidth:drawingWidthFor(size),showHintAfterMisses:1,highlightColor:'#f08a36',charDataLoader:(c,done)=>done(data[c])});const token=writerToken;$('status').textContent='先睇筆順，再跟住寫。';writer.animateCharacter({onComplete:()=>quiz(token)})}
  function openWrite(){if(phase!=='fire')return;phase='writing';$('write-context').textContent='寫好個字，一齊完成救援！';const step=route()[index];$('write-title').textContent=`寫「${step.char}」`;$('write-overlay').hidden=false;say(`一齊寫${step.char}，${step.objective==='cat'?'救小貓':step.objective==='door'?'打開門':'撲熄火堆'}！`);requestAnimationFrame(mount)}
  function finishFire(){
    if(!isCurrentProfile())return;
    if(practice){cancelWriter();practice.index++;if(practice.index>=practice.chars.length){practice=null;$('write-overlay').hidden=true;showChapters();$('practice-done').hidden=false}else{showPracticeChar()}return}
    phase='spraying';cancelWriter();$('write-overlay').hidden=true;
    const objective=route()[index].objective||'fire',next=index+1;
    const round=rounds[chapter.id], completed=route().slice(0,index+1).filter(step=>step.type==='fire').length;
    if(round.missionVersion===2){round.pendingEvent=round.events.find(event=>event.after===completed)||null;if(round.pendingEvent?.kind==='pet'&&!round.pendingEvent.rescuer)round.pendingEvent.rescuer=Math.random()<.5?'kaka':'heihei'}
    if(route()[next].type==='finish'){
      rewardResult=storage.completeFireRescueRound(chapter.id,rounds[chapter.id].id,next);
      if(!rewardResult.ok){$('scene-message').textContent='暫時未能儲存進度，請返回章節再試。';return}
      rounds[chapter.id].index=next;index=next;
    }else{index=next;save()}
    updateHud();
    if(objective!=='fire'){
      const prop=$('fires').children[0];prop.setAttribute('aria-disabled','true');prop.classList.add(objective==='cat'?'cat-rescued':'door-opened');
      const token=++epoch;
      if(objective==='cat'){
        const hero=document.createElement('img');hero.src='assets/fire-rescue/kaka-firefighter.webp';hero.alt='卡卡走近小貓';hero.className='rescue-hero approaching';$('fires').append(hero);$('scene-message').textContent='卡卡走近小貓！';
        setTimeout(()=>{if(token!==epoch||!isCurrentProfile())return;hero.src='assets/fire-rescue/kaka-carry-cat.webp';hero.alt='卡卡抱起小貓';hero.className='rescue-hero carrying';prop.hidden=true;$('scene-message').textContent='卡卡抱住小貓，去安全地方！';say('小貓安全啦！')},800);
      }else{
        const tool=document.createElement('span');tool.className='rescue-tool';tool.setAttribute('aria-hidden','true');tool.textContent='🪓';prop.append(tool);const hero=document.createElement('img');hero.src='assets/fire-rescue/kaka-firefighter.webp';hero.alt='卡卡幫手打開門';hero.className='rescue-hero approaching door-helper';$('fires').append(hero);$('scene-message').textContent='消防員幫手打開門！';say('道門打開咗！');
      }
      setTimeout(()=>{if(token===epoch&&isCurrentProfile())walk()},2200);return;
    }
    const rect=$('nozzle').getBoundingClientRect(),world=$('world').getBoundingClientRect(),fire=$('fires').children[0].getBoundingClientRect(),originX=(rect.left+rect.width*.16-world.left)/world.width*1000,originY=(rect.top+rect.height*.18-world.top)/world.height*600,targetX=(fire.left+fire.width*.5-world.left)/world.width*1000,targetY=(fire.top+fire.height*.65-world.top)/world.height*600;
    for(const id of ['stream','stream-shadow']){$(id).setAttribute('x1',String(originX));$(id).setAttribute('y1',String(originY));$(id).setAttribute('x2',String(targetX));$(id).setAttribute('y2',String(targetY))}
    $('spray').setAttribute('cx',String(targetX));$('spray').setAttribute('cy',String(targetY));$('water').classList.add('shooting');$('scene-message').textContent='射水！';say('好嘢！撲熄咗一團火！');
    const token=++epoch;setTimeout(()=>{if(token!==epoch||!isCurrentProfile())return;$('water').classList.remove('shooting');if(round.pendingEvent)showPendingEvent();else walk()},1200)
  }
  function showPendingEvent(){
    const round=rounds[chapter.id],event=round?.pendingEvent;if(!event)return walk();
    const token=++epoch,roundId=round.id;phase='rescue';$('water').classList.remove('shooting');$('fires').replaceChildren();$('route-action').hidden=true;
    const active=()=>token===epoch&&isCurrentProfile()&&rounds[chapter.id]?.id===roundId;
    const finish=()=>{if(!active())return;round.pendingEvent=null;persist();walk()};
    if(event.kind==='door'){
      $('tip-text').textContent='前面道門擋住咗，一齊打開佢！';say('前面道門擋住咗，我哋一齊打開佢，繼續去救援啦！');
      const button=document.createElement('button');button.type='button';button.className='fire route-fire';button.setAttribute('aria-label','一齊打開障礙門');
      const door=document.createElement('span');door.className='rescue-object door';door.setAttribute('aria-hidden','true');door.textContent='🚪';button.append(door);$('fires').append(button);
      button.addEventListener('click',()=>{if(!active()||phase!=='rescue')return;phase='opening';button.setAttribute('aria-disabled','true');button.classList.add('door-opened');const tool=document.createElement('span');tool.className='rescue-tool';tool.setAttribute('aria-hidden','true');tool.textContent='🪓';button.append(tool);const hero=document.createElement('img');hero.src='assets/fire-rescue/kaka-firefighter.webp';hero.alt='卡卡幫手打開門';hero.className='rescue-hero approaching door-helper';$('fires').append(hero);$('scene-message').textContent='道門打開咗！';say('路開咗，我哋繼續前進！');setTimeout(finish,2200)});return;
    }
    if(!event.rescuer){event.rescuer=Math.random()<.5?'kaka':'heihei';persist()}
    const rescuer=event.rescuer, heroName=rescuer==='heihei'?'禧禧':'卡卡',name=animals[event.pet];
    $('tip-text').textContent=`火熄咗，發現${name}！撳一下救${name}！`;
    say(`火熄咗，發現${name}！撳一撳個掣去救${name}啦！`);
    const button=document.createElement('button');button.type='button';button.className='rescue-pet-btn';button.setAttribute('aria-label',`救${name}`);
    const animal=document.createElement('img');animal.alt=name;animal.className='rescued-pet';animal.src=`assets/fire-rescue/pet-${event.pet}.webp`;
    const cta=document.createElement('span');cta.className='rescue-pet-cta';cta.textContent=`救${name}！`;
    button.append(animal,cta);$('fires').append(button);
    button.addEventListener('click',()=>{
      if(!active()||phase!=='rescue')return;
      phase='rescuing';button.disabled=true;button.setAttribute('aria-disabled','true');cta.hidden=true;
      const hero=document.createElement('img');hero.src=`assets/fire-rescue/${rescuer}-firefighter.webp`;hero.alt=`${heroName}走近${name}`;hero.className='rescue-hero approaching';$('fires').append(hero);
      $('tip-text').textContent=`${heroName}去救${name}！`;$('scene-message').textContent=`${heroName}走近${name}！`;say(`${heroName}去救${name}啦！`);
      setTimeout(()=>{if(!active())return;button.hidden=true;hero.src=`assets/fire-rescue/${rescuer}-carry-${event.pet}.webp`;hero.alt=`${heroName}帶${name}去安全地方`;hero.className='rescue-hero carrying';$('tip-text').textContent=`${heroName}救咗${name}！`;$('scene-message').textContent=`${name}安全啦！`;say(`${name}安全啦！`);setTimeout(finish,3500)},1500);
    });
  }
  function clearScene(){epoch++;practice=null;cancelWriter();speech.cancelAllSpeech?.();$('water').classList.remove('shooting');$('nozzle').classList.remove('is-walking');$('nozzle').hidden=false;$('write-overlay').hidden=true;$('win').hidden=true;$('residents').hidden=true;$('route-action').hidden=true;$('fires').replaceChildren();$('scene-message').textContent=''}
  function showChapters(){clearScene();phase='intro';$('intro').hidden=false;$('pool-summary').textContent=`字庫 ${settings.selected.length} 個字 · 重點 ${settings.priority.length} 個`;const grid=$('chapter-grid');grid.replaceChildren(...chapters.map(c=>{const b=document.createElement('button');b.type='button';b.className='chapter-card';b.setAttribute('aria-label',`${c.name}，${c.subtitle}`);const img=document.createElement('img');img.src=c.image;img.alt='';const label=document.createElement('span');label.textContent=c.name;const small=document.createElement('small');const r=rounds[c.id],finish=finishIndex(c);small.textContent=r?.index===finish?'已完成，開始新一輪':(r?.index>0?'繼續救援':c.subtitle);label.append(small);b.append(img,label);b.addEventListener('click',()=>chooseChapter(c));return b}))}
  function chooseChapter(c){const round=rounds[c.id],finish=finishIndex(c);if(round&&round.index<finish){pendingChapter=c;$('round-choice').hidden=false}else startChapter(c)}
  $('round-continue').onclick=()=>{const c=pendingChapter;pendingChapter=null;$('round-choice').hidden=true;if(c)startChapter(c)};
  $('round-new').onclick=()=>{const c=pendingChapter;pendingChapter=null;$('round-choice').hidden=true;if(c&&isCurrentProfile()){newRound(c);startChapter(c)}};
  $('round-cancel').onclick=()=>{pendingChapter=null;$('round-choice').hidden=true};
  function startChapter(c){if(!isCurrentProfile())return;clearScene();speech.warmAudio?.();rewardResult=null;chapter=c;const finish=finishIndex(c);if(!rounds[c.id]||rounds[c.id].index===finish)newRound(c);index=rounds[c.id].index;$('intro').hidden=true;updateHud();if(rounds[c.id].pendingEvent){setScene(usesMultiZone(c.id,rounds[c.id])?route()[index].scene:c.id==='estate'?(index<=5?'first':'second'):'chapter');showPendingEvent()}else if(route()[index].type==='turn'){setScene(route()[index].scene);showCurrent()}else walk()}
  function renderPool(){
    $('pool-head-note').textContent=poolMode==='practice'?'揀想練嘅字，然後即刻開始。':'每輪從已揀嘅字中抽 10 個，最少要揀 10 個。';$('pool-note').textContent=poolMode==='practice'?'短練習不會改變已選字庫、救援進度或獎勵。':'新設定會用喺下一輪；玩緊嘅一輪不會改變。';$('pool-default').hidden=poolMode==='practice';
    $('mode-pool').setAttribute('aria-pressed',String(poolMode==='pool'));$('mode-priority').setAttribute('aria-pressed',String(poolMode==='priority'));$('mode-practice').setAttribute('aria-pressed',String(poolMode==='practice'));$('pool-practice').hidden=poolMode!=='practice';$('pool-save').hidden=poolMode==='practice';$('pool-practice').disabled=!draftPractice.size;
    for(const option of ['all','easy','advanced'])$(`difficulty-${option}`).setAttribute('aria-pressed',String(difficulty===option));
    $('pool-instructions').textContent=poolMode==='pool'?'撳字可以加入或移出字庫。':poolMode==='practice'?'依想練嘅次序揀字；練習不影響救援進度或獎勵。':'撳已揀嘅字，設為經常出現嘅重點字；每輪優先抽最多 5 個，其餘從整個字庫抽。';
    $('pool-count').textContent=poolMode==='practice'?`即刻練 ${draftPractice.size} 個字`:`字庫 ${draftSelected.size} 個 · 重點 ${draftPriority.size} 個`;
    $('pool-error').textContent=poolMode!=='practice'&&draftSelected.size<10?'請至少揀 10 個字。':'';$('pool-save').disabled=draftSelected.size<10;
    const sections=groups.map(group=>{const section=document.createElement('section');section.className='pool-group';const heading=document.createElement('h3');heading.textContent=group.title;const host=document.createElement('div');host.className='pool-characters';for(const char of group.chars){if(poolMode!=='practice'){const strokes=data[char].strokes.length;if(difficulty==='easy'&&strokes>8||difficulty==='advanced'&&strokes<=8)continue}const b=document.createElement('button');b.type='button';b.className='pool-char'+(draftPriority.has(char)?' is-priority':'');b.textContent=char;b.setAttribute('aria-pressed',String(poolMode==='pool'?draftSelected.has(char):poolMode==='practice'?draftPractice.has(char):draftPriority.has(char)));b.setAttribute('aria-label',`${char}，${poolMode==='pool'?'字庫':poolMode==='practice'?'即刻練':'重點字'}`);b.disabled=poolMode==='priority'&&!draftSelected.has(char);b.addEventListener('click',()=>{if(poolMode==='pool'){if(draftSelected.has(char)){draftSelected.delete(char);draftPriority.delete(char)}else draftSelected.add(char)}else if(poolMode==='practice'){if(draftPractice.has(char))draftPractice.delete(char);else draftPractice.add(char)}else if(draftPriority.has(char))draftPriority.delete(char);else draftPriority.add(char);renderPool()});host.append(b)}section.append(heading,host);section.hidden=!host.children.length;return section});
    const firstAdvanced=sections.findIndex((section,i)=>groups[i].tier==='advanced'&&!section.hidden);
    if(firstAdvanced>=0){const divider=document.createElement('div');divider.className='pool-divider';divider.textContent='進階字庫';sections.splice(firstAdvanced,0,divider)}
    $('pool-list').replaceChildren(...sections);
  }
  $('open-pool').onclick=()=>{draftSelected=new Set(settings.selected);draftPriority=new Set(settings.priority);draftPractice=new Set();poolMode='pool';$('pool-overlay').hidden=false;renderPool()};
  $('pool-close').onclick=()=>{$('pool-overlay').hidden=true};$('mode-pool').onclick=()=>{poolMode='pool';renderPool()};$('mode-priority').onclick=()=>{poolMode='priority';renderPool()};$('mode-practice').onclick=()=>{poolMode='practice';renderPool()};
  for(const option of ['all','easy','advanced'])$(`difficulty-${option}`).onclick=()=>{difficulty=option;renderPool()};
  $('pool-all').onclick=()=>{if(poolMode==='pool')draftSelected=new Set(allChars);else if(poolMode==='practice')draftPractice=new Set(allChars);else draftPriority=new Set(draftSelected);renderPool()};
  $('pool-clear').onclick=()=>{if(poolMode==='pool'){draftSelected.clear();draftPriority.clear()}else if(poolMode==='practice')draftPractice.clear();else draftPriority.clear();renderPool()};
  $('pool-default').onclick=()=>{draftSelected=new Set(defaultChars);draftPriority=new Set([...draftPriority].filter(ch=>draftSelected.has(ch)));poolMode='pool';renderPool()};
  $('pool-save').onclick=()=>{if(draftSelected.size<10)return;settings={selected:allChars.filter(ch=>draftSelected.has(ch)),priority:allChars.filter(ch=>draftPriority.has(ch)&&draftSelected.has(ch))};persist();$('pool-overlay').hidden=true;showChapters()};
  function showPracticeChar(){phase='writing';$('write-context').textContent='跟住筆順，逐個字練習。';const char=practice.chars[practice.index];$('write-title').textContent=`寫「${char}」 · ${practice.index+1}/${practice.chars.length}`;$('write-overlay').hidden=false;say(`一齊寫${char}`);requestAnimationFrame(mount)}
  $('pool-practice').onclick=()=>{if(!draftPractice.size||!isCurrentProfile())return;practice={chars:[...draftPractice],index:0};$('pool-overlay').hidden=true;showPracticeChar()};
  $('practice-done-close').onclick=()=>{$('practice-done').hidden=true};
  $('turn').onclick=()=>{if(phase!=='turn'||!isCurrentProfile())return;const direction=route()[index].direction||'左';phase='turning';index++;save();$('route-action').hidden=true;$('tip-text').textContent=`轉${direction}，繼續救援！`;$('nozzle').classList.add('is-walking');$('scene').style.transition='transform .65s ease-in-out, opacity .3s ease';$('scene').style.transform=`scale(1.3) translateX(${direction==='左'?18:-18}%)`;const token=++epoch;setTimeout(()=>{if(token!==epoch)return;walk()},650)};
  $('close').onclick=()=>{if(phase!=='writing')return;cancelWriter();$('write-overlay').hidden=true;if(practice){practice=null;showChapters()}else phase='fire'};$('guide').onclick=mount;$('retry').onclick=mount;$('speak').onclick=()=>{if(phase==='writing')say(practice?practice.chars[practice.index]:route()[index].char)};
  $('chapters').onclick=showChapters;$('win-chapters').onclick=showChapters;
  function resetChapter(){clearScene();newRound(chapter);index=0;$('intro').hidden=true;walk()}
  $('reset').onclick=()=>{if(index>0&&!confirm('重新開始會清除這一章的救援進度，繼續嗎？'))return;resetChapter()};$('replay').onclick=resetChapter;
  window.addEventListener('resize',()=>{if(phase!=='writing')return;clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(phase==='writing')mount()},200)});
  function startProfile(){profileId=storage.getActiveProfileId();loadProfile();setScene('first');updateHud();showChapters()}
  $('profile-kaka').onclick=()=>{storage.setActiveProfile('kaka');$('profile-overlay').hidden=true;startProfile()};$('profile-heihei').onclick=()=>{storage.setActiveProfile('heihei');$('profile-overlay').hidden=true;startProfile()};
  window.addEventListener('storage',()=>{if(profileId&&!isCurrentProfile())location.assign('hanzi-write-demo.html')});
  if(storage.hasActiveProfile())startProfile();else $('profile-overlay').hidden=false;
})();
