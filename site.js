const tracks=[
 {id:'daily',title:'平日快乐',city:'南京 10.26',duration:'4:40',file:'media/daily-mobile.mp4',poster:'photos/hero.jpg',save:'平日快乐-南京现场.mp4',lyrics:true},
 {id:'rain',title:'雨天',city:'广州 11.29',duration:'3:54',file:'media/rain.mp4',poster:'photos/rain.jpg',save:'雨天-广州现场.mp4'},
 {id:'moment',title:'The Moment',city:'香港红磡',duration:'5:51',file:'media/the-moment.mp4',poster:'photos/moment.jpg',save:'The-Moment-香港红磡.mp4'},
 {id:'meet',title:'遇见',city:'香港',duration:'3:07',file:'media/meet.mp4',poster:'photos/meet.jpg',save:'遇见-香港.mp4'}
];
const $=s=>document.querySelector(s), video=$('#player'), status=$('#video-status'), dl=$('#download');
const FAST_HOST='https://daily-happiness.traesite.cn';
const BASE=location.hostname.endsWith('github.io')?FAST_HOST:'';
const fileUrl=f=>BASE+'/'+f;
let current=tracks[0], rows=[], version=0, fellBack=false;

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
    b.addEventListener('click',()=>{selectTrack(t);document.querySelector('.screen').scrollIntoView({behavior:'smooth',block:'center'});});
    root.append(b);
  }
}

function loadSource(){
  const id=++version; fellBack=false;
  video.pause(); video.removeAttribute('src'); video.poster=current.poster; video.load();
  status.textContent='';
  video.src=fileUrl(current.file); video.load();
  video.addEventListener('loadedmetadata',()=>{if(id===version)status.textContent='';},{once:true});
}

function selectTrack(t){
  current=t;
  $('#song-title').textContent=t.title;
  $('#song-city').textContent=t.city;
  dl.href=fileUrl(t.file); dl.setAttribute('download',t.save);
  $('#lyric-line').textContent=t.lyrics?'点击播放':'';
  $('#lyric-next').textContent='';
  renderTracks(); loadSource();
}

function updateLyric(){
  if(!current.lyrics||!rows.length)return;
  const t=video.currentTime;
  const i=rows.findIndex(r=>t>=r[0]&&t<r[1]);
  $('#lyric-line').textContent=i>=0?rows[i][2]:'♪';
  const n=i>=0?rows[i+1]:rows.find(r=>r[0]>t);
  $('#lyric-next').textContent=n?n[2]:'';
}

video.addEventListener('timeupdate',updateLyric);
video.addEventListener('playing',()=>{status.textContent='';});
video.addEventListener('waiting',()=>{status.textContent='缓冲中…';});
video.addEventListener('error',()=>{
  if(!video.getAttribute('src'))return;
  if(BASE&&!fellBack){fellBack=true;status.textContent='';video.src=current.file;video.load();return;}
  status.textContent='视频加载失败，请检查网络后重试。';
});

fetch('lyrics.json').then(r=>r.json()).then(d=>{rows=d;updateLyric();}).catch(()=>{});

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

selectTrack(tracks[0]);
