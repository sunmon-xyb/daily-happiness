const tracks=[
 {id:'daily',title:'平日快乐',city:'南京 10.26',duration:'4:40',file:'media/daily-mobile.mp4',poster:'photos/hero.jpg',save:'平日快乐-南京现场.mp4',lyrics:true},
 {id:'rain',title:'雨天',city:'广州 11.29',duration:'3:54',file:'media/rain.mp4',poster:'photos/rain.jpg',save:'雨天-广州现场.mp4',
  lines:['站在十字路的交点 该怎么走','我却只剩回头','除了你给的伞 我再也没有','别的借口 去拥有你的什么','你能体谅 我有雨天','偶尔胆怯 你都了解','谁能体谅 我的雨天','所以情愿 回你身边']},
 {id:'meet',title:'遇见',city:'香港',duration:'3:07',file:'media/meet.mp4',poster:'photos/meet.jpg',save:'遇见-香港.mp4',
  lines:['听见 冬天的离开','我在某年某月醒过来','我想 我等 我期待','未来却不能因此安排','我遇见谁 会有怎样的对白','我等的人 他在多远的未来','我听见风 来自地铁和人海','我排着队 拿着爱的号码牌']},
 {id:'moment',title:'The Moment',city:'香港红磡',duration:'5:51',file:'media/the-moment.mp4',poster:'photos/moment.jpg',save:'The-Moment-香港红磡.mp4',
  lines:['这一刻 突然觉得好熟悉','像昨天 今天同时在放映','我这句语气 原来好像你','不就是我们爱过的证据','差一点 骗了自己骗了你','爱与被爱不一定成正比','我知道被疼是一种疼惜','但我无法完全交出自己']}
];
const $=s=>document.querySelector(s), status=$('#video-status'), dl=$('#download'), screen=$('.screen');
const FAST_HOST='https://daily-happiness.traesite.cn';
const BASE=location.hostname.endsWith('github.io')?FAST_HOST:'';
const fileUrl=f=>BASE+'/'+f;
let video=$('#player'), current=tracks[0], rows=[], version=0, fellBack=false, retried=false, watchdog=0;

function srcNow(){return fellBack?current.file:fileUrl(current.file);}

function clearStatus(){clearTimeout(watchdog);status.textContent='';}

function rebuildPlayer(url,autoplay){
  const fresh=video.cloneNode(false);
  video.replaceWith(fresh);
  video=fresh;
  bindVideo(video);
  video.src=url; video.load();
  if(autoplay){const p=video.play();if(p&&p.catch)p.catch(()=>{});}
}

function play(url,autoplay){
  clearTimeout(watchdog);
  if(video.getAttribute('src')!==url){
    video.src=url; video.load();
  }
  if(autoplay){const p=video.play();if(p&&p.catch)p.catch(()=>{});}
}

function bindVideo(el){
  el.addEventListener('timeupdate',updateLyric);
  el.addEventListener('playing',()=>{clearStatus();retried=false;});
  el.addEventListener('waiting',()=>{
    status.textContent='缓冲中…';
    clearTimeout(watchdog);
    watchdog=setTimeout(()=>{
      if(!video.paused&&video.readyState>=3){clearStatus();return;}
      if(!retried){
        retried=true;status.textContent='正在重连…';
        play(srcNow(),true);
      }else{
        status.textContent='正在换播放器…';
        rebuildPlayer(srcNow(),true);
        setTimeout(()=>{if(!video.paused)clearStatus();},1500);
      }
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
    b.addEventListener('click',()=>{
      selectTrack(t,true);
      screen.scrollIntoView({behavior:'smooth',block:'center'});
    });
    root.append(b);
  }
}

function loadSource(autoplay){
  ++version; fellBack=false; retried=false;
  video.pause();
  status.textContent='';
  video.poster=current.poster;
  video.src=srcNow();
  video.load();
  if(autoplay){const p=video.play();if(p&&p.catch)p.catch(()=>{status.textContent='点击播放按钮开始';});}
}

function renderLyricLines(t){
  const box=$('#lyric-lines'); box.replaceChildren();
  if(!t.lines||!t.lines.length)return;
  for(const line of t.lines){
    const p=document.createElement('p'); p.textContent=line; box.append(p);
  }
}

function selectTrack(t,autoplay=false){
  current=t;
  $('#song-title').textContent=t.title;
  $('#song-city').textContent=t.city;
  dl.href=fileUrl(t.file); dl.setAttribute('download',t.save);
  $('#lyric-line').textContent=t.lyrics?'点击播放':'';
  $('#lyric-next').textContent='';
  renderLyricLines(t);
  renderTracks();
  loadSource(autoplay);
}

function updateLyric(){
  if(!current.lyrics||!rows.length)return;
  const t=video.currentTime;
  const i=rows.findIndex(r=>t>=r[0]&&t<r[1]);
  $('#lyric-line').textContent=i>=0?rows[i][2]:'♪';
  const n=i>=0?rows[i+1]:rows.find(r=>r[0]>t);
  $('#lyric-next').textContent=n?n[2]:'';
}

bindVideo(video);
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

selectTrack(tracks[0],false);
