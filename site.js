const tracks=[
 {id:'daily',title:'平日快乐',city:'南京 10.26',duration:'4:40',file:'media/daily-mobile.mp4',poster:'photos/hero.jpg',save:'平日快乐-南京现场.mp4'},
 {id:'rain',title:'雨天',city:'广州 11.29',duration:'3:54',file:'media/rain.mp4',poster:'photos/rain.jpg',save:'雨天-广州现场.mp4'},
 {id:'meet',title:'遇见',city:'北京 6.15',duration:'3:33',file:'media/meet.mp4',poster:'photos/meet.jpg',save:'遇见-北京2025.mp4'},
 {id:'moment',title:'The Moment',city:'香港红磡',duration:'5:51',file:'media/the-moment.mp4',poster:'photos/moment.jpg',save:'The-Moment-香港红磡.mp4'}
];
const $=s=>document.querySelector(s), status=$('#video-status'), dl=$('#download'), screen=$('.screen'), panel=$('#lyric-panel'), sposter=$('#screen-poster');
const FAST_HOST='https://daily-happiness.traesite.cn';
const BASE=location.hostname.endsWith('github.io')?FAST_HOST:'';
const fileUrl=f=>BASE+'/'+f;
let video=$('#player'), current=tracks[0], lyrics={}, version=0, fellBack=false, retried=false, watchdog=0;

function srcNow(){return fellBack?current.file:fileUrl(current.file);}
function clearStatus(){clearTimeout(watchdog);status.textContent='';}

function rebuildPlayer(url,autoplay){
  const fresh=video.cloneNode(false);
  video.replaceWith(fresh); video=fresh; bindVideo(video);
  video.src=url; video.load();
  if(autoplay){const p=video.play();if(p&&p.catch)p.catch(()=>{});}
}

function play(url,autoplay){
  clearTimeout(watchdog);
  if(video.getAttribute('src')!==url){video.src=url;video.load();}
  if(autoplay){const p=video.play();if(p&&p.catch)p.catch(()=>{});}
}

function bindVideo(el){
  el.addEventListener('timeupdate',updateLyric);
  el.addEventListener('playing',()=>{clearStatus();retried=false;screen.classList.add('playing');});
  el.addEventListener('waiting',()=>{
    status.textContent='缓冲中…';
    clearTimeout(watchdog);
    watchdog=setTimeout(()=>{
      if(!video.paused&&video.readyState>=3){clearStatus();return;}
      if(!retried){retried=true;status.textContent='正在重连…';play(srcNow(),true);}
      else{status.textContent='正在换播放器…';rebuildPlayer(srcNow(),true);setTimeout(()=>{if(!video.paused)clearStatus();},1500);}
    },8000);
  });
  el.addEventListener('error',()=>{
    if(!el.getAttribute('src'))return;
    if(BASE&&!fellBack){fellBack=true;status.textContent='';play(current.file,true);return;}
    status.textContent='视频加载失败，点击曲目重新播放';
  });
}

function renderTracks(){
  const root=$('#tracks'); root.replaceChildren();
  for(const t of tracks){
    const b=document.createElement('button');
    b.className='track'+(t.id===current.id?' active':'');
    b.setAttribute('aria-pressed',String(t.id===current.id));
    const cover=document.createElement('span'); cover.className='cover';
    const im=document.createElement('img'); im.src=t.poster; im.alt=''; im.loading='lazy';
    const time=document.createElement('span'); time.className='time'; time.textContent=t.duration;
    cover.append(im,time);
    const info=document.createElement('span'); info.className='info';
    const name=document.createElement('b'); name.textContent=t.title;
    const city=document.createElement('span'); city.className='chip'; city.textContent=t.city;
    info.append(name,city); b.append(cover,info);
    b.addEventListener('click',()=>{selectTrack(t,true);screen.scrollIntoView({behavior:'smooth',block:'center'});});
    root.append(b);
  }
}

function loadSource(autoplay){
  ++version; fellBack=false; retried=false;
  video.pause(); status.textContent='';
  video.poster=current.poster;
  video.src=srcNow();
  video.load();
  if(autoplay){const p=video.play();if(p&&p.catch)p.catch(()=>{status.textContent='点击播放按钮开始';});}
}

function selectTrack(t,autoplay=false){
  current=t;
  sposter.src=t.poster; screen.classList.remove('playing');
  $('#song-title').textContent=t.title;
  $('#song-city').textContent=t.city;
  dl.href=fileUrl(t.file); dl.setAttribute('download',t.save);
  const rows=lyrics[t.id]||[];
  panel.classList.toggle('hide',rows.length===0);
  $('#lyric-line').textContent=rows.length?'点击播放':'';
  $('#lyric-next').textContent='';
  renderTracks();
  loadSource(autoplay);
}

function updateLyric(){
  const rows=lyrics[current.id]||[];
  if(!rows.length)return;
  const t=video.currentTime;
  const i=rows.findIndex(r=>t>=r[0]&&t<r[1]);
  $('#lyric-line').textContent=i>=0?rows[i][2]:'♪';
  const n=i>=0?rows[i+1]:rows.find(r=>r[0]>t);
  $('#lyric-next').textContent=n?n[2]:'';
}

bindVideo(video);
fetch('lyrics.json').then(r=>r.json()).then(d=>{
  lyrics=d;
  const rows=lyrics[current.id]||[];
  panel.classList.toggle('hide',rows.length===0);
  if(rows.length&&!video.currentTime)$('#lyric-line').textContent='点击播放';
  updateLyric();
}).catch(()=>{});

for(const p of document.querySelectorAll('[data-photo]')){
  p.addEventListener('click',()=>{
    const src=p.dataset.photo;
    $('#photo-large').src=src;
    const save=$('#save-photo'); save.href=src; save.setAttribute('download',src.split('/').pop());
    $('#lightbox').showModal();
  });
}
$('#close-photo').onclick=()=>$('#lightbox').close();
$('#lightbox').addEventListener('click',e=>{if(e.target===$('#lightbox'))$('#lightbox').close();});

selectTrack(tracks[0],false);
