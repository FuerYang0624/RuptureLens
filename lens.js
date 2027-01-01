'use strict';
(function () {
  const bar = document.querySelector('.toc');
  if (bar && !bar.closest('.book')) {
    const links = Array.from(bar.querySelectorAll('a'));
    const chapters = links.map(a=>document.getElementById(a.hash.slice(1)));
    const sync = () => {
      let i=0;
      for (let j=0; j<chapters.length; j++) {
        if (chapters[j].getBoundingClientRect().top <= 120) i=j;
      }
      if (window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 3) i=links.length-1;
      if (!links[i].hasAttribute('aria-current')) {
        links.forEach(a=>a.removeAttribute('aria-current'));
        links[i].setAttribute('aria-current','location');
        const x=links[i].offsetLeft, w=links[i].offsetWidth;
        if (x<bar.scrollLeft || x+w>bar.scrollLeft+bar.clientWidth) bar.scrollLeft=Math.max(0,x-24);
      }
    };
    window.addEventListener('scroll',sync,{passive:true});
    window.addEventListener('resize',sync);
    window.addEventListener('load',sync);
    sync();
  }
  const dialog=document.querySelector('dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const big=dialog.querySelector('img'), view=dialog.querySelector('.viewport');
  const zoom=dialog.querySelector('[data-zoom]');
  const reset=()=>{ dialog.classList.remove('zoom'); zoom.textContent='原图'; view.scrollTo(0,0); };
  let revision=0;
  const display=url=>{
    const request=++revision;
    zoom.disabled=true;
    zoom.textContent='加载中';
    view.setAttribute('aria-busy','true');
    const finish=ready=>{
      if(request!==revision||!dialog.open)return;
      zoom.disabled=false;
      zoom.textContent=ready?'原图':'重试';
      view.removeAttribute('aria-busy');
    };
    big.onload=()=>requestAnimationFrame(()=>finish(big.complete&&big.naturalWidth>0));
    big.onerror=()=>finish(false);
    big.src=url;
  };
  const enlarge=(x,y)=>{
    if(zoom.disabled)return;
    if (dialog.classList.contains('zoom')) {reset();return;}
    const p=big.getBoundingClientRect();
    if (!big.naturalWidth || !big.naturalHeight || p.width===0 || p.height===0) return;
    const ratio=Math.min(p.width/big.naturalWidth,p.height/big.naturalHeight);
    const w=big.naturalWidth*ratio,h=big.naturalHeight*ratio;
    const clamp=v=>Math.max(0,Math.min(1,v));
    const cx=clamp((x-p.left-(p.width-w)/2)/w),cy=clamp((y-p.top-(p.height-h)/2)/h);
    dialog.classList.add('zoom'); zoom.textContent='适配';
    view.scrollTo(big.clientWidth*cx-view.clientWidth/2,big.clientHeight*cy-view.clientHeight/2);
  };
  const plateBar=dialog.querySelector('.plate-nav');
  let album=[],at=-1,swipe=null;
  const focusedImage=a=>{
    const img=a.querySelector('img')||a.closest('figure')?.querySelector('img');
    return img?.alt||a.getAttribute('aria-label')||'图件';
  };
  const present=(a,init=false)=>{
    const title=focusedImage(a);
    big.alt=title;
    dialog.querySelector('h2').textContent=title;
    if(plateBar){
      const quake=dialog.querySelector('[data-quake]');
      const place=document.querySelector('.eventheader h1')?.textContent?.trim();
      const atLocal=document.querySelector('.eventheader time')?.textContent?.trim()?.slice(0,10);
      if(quake){
        quake.hidden=!place;
        quake.textContent=place?[place,atLocal].filter(Boolean).join('　·　'):'';
        quake.title=quake.textContent;
      }
      plateBar.hidden=album.length<2;
      dialog.classList.toggle('in-album', !plateBar.hidden);
      if(!plateBar.hidden){
        const holder=a.closest('figure');
        const pdf=holder.querySelector('a[href$=".pdf"]');
        const pdfDownload=plateBar.querySelector('[data-print]');
        pdfDownload.hidden=!pdf;
        if(pdf){
          pdfDownload.href=pdf.href;
          pdfDownload.setAttribute('aria-label','下载 '+title+' PDF');
        }else pdfDownload.removeAttribute('href');
        const png=plateBar.querySelector('[data-raster]');
        png.href=a.href;png.setAttribute('aria-label','下载 '+title+' PNG');
        plateBar.querySelector('[data-place]').textContent=[at+1,album.length].join(' / ');
        plateBar.querySelector('[data-note]').textContent=holder.querySelector('figcaption > span')?.textContent||'';
      }
    }
    if(init){
      dialog.showModal();
      dialog.querySelector('[data-close]').focus({preventScroll:true});
    }
    reset();display(a.href);
  };
  const turn=delta=>{
    if(!dialog.open||album.length<2)return;
    at=(at+delta+album.length)%album.length;
    present(album[at]);
  };
  if(plateBar){
    plateBar.querySelector('[data-before]').addEventListener('click',()=>turn(-1));
    plateBar.querySelector('[data-after]').addEventListener('click',()=>turn(1));
    document.addEventListener('keydown',e=>{
      if(!dialog.open||e.shiftKey||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||plateBar.hidden||dialog.classList.contains('zoom'))return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        if(!e.repeat)turn(e.key==='ArrowRight'?1:-1);
      }
    });
    view.addEventListener('touchstart',e=>{
      swipe=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;
    },{passive:true});
    view.addEventListener('touchcancel',()=>{swipe=null;},{passive:true});
    view.addEventListener('touchend',e=>{
      const start=swipe;swipe=null;
      if(!start||plateBar.hidden||e.touches.length||!e.changedTouches.length||dialog.classList.contains('zoom'))return;
      const finger=e.changedTouches[0],dx=finger.clientX-start[0],dy=finger.clientY-start[1];
      if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.9)turn(dx<0?1:-1);
    },{passive:true});
  }
  for (const a of document.querySelectorAll('a.pic, a[data-view-image]')) a.addEventListener('click',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    const collection=a.closest('.gallery60');
    album=collection?[...collection.querySelectorAll('figure a.pic')]:[];
    at=album.indexOf(a);
    present(a,true);
    document.documentElement.style.overflow='hidden';
  });
  dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if (e.target===dialog && !dialog.querySelector('.tools').contains(e.target)) dialog.close();
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    revision++;
    big.onload=big.onerror=null;album=[];at=-1;swipe=null;
    dialog.classList.remove('in-album');
    if(plateBar){plateBar.hidden=true;for(const link of plateBar.querySelectorAll('a'))link.removeAttribute('href');}
    document.documentElement.style.overflow='';big.removeAttribute('src');
    view.removeAttribute('aria-busy');
  });
  big.addEventListener('click',e=>enlarge(e.clientX,e.clientY));
  zoom.addEventListener('click',()=>{
    if(!big.naturalWidth){display(big.src);return;}
    const box=big.getBoundingClientRect();enlarge(box.left+box.width/2,box.top+box.height/2);
  });
})();


'use strict';
(() => {
  const rgb=['fffdfa','fce2c2','f9b577','e97849','c9352d','791429'].map(s=>s.match(/../g).map(x=>parseInt(x,16)));
  function color(v) {
    const z=Math.min(5,Math.max(0,v*5)),k=Math.min(4,Math.floor(z)),f=z-k;
    return 'rgb('+rgb[k].map((n,i)=>Math.round(n*(1-f)+f*rgb[k+1][i])).join(',')+')';
  }
  function fraction(u) {
    if(u<=0) return 0;
    if(u<=1) return .5*u*u;
    if(u<2) return 1-.5*(2-u)*(2-u);
    return 1;
  }
  for (const holder of document.querySelectorAll('[data-run]')) {
    const data=JSON.parse(holder.dataset.run);
    const front=holder.querySelector('input'),clock=holder.querySelector('output');
    const buttons=[...holder.querySelectorAll('[data-instant]')];
    const repainters=[];
    for(const [ii,box] of [...holder.querySelectorAll('.slipchart')].entries()){
      const labels=box.querySelector('.localread'), total=box.querySelector('.progress-number');
      const m=data.models[ii], cells=m.cells, rects=[];
      let selected=0, when=0;
      const svg=box.querySelector('svg');
      const add=(label,attrs,name)=>{
        const el=document.createElementNS('http://www.w3.org/2000/svg',label);
        Object.keys(attrs).forEach(k=>el.setAttribute(k,String(attrs[k])));
        if(name!==undefined)el.textContent=name;
        svg.appendChild(el);return el;
      };
      const w=302/m.nx,h=108/m.nz;
      const read=()=>{
        const [arrival,slip,weight,depth,strike,dip]=cells[selected];
        const here=fraction((when-arrival)/m.half)*slip;
        labels.textContent='格点 '+(selected+1)+'　深度 '+depth.toFixed(1)+' km　走向 '+strike.toFixed(1)+'°　倾角 '+dip.toFixed(1)+'°\n累计滑移 '+here.toFixed(2)+' m　/　最终 '+slip.toFixed(2)+' m';
      };
      cells.forEach((cell,i)=>{
        if(cell[1]>cells[selected][1])selected=i;
        const col=i%m.nx,row=Math.floor(i/m.nx);
        const rect=add('rect',{x:36+col*w,y:8+row*h,width:w,height:h,fill:'white',stroke:'#a09b94','stroke-width':.22,'data-idx':i});
        rects.push(rect);
        const select=()=>{rects[selected].classList.remove('pick');selected=i;rect.classList.add('pick');read();};
        rect.addEventListener('pointerenter',select);
        rect.addEventListener('click',select);
      });
      rects[selected].classList.add('pick');
      for(let i=0;i<3;i++){
        const pos=8+i*54;
        add('text',{x:32,y:pos+3.6,'text-anchor':'end','font-size':'10.5',fill:'#384a5c'},(m.top+(m.bottom-m.top)*i/2).toFixed(2));
        add('text',{x:36+i*151,y:132,'text-anchor':'middle','font-size':'10.5',fill:'#384a5c'},String((i-1)*m.length/2));
      }
      add('text',{x:188,y:151,'text-anchor':'middle','font-size':'11',fill:'#384a5c'},'基准走向距离 (km)');
      const all=cells.reduce((s,r)=>s+r[2],0);
      repainters.push(t=>{
        when=t;
        let mass=0;
        cells.forEach((c,i)=>{
          const part=fraction((t-c[0])/m.half);
          mass+=c[2]*part;
          rects[i].setAttribute('fill',color(c[1]*part/data.max));
        });
        total.textContent=(100*mass/all).toFixed(1)+'%';
        read();
      });
    }
    const paint=()=>{
      const t=Number(front.value);
      clock.textContent=t.toFixed(2)+' s';
      front.setAttribute('aria-valuetext',t.toFixed(2)+' 秒');
      repainters.forEach(fn=>fn(t));
      for(const b of buttons)b.setAttribute('aria-pressed',String(Number(b.dataset.instant)===t));
    };
    for(const b of buttons)b.addEventListener('click',()=>{front.value=b.dataset.instant;paint();});
    front.addEventListener('input',paint);paint();holder.hidden=false;
  }
})();

'use strict';
(() => {
  const book=document.querySelector('.book');
  if (!book)return;
  const toc=book.querySelector('.toc'),tabs=Array.from(toc.querySelectorAll('a'));
  const parts=tabs.map(a=>document.getElementById(a.hash.slice(1)));
  if(!parts.length||parts.some(p=>!p))return;
  let selected=-1;
  const show=(scroll=false)=>{
    const key=location.hash.slice(1);
    const anchor=key&&document.getElementById(key);
    const found=parts.findIndex(p=>p.id===key||(anchor&&p.contains(anchor)));
    const i=found<0&&key==='top'&&selected>=0?selected:Math.max(0,found);
    selected=i;
    for(let n=0;n<parts.length;n++){
      if(n===i){tabs[n].setAttribute('aria-current','location');parts[n].classList.add('active');}
      else{tabs[n].removeAttribute('aria-current');parts[n].classList.remove('active');}
    }
    const x=tabs[i].offsetLeft,w=tabs[i].offsetWidth;
    if (x<toc.scrollLeft||x+w>toc.scrollLeft+toc.clientWidth)toc.scrollLeft=Math.max(0,x-26);
    if(scroll&&key&&key===parts[i].id)book.scrollIntoView({behavior:'instant',block:'start'});
    else if(scroll&&anchor&&parts[i].contains(anchor)){
      for(let p=anchor.parentElement;p&&p!==book;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
      const pad=10;
      const top=window.scrollY+anchor.getBoundingClientRect().top-pad;
      window.scrollTo({top,behavior:'instant'});
    }
  };
  parts.forEach((part,i)=>{
    const footer=document.createElement('nav');footer.className='next-links';footer.setAttribute('aria-label','相邻章节');
    for(const delta of [-1,1]){
      const a=tabs[i+delta];if(!a)continue;
      const more=document.createElement('a');more.href=a.hash;
      more.textContent=delta<0?'←  '+a.textContent:a.textContent+'  →';
      more.className=delta<0?'prev':'next';footer.appendChild(more);
    }
    const up=document.createElement('a');
    up.className='up77';up.href=tabs[i].hash;up.textContent='返回章节 ↑';
    const end=footer.querySelector('.next');footer.insertBefore(up,end);
    part.appendChild(footer);
  });
  book.classList.add('enhanced');
  show(false);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a||!a.hash||a.origin!==location.origin||a.pathname!==location.pathname||a.target==='_blank'||(a.getAttribute('href').charAt(0)!=='#'&&a.search!==location.search)||!tabs.some(t=>t.hash===a.hash)||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(location.hash!==a.hash) history.pushState({},'',a.hash);
    show(true);tabs[selected].focus({preventScroll:true});
  });
  toc.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const from=tabs.indexOf(e.target);
    if(from<0)return;
    const move=({ArrowLeft:-1,ArrowRight:1,Home:-from,End:tabs.length-1-from})[e.key];
    if(typeof move!=='number')return;
    e.preventDefault();
    const idx=(from+move+tabs.length)%tabs.length;
    tabs[idx].click();
  });
  window.addEventListener('hashchange',()=>show(true));
  window.addEventListener('popstate',()=>show(false));
  if(location.hash&&parts.some(p=>p.contains(document.getElementById(location.hash.slice(1)))))requestAnimationFrame(()=>show(true));
  let closed=[];
  window.addEventListener('beforeprint',()=>{closed=Array.from(document.querySelectorAll('details:not([open])'));closed.forEach(d=>d.open=true);});
  window.addEventListener('afterprint',()=>{closed.forEach(d=>d.open=false);closed=[];});
})();


(() => {
  if(!('ResizeObserver' in window))return;
  for(const el of document.querySelectorAll('.scroll')){
    const tip=document.createElement('span');
    tip.textContent='左右滑动查看完整表格  ↔';tip.className='scroll-hint';tip.hidden=true;el.after(tip);
    const update=()=>{const visible=el.clientWidth>0&&el.scrollWidth-el.clientWidth>3;tip.hidden=!visible;el.classList.toggle('overflowing',visible);};
    new ResizeObserver(update).observe(el);update();
  }
})();

'use strict';
(() => {
  for (const pane of document.querySelectorAll('[data-radar]')){
    const buttons=[...pane.querySelectorAll('[data-cover]')];
    const shapes=[...pane.querySelectorAll('[data-footprint]')];
    const label=pane.querySelector('[data-coverage-name]');
    const choice=pane.querySelector('[data-scenepick]');
    if(choice){
      choice.parentElement.hidden=false;
      choice.addEventListener('change',()=>buttons.find(b=>b.dataset.cover===choice.value)?.click());
    }
    for(const button of buttons){
      button.addEventListener('click',()=>{
        if(choice)choice.value=button.dataset.cover;
        for(const node of buttons)node.setAttribute('aria-pressed',String(button===node));
        for(const shape of shapes){
          const active=shape.dataset.footprint===button.dataset.cover;
          shape.classList.toggle('off',!active);
          if(active)label.textContent=shape.dataset.label;
        }
        const frame=pane.querySelector('figure'), margin=(document.querySelector('.event-toc')||document.querySelector('.toc'))?.getBoundingClientRect().height||0;
        if(frame.getBoundingClientRect().top<margin)window.scrollTo({top:window.scrollY+frame.getBoundingClientRect().top-margin-12,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      });
    }
  }
})();


'use strict';
(() => {
  const root = document.getElementById('wv');
  if (!root) return;
  const get = id => document.getElementById('wv-' + id);
  const phases = {W:'W 相', P:'远震 P 波', regional:'区域波形'};
  const series = {
    obs:  {col:2, color:'#20353b', width:1.58, title:'观测'},
    fit:  {col:3, color:'#c34b25', width:1.65, title:'全台拟合'},
    held: {col:4, color:'#00796d', width:1.77, title:'方位留出预测', dash:'6 3'}
  };
  const field=get('find'), phase=get('phase'), order=get('order'), channel=get('channel');
  const slider=get('sample'), figure=get('figure'), checks=Array.from(root.querySelectorAll('input[data-line]'));
  const eventId=root.dataset.event, en='http://www.w3.org/2000/svg';
  const fmt=(z,d=1)=>Number(z).toFixed(d).replace(/^-0\.0+$/,v=>v.slice(1)).replace(/^-/, '−');
  const freq=x=>String(Number((Number(x)*1000).toFixed(4)));
  const create=(tag,props={},txt=null)=>{
    const x=document.createElementNS(en,tag);
    for(const [n,v]of Object.entries(props))x.setAttribute(n,String(v));
    if(txt!==null)x.textContent=String(txt);
    return x;
  };
  function save(file,value,type){
    const href=URL.createObjectURL(new Blob([value],{type}));
    const a=document.createElement('a');
    a.href=href;a.download=file;
    document.body.append(a);a.click();a.remove();
    window.setTimeout(()=>URL.revokeObjectURL(href),60000);
  }
  function initial(){
    const index=new Map();
    const rows=JSON.parse(get('meta').content.textContent).map((m,i)=>{
      const item={key:m.window+'='+m.channel,i,m,points:[],lines:[]};
      index.set(item.key,item);
      return item;
    });
    const lines=get('raw').content.textContent.trim().split(/\r?\n/);
    const heading=lines.shift();
    for(const line of lines){
      const [ident,mode,...values]=line.split(',');
      const r=index.get(mode+'='+ident);
      const nums=values.map(Number);
      if(!r||nums.length!==5||!nums.every(Number.isFinite))throw new Error('wave data');
      r.points.push(nums);r.lines.push(line);
    }
    if(rows.some(r=>r.points.length!==Number(r.m.sample_count)))throw new Error('sample count');
    const ranked=rows.slice().sort((a,b)=>a.m.held_vr_pct-b.m.held_vr_pct);
    const preferred=ranked[Math.floor((ranked.length-1)/2)];
    let visible=[],item=null,pos=0,svg=null,pointer=null,geom=null,idleWidth=null;
    const selected=()=>checks.filter(el=>el.checked).map(el=>el.dataset.line);
    const baseName=()=>eventId+'-'+item.m.channel+'-'+item.m.window;
    const icon=(s,x,y,label,size=12,color='#415e5d',anchor='middle')=>s.append(create('text',{x,y,'font-size':size,fill:color,'text-anchor':anchor},label));
    const stroke=(s,x1,y1,x2,y2,color,weight=1,dash='none')=>s.append(create('line',{x1,y1,x2,y2,stroke:color,'stroke-width':weight,'stroke-dasharray':dash}));
    function current(i){
      if(!item||!pointer||!geom)return;
      i=Math.min(Math.max(0,Math.round(i)),item.points.length-1);
      const r=item.points[i];
      const x=geom.X(r[0]);
      pointer.setAttribute('transform','translate('+x+' 0)');
      for(const dot of pointer.querySelectorAll('circle'))dot.setAttribute('cy',geom.Y(r[Number(dot.dataset.col)]));
      slider.value=String(i);
      const stats=[['P 相对时间',fmt(r[0],2)+' s'],...selected().map(z=>[series[z].title,fmt(r[series[z].col],4)])];
      slider.setAttribute('aria-valuetext',stats.map(s=>s.join(' ')).join('，'));
      const box=get('values');box.replaceChildren();
      for(const [name,value]of stats){
        const node=document.createElement('span');
        const b=document.createElement('b');b.textContent=value;
        node.append(name+' ',b);box.append(node);
      }
    }
    function render(){
      if(!item||!visible.length)return;
      const pts=item.points,w=Math.max(260,Math.round(figure.clientWidth)),h=w<520?235:271;
      const left=w<520?40:51,right=w-12,top=23,bottom=h-44;
      idleWidth=w;
      const start=pts[0][0],end=pts.at(-1)[0],seriesIds=selected();
      const extent=Math.max(1,...pts.map(p=>Math.max(Math.abs(p[2]),Math.abs(p[3]),Math.abs(p[4]))));
      const span=Math.ceil((extent-1e-10)*10)/10;
      const X=t=>left+(right-left)*(t-start)/(end-start);
      const Y=y=>bottom-(bottom-top)*(.5+.5*y/span);
      geom={left,right,X,Y};
      const s=create('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':item.m.channel+' '+phases[item.m.window]+' 波形对照',
        'font-family':'Arial, Noto Sans CJK SC, Microsoft YaHei, sans-serif',width:'100%',height:h});
      s.append(create('title',{},item.m.channel+' · '+phases[item.m.window]));
      s.append(create('rect',{x:0,y:0,width:w,height:h,fill:'white'}));
      for(const v of [1,.5,0,-.5,-1]){
        const y=Y(v*span);
        stroke(s,left,y,right,y,v?'#dde7e4':'#a8bcb9',v?.8:1);
        icon(s,left-8,y+4,v===0?'0':fmt(v*span,Math.abs((v*span*10)%1)>1e-5?2:1),w<520?10:12,'#4f6866','end');
      }
      const a=(end-start)/(w<440?4:8),power=10**Math.floor(Math.log10(a));
      const step=power*[1,2,2.5,5,10].find(n=>n>=a/power);
      for(let j=Math.ceil(start/step);j<=Math.floor(end/step);j++){
        const t=j*step,x=X(t);
        if(x>right-8&&t!==0)continue;
        stroke(s,x,top,x,bottom,t===0?'#927f60':'#e4ebe9',t===0?1.1:.7,t===0?'3 3':'none');
        icon(s,x,bottom+16,String(Number(t.toFixed(3))).replace(/^-/,'−'),w<520?10:12);
      }
      icon(s,left,13,'归一化振幅',11,'#496666','start');
      icon(s,(left+right)/2,h-7,'相对理论 P 波到时  /  s',w<520?11:12);
      for(const id of seriesIds){
        const q=series[id];
        const d=pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(4)+' '+Y(p[q.col]).toFixed(4)).join('');
        s.append(create('path',{d,fill:'none',stroke:q.color,'stroke-width':q.width,'stroke-linejoin':'round',
          'stroke-linecap':'round','stroke-dasharray':q.dash||'none','data-series':id}));
      }
      pointer=create('g',{'data-readout':''});
      stroke(pointer,0,top,0,bottom,'#657c79',1.05,'2 2');
      for(const id of seriesIds){
        const q=series[id];
        pointer.append(create('circle',{cx:0,r:3.5,stroke:'white','stroke-width':1.3,fill:q.color,'data-col':q.col}));
      }
      s.append(pointer);
      svg=s;figure.replaceChildren(s);
      current(Number(slider.value));
    }
    function scrollTrace(e){
      if(!item||!visible.length||!geom||!svg)return;
      const rect=svg.getBoundingClientRect();
      const x=(e.clientX-rect.left)*(svg.viewBox.baseVal.width/rect.width);
      current((x-geom.left)*(item.points.length-1)/(geom.right-geom.left));
    }
    function exportSvg(){
      if(!svg||!item)return;
      const chart=svg.cloneNode(true);chart.querySelector('[data-readout]').remove();
      const W=svg.viewBox.baseVal.width,H=svg.viewBox.baseVal.height,r=item.m;
      const width=Math.max(700,W),height=heightFor(W,H,width);
      function heightFor(w,h,total){return Math.ceil(total*h/w)+150;}
      const plate=create('svg',{viewBox:'0 0 '+width+' '+height,width,height,'font-family':'Arial, Noto Sans CJK SC, Microsoft YaHei, sans-serif'});
      plate.append(create('rect',{width,height,fill:'#fff'}));
      const heading=get('code').textContent+'   /   '+phases[r.window]+'     ·     '+root.querySelector('h1').textContent.split(' · ')[0]+'    '+eventId;
      icon(plate,10,23,heading,15,'#1a3537','start');
      icon(plate,10,44,'RuptureLens    '+r.window_end_s+' s 窗     '+get('band').textContent,12,'#405957','start');
      const labels=selected();
      labels.forEach((id,i)=>{
        const q=series[id],x=12+207*i;
        stroke(plate,x,67,x+26,67,q.color,q.width,q.dash);
        icon(plate,x+32,71,q.title,13,'#23393a','start');
      });
      chart.setAttribute('y','84');chart.setAttribute('width',width);chart.setAttribute('height',H*width/W);
      plate.append(chart);
      const y=height-41;
      icon(plate,10,y,'理论 P 到时   '+r.theoretical_p_utc+'     震中距  '+fmt(r.distance_deg)+'°     方位角  '+fmt(r.azimuth_deg)+'°     信噪比  '+fmt(r.snr,2),12,'#365553','start');
      icon(plate,10,y+22,'拟合 VR  '+fmt(r.fit_vr_pct)+'%      留出 VR  '+fmt(r.held_vr_pct)+'%      已加窗 · 本窗使用同一尺度归一化',12,'#365553','start');
      save(baseName()+'.svg',new XMLSerializer().serializeToString(plate),'image/svg+xml;charset=utf-8');
    }

    function choose(next,touchHash=true){
      if(!next||visible.length===0)return;
      item=next;
      pos=visible.indexOf(next);
      channel.value=String(item.i);
      if(channel.size>1){
        const margin=channel.clientHeight/Math.max(1,channel.size);
        channel.scrollTop=Math.max(0,(pos-4)*margin);
      }
      const r=item.m;
      get('type').textContent=phases[r.window];
      get('code').textContent=r.channel;
      get('prev').disabled=pos===0;
      get('next').disabled=pos===visible.length-1;
      get('num').textContent=(pos+1)+' / '+visible.length;
      const facts=get('facts');facts.replaceChildren();
      for(const [name,v]of [['震中距',fmt(r.distance_deg)+'°'],['方位角',fmt(r.azimuth_deg)+'°'],['信噪比',fmt(r.snr,2)],['拟合 VR',fmt(r.fit_vr_pct)+'%'],['留出 VR',fmt(r.held_vr_pct)+'%']]){
        const node=document.createElement('div'),label=document.createElement('span'),b=document.createElement('b');
        label.textContent=name;b.textContent=v;
        if(name.endsWith('VR')&&v.startsWith('−'))b.className='wv-negative';
        node.append(label,b);facts.append(node);
      }
      get('band').textContent='频带 '+freq(r.low_hz)+'–'+freq(r.high_hz)+' mHz　·　间隔 '+fmt(r.sample_step_s,0)+' s　·　'+r.sample_count+' 点';
      const lat=Number(r.latitude),lon=Number(r.longitude);
      get('arrival').textContent='台站 '+Math.abs(lat).toFixed(3)+'°'+(lat<0?'S':'N')+' '+Math.abs(lon).toFixed(3)+'°'+(lon<0?'W':'E')+'　·　理论 P 波到时 '+r.theoretical_p_utc.replace('T',' ').replace('Z',' UTC');
      slider.max=String(item.points.length-1);
      const peak=item.points.reduce((best,p,i)=>Math.abs(p[2])>Math.abs(item.points[best][2])?i:best,0);
      slider.value=String(peak);
      render();
      if(touchHash&&location.protocol!=='file:'&&location.hash.slice(1)!==item.key){
        try{history.replaceState(null,'','#'+item.key);}catch(e){}
      }
    }
    function refresh(prefer=null,touchHash=true){
      const find=field.value.trim().toUpperCase();
      const by=order.value,windowKind=phase.value;
      visible=rows.filter(x=>(!windowKind||x.m.window===windowKind)&&x.m.channel.toUpperCase().includes(find)).sort((a,b)=>{
        if(by!=='channel'){
          const d=(Number(a.m[by])-Number(b.m[by]))*(by==='snr'?-1:1);
          if(d)return d;
        }
        return a.m.channel.localeCompare(b.m.channel,'en')||a.m.window.localeCompare(b.m.window,'en');
      });
      get('size').textContent=visible.length+' / '+rows.length;
      channel.replaceChildren();
      get('empty').hidden=visible.length>0;
      get('center').hidden=!visible.length;
      channel.disabled=!visible.length;
      for(const x of visible){
        const o=document.createElement('option');o.value=String(x.i);
        const m=x.m;
        const mark=by==='held_vr_pct'||by==='fit_vr_pct'?fmt(m[by],1)+'%':by==='snr'?'SNR '+fmt(m[by],1):by==='azimuth_deg'?fmt(m[by],1)+'°':fmt(m.distance_deg,1)+'°';
        o.textContent=m.channel+'　'+(m.window==='regional'?'区域':m.window)+'　'+mark;
        channel.append(o);
      }
      if(!visible.length)return;
      choose(visible.includes(prefer)?prefer:visible[0],touchHash);
    }
    function size(){
      const n=matchMedia('(max-width: 850px)').matches?1:14;
      if(channel.size!==n){channel.size=n;if(item)channel.value=String(item.i);}
      if(idleWidth!==figure.clientWidth)render();
    }
    checks.forEach(el=>el.addEventListener('change',()=>{
      if(!selected().length)el.checked=true;
      render();
    }));
    field.addEventListener('input',()=>refresh());
    phase.addEventListener('change',()=>refresh());
    order.addEventListener('change',()=>refresh());
    get('clear').addEventListener('click',()=>{
      field.value='';phase.value='';order.value='distance_deg';refresh(preferred);
    });
    get('prev').addEventListener('click',()=>choose(visible[pos-1]));
    get('next').addEventListener('click',()=>choose(visible[pos+1]));
    channel.addEventListener('change',()=>choose(rows[Number(channel.value)]));
    slider.addEventListener('input',()=>current(Number(slider.value)));
    figure.addEventListener('pointermove',scrollTrace);
    figure.addEventListener('pointerdown',scrollTrace);
    get('save').addEventListener('click',()=>{
      const data=[heading,...item.lines].join('\r\n')+'\r\n';
      save(baseName()+'.csv','\ufeff'+data,'text/csv;charset=utf-8');
    });
    get('svg').addEventListener('click',exportSvg);
    window.addEventListener('resize',size);
    window.addEventListener('hashchange',()=>{
      const r=index.get(location.hash.slice(1));
      if(!r)return;
      if(!visible.includes(r)){phase.value='';field.value='';refresh(r,false);}
      else choose(r,false);
    });
    get('loading').hidden=true;get('panel').hidden=false;
    size();refresh(index.get(location.hash.slice(1))||preferred,false);
    if(typeof ResizeObserver!=='undefined')new ResizeObserver(size).observe(figure);
  }
  try{initial();}catch(error){
    get('panel').hidden=true;
    get('loading').hidden=false;
    get('loading').textContent='当前波形无法显示。可下载上方数据表核对。';
    throw error;
  }
})();


'use strict';
(()=>{
  const group=document.querySelectorAll('[data-album]');
  for(const deck of group){
    const keys=[...deck.querySelectorAll('[data-choose]')];
    const panes=[...deck.querySelectorAll('[data-plate]')];
    if(!keys.length || panes.length!==keys.length)continue;
    const params=new URLSearchParams(location.search);
    function move(key,focus=false,record=true){
      const index=keys.findIndex(x=>x.dataset.choose===key);
      if(index<0)return;
      keys.forEach((x,n)=>{
        const active=index===n;
        x.setAttribute('aria-selected',String(active));x.tabIndex=active?0:-1;
        panes[n].hidden=!active;
      });
      if(focus)keys[index].focus({preventScroll:true});
      if(record && location.protocol!=='file:'){
        const url=new URL(location.href);
        url.searchParams.set('figure',key);url.hash='figures';
        history.replaceState(null,'',url);
      }
    }
    for(const [i,x]of keys.entries()){
      x.addEventListener('click',()=>move(x.dataset.choose));
      x.addEventListener('keydown',ev=>{
        if(ev.metaKey||ev.altKey||ev.ctrlKey)return;
        const j=({'ArrowUp':i-1,'ArrowLeft':i-1,'ArrowDown':i+1,'ArrowRight':i+1,'Home':0,'End':keys.length-1})[ev.key];
        if(!Number.isInteger(j))return;
        ev.preventDefault();
        move(keys[(j+keys.length)%keys.length].dataset.choose,true);
      });
    }
    let initial=params.get('figure');
    if(!keys.some(t=>t.dataset.choose===initial))initial=keys[0].dataset.choose;
    move(initial,false,false);
    window.addEventListener('popstate',()=>{
      const key=new URLSearchParams(location.search).get('figure');
      move(keys.some(k=>k.dataset.choose===key)?key:keys[0].dataset.choose,false,false);
    });
    deck.classList.add('mounted');
    for(const n of panes){
      n.querySelector('a.pic').addEventListener('click',()=>{move(n.dataset.plate,false,false);});
    }
    const box=document.querySelector('dialog');
    if(box){
      box.addEventListener('close',()=>{
        const s=box.querySelector('.viewport img');
        if(!s || !s.getAttribute('src'))return;
        const idx=panes.findIndex(n=>n.querySelector('a.pic').href===s.src);
        if(idx>=0 && deck.closest('.active'))move(keys[idx].dataset.choose,false,location.hash==='#figures'||!location.hash);
      });
    }
  }
})();

'use strict';
const lookup77=(()=>{
  const norm = text => String(text).normalize('NFKC').toLowerCase().trim();
  const flatten = text => norm(text).replace(/[\s·,，、。_.()'’\-\/]+/g,'');
  const foldPlace = s => flatten(s).replace(/自治区|自治州|自治县|特别行政区|[省市县区]|地震$/g,'');
  const dateOf = ms => new Date(ms).toISOString();
  const zero = n => String(n).padStart(2,'0');
  function termsFor(source,lookup){
    let text=norm(source)
      .replace(/https?:\/\/earthquake\.usgs\.gov\/earthquakes\/eventpage\/([a-z0-9_-]+)[^\s]*/g,' $1 ').trim();
    if(lookup.has(text))return [r=>r.id===text];
    text=text
      .replace(/\bearthquakes?\b/g,' ')
      .replace(/(\d{4}-\d\d-\d\d)t(\d\d:\d\d(?::\d\d)?)(?:\.\d+)?(z|[+]00:00|[+]08:00)?/g,
        (_,day,time,offset)=>day+' '+time+(offset==='+08:00'?' cst ':offset?' utc ':' '))
      .replace(/(\d{4})[年.\/-](\d{1,2})(?:[月.\/-](\d{1,2}))?[月日]?/g,
        (_,y,m,d)=>' '+y+'-'+zero(m)+(d?'-'+zero(d):'')+' ')
      .replace(/(^|[^\da-z-])(\d{1,2})[月\/](\d{1,2})日?(?!\d)/g,(_,prefix,m,d)=>prefix+' '+zero(m)+'-'+zero(d)+' ')
      .replace(/(^|[^a-z0-9])(\d{4})(\d{2})(\d\d)?(?!\d)/g,(_,prefix,y,n,d)=>prefix+' '+y+'-'+n+(d?'-'+d:'')+' ')
      .replace(/(震级|mww|mw|m)?\s*(\d(?:\.\d+)?)\s*级?\s*(及?以上|及?以下|\+)/g,
        (_,unit,n,op)=>' '+(unit==='mw'?'mw':'m')+(op.endsWith('下')?'<=':'>=')+n+' ')
      .replace(/(^|[^a-z0-9])(震级|mww|mw|m)\s*([≥≤<>=]{0,2})\s*(\d(?:\.\d+)?)\s*级?/g,
        (_,prefix,unit,op,n)=>prefix+' '+(unit==='震级'?'m':unit)+op+n+' ')
      .replace(/(\d(?:\.\d+)?)级/g,' m$1 ')
      .replace(/(\d{4})年/g,' $1 ')
      .replace(/地震(?!动)/g,' ').trim();
    const utc=/\butc\b/.test(text),cst=/(北京时间|\bcst\b)/.test(text);
    text=text.replace(/北京时间|\bcst\b|\butc\b/g,' ');
    const localTime = r => utc?r.utc:cst?dateOf(r.time+28800000):r.shown;
    return text.split(/[\s,，;；]+/).filter(Boolean).map(t=>{
      // Compare complete identifiers as-is before interpreting embedded digits.
      if(lookup.has(t))return r=>r.id===t;
      if(/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(t))return r=>localTime(r).startsWith(t);
      if(/^\d\d-\d\d$/.test(t))return r=>localTime(r).slice(5,10)===t;
      if(/^\d\d?:\d\d(:\d\d)?$/.test(t))return r=>localTime(r).slice(11,19).startsWith(t.replace(/^(\d):/,'0$1:'));
      const m=t.match(/^(mww|mw|m)?(>=|<=|≥|≤|=|<|>)?(\d(?:\.\d{1,2})?)$/);
      if(m){
        const n=+m[3],op=m[2]||'=';
        return r=>{
          const v=m[1]==='mw'?r.mw:r.magnitude;
          if(v===null)return false;
          const k=+v.toFixed(m[1]==='mw'?2:1);
          if(op==='>='||op==='≥')return k>=n;
          if(op==='<='||op==='≤')return k<=n;
          if(op==='>')return k>n;
          if(op==='<')return k<n;
          return k===n;
        };
      }
      const plain=flatten(t), place=foldPlace(t);
      return r=>r.terms.includes(t)||(plain&&r.plain.includes(plain))||(place&&r.place.includes(place));
    });
  }

  function record(id,time,mag,mw,words,zone){
    const ms=Date.parse(time),utc=dateOf(ms),shown=zone==='utc'?utc:dateOf(ms+28800000);
    return {id,time:ms,shown,day:shown.slice(0,10),utc,magnitude:Number(mag),mw:mw===null||mw===''?null:Number(mw),
      terms:norm(words),plain:flatten(words),place:foldPlace(words)};
  }
  return {termsFor,record};
})();

(() => {
  const root = document.querySelector('.route-index .catalogue66');
  if (!root) return;
  const $ = (sel,where=root) => where.querySelector(sel);
  const $$ = (sel,where=root) => [...where.querySelectorAll(sel)];
  const bar = $('.tools66'), query = $('[name=q]'), list = $('#results66');
  const refine = $('.refine66'), criteria = $('.criteria66');
  refine.addEventListener('click',()=>{
    const expand=refine.getAttribute('aria-expanded')!=='true';
    refine.setAttribute('aria-expanded',String(expand));
    criteria.classList.toggle('show66',expand);
    if(!expand)closeDates();
  });
  const dateBox = $('.dates66'), after = $('[data-from]'), before = $('[data-to]');
  const mag = $('[data-level]'), mech = $('[data-mechanism]'), product = $('[data-filter]'), sort = $('[data-sort]');
  const empty = $('[data-empty]'), filters = {q:query,level:mag,mechanism:mech,product,sort};
  const chips = $('[data-chips]'), more = $('[data-more]'), back = $('[data-back]');
  const removeQ = $('[data-clear-q]'), pageSize = 30;
  const defaults = Object.fromEntries(Object.entries(filters).map(([k,el])=>[k,el.value]));

  let kind='all', zone='cst', lo='', hi='', page=1, matches=[], shown=[], highlight=-1, arrival='';
  const norm = text => String(text).normalize('NFKC').toLowerCase().trim();
  const flatten = text => norm(text).replace(/[\s·,，、。_.()'’\-\/]+/g,'');
  const foldPlace = s => flatten(s).replace(/自治区|自治州|自治县|特别行政区|[省市县区]|地震$/g,'');
  const dateOf = ms => new Date(ms).toISOString();
  const clock = t => dateOf(t+(zone==='cst'?28800000:0));
  const rows = $$('[data-entry]').map((el,i)=>{
    const d=el.dataset, time=Date.parse(d.origin);
    return {el,id:d.entry,i,time,magnitude:+d.magnitude,mw:d.mw?+d.mw:null,
      terms:norm(d.search),plain:flatten(d.search),place:foldPlace(d.search),
      kind:d.kind,mech:d.mech,tags:d.product.split(/\s+/),utc:dateOf(time),
      link:$('.event-id',el),stamp:$('time',el)};
  });
  const lookup=new Map(rows.map(r=>[r.id,r]));
  const zero = n => String(n).padStart(2,'0');
  function parseDate(s){
    if(!/^\d{4}-\d\d-\d\d$/.test(s))return '';
    const n=Date.parse(s+'T00:00:00Z');
    return Number.isFinite(n)&&dateOf(n).slice(0,10)===s?s:'';
  }
  function updateClocks(){
    const name=zone==='utc'?'UTC':'北京时间';
    for(const b of $$('[data-zone-choice]'))b.setAttribute('aria-pressed',String(b.dataset.zoneChoice===zone));
    const options=new Set();
    for(const r of rows){
      r.shown=clock(r.time);r.day=r.shown.slice(0,10);
      options.add(r.day.slice(0,7));
      $('span',r.stamp).textContent=r.day;
      $('b',r.stamp).textContent=r.shown.slice(11,19);
      $('[data-zone]',r.el).textContent=name;
      r.stamp.title=zone==='utc'?dateOf(r.time+28800000).slice(0,19).replace('T',' ')+' 北京时间':r.utc.slice(0,19).replace('T',' ')+' UTC';
      r.link.setAttribute('aria-label',$('h2',r.link).textContent+'，'+r.shown.slice(0,19).replace('T',' ')+' '+name+'，查看报告');
    }
    timeline();
    const group=$('.months66');
    group.replaceChildren();
    for(const month of [...options].sort().reverse()){
      const b=document.createElement('button');
      b.type='button';b.dataset.month=month;b.textContent=month;
      b.addEventListener('click',()=>{
        lo=month+'-01';hi=monthEnd(month);
        closeDates(true);update();
      });
      group.append(b);
    }
  }
  const timeline78=$('.timeline78'),tabs78=$('.tabs78');
  if(tabs78){
    tabs78.hidden=false;
    $('.line78').append($('.utility66'));
  }
  function timeline(){
    if(!timeline78)return;
    const bins=new Map(),ns='http://www.w3.org/2000/svg';
    for(const r of rows){
      const key=r.day.slice(0,7);
      if(!bins.has(key))bins.set(key,{total:0,big:0});
      const b=bins.get(key);b.total++;if(r.magnitude>=7)b.big++;
    }
    if(!bins.size)return;
    timeline78.hidden=false;
    const keys=[...bins.keys()].sort(),from=keys[0].slice(0,4),to=keys.at(-1).slice(0,4);
    const axis=$('.series78'),title=$('[data-period-view]');axis.replaceChildren();
    const months=[],end=Date.parse(keys.at(-1)+'-01T00:00:00Z');
    let t=new Date(keys[0]+'-01T00:00:00Z');
    while(t.getTime()<=end&&months.length<240){months.push(t.toISOString().slice(0,7));t.setUTCMonth(t.getUTCMonth()+1);}
    const max=Math.max(...[...bins.values()].map(b=>b.total),1);
    axis.dataset.max78=String(max);
    const selected=key=>lo===key+'-01'&&hi===monthEnd(key);
    function show(msg){
      const active=months.find(selected);
      title.textContent=msg||(active?active+' · '+bins.get(active)?.total+' 场 · 再选清除':from+(to===from?'':' – '+to)+'  /  按月筛选');
    }
    for(const [i,key]of months.entries()){
      const btn=document.createElement('button'),label=document.createElement('span');
      const b=bins.get(key)||{total:0,big:0};btn.type='button';btn.dataset.bar78=key;
      const msg=key+' · '+b.total+' 场 · 其中 '+b.big+' 场 M ≥ 7';
      btn.setAttribute('aria-label',msg);btn.setAttribute('aria-pressed',String(selected(key)));
      btn.disabled=!b.total;
      const svg=document.createElementNS(ns,'svg');svg.setAttribute('aria-hidden','true');
      svg.setAttribute('viewBox','0 0 24 64');svg.setAttribute('preserveAspectRatio','none');
      function mark(n,start,cls){
        if(!n)return;const rect=document.createElementNS(ns,'rect'),u=60/max;
        for(const [k,v] of Object.entries({x:2.2,width:19.6,y:64-start*u,height:n*u,class:cls}))rect.setAttribute(k,String(v));
        svg.append(rect);
      }
      mark(b.total-b.big,b.total-b.big,'regular78');mark(b.big,b.total,'major78');
      btn.append(svg);
      const mo=Number(key.slice(-2));
      if(!i||mo===1||mo===7||i===months.length-1){
        label.textContent=!i||mo===1?key.slice(0,4):mo+'月';
        if(i===months.length-1&&mo!==1)label.className='last78';
        if(!i||mo===1)label.classList.add('year78');
        if(i===0||i===months.length-1||months.length-i>=3)btn.append(label);
      }
      btn.addEventListener('pointerenter',()=>show(msg));btn.addEventListener('pointerleave',()=>show());
      btn.addEventListener('focus',()=>show(msg));btn.addEventListener('blur',()=>show());
      btn.addEventListener('click',()=>{
        if(selected(key))lo=hi='';
        else{lo=key+'-01';hi=monthEnd(key);}
        update();show();
      });
      axis.append(btn);
    }
    function refresh(){
      for(const b of $$('[data-bar78]'))b.setAttribute('aria-pressed',String(selected(b.dataset.bar78)));
      show();
    }
    timeline78.refresh=refresh;refresh();
  }
  // Persist just a same-site query in this tab. The event URL itself stays portable.
  if(tabs78)list.addEventListener('click',event=>{
    const item=event.target.closest('[data-entry]');if(!item||event.target.closest('[download]'))return;
    try{sessionStorage.setItem('rl-last-query',JSON.stringify({id:item.dataset.entry,at:Date.now(),q:location.search,route:'index'}));}catch{}
  },true);
  const monthEnd = m => dateOf(Date.UTC(+m.slice(0,4),+m.slice(5),0)).slice(0,10);
  // Parse numbers before removing punctuation. A magnitude is never matched by a date or event ID.
  const index77=$('#search77');
  let links77=[];
  if(index77){
    try{links77=JSON.parse(index77.content.textContent);}catch{}
  }
  function extra77(){
    const card=$('.cross77');
    if(!card)return;
    card.replaceChildren();card.hidden=true;
    if(!links77.length||(!query.value.trim()&&!lo&&!hi&&mag.value==='all')||
       mech.value!=='all'||product.value!=='all'||kind!=='all')return;
    const records=links77.map(([k,t,m,mw,words,label,done])=>({...lookup77.record(k,t,m,mw,words,zone),label,done}));
    const tests=lookup77.termsFor(query.value,new Map(records.map(r=>[r.id,r])));
    const more=records.filter(r=>(!lo||r.day>=lo)&&(!hi||r.day<=hi)&&(mag.value==='all'||r.magnitude>=+mag.value)&&tests.every(f=>f(r)));
    if(!more.length)return;
    more.sort((a,b)=>sort.value==='old'?a.time-b.time:sort.value==='size'?b.magnitude-a.magnitude||b.time-a.time:b.time-a.time);
    const q=new URLSearchParams();if(query.value.trim())q.set('q',query.value.trim());
    if(zone==='cst')q.set('tz','bj');
    if(lo)q.set('from',lo);if(hi)q.set('to',hi);
    if(mag.value!=='all')q.set('mag',String(Number(mag.value)));
    if(sort.value==='old'||sort.value==='size')q.set('sort',sort.value);
    const a=document.createElement('a');
    a.href='history.html?'+q.toString();a.textContent='查看 2025–2026 年波形回放 · '+more.length+' 场 →';
    card.append(a);
    if(matches.length<5){
      for(const r of more.slice(0,3)){
        const x=document.createElement('a');x.href='events/'+r.id+'/index.html';
        for(const [tag,t]of[['strong',r.label],['time',r.day],['span','M '+r.magnitude.toFixed(1)],['small',r.done+' ↗']]){
          const el=document.createElement(tag);el.textContent=t;x.append(el);
        }
        card.append(x);
      }
    }
    card.hidden=false;
    if(!matches.length)empty.hidden=true;
  }
  function syncAddress(){
    const url=new URL(location.href);
    function put(key,value){
      if(value)url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    for(const [key,el] of Object.entries(filters))put(key,el.value!==defaults[key]?el.value:'');
    put('tz',zone==='utc'?zone:''); put('kind',kind!=='all'?kind:'');
    put('from',lo);put('to',hi);put('page',page>1?page:'');
    put('event',arrival);put('pin','');
    // Local preview tabs can keep history state even where the browser forbids rewriting file URLs.
    if(location.protocol==='file:'){
      try{history.replaceState({catalogue66:url.search},'');}catch{}
    }else if(url.href!==location.href)history.replaceState(null,'',url);
  }
  function showFilters(){
    removeQ.hidden=!query.value;$('kbd').hidden=!!query.value;
    const month=lo&&hi&&lo.endsWith('-01')&&hi===monthEnd(lo.slice(0,7))?lo.slice(0,7):'';
    const period=(lo||hi)?month||(lo===hi?lo:(lo||'起始')+' 至 '+(hi||'至今')):'';
    $('[data-period]').textContent=month||(period?'日期范围':'发震日期');
    $('.dates66 summary').classList.toggle('active66',!!period);
    for(const b of $$('[data-month]'))b.setAttribute('aria-pressed',String(b.dataset.month===month));
    chips.replaceChildren();
    function chip(label,reset){
      const b=document.createElement('button'),span=document.createElement('span');
      span.textContent=label;b.type='button';b.append(span);b.setAttribute('aria-label','移除 '+label);
      b.addEventListener('click',()=>{reset();update();query.focus({preventScroll:true});});
      chips.append(b);
    }
    if(period)chip(period,()=>{lo='';hi='';});
    for(const f of [mag,mech,product]){
      const filtered=f.value!=='all';f.classList.toggle('active66',filtered);
      if(filtered)chip(f.options[f.selectedIndex].textContent,()=>{f.value='all';});
    }
    for(const b of $$('[data-kind-choice]'))b.setAttribute('aria-pressed',String(b.dataset.kindChoice===kind));
    $('.selected66').hidden=!chips.childElementCount;
  }
  let lastOrder='';
  function update(keep=false){
    if(!keep){arrival='';page=1;}
    highlight=-1;
    const tests=lookup77.termsFor(query.value,lookup);
    $('[data-active-name]').textContent='';
    const dateOrder=sort.value==='old'?1:-1;
    if(lastOrder!==sort.value){
      rows.sort((a,b)=>(sort.value==='size'?b.magnitude-a.magnitude:0)||dateOrder*(a.time-b.time)||a.i-b.i);
      if(lastOrder||sort.value!=='date'){
        const fragment=document.createDocumentFragment();
        for(const r of rows)fragment.append(r.el);
        list.insertBefore(fragment,empty);
      }
      lastOrder=sort.value;
    }
    matches=rows.filter(r=>
      (kind==='all'||kind===r.kind||r.tags.includes(kind))&&(!lo||r.day>=lo)&&(!hi||r.day<=hi)&&
      (mag.value==='all'||r.magnitude>=+mag.value)&&
      (mech.value==='all'||r.mech===mech.value)&&
      (product.value==='all'||r.tags.includes(product.value))&&tests.every(test=>test(r)));
    const idx=matches.indexOf(lookup.get(arrival));
    if(idx>=0)page=Math.floor(idx/pageSize)+1;
    else arrival='';
    const pages=Math.ceil(matches.length/pageSize);
    page=Math.max(1,Math.min(page,pages));
    shown=matches.slice((page-1)*pageSize,page*pageSize);
    const visible=new Set(shown);
    for(const r of rows){
      const hide=!visible.has(r);
      if(r.el.hidden!==hide)r.el.hidden=hide;
      if(!hide&&r.el.hasAttribute('data-lazy-dc')){
        const pic=$('image[data-dc]',r.el);
        if(pic){pic.setAttribute('href',pic.dataset.dc);pic.removeAttribute('data-dc');}
        r.el.removeAttribute('data-lazy-dc');
      }
      r.el.classList.toggle('arrival66',arrival===r.id);
      r.el.classList.remove('key66');
    }
    empty.hidden=!!matches.length;
    $('.fields66').hidden=!matches.length;
    const tally=$('[data-count]');
    tally.textContent=matches.length+' 场';
    tally.title='匹配 '+matches.length+' 场，共 '+rows.length+' 场';
    $('.paging66').hidden=pages<=1;
    back.disabled=page<=1;more.disabled=page>=pages;
    $('[data-pages]').textContent=page+' / '+pages;
    showFilters();syncAddress();extra77();timeline78?.refresh?.();
  }
  function closeDates(focus=false){
    dateBox.open=false;
    if(focus)$('summary',dateBox).focus({preventScroll:true});
  }
  function applyDates(){
    if(after.value&&before.value&&after.value>before.value){
      $('[data-error]').hidden=false;before.focus();return;
    }
    lo=after.value;hi=before.value;
    closeDates(true);update();
  }
  dateBox.addEventListener('toggle',()=>{
    if(!dateBox.open)return;
    after.value=lo;before.value=hi;$('[data-error]').hidden=true;
  });
  $('[data-done]').addEventListener('click',applyDates);
  $('[data-period-reset]').addEventListener('click',()=>{
    lo='';hi='';closeDates(true);update();
  });
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(dateBox.open&&!dateBox.contains(e.target))closeDates();
  });
  dateBox.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&dateBox.open){e.preventDefault();closeDates(true);}
    else if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();applyDates();}
  });
  for(const b of $$('[data-zone-choice]'))b.addEventListener('click',()=>{
    zone=b.dataset.zoneChoice;updateClocks();update(true);
  });
  for(const b of $$('[data-kind-choice]'))b.addEventListener('click',()=>{kind=b.dataset.kindChoice;update();});
  for(const b of $$('[data-reset]'))b.addEventListener('click',()=>{
    for(const [k,el] of Object.entries(filters))el.value=defaults[k];
    lo='';hi='';kind='all';closeDates();update();query.focus({preventScroll:true});
  });
  for(const b of [back,more])b.addEventListener('click',()=>{
    page+=b===back?-1:1;arrival='';update(true);
    list.scrollIntoView({block:'start'});shown[0]?.link.focus({preventScroll:true});
  });
  for(const f of [mag,mech,product,sort])f.addEventListener('change',()=>update());
  function clearQuery(){
    query.value='';update();query.focus({preventScroll:true});
  }
  removeQ.addEventListener('click',clearQuery);
  query.addEventListener('input',e=>{if(!e.isComposing)update();});
  query.addEventListener('compositionend',()=>update());
  query.addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Escape'){e.preventDefault();if(query.value)clearQuery();else query.blur();return;}
    if(!shown.length)return;
    if(e.key==='Enter'){
      e.preventDefault();
      if(highlight>=0||query.value.trim()||shown.length===1)shown[Math.max(0,highlight)].link.click();
    }
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      if(highlight>=0)shown[highlight].el.classList.remove('key66');
      highlight=highlight<0?(e.key==='ArrowUp'?shown.length-1:0):(highlight+(e.key==='ArrowDown'?1:-1)+shown.length)%shown.length;
      const r=shown[highlight];r.el.classList.add('key66');r.el.scrollIntoView({block:'nearest'});
      $('[data-active-name]').textContent=r.link.getAttribute('aria-label');
    }
  });
  query.addEventListener('blur',()=>{
    if(highlight>=0)shown[highlight].el.classList.remove('key66');
    highlight=-1;
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='/'||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.target.matches('input,textarea,select,[contenteditable]'))return;
    e.preventDefault();closeDates();query.focus();query.select();
  });
  // The location and report are native anchors. Empty space shares the report
  // destination without intercepting product links, downloads or text selection.
  list.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button||e.target.closest('a,button,input,select,summary')||getSelection()?.toString())return;
    const row=e.target.closest('[data-entry]');
    if(!row)return;
    const link=lookup.get(row.dataset.entry).link;
    if(e.ctrlKey||e.metaKey||e.shiftKey)window.open(link.href,'_blank','noopener');
    else if(!e.altKey)link.click();
  });
  function init(){
    const thin=matchMedia('(max-width:400px)');
    const hint=()=>{
      query.placeholder=document.activeElement===query?
        (thin.matches?'例如　西藏 2026 或 M≥7':'例如　西藏 2026-10　或　M≥7 GNSS'):
        (thin.matches?'地名、日期、震级或事件号':'搜索地名、日期、震级或事件号');
    };
    const responsive=()=>{
      hint();
      for(const [i,opt] of [...sort.options].entries()){
        opt.label=thin.matches?['最新','最早','震级'][i]:opt.textContent;
      }
    };
    responsive();thin.addEventListener?.('change',responsive);
    query.addEventListener('focus',hint);query.addEventListener('blur',hint);
    const p=location.protocol==='file:'&&history.state?.catalogue66!==undefined?
      new URLSearchParams(history.state.catalogue66):new URLSearchParams(location.search);
    for(const [k,el] of Object.entries(filters)){
      el.value=p.get(k)||defaults[k];
      if(!el.value)el.value=defaults[k];
    }
    lo=parseDate(p.get('from')||'');hi=parseDate(p.get('to')||'');
    if(lo&&hi&&lo>hi){lo='';hi='';}
    zone=p.get('tz')==='utc'?'utc':'cst';
    kind=$$('[data-kind-choice]').some(b=>b.dataset.kindChoice===p.get('kind'))?p.get('kind'):'all';
    arrival=lookup.has(p.get('event'))?p.get('event'):'';
    page=Math.max(1,Math.trunc(Number(p.get('page')))||1);
    bar.hidden=false;updateClocks();update(true); if(tabs78)root.classList.add('enhanced78');
    if(arrival)requestAnimationFrame(()=>lookup.get(arrival)?.el.scrollIntoView({block:'nearest'}));
  }
  init();
  window.addEventListener('pageshow',e=>{if(e.persisted)update(true);});
})();

'use strict';
(()=>{
  const replace=(key,value)=>{
    if(location.protocol==='file:')return;
    const url=new URL(location.href);
    if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
    history.replaceState(history.state,'',url);
  };
  for(const section of document.querySelectorAll('[data-motion77]')){
    const buttons=Array.from(section.querySelectorAll('[data-metric77]')),keys=buttons.map(b=>b.dataset.metric77);
    const show=(idx,focus,record)=>{
      if(idx<0||idx>=buttons.length)idx=0;
      const key=keys[idx];
      for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(i===idx));
      for(const p of section.querySelectorAll('[data-single77],[data-fact77]'))p.hidden=(p.dataset.single77||p.dataset.fact77)!==key;
      if(focus)buttons[idx].focus({preventScroll:true});
      if(record)replace('metric',key);
    };
    for(const [n,b]of buttons.entries()){
      b.addEventListener('click',()=>show(n,false,true));
      b.addEventListener('keydown',ev=>{
        if(ev.metaKey||ev.altKey||ev.ctrlKey)return;
        const i=({ArrowLeft:n-1,ArrowRight:n+1,Home:0,End:keys.length-1})[ev.key];
        if(!Number.isInteger(i))return;
        ev.preventDefault();show((i+keys.length)%keys.length,true,true);
      });
    }
    const sel=section.querySelector('[data-town77]');
    const read=(i)=>{
      if(!sel)return;
      sel.selectedIndex=i>=0&&i<sel.options.length?i:0;
      const opt=sel.selectedOptions[0];
      for(const item of section.querySelectorAll('[data-place77]'))item.textContent=opt.dataset[item.dataset.place77];
    };
    if(sel)sel.addEventListener('change',()=>{read(sel.selectedIndex);replace('town',sel.value);});
    const restore=()=>{
      const p=new URLSearchParams(location.search);
      show(keys.indexOf(p.get('metric')),false,false);
      const v=Number(p.get('town'));
      read(Number.isInteger(v)?v:0);
    };
    restore();window.addEventListener('popstate',restore);
  }
  for(const el of document.querySelectorAll('.book .scroll')){
    const tbl=el.querySelector('table');
    const cols=tbl?[...tbl.querySelectorAll('thead th')]:[];
    const rows=tbl?[...tbl.querySelectorAll('tbody tr')]:[];
    // For compact numerical comparisons, preserve table semantics without a nested scroll.
    if(cols.length>=4&&cols.length<=8&&rows.length>0&&rows.length<=7&&!tbl.querySelector('button,select,[colspan],[rowspan],input')&&
        rows.every(r=>r.children.length===cols.length)){
      const compact=()=>{if(el.clientWidth>0&&el.clientWidth<550&&(tbl.scrollWidth>el.clientWidth+2||el.classList.contains('flat77'))){
        for(const tr of rows)[...tr.children].forEach((td,i)=>td.dataset.heading77=cols[i].textContent.trim());
        el.classList.add('flat77');
      }};
      if('ResizeObserver'in window)new ResizeObserver(compact).observe(el);
      compact();
    }
    el.tabIndex=0;
    if(!el.getAttribute('aria-label'))el.setAttribute('aria-label','表格，宽屏内容可左右查看');
  }
})();
'use strict';
(()=>{
 const root=document.querySelector('.history77'); if(!root)return;
 const $=s=>root.querySelector(s),find=$('[data-find77]'),reset=$('[data-reset77]'),pager=$('.page77'),list=$('.list77'),out=$('.outcome77 [role=status]');
 const filters=[...root.querySelectorAll('.find77 select, .range77 input')],get=key=>filters.find(f=>f.name===key).value;
 const rows=[...list.querySelectorAll('a[data-key]')],step=18;
 const byId=new Map(rows.map(r=>[r.dataset.key,r]));
 const activeFilter=el=>el.tagName==='SELECT'?el.selectedIndex>0:!!el.value;
 const expand=$('.more77'),shortcuts=[...root.querySelectorAll('[data-kind77]')];
 const showMore=value=>{root.classList.toggle('showfilters77',value);expand.setAttribute('aria-expanded',String(value));expand.querySelector('span').textContent=value?'收起':'筛选';};
 expand.addEventListener('click',()=>showMore(!root.classList.contains('showfilters77')));
 root.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&root.classList.contains('showfilters77')&&e.target!==find&&expand.offsetWidth){
     showMore(false);expand.focus({preventScroll:true});
   }
 });
 for(const el of shortcuts)el.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return;
    e.preventDefault();const s=$('select[name=kind]');s.value=el.dataset.kind77===s.value?'':el.dataset.kind77;
    page=0;paint();save('pushState');
 });
 let page=0,previousMode=null,pick=null;
 const params=()=>new URLSearchParams(location.search);
 function save(action='replaceState'){
   if(location.protocol==='file:')return;
   const u=new URL(location.href);
   for(const el of filters){if(activeFilter(el))u.searchParams.set(el.name,el.value);else u.searchParams.delete(el.name);}
   if(find.value.trim())u.searchParams.set('q',find.value.trim());else u.searchParams.delete('q');
   if(page)u.searchParams.set('page',page+1);else u.searchParams.delete('page');
   if(pick&&!pick.hidden){u.searchParams.set('event',pick.dataset.key);u.hash=pick.id;}
   else{u.searchParams.delete('event');u.hash='';}
   if(location.href!==u.href)history[action](null,'',u);
 }
 function paint(target=null){
   const tests=lookup77.termsFor(find.value.trim().slice(0,110),byId),size=get('mag'),year=get('year'),kind=get('kind'),zone=get('tz'),sort=get('sort');
   const lo=get('from'),hi=get('to'),invalid=lo&&hi&&lo>hi;
   let hits=rows.filter(r=>{
     const z=lookup77.record(r.dataset.key,r.dataset.time,r.dataset.mag,r.dataset.mw,r.dataset.search77,zone);
     if(invalid||(lo&&z.day<lo)||(hi&&z.day>hi)||(year&&z.day.slice(0,4)!==year)||z.magnitude<Number(size)||(kind&&!r.dataset.tags.split(' ').includes(kind)))return false;
     return tests.every(f=>f(z));
   });
   const order=(a,b)=>sort==='old'?a.dataset.time.localeCompare(b.dataset.time):
     (sort==='size'?b.dataset.mag-a.dataset.mag:0)||b.dataset.time.localeCompare(a.dataset.time);
   hits.sort(order);
   if(sort!==previousMode){const ordered=rows.slice().sort(order);list.append(...ordered);previousMode=sort;}
   const pos=target?hits.indexOf(target):-1;if(pos>=0)page=Math.floor(pos/step);
   const pages=Math.ceil(hits.length/step);page=Math.min(Math.max(0,page),Math.max(0,pages-1));
   const kept=new Set(hits.slice(page*step,page*step+step));
   pick=pos>=0?target:null;
   rows.forEach(r=>{
     r.hidden=!kept.has(r);
     r.classList.toggle('marked77',pick===r);
     if(!r.hidden){
       const z=zone==='utc'?r.dataset.time.replace('T',' '):r.dataset.local;
       r.querySelector('time b').textContent=z.slice(0,10);
       r.querySelector('time small').textContent=z.slice(11,19)+(zone==='utc'?' UTC':' 北京');
     }
   });
   out.textContent=invalid?'开始日期不能晚于结束日期':hits.length?'共 '+hits.length+' 场　·　点击行查看记录':'没有匹配的地震，请调整筛选条件';
   const n=filters.filter(activeFilter).length;
   expand.querySelector('b').textContent=n?' '+n:'';
   for(const el of shortcuts){if(el.dataset.kind77===kind)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');}
   reset.hidden=!(find.value||n);
   pager.hidden=pages<=1;$('[data-prev77]').disabled=page===0;$('[data-next77]').disabled=page>=pages-1;
   pager.querySelector('span').textContent=(page+1)+' / '+pages;
 }
 function restore(scroll){
   const v=params();find.value=(v.get('q')||'').slice(0,110);
   for(const s of filters){
     let val=v.get(s.name)||'';
     if(s.name==='mag'&&val)val=String(Number(val));s.value=val;
     if(s.tagName==='SELECT'&&s.selectedIndex<0)s.selectedIndex=0;
   }
   $('.range77').open=!!(get('from')||get('to'));
   page=Math.max(0,Math.min(500,Math.trunc(Number(v.get('page'))||1)-1));
   const target=rows.find(r=>r.dataset.key===v.get('event')||location.hash==='#'+r.id);
   paint(target);if(scroll&&pick)pick.scrollIntoView({block:'start',behavior:'instant'});
 }
 $('.find77').hidden=$('.range77').hidden=false;
 const change=()=>{page=0;paint();save();};
 find.addEventListener('input',change);find.addEventListener('keydown',e=>{if(e.key==='Escape'){find.value='';change();}});
 for(const s of filters)s.addEventListener('change',change);
 reset.addEventListener('click',()=>{find.value='';for(const s of filters){if(s.tagName==='SELECT')s.selectedIndex=0;else s.value='';}$('.range77').open=false;change();find.focus({preventScroll:true});});
 for(const [b,delta]of[[$('[data-prev77]'),-1],[$('[data-next77]'),1]])b.addEventListener('click',()=>{
    page+=delta;paint();save('pushState');$('.outcome77').scrollIntoView({block:'start',behavior:'instant'});list.querySelector('a.case77:not([hidden])')?.focus({preventScroll:true});
 });
 for(const r of rows)r.addEventListener('click',event=>{
   if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||event.button!==0)return;
   pick=r;save();r.classList.add('marked77');
 });
 window.addEventListener('pageshow',e=>{if(e.persisted)restore(false);});
 restore(true);
 window.addEventListener('popstate',()=>restore(true));
})();

'use strict';
(()=>{
  const report=document.querySelector('.study77[data-study]');
  if(!report)return;
  const id=report.dataset.study;
  // Keep a plain, portable permalink. Retain only the previous local search in this browser tab.
  try{
    const recent=JSON.parse(sessionStorage.getItem('rl-last-query')||'null');
    if(recent&&recent.id===id&&Date.now()-recent.at<3600000&&recent.q.length<680){
      const q=new URLSearchParams(recent.q);
      if(recent.route==='index'){
        const keys=['event','tz','q','sort','level','from','to','page','mechanism','product','kind'];
        for(const key of [...q.keys()])if(!keys.includes(key))q.delete(key);
        q.set('event',id);
        const back=report.querySelector('.crumb77 a[href="../../index.html"]');
        if(back){back.href='../../index.html?'+q.toString()+'#event-'+id;back.textContent='返回地震目录';}
        return;
      }
      for(const key of [...q.keys()])if(!['event','tz','q','sort','mag','from','to','page','year','kind'].includes(key))q.delete(key);
      q.set('event',id);
      for(const a of report.querySelectorAll('[data-archive-return]'))a.href='../../history.html?'+q.toString()+'#case-'+id;
    }
  }catch{}
})();
(()=>{
  const list=document.querySelector('.list77');
  if(!list)return;
  list.addEventListener('click',e=>{
    const a=e.target.closest('.case77[data-key]');if(!a)return;
    try{sessionStorage.setItem('rl-last-query',JSON.stringify({id:a.dataset.key,at:Date.now(),q:location.search}));}catch{}
  });
})();
