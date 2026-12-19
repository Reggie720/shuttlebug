'use strict';
const catalog = window.SHUTTLEBUG_CATALOG.filter(m => m.rightsStatus === 'reviewed');
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pages = ['Home', 'TV', 'Movies', 'Originals', 'My List', 'Settings'];
let page = 'Home', genre = 'All', current = null, opener = null, installPrompt = null, toastTimer, progressTimer = 0;
function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
let list = read('shuttle-list', []), progress = read('shuttle-progress', {});
if (!Array.isArray(list)) list = [];
list = list.filter(id => catalog.some(m => m.id === id));
if (!progress || typeof progress !== 'object' || Array.isArray(progress)) progress = {};
for (const [id, value] of Object.entries(progress)) if (typeof value === 'number') progress[id] = {time:value};
function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
function notify(message) { $('toast').textContent = message; $('toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 4000); }
function playable(m) { return m.sources?.length > 0; }
function requestTitle(){showDialog(`<h2 id="detail-title">Request a movie or TV show</h2><p>Tell Shuttlebug what you want to watch. Requests help guide future licensing; availability is not guaranteed.</p><label for="requestedMovie">Movie or show title</label><input id="requestedMovie" type="text" maxlength="150" placeholder="Enter a title"><p><button class="primary" data-action="send-request">Send request by email</button></p><p class="help">Opens your email app. No payment or account required.</p>`);}
function sendRequest(){const title=$('requestedMovie')?.value.trim();if(!title){notify('Enter a movie or show title first.');return;}location.href='mailto:ahogentertainment@gmail.com?subject='+encodeURIComponent('Shuttlebug title request')+'&body='+encodeURIComponent('I would like to watch: '+title);}
function position(id) { return Number(progress[id]?.time) || 0; }
function toggle(id) { list = list.includes(id) ? list.filter(x => x !== id) : [...list, id]; const stored = write('shuttle-list', list); render(); if ($('saveMovie')) $('saveMovie').textContent = list.includes(id) ? '✓ Remove from My List' : '+ My List'; notify(stored ? (list.includes(id) ? 'Saved to My List' : 'Removed from My List') : 'Storage unavailable. This change lasts until you close the app.'); }
function movieCategory(m) { if(m.type!=='Movies')return null;return m.genre==='Documentary'?'documentary':m.format==='short'?'short':'feature'; }
function badge(m) { if(m.preview)return '44 sec · Scene preview';if(!playable(m))return 'In production';const minutes=Math.max(1,Math.round(m.duration/60));if(m.type==='TV')return (m.episode?'Episode '+m.episode:'Series episode')+' · '+minutes+' min';const label=m.genre==='Documentary'?(m.format==='short'?'Short documentary':'Documentary film'):(m.format==='short'?'Short film':'Feature film');return minutes+' min · '+label; }
function movieSections(items, browse=false) { return [['feature','Full-length Movies'],['documentary','Documentary Films'],['short','Short Films']].map(([category,title])=>{const group=items.filter(m=>movieCategory(m)===category);return group.length?(browse?`<section data-category="${category}"><h2>${title}</h2><div class="browse-grid">${group.map(tile).join('')}</div></section>`:row(title,group)):'';}).join(''); }
function seriesRows(items=catalog.filter(m=>m.type==='TV')) { const order=window.SHUTTLEBUG_CONFIG?.seriesOrder||[]; const rank=name=>order.includes(name)?order.indexOf(name):999; return [...new Set(items.map(m=>m.series))].sort((a,b)=>rank(a)-rank(b)).map(series=>row(series+' · Episodes',items.filter(m=>m.series===series).sort((a,b)=>a.episode-b.episode))).join(''); }
function tile(m) { const p = progress[m.id]; const percent = p?.duration ? Math.min(100, position(m.id)/p.duration*100) : 0; return `<button class="tile" data-title="${esc(m.id)}" aria-label="${esc(m.title)}"><div class="poster">${m.image ? `<img loading="lazy" src="${esc(m.image)}" alt="">` : ''}<span>${esc(m.title)}</span></div><b>${esc(m.title)}</b><div class="tag">${esc(m.genre)} · ${m.year}</div><span class="badge">${esc(badge(m))}</span>${percent ? `<div class="progress" aria-label="${Math.round(percent)}% watched"><span style="width:${percent}%"></span></div>` : ''}</button>`; }
function row(title, items) { return items.length ? `<section><h2>${esc(title)}</h2><div class="strip">${items.map(tile).join('')}</div></section>` : ''; }
function grid(title, items, empty='Nothing here yet.') { return `<section><h1>${esc(title)}</h1><div class="browse-grid">${items.length ? items.map(tile).join('') : `<p class="empty">${esc(empty)}</p>`}</div></section>`; }
function go(p) { if (!pages.includes(p)) p='Home'; if ($('modal').open) $('modal').close(); genre='All'; $('search').value=''; location.hash=encodeURIComponent(p); if(page === p) render(); }
function route() { let p; try { p=decodeURIComponent(location.hash.slice(1)); } catch { p='Home'; } page=pages.includes(p)?p:'Home'; genre='All'; $('search').value=''; render(); window.scrollTo(0,0); }
function render() {
 $('genres').hidden = !['Home','Movies'].includes(page) || !!$('search').value;
 $('genres').innerHTML = ['All',...new Set(catalog.filter(m=>m.type==='Movies').map(m=>m.genre))].map(g=>`<button data-genre="${esc(g)}" aria-pressed="${genre===g}" class="${genre===g?'active':''}">${esc(g)}</button>`).join('');
 const q=$('search').value.trim().toLowerCase(); let out='';
 if(q) { const matches=catalog.filter(m=>(m.title+' '+m.genre+' '+m.description+' '+(m.series||'')).toLowerCase().includes(q)); out=grid(`${matches.length} search result${matches.length===1?'':'s'}`, matches, 'No matches. Try another title or genre.')+`<p><button data-action="request-title">Request a movie or TV show</button></p>`; }
 else if(page==='Home') {
  const featured=catalog.find(m=>m.id===window.SHUTTLEBUG_CONFIG?.featuredId)||catalog[0];
  out=`<div class="hero" style="--hero-image:url('${esc(featured.image)}')"><div class="eyebrow">🐞 SHUTTLEBUG FEATURED</div><h1>${esc(featured.title)}</h1><p>${esc(featured.description)}</p><p><span class="badge">${esc(badge(featured))}</span></p><div class="actions"><button class="primary" data-title="${esc(featured.id)}">▶ Watch Now</button><button data-save="${esc(featured.id)}">${list.includes(featured.id)?'✓':'+'} My List</button></div></div>`;
  out+=`<p><button data-action="request-title">Request a movie or TV show</button></p>`;
  out+=row('Continue Watching',catalog.filter(m=>playable(m)&&position(m.id)>0&&!progress[m.id]?.completed));
  out+=row('Start Here',(window.SHUTTLEBUG_CONFIG?.startHere||[]).map(id=>catalog.find(m=>m.id===id)).filter(Boolean))+row('New on Shuttlebug',catalog.filter(m=>m.collection==='new-2026-12-19').concat(catalog.filter(m=>m.collection==='new-2026-11-17'),catalog.filter(m=>m.collection==='live-action-2026-11-16'),catalog.filter(m=>m.collection==='new-2026-11-16')))+movieSections(catalog.filter(m=>m.type==='Movies'))+row('Longer Episodes',catalog.filter(m=>m.type==='TV'&&m.duration>=1200))+seriesRows(catalog.filter(m=>m.type==='TV'&&m.duration<1200))+row('Shuttlebug Originals',catalog.filter(m=>m.type==='Originals'))+row('My List',catalog.filter(m=>list.includes(m.id)));
 } else if(page==='Movies') { const items=catalog.filter(m=>m.type==='Movies'&&(genre==='All'||m.genre===genre));out='<section><h1>Movies</h1><p class="page-intro">Browse full-length movies, documentary films and short films.</p></section>'+(items.length?movieSections(items,true):'<p class="empty">No titles in this genre.</p>'); } else if(page==='Settings') out=settings();
 else if(page==='TV') out='<section><h1>TV Shows & Series</h1><p class="page-intro">Browse documentaries and animated series by show and episode. Numbering follows each creator’s releases; available episodes are listed below.</p></section>'+seriesRows();
 else out=grid(page,catalog.filter(m=>page==='My List'?list.includes(m.id):m.type===page&&(page!=='Movies'||genre==='All'||m.genre===genre)),page==='My List'?'Save a movie or episode to find it here.':page==='Originals'?'No originals available right now.':'No titles in this genre.');
 $('content').innerHTML=out;
 document.querySelectorAll('nav button').forEach(b=>{ b.classList.toggle('active',b.dataset.page===page); if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current'); });
 document.title=`Shuttlebug — ${page==='TV'?'TV Shows':page}`;
}
function settings() { return `<section><h1>Settings</h1><p class="page-intro">Your watchlist and viewing progress stay on this device.</p><div class="settings-card"><h2>Install Shuttlebug</h2><button class="primary" data-action="install">${matchMedia('(display-mode: standalone)').matches?'App installed':'Add to home screen'}</button><p>Android: open this site in Chrome, then choose Install app or Add to Home screen from the browser menu.</p><p>iPhone or iPad: open in Safari → Share → Add to Home Screen → Open as Web App.</p><p class="help">The app opens to Home. An internet connection is required for movies.</p></div><div class="settings-card"><h2>Watch on television</h2><button data-action="tv" aria-pressed="${document.body.classList.contains('tv-mode')}">${document.body.classList.contains('tv-mode')?'Turn off TV layout':'Turn on TV layout'}</button><p>Open shuttlebug.onrender.com in a compatible TV browser. Use the remote’s arrows and OK button to browse; Back or Escape closes a film.</p><p>Use Cast / AirPlay in a film’s player when your browser offers it, or use your phone’s screen mirroring. HDMI also works.</p><p class="help">TV browsers and casting support vary. Native Roku, Fire TV, Android TV and Apple TV store apps are not included.</p></div><div class="settings-card"><h2>Your data</h2><div class="toolbar"><button data-action="export">Download watchlist backup</button><button data-action="clear">Clear viewing progress</button><button data-action="privacy">Privacy & advertising</button><button data-action="licenses">Film credits & licenses</button></div><p class="help">No account needed. Device storage may be cleared by your browser; backups preserve a readable copy.</p></div><div class="settings-card"><h2>Advertising</h2><p>${adConfigured()?'Optional display advertising is configured. Manage your choice in Privacy & advertising.':window.SHUTTLEBUG_CONFIG?.sponsor?'Shuttlebug has a direct sponsor.':'No paid ads are running yet.'}</p><p>Watching is free. Sponsor and ad placements are always labeled.</p></div></section>`; }
const finallyReadySpots=['/originals/finally-ready-ad-v2.mp4'];
const commercialRotation=[
 {src:finallyReadySpots[0],brand:'Finally Ready'},
 {src:'/originals/Deep_Bumper_10s_Quiet.mp4',brand:'Shuttlebug Music'}
];
if(window.SHUTTLEBUG_CHEERIOO_AD)commercialRotation.push({src:window.SHUTTLEBUG_CHEERIOO_AD,brand:'CheeriOo'});
function scheduledCommercial(spot){return commercialRotation[spot%commercialRotation.length];}
let houseBreak=null;
function stopHouseBreak(){
 const b=houseBreak;if(!b)return;houseBreak=null;clearTimeout(b.timer);
 b.clip.onended=b.clip.onerror=b.clip.ontimeupdate=null;b.clip.pause();b.clip.removeAttribute('src');b.clip.load();b.box.remove();
 b.film.style.display=b.display;if(b.tools)b.tools.hidden=b.toolsHidden;
 if(b.focus?.isConnected)b.focus.focus();
}
function activeVideo(){return document.querySelector('.house-bumper video, .test-ad video')||$('player');}
function showHouseBreak(done=()=>{},preview=false,placement='',spot=0,skipBreak=null){
 const film=$('player');if(!film||houseBreak||document.querySelector('.test-ad'))return false;
 const wasPlaying=!film.paused&&!film.ended;film.pause();
 const finallyReady=finallyReadySpots[spot % finallyReadySpots.length];
 const clips=['/originals/Deep_Bumper_10s_Quiet.mp4','/originals/Deep_Dance_10s.mp4'];if(finallyReady&&!film.dataset.finallyReadyPreRoll)clips.push(finallyReady);
 const index=Math.max(0,Number(read('shuttle-bumper-next',0))||0)%clips.length;if(!placement)write('shuttle-bumper-next',(index+1)%clips.length);
 const scheduled=placement?scheduledCommercial(spot):null;
 const selected=scheduled?scheduled.src:clips[index];
 const isFinallyReady=finallyReadySpots.includes(selected);
 const box=document.createElement('section');box.className='house-bumper';box.setAttribute('aria-label','Shuttlebug commercial break');
 const label=document.createElement('p');label.textContent=scheduled?scheduled.brand.toUpperCase()+' · HOUSE COMMERCIAL':isFinallyReady?'FINALLY READY · SHUTTLEBUG HOUSE COMMERCIAL':'SHUTTLEBUG PROMO · OUR OWN MUSIC · NO PAID AD';
 const clip=document.createElement('video');clip.controls=true;clip.playsInline=true;clip.preload='auto';clip.src=selected;clip.style.width='100%';clip.volume=film.volume;clip.muted=film.muted;
 const skip=document.createElement('button');skip.textContent=placement==='during'?'Continue watching':placement?'Continue to movie':preview?'Return to show':'Finish commercial break';
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent=scheduled?'Playing the '+scheduled.brand+' commercial.':isFinallyReady?'Playing the Finally Ready commercial.':'Playing a short Shuttlebug promo.';
 box.append(label,clip,skip,status);film.insertAdjacentElement('afterend',box);
 const tools=document.querySelector('.player-tools');houseBreak={film,clip,box,tools,display:film.style.display,toolsHidden:tools?.hidden,focus:document.activeElement};film.style.display='none';if(tools)tools.hidden=true;
 const b=houseBreak;const finish=()=>{if(houseBreak!==b)return;stopHouseBreak();done();if(preview&&wasPlaying&&$('player')===film)film.play().catch(()=>{});};
 skip.onclick=skipBreak?()=>{if(houseBreak!==b)return;stopHouseBreak();skipBreak();}:finish;clip.onended=clip.onerror=finish;clip.ontimeupdate=()=>{if(!clip.seeking&&Number.isFinite(clip.duration)&&clip.currentTime>=clip.duration-0.08)finish();};b.timer=setTimeout(finish,30000);skip.focus();
 clip.play().catch(()=>{if(houseBreak===b)status.textContent='Press Play in this promo’s video controls, or return to the show.';});return true;
}
function showDialog(html) { if($('modal').open) { stopHouseBreak(); captureProgress(); if(window.ShuttleAds)window.ShuttleAds.stop(); const previous=$('player'); if(previous){previous.onwaiting=previous.onplaying=previous.onpause=previous.onerror=previous.onended=previous.onloadedmetadata=previous.ontimeupdate=null;previous.pause();previous.removeAttribute('src');previous.load();} $('modal').close(); } opener=document.activeElement; $('details').innerHTML=html; $('modal').showModal(); }
function credit(m) { if(m.preview)return `<p class="help">${esc(m.credit)} · Draft animation and temporary voices.</p><p><a href="${esc(m.download)}" download>Download this scene preview</a></p>`; return `<p class="help">${esc(m.credit)} · <a href="${esc(m.licenseUrl)}" target="_blank" rel="noopener">${esc(m.license)}</a><br><a href="${esc(m.rights)}" target="_blank" rel="noopener">License & attribution terms</a> · <a href="${esc(m.source)}" target="_blank" rel="noopener">Film source and full credits</a><br>${esc(m.changes)}</p>${m.captionCredit?`<p class="help">${esc(m.captionCredit.credit)} · <a href="${esc(m.captionCredit.source)}" target="_blank" rel="noopener">Subtitle source</a> · <a href="${esc(m.captionCredit.licenseUrl)}" target="_blank" rel="noopener">${esc(m.captionCredit.license)}</a><br>${esc(m.captionCredit.changes)}</p>`:""}`; }
function openTitle(id) {
 const m=catalog.find(x=>x.id===id); if(!m)return;
 showDialog(`<h2 id="detail-title">${esc(m.title)}</h2><p>${esc(m.description)}</p>${m.productionNotice?`<p class="production-notice">${esc(m.productionNotice)}</p>`:''}${m.language?`<p class="help">${esc(m.language)}${m.advisory?' · '+esc(m.advisory):''}${m.qualityNote?' · '+esc(m.qualityNote):''}</p>`:''}${playable(m)?`<video id="player" controls playsinline preload="metadata" ${m.cors===false?'':'crossorigin="anonymous"'} x-webkit-airplay="allow" poster="${esc(m.image)}"></video><div class="player-tools"><button data-action="play">▶ Play / Pause</button><button data-seek="-10" aria-label="Rewind 10 seconds">↶ 10s</button><button data-seek="10" aria-label="Forward 10 seconds">10s ↷</button><button data-action="restart">Restart</button><button data-action="fullscreen">Full screen</button><button data-action="cast">Cast / AirPlay</button><label for="quality">Quality</label><select id="quality">${m.sources.map((s,i)=>`<option value="${i}" ${s.label==='480p'?'selected':''}>${esc(s.label)}</option>`).join('')}</select></div><button data-action="preview-bumper">Preview commercial break</button><p id="playStatus" role="status">Choose Play to start${position(id)?' or resume':''}.</p>${m.embeddedCaptions?`<p class="help">${esc(m.embeddedCaptions)}</p>`:m.captions.length?'':'<p class="help">Subtitles are not supplied for this title.</p>'}${credit(m)}`:'<p class="badge">In production · Finished episode not yet available</p>'}<button id="saveMovie" data-save="${esc(id)}">${list.includes(id)?'✓ Remove from My List':'+ My List'}</button>`);
 current=m; const v=$('player'); if(!v)return; if(window.ShuttleAds)window.ShuttleAds.attach(v,m);
 let sourceIndex=Math.max(0,m.sources.findIndex(s=>s.label==='480p')); $('quality').value=sourceIndex;
 m.captions.forEach(c=>{const t=document.createElement('track');t.kind='subtitles';t.srclang=c.lang;t.label=c.label;t.src=c.url;t.default=m.defaultCaptions===c.lang;v.append(t);});
 const watchUrl=new URL(location.href);watchUrl.searchParams.set('watch',id);history.replaceState(null,'',watchUrl);
 let resume=progress[id]?.completed?0:position(id); let tried=new Set();
 function setSource(index,time,autoplay=false) {
  sourceIndex=index; tried.add(index); $('quality').value=index; $('playStatus').textContent='Loading · '+m.sources[index].label; v.src=m.sources[index].url;
  v.onloadedmetadata=()=>{if(Number.isFinite(v.duration)&&v.duration>0)v.currentTime=Math.min(Math.max(0,time),Math.max(0,v.duration-1));if(autoplay)play();};v.load();
 }
 v.onerror=()=>{const next=m.sources.findIndex((_,i)=>!tried.has(i)); if(next>=0){$('playStatus').textContent='Trying another video quality…';setSource(next,position(id));}else{$('playStatus').textContent='This stream could not load. Check your connection or try the official film link below.';}};
 v.onwaiting=()=>{$('playStatus').textContent='Buffering…';};
 v.addEventListener('play',()=>{if($('player')===v)startFinallyReady(v);});
 v.onplaying=()=>{if(startFinallyReady(v))return;$('playStatus').textContent='Playing · '+m.sources[sourceIndex].label;};
 v.onpause=()=>{captureProgress();if($('playStatus'))$('playStatus').textContent='Paused. Your position is saved on this device.';};
 let lastMovieTime=null;
 v.ontimeupdate=()=>{const previous=lastMovieTime;lastMovieTime=v.currentTime;if(Date.now()-progressTimer>3000){captureProgress();progressTimer=Date.now();}maybePlayProgramBreak(v,previous);};
 v.onended=()=>{progress[id]={time:0,duration:v.duration,completed:true};write('shuttle-progress',progress);const finish=()=>{if($('player')!==v)return;const next=catalog.filter(x=>m.series&&x.series===m.series&&x.episode>m.episode&&playable(x)).sort((a,b)=>a.episode-b.episode)[0];$('playStatus').textContent='Finished. Thanks for watching.';if(next){const b=document.createElement('button');b.textContent='Next: '+next.title;b.dataset.title=next.id;$('playStatus').append(document.createElement('br'),b);}};if(v.dataset.houseBreakDone==='true'){finish();return;}v.dataset.houseBreakDone='true';if(window.ShuttleAds)window.ShuttleAds.stop();$('playStatus').textContent='Film and credits finished. Shuttlebug commercial break.';if(!showHouseBreak(finish))finish();};
 $('quality').onchange=()=>{tried=new Set();setSource(Number($('quality').value),v.currentTime,!v.paused);};
 setSource(sourceIndex,resume);
}
function captureProgress() { const v=$('player'); if(v&&current&&Number.isFinite(v.duration)&&v.duration>0&&!v.ended){progress[current.id]={time:v.currentTime,duration:v.duration,completed:false};write('shuttle-progress',progress);} }
function playCommercialSequence(v,first){
 const resume=()=>{if($('player')===v)v.play().catch(()=>{$('playStatus').textContent='Press Play to continue watching.';});};
 let offset=0;
 const next=()=>{
  if($('player')!==v)return false;
  if(offset>=commercialRotation.length){resume();return false;}
  return showHouseBreak(()=>{next();},false,'during',first+offset++,resume);
 };
 return next();
}
function maybePlayProgramBreak(v,previous){
 if(v.paused||v.seeking||v.ended||!Number.isFinite(v.duration)||v.duration<=0||previous===null||new URLSearchParams(location.search).get('ads')==='test')return;
 const now=v.currentTime;
 if(now-previous>Math.max(2,v.playbackRate*2))return;
 const played=Number(v.dataset.finallyReadyBreaks)||0;
 const slot=[.25,.5,.75].findIndex((fraction,i)=>!(played&(1<<i))&&previous<v.duration*fraction&&now>=v.duration*fraction);
 if(slot<0)return;
 const started=playCommercialSequence(v,slot);
 if(started)v.dataset.finallyReadyBreaks=String(played|(1<<slot));
}
function startFinallyReady(v){
 if(v.dataset.finallyReadyPreRoll||new URLSearchParams(location.search).get('ads')==='test')return false;
 const started=showHouseBreak(()=>{if($('player')===v)v.play().catch(()=>{$('playStatus').textContent='Press Play to start the movie.';});},false,'before',0);
 if(started)v.dataset.finallyReadyPreRoll='true';return started;
}
function play() {if(document.querySelector('.house-bumper video, .test-ad video')){const ad=document.querySelector('.house-bumper video, .test-ad video');if(ad.paused)ad.play().catch(()=>{});else ad.pause();return;}const v=$('player');if(!v)return;if(window.ShuttleAds && !window.ShuttleAds.ready(v)){window.ShuttleAds.start(v);return;}if(v.paused&&startFinallyReady(v))return;if(v.paused)v.play().catch(()=>{if($('player')===v&&$('playStatus'))$('playStatus').textContent='Press Play in the video controls. If playback still fails, check your connection.';});else v.pause();}
async function fullScreen(){const v=activeVideo();if(!v)return;try{if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else notify('Use your browser’s full-screen control.');}catch{notify('Full screen is unavailable on this device.');}}
async function cast(){const v=activeVideo();if(!v)return;try{if(v.webkitShowPlaybackTargetPicker)v.webkitShowPlaybackTargetPicker();else if(v.remote?.prompt)await v.remote.prompt();else notify('Use your browser’s Cast menu, screen mirroring, or HDMI.');}catch{notify('No receiver selected. Try the browser’s Cast menu or screen mirroring.');}}
function licenses(){showDialog('<h2 id="detail-title">Film credits & licenses</h2><p>Independent open films, shown with their original credits. Their creators do not endorse Shuttlebug.</p>'+catalog.filter(playable).map(m=>`<div class="license-entry"><h3>${esc(m.title)}</h3>${credit(m)}</div>`).join(''));}
function privacy(){showDialog(`<h2 id="detail-title">Privacy & advertising</h2><p>Shuttlebug saves favorites, viewing progress, TV layout and your advertising choice in this browser. No Shuttlebug account or payment information is collected. Clear site data in your browser to remove everything.</p><p>Films and artwork load from Shuttlebug, Blender, SideWays, Wikimedia Commons and Internet Archive servers, which receive normal connection information such as your IP address. Hosting providers also receive connection information.</p><p>Approved direct sponsors may appear with a labeled link. Optional Google display ads load only after you choose to allow them and the site’s publisher configuration is active. Google may use cookies and device information. See <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">Google’s advertising policy</a>.</p><div class="toolbar"><button data-action="allow-ads">Allow optional ads</button><button data-action="deny-ads">Decline optional ads</button></div><p class="help">Current choice: ${esc(read('shuttle-ads','Not chosen'))}. You can change it here at any time. Declining never blocks viewing.</p>`);}
function adConfigured(){const a=window.SHUTTLEBUG_CONFIG?.adsense;return !!(a?.enabled&&a.consentReady&&/^ca-pub-\d{16}$/.test(a.publisher)&&/^\d+$/.test(a.slot));}
function renderAds(){
 const box=$('advertisement');box.replaceChildren();box.hidden=true;
 const sponsor=window.SHUTTLEBUG_CONFIG?.sponsor;
 if(sponsor&&/^https:\/\//.test(sponsor.url)){box.hidden=false;const label=document.createElement('small');label.textContent='ADVERTISEMENT · SPONSOR';const a=document.createElement('a');a.href=sponsor.url;a.rel='sponsored noopener';a.target='_blank';a.textContent=sponsor.name+' — '+sponsor.message;box.append(label,a);return;}
 if(!adConfigured()||read('shuttle-ads','')!=='allowed')return;
 const a=window.SHUTTLEBUG_CONFIG.adsense;box.hidden=false;const label=document.createElement('small');label.textContent='ADVERTISEMENT';const ins=document.createElement('ins');ins.className='adsbygoogle';ins.style.display='block';ins.dataset.adClient=a.publisher;ins.dataset.adSlot=a.slot;ins.dataset.adFormat='auto';ins.dataset.fullWidthResponsive='true';box.append(label,ins);
 const push=()=>{try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch{box.hidden=true;}};
 if(!$('adsense-script')){const s=document.createElement('script');s.id='adsense-script';s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+a.publisher;s.onload=push;s.onerror=()=>{box.hidden=true;};document.head.append(s);}else push();
}
async function install(){if(installPrompt){await installPrompt.prompt();const choice=await installPrompt.userChoice;installPrompt=null;notify(choice.outcome==='accepted'?'Shuttlebug added to your apps.':'You can install later from the browser menu.');}else{notify(matchMedia('(display-mode: standalone)').matches?'Shuttlebug is already running as an app.':'Use Chrome’s menu → Install app, or Safari’s Share → Add to Home Screen.');}}
const actions={'preview-bumper':()=>showHouseBreak(()=>{},true),'exit-tv':()=>window.close(),'request-title':requestTitle,'send-request':sendRequest,close:()=>$('modal').close(),play,restart:()=>{const v=$('player');if(v){v.currentTime=0;captureProgress();}},fullscreen:fullScreen,cast,licenses,privacy,install,tv:()=>{document.body.classList.toggle('tv-mode');write('shuttle-tv',document.body.classList.contains('tv-mode'));render();},clear:()=>{if(confirm('Clear viewing progress on this device?')){progress={};write('shuttle-progress',progress);render();notify('Viewing progress cleared.');}},export:()=>{const blob=new Blob([JSON.stringify({app:'Shuttlebug',version:1,list,progress},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Shuttlebug-watchlist.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'allow-ads':()=>{write('shuttle-ads','allowed');$('modal').close();renderAds();notify('Advertising choice saved.');},'deny-ads':()=>{write('shuttle-ads','declined');location.reload();}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.page)go(b.dataset.page);else if(b.dataset.title)openTitle(b.dataset.title);else if(b.dataset.save)toggle(b.dataset.save);else if(b.dataset.genre){page='Movies';if(location.hash!=='#Movies')history.replaceState(null,'','#Movies');genre=b.dataset.genre;$('search').value='';render();}else if(b.dataset.seek){const v=$('player');if(v&&Number.isFinite(v.duration))v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+Number(b.dataset.seek)));}else if(b.dataset.action)actions[b.dataset.action]?.();});
$('modal').addEventListener('close',()=>{if($('modal').open)return;stopHouseBreak();captureProgress();if(window.ShuttleAds)window.ShuttleAds.stop();const v=$('player');if(v){v.onwaiting=v.onplaying=v.onpause=v.onerror=v.onended=v.onloadedmetadata=v.ontimeupdate=null;v.pause();v.removeAttribute('src');v.load();}if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});$('details').replaceChildren();current=null;const cleanUrl=new URL(location.href);cleanUrl.searchParams.delete('watch');history.replaceState(null,'',cleanUrl);render();if(opener?.isConnected)opener.focus();});
$('modal').addEventListener('cancel',captureProgress);
$('search').addEventListener('input',render);
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',captureProgress);
document.addEventListener('visibilitychange',()=>{if(document.hidden)captureProgress();});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
window.addEventListener('appinstalled',()=>{installPrompt=null;notify('Shuttlebug installed.');});
function connection(){$('connection').hidden=navigator.onLine;}
window.addEventListener('online',connection);window.addEventListener('offline',connection);
document.addEventListener('keydown',e=>{
 const el=document.activeElement;
 if(['MediaPlayPause','MediaPlay','MediaPause'].includes(e.key)||[415,19,10252].includes(e.keyCode)){e.preventDefault();const v=activeVideo();if(v){if(e.key==='MediaPause'||e.keyCode===19)v.pause();else if((e.key==='MediaPlay'||e.keyCode===415)&&!v.paused){}else play();}return;}
 if(['Escape','GoBack','BrowserBack'].includes(e.key)||[461,10009].includes(e.keyCode)){if($('modal').open){e.preventDefault();$('modal').close();}else if(page!=='Home'){e.preventDefault();go('Home');}else if(window.webOS?.platformBack){e.preventDefault();window.webOS.platformBack();}else if(window.SHUTTLEBUG_TV){e.preventDefault();showDialog('<h2 id="detail-title">Exit Shuttlebug?</h2><button data-action="exit-tv">Exit</button><button data-action="close">Keep watching</button>');}return;}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||['INPUT','VIDEO','SELECT'].includes(el.tagName))return;
 const scope=$('modal').open?$('modal'):document;const items=[...scope.querySelectorAll('button,input,select,a[href],video')].filter(x=>x.getClientRects().length&&!x.disabled);const r=el.getBoundingClientRect(),dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,dy=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;let best,score=Infinity;
 for(const x of items){if(x===el)continue;const b=x.getBoundingClientRect(),xx=b.x+b.width/2-r.x-r.width/2,yy=b.y+b.height/2-r.y-r.height/2,forward=xx*dx+yy*dy;if(forward<=5)continue;const cost=forward+3*Math.abs(xx*dy+yy*dx);if(cost<score){best=x;score=cost;}}
 if(!items.includes(el))best=items[0];if(best){e.preventDefault();best.focus();best.scrollIntoView({block:'nearest',inline:'nearest'});}
});
document.body.classList.toggle('tv-mode',window.SHUTTLEBUG_TV===true || /Web0S|webOS|NetCast/i.test(navigator.userAgent) || read('shuttle-tv',false)===true);
if('scrollRestoration' in history)history.scrollRestoration='manual';
route();connection();renderAds();
const requestedTitle=new URLSearchParams(location.search).get('watch');if(requestedTitle&&catalog.some(m=>m.id===requestedTitle))openTitle(requestedTitle);
if(location.protocol==='https:' && !window.SHUTTLEBUG_TV && 'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>notify('App installation is temporarily unavailable. Streaming still works online.'));
