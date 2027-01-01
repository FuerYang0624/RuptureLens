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

// One georeferenced colour field, projected in the browser. No tile requests,
// external libraries, animation timers or event-specific image generation.
function locator80(root, choose) {
  const figure=root.querySelector('[data-atlas]');
  if(!figure)return null;
  const base=figure.querySelector('canvas'), points=figure.querySelector('[data-points]');
  const ground=base.getContext('2d'), plot=points.getContext('2d');
  const link=figure.querySelector('[data-open80]'), name=figure.querySelector('[data-title80]');
  const english=figure.querySelector('[data-en80]'), coords=figure.querySelector('[data-coord80]');
  const previous=figure.querySelector('[data-prev80]'), next=figure.querySelector('[data-next80]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const image=new Image(), rad=Math.PI/180, tau=2*Math.PI;
  let failed=false, ready=false, camera=null, current=null, frame=0, shown=[], texture=null, pixelSize=0;
  const wrap=x=>x-tau*Math.floor((x+Math.PI)/tau);
  const disable=()=>{failed=true;ready=false;figure.hidden=true;root.classList.add('no-globe80');cancelAnimationFrame(frame);};
  if(!ground||!plot){disable();return null;}
  const coord=(value,positive,negative)=>Math.abs(value).toFixed(2)+'°'+(value<0?negative:positive);
  const tag=figure.querySelector('[data-pin80]'),leader=figure.querySelector('.leader80');
  const glow=figure.querySelector('.pulse80'),badge=figure.querySelector('[data-beach80]');
  const go=figure.querySelector('[data-go80]');
  const setText=(s,v)=>{figure.querySelector(s).textContent=v;};
  let zoom=1;
  badge.addEventListener('error',()=>{badge.hidden=true;});
  function describe(row){
    const data=row.el.dataset, date=row.shown.slice(0,10), time=row.shown.slice(11,19);
    const locale=row.el.querySelector('[data-zone]').textContent;
    const agency=data.agency.replace('USGS ComCat','USGS');
    name.textContent=row.name;english.textContent=row.en;
    coords.textContent=coord(row.lat,'N','S')+'　'+coord(row.lon,'E','W');
    for(const a of [link,tag,go]){
      a.href=row.link.getAttribute('href');a.title='查看'+row.name+'地震详情';
      a.setAttribute('aria-label',row.link.getAttribute('aria-label'));
    }
    tag.querySelector('span').textContent=row.name;
    tag.querySelector('small').textContent=data.unit+' '+data.magnitude+'  ·  '+date;
    const unit=figure.querySelector('[data-mag80]');
    unit.replaceChildren(...[...row.el.querySelector('.size80').childNodes].map(n=>n.cloneNode(true)));
    setText('[data-depth80]',data.depth?'深度 '+data.depth+' km':'深度待定');
    setText('[data-time80]',date+'  '+time);setText('[data-zone80]',locale);
    setText('[data-agency80]',(agency?agency+' ':'')+'目录震中');
    const found=!!(data.mw&&data.solution80);
    setText('[data-mechanism80]',found?data.solution80+'　Mw '+Number(data.mw).toFixed(2):data.note80);
    setText('[data-analysis80]',found?'本站波形解'+(data.note80&&data.note80!=='震源机制'?' · '+data.note80:''):'');
    if(found&&data.dc80){
      if(badge.getAttribute('src')!==data.dc80)badge.src=data.dc80;
      badge.hidden=false;
    }else{badge.hidden=true;badge.removeAttribute('src');}
  }
  function target(row){
    // Retain some geographical context around the selected epicentre. Longitude
    // is continuous at the antimeridian. A pole can never approach the limb.
    const lon=row.lon*rad;
    if(!shell.open){
      // Keep the chosen epicentre on the fully illuminated part of the
      // hemisphere. The desktop composition has type below and to the right.
      const narrow=matchMedia('(max-width:860px)').matches;
      const a=narrow ? .25 : .34, b=narrow ? .22 : .18;
      return [lon-a*Math.sin(lon-120*rad)+b,clamp((row.lat*(narrow ? .82 : .96)-(narrow ? 4 : 20))*rad)];
    }
    return [lon-.58*Math.sin(lon-120*rad)/(zoom*zoom),row.lat*(1-.48/(zoom*zoom))*rad];
  }
  function project(lon,lat){
    const delta=lon-camera[0], c=Math.cos(lat), s=Math.sin(lat);
    const y=c*Math.cos(delta), cs=Math.cos(camera[1]), sn=Math.sin(camera[1]);
    return [c*Math.sin(delta), y*sn-s*cs, y*cs+s*sn];
  }
  // Static file previews in some browsers may draw a local PNG but are not
  // allowed to read its pixels. Project small tangent patches on the same
  // orthographic sphere, using drawImage only. Never request a weaker policy.
  function patches(n,moving) {
    const half=n/2, step=moving?5:2, w=image.naturalWidth*step/360;
    const a=step*rad, D=a*half*zoom, u=Math.sin(camera[1]),v=Math.cos(camera[1]);
    ground.setTransform(1,0,0,1,0,0);
    ground.fillStyle='#cad5dc'; ground.fillRect(0,0,n,n);
    for(let j=0;j<180/step;j++){
      const lat=(90-(j+.5)*step)*rad,s=Math.sin(lat),c=Math.cos(lat);
      for(let i=0;i<360/step;i++){
        const d=wrap((-180+(i+.5)*step)*rad-camera[0]), lo=Math.cos(d),hi=Math.sin(d);
        if(c*lo*v+s*u < -a*.6)continue;
        const x=half*(1+zoom*c*hi), y=half*(1+zoom*(c*lo*u-s*v));
        ground.setTransform(c*lo*D, -c*hi*u*D, s*hi*D, (s*lo*u+c*v)*D, x,y);
        const extra=.5+Math.min(.12,1/(D*Math.max(.2,c)));
        ground.drawImage(image,i*w,j*w,w,w,-extra,-extra,extra*2,extra*2);
      }
    }
    ground.setTransform(1,0,0,1,0,0);
  }
  let field=null;
  function paint(n){
    // Invert the orthographic projection at actual pixel centres. The source is
    // north-up, cell-registered at 180°W / 90°N. Wrap neighbours at ±180°.
    if(!field||field.width!==n)field=ground.createImageData(n,n);
    const data=field.data, W=image.naturalWidth,H=image.naturalHeight;
    const cs=Math.cos(camera[1]), sn=Math.sin(camera[1]), step=2/(n*zoom), offset=camera[0]*W/tau;
    for(let j=0;j<n;j++){
      const y=(n*.5-j-.5)*step;
      const k=1-y*y, rim=Math.sqrt(k);
      const lo=Math.max(0,Math.ceil((1-rim*zoom)*n/2-.5)), end=n-lo;
      for(let i=lo, dst=4*(n*j+lo);i<end;i++,dst+=4){
        const x=(i+.5-n*.5)*step, z=Math.sqrt(Math.max(0,k-x*x));
        let u=(W-1)*.5+offset+Math.atan2(x,z*cs-y*sn)*W/tau;
        u-=W*Math.floor(u/W);
        const sinLat=Math.max(-1,Math.min(1,y*cs+z*sn));
        const v=Math.max(0,Math.min(H-1,(H-1)*.5-Math.asin(sinLat)*H/Math.PI));
        const a=u|0,b=v|0, dx=u-a,dy=v-b, L=4*(W*b+a),R=a===W-1?L-4*a:L+4,D=b===H-1?0:W*4;
        const bl=(1-dx)*(1-dy),br=dx*(1-dy),tl=(1-dx)*dy,tr=dx*dy;
        for(let c=0;c<3;c++){
          data[dst+c]=texture[L+c]*bl+texture[R+c]*br+texture[L+D+c]*tl+texture[R+D+c]*tr;
        }
        data[dst+3]=255;
      }
    }
    ground.putImageData(field,0,0);
  }
  // Camera-fixed solar illumination. A separate field leaves the geographical
  // texture untouched. The term at the limb models a thin scattering layer.
  const light=document.createElement('canvas'), lighting=light.getContext('2d');
  let litScale=0;
  function illuminate(r){
    const n=Math.min(520,Math.round(r*2)), factor=2/(n*zoom);
    if(light.width!==n||litScale!==zoom){
      light.width=light.height=n;litScale=zoom;
      const field=lighting.createImageData(n,n), data=field.data;
      for(let j=0;j<n;j++){
        const y=(n*.5-j-.5)*factor;
        for(let i=0,k=4*n*j;i<n;i++,k+=4){
          const x=(i+.5-n*.5)*factor, z=Math.sqrt(Math.max(0,1-x*x-y*y));
          const direct=-.48*x+.44*y+.759*z;
          const dark=.47*(1-Math.min(1,Math.max(0,direct+.10)))**1.8;
          const rim=(1-z)**2.8*(.53+.18*Math.max(0,direct));
          const sheen=.065*Math.max(0,-.254*x+.232*y+.939*z)**14;
          const haze=rim+sheen, opacity=dark*(1-haze)+haze;
          if(opacity<.002)continue;
          const a=haze/opacity;
          data[k]=37+191*a;data[k+1]=47+189*a;data[k+2]=57+184*a;
          data[k+3]=255*opacity;
        }
      }
      lighting.putImageData(field,0,0);
    }
    plot.drawImage(light,-r,-r,2*r,2*r);
  }
  const stage=figure.querySelector('.stage80');
  let stageHeight=0, stageWidth=0;
  function annotation(x,y,z,d){
    const w0=stage.offsetWidth,h0=stage.offsetHeight;
    if(!shell.open&&(stageWidth!==w0||stageHeight!==h0)){
      stageWidth=w0;stageHeight=h0;
      stage.style.setProperty('--right80',w0+'px');
      stage.style.setProperty('--base80',h0+'px');
    }
    const width=Math.min(w0,d),height=Math.min(h0,d);
    const u=(1+x*zoom)*d/2,v=(1+y*zoom)*d/2;
    const edge=zoom*Math.hypot(x,y), hide=z<=0||edge>.988||u>width-6||v>height-6;
    glow.hidden=hide;
    if(!hide){glow.style.left=u+'px';glow.style.top=v+'px';}
    if(hide||width<(shell.open?165:238)){
      tag.hidden=true;leader.setAttribute('visibility','hidden');
      return;
    }
    tag.hidden=false;
    const w=tag.offsetWidth,h=tag.offsetHeight;
    const gap=Math.min(66,width*.105);
    const right=u+w+gap<width-2||(u-w-gap<2&&u<width*.5);
    const dx=right?1:-1;
    const horiz=right?Math.min(width-w-2,u+gap):Math.max(2,u-w-gap);
    const above=v>h+gap*.84+5;
    const vert=Math.min(height-h-1,above?v-h-gap*.84:v+gap*.84);
    tag.style.transform='translate('+Math.round(horiz)+'px,'+Math.round(vert)+'px)';
    const endX=right?horiz:horiz+w,endY=vert+h/2,elbow=endX-dx*gap*.34;
    const sx=elbow-u,sy=endY-v,len=Math.hypot(sx,sy)||1;
    const line='M'+(u+sx*10/len)+' '+(v+sy*10/len)+'L'+elbow+' '+endY+'H'+endX;
    leader.removeAttribute('visibility');
    for(const path of leader.children)path.setAttribute('d',line);
  }
  function draw(moving=false){
    if(!camera||!ready||!current||figure.hidden)return;
    const d=base.offsetWidth;
    if(!d)return;
    const full=Math.round(Math.min(1360,d*Math.min(3,Math.max(1.65,devicePixelRatio))));
    const n=moving?Math.min(448,Math.round(d)):full;
    if(base.width!==n)base.width=base.height=n;
    if(points.width!==full)points.width=points.height=full;
    if(texture)paint(n);else patches(n,moving);
    plot.setTransform(1,0,0,1,0,0);plot.clearRect(0,0,full,full);
    const r=full/2,px=full/d;
    plot.save();plot.translate(r,r);
    illuminate(r);
    const radius=r*zoom;
    plot.beginPath();
    function line(meridian,angle){
      let pen=false;
      for(let a=meridian?-90:-180;a<=(meridian?90:180);a+=1.5){
        const [x,y,z]=project((meridian?angle:a)*rad,(meridian?a:angle)*rad);
        if(z<0){pen=false;continue;}
        if(pen)plot.lineTo(x*radius,y*radius);else plot.moveTo(x*radius,y*radius);
        pen=true;
      }
    }
    for(let a=-180;a<180;a+=30)line(true,a);
    for(let a=-60;a<=60;a+=30)line(false,a);
    plot.strokeStyle='rgba(255,255,255,.56)';plot.lineWidth=.76*px;plot.stroke();
    function circle(x,y,size,fill,stroke,width=1){
      plot.beginPath();plot.arc(x*radius,y*radius,size*px,0,tau);
      if(fill){plot.fillStyle=fill;plot.fill();}
      if(stroke){plot.lineWidth=width*px;plot.strokeStyle=stroke;plot.stroke();}
    }
    const scale=Math.min(1,Math.max(.68,d/360));
    for(const row of shown){
      if(row===current)continue;
      const [x,y,z]=project(row.lon*rad,row.lat*rad);
      if(z>.035)circle(x,y,3.1*scale,'rgba(167,49,33,.82)','rgba(255,255,255,.88)',.8);
    }
    const [x,y,z]=project(current.lon*rad,current.lat*rad);
    if(z>0){
      circle(x,y,11.5*scale,'rgba(208,48,25,.14)','rgba(182,37,22,.8)',1.15);
      circle(x,y,6.6*scale,'#d63320','#fff',2.15*scale);
    }
    plot.restore();
    annotation(x,y,z,d);pixelSize=d;
  }
  function select(row,instant=false){
    if(!row)return;
    const changed=current!==row;
    if(changed)current?.el.classList.remove('aim80');
    current=row;row.el.classList.add('aim80');
    figure.dataset.selected=row.id;
    describe(row);
    if(!changed&&!instant)return;
    clear();
    const goal=target(row);
    if(instant||!ready||!camera||reduced.matches){
      camera=goal;draw();return;
    }
    const start=camera, lon=wrap(goal[0]-start[0]), lat=goal[1]-start[1];
    const distance=Math.hypot(lon,lat), duration=285+Math.min(distance*185,435);
    if(distance<.003){camera=goal;draw();return;}
    const when=performance.now();
    function advance(time){
      const t=Math.max(0,Math.min(1,(time-when)/duration));
      const s=t*t*(3-2*t);
      if(t>=1||reduced.matches){camera=goal;draw();return;}
      camera=[start[0]+lon*s,start[1]+lat*s];draw(true);
      frame=requestAnimationFrame(advance);
    }
    frame=requestAnimationFrame(advance);
  }
  function reset(rows, preferred){
    shown=rows;figure.hidden=failed||!rows.length;
    previous.disabled=next.disabled=rows.length<2;
    if(!rows.length){
      cancelAnimationFrame(frame);current?.el.classList.remove('aim80');
      current=null;return;
    }
    select(preferred||rows[0],true);
  }
  function step(direction){
    const row=shown[(shown.indexOf(current)+direction+shown.length)%shown.length];
    if(row){choose(row);figure.querySelector('[data-step80]').textContent=row.link.getAttribute('aria-label');}
  }
  previous.addEventListener('click',()=>step(-1));
  next.addEventListener('click',()=>step(1));
  const trigger=figure.querySelector('[data-view80]'), enlarge=figure.querySelector('[data-full80]');
  const host=figure.parentNode, anchor=figure.nextSibling;
  const shell=root.querySelector('#dialog80').content.firstElementChild.cloneNode(true);
  const viewer=shell.querySelector('.viewerbody80'), exit=shell.querySelector('[data-exit80]');
  const resetView=shell.querySelector('[data-home80]'), smaller=shell.querySelector('[data-out80]');
  const larger=shell.querySelector('[data-in80]'), sizeButton=shell.querySelector('[data-font80]');
  const output=shell.querySelector('[data-scale80]');
  let origin=null,scrollTop=0,dragged=false,finish=0,redraw=0;
  const contacts=new Map();
  const clear=()=>{cancelAnimationFrame(frame);cancelAnimationFrame(redraw);clearTimeout(finish);redraw=0;};
  function quick(){
    if(!redraw)redraw=requestAnimationFrame(()=>{redraw=0;draw(true);});
    clearTimeout(finish);
    finish=setTimeout(()=>{cancelAnimationFrame(redraw);redraw=0;draw();},125);
  }
  function zoomUI(){
    output.value=Math.round(zoom*100)+'%';smaller.disabled=zoom<=1;larger.disabled=zoom>=4;
  }
  function changeZoom(value){
    if(!shell.open)return;
    const next=Math.max(1,Math.min(4,value));
    if(next===zoom)return;
    cancelAnimationFrame(frame);
    const [a,b]=target(current);
    zoom=next;zoomUI();
    const [c,d]=target(current);
    camera=[wrap(camera[0]+wrap(c-a)),clamp(camera[1]+d-b)];
    quick();
  }
  function recenter(){
    clear();zoom=1;zoomUI();select(current,true);
  }
  function open(button){
    if(!ready||!current||shell.open||typeof shell.showModal!=='function')return;
    clear();origin=button;scrollTop=window.scrollY;
    if(!shell.isConnected)root.append(shell);
    host.style.minHeight=host.offsetHeight+'px';
    viewer.append(figure);
    document.documentElement.classList.add('viewer80-open');
    shell.showModal();zoomUI();select(current,true);
    exit.focus({preventScroll:true});
  }
  function close(){
    clear();contacts.clear();zoom=1;dragged=false;
    host.insertBefore(figure,anchor);host.style.removeProperty('min-height');
    document.documentElement.classList.remove('viewer80-open');
    figure.classList.remove('moving80');
    select(current,true);origin?.focus({preventScroll:true});origin=null;
    if(Math.abs(scrollY-scrollTop)>1)window.scrollTo({top:scrollTop,behavior:'instant'});
  }
  trigger.addEventListener('click',e=>{
    if(dragged&&e.detail){dragged=false;return;}
    if(!shell.open)open(trigger);
  });
  trigger.addEventListener('dblclick',e=>{
    if(!shell.open||dragged)return;
    e.preventDefault();changeZoom(zoom<1.98?2:1);
  });
  enlarge.addEventListener('click',()=>open(enlarge));
  exit.addEventListener('click',()=>shell.close());
  shell.addEventListener('close',close);
  sizeButton.addEventListener('click',()=>{
    const large=shell.classList.toggle('large80');
    sizeButton.setAttribute('aria-pressed',String(large));
    sizeButton.title=large?'恢复文字大小':'放大地震信息文字';
    sizeButton.setAttribute('aria-label',sizeButton.title);
    sizeButton.querySelector('sup').textContent=large?'−':'+';
  });
  resetView.addEventListener('click',recenter);
  smaller.addEventListener('click',()=>changeZoom(zoom/1.25));
  larger.addEventListener('click',()=>changeZoom(zoom*1.25));
  shell.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowUp')step(-1);
    else if(e.key==='ArrowRight'||e.key==='ArrowDown')step(1);
    else if(e.key==='+'||e.key==='=')changeZoom(zoom*1.25);
    else if(e.key==='-'||e.key==='_')changeZoom(zoom/1.25);
    else if(e.key==='0'||e.key==='Home')recenter();
    else return;
    e.preventDefault();e.stopPropagation();
  });
  // The document always owns ordinary scrolling. The map receives wheel input
  // only inside its own modal and never consumes browser zoom shortcuts.
  stage.addEventListener('wheel',e=>{
    if(!shell.open||e.ctrlKey||e.metaKey)return;
    e.preventDefault();changeZoom(zoom*Math.exp(-Math.sign(e.deltaY)*.15));
  },{passive:false});
  const clamp=p=>Math.min(Math.PI*.5,Math.max(-Math.PI*.5,p));
  const span=()=>{
    if(contacts.size!==2)return 0;
    const [a,b]=contacts.values();return Math.hypot(a.x-b.x,a.y-b.y);
  };
  // Two-finger zoom may begin with a finger on the moving annotation.
  // Preserve native links for taps. Suppress navigation only after a drag.
  tag.addEventListener('click',e=>{
    if(dragged&&e.detail){dragged=false;e.preventDefault();}
  });
  stage.addEventListener('pointerdown',e=>{
    const onLabel=tag.contains(e.target);
    if(!shell.open&&onLabel){dragged=false;return;}
    if(!trigger.contains(e.target)&&!onLabel)return;
    if(!ready||e.button!==0||(!shell.open&&e.pointerType==='touch'))return;
    if(!contacts.size)dragged=false;
    contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    (onLabel?tag:trigger).setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    const before=contacts.get(e.pointerId);
    if(!before)return;
    const dx=e.clientX-before.x,dy=e.clientY-before.y,old=span();
    if(!dragged&&Math.hypot(dx,dy)<4&&!old)return;
    contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});dragged=true;
    figure.classList.add('moving80');
    cancelAnimationFrame(frame);
    if(old){changeZoom(zoom*span()/old);return;}
    const factor=2.5/(trigger.offsetWidth*zoom);
    camera=[wrap(camera[0]-dx*factor),clamp(camera[1]+dy*factor)];
    quick();
  });
  function end(e){
    if(!contacts.delete(e.pointerId)||contacts.size)return;
    figure.classList.remove('moving80');
    if(dragged){clear();draw();}
  }
  for(const ev of ['pointercancel','lostpointercapture','pointerup'])stage.addEventListener(ev,end);
  image.decoding='async';
  image.onload=()=>{
    if(image.naturalWidth!==image.naturalHeight*2||image.naturalWidth>4096){disable();return;}
    if(location.protocol!=='file:'){
      const source=document.createElement('canvas');
      source.width=image.naturalWidth;source.height=image.naturalHeight;
      try{
        const ctx=source.getContext('2d',{willReadFrequently:true});
        ctx.drawImage(image,0,0);
        texture=ctx.getImageData(0,0,source.width,source.height).data;
      }catch{texture=null;}
      source.width=source.height=0;
    }
    ready=true;figure.hidden=!current;draw();figure.dataset.loaded='true';
  };
  image.onerror=disable;
  image.src=root.dataset.texture;
  function resize(){
    if(!current||shell.open&&pixelSize===base.offsetWidth)return;
    if(pixelSize!==base.offsetWidth||stageWidth!==stage.offsetWidth||stageHeight!==stage.offsetHeight){
      if(!shell.open){clear();camera=target(current);}
      draw();
    }
  }
  if(window.ResizeObserver){
    const observer=new ResizeObserver(resize);observer.observe(base);observer.observe(stage);
  }
  else window.addEventListener('resize',resize);
  return {reset,select,link,current:()=>current};
}
(()=>{
  const root=document.querySelector('.route-index .catalogue66, .route-history .directory80');
  if(!root){
    // Legacy reports have a root-level breadcrumb. Match it to an actual,
    // recent visit in this tab, and only reuse local catalogue parameters.
    const back=document.querySelector('.crumb a[href^="index.html?event="],body[class*="route-e-"] .crumb a[href="index.html"]');
    if(!back)return;
    try{
      const id=new URL(back.href).searchParams.get('event')||location.pathname.split('/').pop().replace(/\.html$/,'');
      const recent=JSON.parse(sessionStorage.getItem('rl-last-query')||'null');
      if(recent?.id!==id||Date.now()-recent.at>3600000||recent.q.length>680)return;
      const full=recent.route==='history',q=new URLSearchParams(recent.q);
      const keys=full?['tz','q','sort','from','to','page','mag','year','kind']:['tz','q','sort','from','to','page','level','mechanism','product'];
      for(const key of [...q.keys()])if(!keys.includes(key))q.delete(key);
      q.set('event',id);
      back.href=(full?'history.html?':'index.html?')+q.toString()+(full?'#case-':'#event-')+id;
      if(full){
        const text=[...back.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
        if(text)text.nodeValue='完整目录';
      }
    }catch{}
    return;
  }
  const $=(s,scope=root)=>scope.querySelector(s);
  const $$=(s,scope=root)=>[...scope.querySelectorAll(s)];
  const shared=root.classList.contains('directory80'), full=root.dataset.scope==='full';
  const list=$('#results66'), bar=$('.tools66'), results=$('[data-count]');
  const refine=$('.refine66'), criteria=$('.criteria66'), dateBox=$('.dates66');
  const after=$('[data-from]'), before=$('[data-to]'), error=$('[data-error]');
  const query=$('[name=q]'), clearButton=$('[data-clear-q]'), chips=$('[data-chips]');
  const sort=$('[data-sort]'), level=$('[data-level]'), mech=$('[data-mechanism]'), product=$('[data-filter]');
  const year=$('[data-year80]'), status=$('[data-kind80]');
  const filters=full?{q:query,mag:level,year,kind:status,sort}:{q:query,level,mechanism:mech,product,sort};
  const defaults=Object.fromEntries(Object.entries(filters).map(([k,f])=>[k,f.value]));
  const firstZone='cst', hint=query.placeholder;
  const toHome=shared&&full?[...document.querySelectorAll('header .topnav a[href="index.html"]')]:[];
  const more=$('[data-more]'), back=$('[data-back]'), pageSize=+list.dataset.pageSize||30;
  const empty=$('[data-empty]'), updates=$('#updates79'), pagers=$('.paging80,.paging66');
  const prefix=full?'case-':'event-';
  const elsewhere=new Set(($('#other80')?.content.textContent||'').split(' ').filter(Boolean));
  let zone=firstZone, lo='', hi='', kind='all', arrival='', page=1, lastOrder='';
  let shown=[], selection=-1;
  const iso=ms=>new Date(ms).toISOString();
  const parseDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&iso(Date.parse(s)).slice(0,10)===s?s:'';
  const monthEnd=m=>iso(Date.UTC(+m.slice(0,4),+m.slice(5),0)).slice(0,10);
  const choice=f=>f&&f.value!=='all'?f.value:'';
  function eventRow(el,i){
    const d=el.dataset, link=$('.event-id',el);
    return {...lookup77.record(d.entry,d.origin,d.magnitude,d.mw,d.search,zone),
      el,link,i,stamp:$('time',el),kind:d.kind,mech:d.mech,tags:d.product.split(/\s+/),
      lat:+d.lat,lon:+d.lon,name:$('h2',link).firstChild?.textContent||'',en:$('[lang=en]',link)?.textContent||''};
  }
  const rows=$$('[data-entry]',list).map(eventRow);
  const active=updates?$$('[data-entry]',updates).map(eventRow):[];
  const byId=new Map([...rows,...active].map(r=>[r.id,r]));
  const atlas=shared?locator80(root,row=>atlas?.select(row)):null;
  function updateTime(){
    const label=zone==='utc'?'UTC':'北京时间', months=new Set();
    if(shared){
      const suffix=zone==='utc'?'?tz=utc':'';
      $('.full80').href=(full?'index.html':'history.html')+suffix;
      for(const a of toHome)a.href='index.html'+suffix;
    }
    for(const b of $$('[data-zone-choice]'))b.setAttribute('aria-pressed',String(b.dataset.zoneChoice===zone));
    for(const r of [...rows,...active]){
      const bj=iso(r.time+28800000);
      r.shown=zone==='utc'?r.utc:bj;r.day=r.shown.slice(0,10);
      if(r.kind!=='current'||!shared)months.add(r.day.slice(0,7));
      $('span',r.stamp).textContent=r.day;$('b',r.stamp).textContent=r.shown.slice(11,19);
      $('[data-zone]',r.el).textContent=label;
      r.stamp.title=zone==='utc'?bj.slice(0,19).replace('T',' ')+' 北京时间':r.utc.slice(0,19).replace('T',' ')+' UTC';
      const d=r.el.dataset;
      const facts=shared?d.unit+' '+d.magnitude+(d.depth?'，深度 '+d.depth+' km':'')+'，':'';
      r.link.setAttribute('aria-label',r.name+'，'+r.shown.slice(0,19).replace('T',' ')+' '+label+'，'+facts+'查看地震详情');
    }
    const group=$('.months66');group.replaceChildren();
    for(const m of [...months].sort().reverse()){
      const b=document.createElement('button');b.type='button';b.dataset.month=m;b.textContent=m;
      b.addEventListener('click',()=>{lo=m+'-01';hi=monthEnd(m);closeDates(true);update();});
      group.append(b);
    }
  }
  function updateChips(){
    clearButton.hidden=!query.value;$('kbd').hidden=!!query.value;
    const month=lo&&hi&&lo.endsWith('-01')&&hi===monthEnd(lo.slice(0,7))?lo.slice(0,7):'';
    const period=(lo||hi)?month||(lo===hi?lo:(lo||'起始')+' 至 '+(hi||'至今')):'';
    $('[data-period]').textContent=month||(period?'日期范围':'发震日期');
    $('.dates66 summary').classList.toggle('active66',!!period);
    for(const b of $$('[data-month]'))b.setAttribute('aria-pressed',String(b.dataset.month===month));
    chips.replaceChildren();
    function chip(label,reset){
      const b=document.createElement('button'),span=document.createElement('span');
      span.textContent=label;b.type='button';b.append(span);b.setAttribute('aria-label','移除 '+label);
      b.addEventListener('click',()=>{reset();update();query.focus({preventScroll:true});});chips.append(b);
    }
    if(period)chip(period,()=>{lo='';hi='';});
    for(const f of [level,mech,product,year,status]){
      if(!f)continue;
      f.classList.toggle('active66',!!choice(f));
      if(choice(f))chip(f.options[f.selectedIndex].textContent,()=>{f.value='all';});
    }
    $('.selected66').hidden=!chips.childElementCount;
    for(const b of $$('[data-kind-choice]'))b.setAttribute('aria-pressed',String(b.dataset.kindChoice===kind));
  }
  function save(){
    const url=new URL(location.href);
    const put=(k,v)=>v?url.searchParams.set(k,v):url.searchParams.delete(k);
    for(const [k,f] of Object.entries(filters)){
      const value=f.value===defaults[k]?'':f.value;
      put(k,k==='mag'&&value?String(+value):value);
    }
    if(!full)put('kind',kind!=='all'?kind:'');
    put('tz',zone==='utc'?'utc':url.searchParams.get('tz')==='bj'?'bj':'');
    put('from',lo);put('to',hi);put('page',page>1?page:'');
    put('event',arrival);put('pin','');
    if(full&&arrival)url.hash='#case-'+arrival;
    else if(url.hash.startsWith('#'+prefix)&&url.hash!=='#'+prefix+arrival)url.hash='';
    if(location.protocol==='file:'){
      try{history.replaceState({catalogue66:url.search},'');}catch{}
    }else if(url.href!==location.href)history.replaceState(null,'',url);
  }
  function remember(row){
    if(!row)return;
    try{
      const q=history.state?.catalogue66??location.search;
      sessionStorage.setItem('rl-last-query',JSON.stringify({id:row.id,at:Date.now(),q,route:full?'history':'index'}));
    }catch{}
  }
  function fullSearch(){
    if(!shared||full)return;
    const q=new URLSearchParams();
    if(query.value.trim())q.set('q',query.value.trim());
    if(lo)q.set('from',lo);
    if(hi)q.set('to',hi);
    if(choice(level))q.set('mag',String(+level.value));
    if(sort.value!=='date')q.set('sort',sort.value);
    if(zone==='utc')q.set('tz','utc');
    $('[data-elsewhere]').href='history.html'+(q.toString()?'?'+q.toString():'');
    $('.feedback80').hidden=!!shown.length;
  }
  function reset(){
    for(const [k,f] of Object.entries(filters))f.value=defaults[k];
    lo='';hi='';kind='all';
  }
  function update(keep=false){
    if(!keep){page=1;arrival='';}
    selection=-1;$('[data-active-name]').textContent='';
    const tests=lookup77.termsFor(query.value,byId);
    const direction=sort.value==='old'?1:-1;
    if(lastOrder!==sort.value){
      rows.sort((a,b)=>(sort.value==='size'?b.magnitude-a.magnitude:0)||direction*(a.time-b.time)||a.i-b.i);
      if(lastOrder||sort.value!=='date'){
        const fragment=document.createDocumentFragment();
        for(const r of rows)fragment.append(r.el);
        list.insertBefore(fragment,empty);
      }
      lastOrder=sort.value;
    }
    let matches=rows.filter(r=>(kind==='all'||r.kind===kind)&&
      (!lo||r.day>=lo)&&(!hi||r.day<=hi)&&(!choice(year)||r.day.startsWith(year.value))&&
      (!choice(level)||r.magnitude>=+level.value)&&(!choice(mech)||r.mech===mech.value)&&
      (!choice(product)||r.tags.includes(product.value))&&(!choice(status)||r.tags.includes(status.value))&&
      tests.every(test=>test(r)));
    const target=byId.get(arrival);
    // A report link is authoritative even when its previous filters are stale.
    if(target&&!matches.includes(target)&&!active.includes(target)){
      const previous=sort.value;reset();sort.value=previous;
      matches=rows.slice();
    }
    const index=matches.indexOf(target);
    if(index>=0)page=Math.floor(index/pageSize)+1;
    const pages=Math.ceil(matches.length/pageSize);
    page=Math.max(1,Math.min(page,pages));
    shown=matches.slice((page-1)*pageSize,page*pageSize);
    const visible=new Set([...shown,...active]);
    for(const r of [...rows,...active]){
      const hide=!visible.has(r);
      if(r.el.hidden!==hide)r.el.hidden=hide;
      if(!hide&&r.el.hasAttribute('data-lazy-dc')){
        const pic=$('image[data-dc]',r.el);
        if(pic){pic.setAttribute('href',pic.dataset.dc);pic.removeAttribute('data-dc');}
        r.el.removeAttribute('data-lazy-dc');
      }
      r.el.classList.toggle('arrival66',r===target);
      if(full)r.link.classList.toggle('marked77',r===target);
      r.el.classList.remove('key66');
    }
    empty.hidden=!!matches.length;
    $('.fields80,.fields66').hidden=!shown.length&&!active.length;
    results.textContent=matches.length+' 场';
    results.title='匹配 '+matches.length+' 场，共 '+rows.length+' 场';
    pagers.hidden=pages<=1;back.disabled=page<=1;more.disabled=page>=pages;
    $('[data-pages]').textContent=page+' / '+pages;
    updateChips();save();fullSearch();
    const selected=target||(keep&&visible.has(atlas?.current())?atlas?.current():null);
    atlas?.reset([...active,...shown],selected);
  }
  function closeDates(focus=false){
    dateBox.open=false;
    if(focus)$('summary',dateBox).focus({preventScroll:true});
  }
  function applyDates(){
    if(after.value&&before.value&&after.value>before.value){error.hidden=false;before.focus();return;}
    lo=after.value;hi=before.value;closeDates(true);update();
  }
  function expand(value){
    refine.setAttribute('aria-expanded',String(value));criteria.classList.toggle('show66',value);
    if(!value)closeDates();
  }
  if(shared){
    $('.bar80').append(criteria,$('.selected66'));
    root.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!e.defaultPrevented&&!dateBox.open&&criteria.classList.contains('show66')){
        expand(false);refine.focus({preventScroll:true});
      }
    });
  }
  refine.addEventListener('click',()=>expand(refine.getAttribute('aria-expanded')!=='true'));
  dateBox.addEventListener('toggle',()=>{if(dateBox.open){after.value=lo;before.value=hi;error.hidden=true;}});
  $('[data-done]').addEventListener('click',applyDates);
  $('[data-period-reset]').addEventListener('click',()=>{lo='';hi='';closeDates(true);update();});
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(dateBox.open&&!dateBox.contains(e.target))closeDates();
  });
  dateBox.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();closeDates(true);}
    else if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();applyDates();}
  });
  for(const b of $$('[data-zone-choice]'))b.addEventListener('click',()=>{
    zone=b.dataset.zoneChoice;updateTime();update(true);
  });
  for(const b of $$('[data-kind-choice]'))b.addEventListener('click',()=>{kind=b.dataset.kindChoice;update();});
  for(const b of $$('[data-reset]'))b.addEventListener('click',()=>{
    reset();closeDates();update();query.focus({preventScroll:true});
  });
  for(const b of [back,more])b.addEventListener('click',()=>{
    page+=b===back?-1:1;arrival='';update(true);
    list.scrollIntoView({block:'start'});shown[0]?.link.focus({preventScroll:true});
  });
  for(const f of Object.values(filters))if(f!==query)f.addEventListener('change',()=>update());
  function clearQuery(){query.value='';update();query.focus({preventScroll:true});}
  clearButton.addEventListener('click',clearQuery);
  query.addEventListener('input',e=>{if(!e.isComposing)update();});
  query.addEventListener('compositionend',()=>update());
  query.addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Escape'){e.preventDefault();if(query.value)clearQuery();else query.blur();return;}
    if(!shown.length)return;
    if(e.key==='Enter'){
      e.preventDefault();if(selection>=0||query.value.trim()||shown.length===1)shown[Math.max(0,selection)].link.click();
    }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      if(selection>=0)shown[selection].el.classList.remove('key66');
      selection=selection<0?(e.key==='ArrowUp'?shown.length-1:0):(selection+(e.key==='ArrowDown'?1:-1)+shown.length)%shown.length;
      const r=shown[selection];r.el.classList.add('key66');r.el.scrollIntoView({block:'nearest'});
      atlas?.select(r);$('[data-active-name]').textContent=r.link.getAttribute('aria-label');
    }
  });
  query.addEventListener('blur',()=>{
    if(selection>=0)shown[selection].el.classList.remove('key66');
    selection=-1;
  });
  document.addEventListener('keydown',e=>{
    if(root.querySelector('.explorer80[open]')||e.key!=='/'||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.target.matches('input,textarea,select,[contenteditable]'))return;
    e.preventDefault();closeDates();query.focus();query.select();
  });
  if(shared){
    const pick=e=>byId.get(e.target.closest('[data-entry]')?.dataset.entry);
    // Follow the row under a stationary pointer as the document scrolls.
    // Neither a scroll listener nor the inline globe consumes wheel input.
    let pointer=null,scrolled=0;
    const hover=row=>{if(row&&row!==atlas?.current())atlas?.select(row);};
    document.addEventListener('pointermove',e=>{
      pointer=null;
      if(e.pointerType==='touch'||e.buttons||!e.target.closest('.list80'))return;
      pointer=[e.clientX,e.clientY];hover(pick(e));
    },{passive:true});
    document.addEventListener('keydown',()=>{pointer=null;},true);
    document.addEventListener('pointerdown',()=>{pointer=null;},true);
    document.addEventListener('pointerout',e=>{if(!e.relatedTarget)pointer=null;});
    window.addEventListener('blur',()=>{pointer=null;});
    window.addEventListener('scroll',()=>{
      if(!pointer||scrolled)return;
      scrolled=requestAnimationFrame(()=>{
        scrolled=0;
        if(!pointer||root.querySelector('.explorer80[open]'))return;
        const target=document.elementFromPoint(...pointer);
        if(target)hover(pick({target}));
      });
    },{passive:true});
    root.addEventListener('focusin',e=>{const row=pick(e);if(row)atlas?.select(row);});
    root.addEventListener('keydown',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||!['ArrowUp','ArrowDown'].includes(e.key))return;
      const row=pick(e);if(!row)return;
      const all=[...active,...shown],i=all.indexOf(row)+(e.key==='ArrowUp'?-1:1);
      if(all[i]){e.preventDefault();all[i].link.focus();}
    });
    root.addEventListener('click',e=>{
      const row=pick(e)||(e.target.closest('[data-open80],[data-go80],[data-pin80]')?atlas?.current():null);
      if(!row||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      remember(row);
    },true);
  }else{
    list.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button||e.target.closest('a,button,input,select,details')||getSelection()?.toString())return;
      const row=e.target.closest('[data-entry]');if(!row)return;
      const link=$('.event-id',row);
      if(e.ctrlKey||e.metaKey||e.shiftKey)window.open(link.href,'_blank','noopener');else if(!e.altKey)link.click();
    });
  }
  const thin=matchMedia('(max-width:480px)');
  const responsive=()=>{
    query.placeholder=thin.matches&&hint.startsWith('搜索地名')?'地名、日期或震级':hint;
    for(const [i,opt]of [...sort.options].entries())opt.label=thin.matches?['最新','最早','震级'][i]:opt.textContent;
  };
  responsive();thin.addEventListener?.('change',responsive);
  function init(){
    const p=location.protocol==='file:'&&history.state?.catalogue66!==undefined?
      new URLSearchParams(history.state.catalogue66):new URLSearchParams(location.search);
    for(const [k,el] of Object.entries(filters)){
      let requested=p.get(k);
      if(full&&k==='mag'&&requested)requested=Number(requested).toFixed(1);
      el.value=requested||defaults[k];if(!el.value)el.value=defaults[k];
    }
    lo=parseDate(p.get('from')||'');hi=parseDate(p.get('to')||'');
    if(lo&&hi&&lo>hi){lo='';hi='';}
    zone=p.get('tz')==='utc'?'utc':p.get('tz')==='bj'?'cst':firstZone;
    kind=$$('[data-kind-choice]').some(b=>b.dataset.kindChoice===p.get('kind'))?p.get('kind'):'all';
    const event=p.get('event')||p.get('pin')||(location.hash.startsWith('#'+prefix)?location.hash.slice(prefix.length+1):'');
    if(!full&&elsewhere.has(event)){
      const target=new URL('history.html',location.href);
      target.searchParams.set('event',event);if(zone==='utc')target.searchParams.set('tz','utc');
      target.hash='case-'+event;location.replace(target.href);return;
    }
    if(!full&&['grid','mechanism','ai'].includes(p.get('kind'))&&product.value==='all'){
      product.value=p.get('kind');if(!product.value)product.value='all';
    }
    arrival=byId.has(event)||updates?.contains(document.getElementById(prefix+event))?event:'';
    page=Math.max(1,Math.trunc(Number(p.get('page')))||1);
    bar.hidden=false;updateTime();update(true);
    if(arrival)requestAnimationFrame(()=>document.getElementById(prefix+arrival)?.scrollIntoView({block:'nearest'}));
    else if(updates&&p.get('kind')==='current')updates.scrollIntoView({block:'start'});
  }
  init();
  window.addEventListener('pageshow',e=>{if(e.persisted)update(true);});
  window.addEventListener('popstate',init);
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
        if(back){back.href='../../index.html?'+q.toString()+'#event-'+id;back.textContent='返回震源速报';}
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
;(()=>{
for(const host of document.querySelectorAll('.pred79')){
  const sel=host.querySelector('[data-pick79]'), groups=[...host.querySelectorAll('[data-choice79]')];
  if(!sel||groups.length<2||groups.length!==sel.options.length)continue;
  const update=()=>groups.forEach(g=>{g.hidden=g.dataset.choice79!==sel.value;});
  sel.addEventListener('change',update);sel.addEventListener('input',update);
  sel.closest('label').hidden=false;update();
  window.addEventListener('pageshow',update);
}
})();

// Keep the document's native scrolling and normal browser zoom. No copy of a report or its figures.
;(()=>{
  const doc=document.documentElement, page=document.querySelector('main');
  if(!page||!page.querySelector('.study77,.eventheader')||page.querySelector('.directory80'))return;
  const crumb=page.querySelector('.crumb77,.crumb');
  if(!crumb)return;
  const tools=document.createElement('div');
  tools.className='reading79';tools.setAttribute('role','group');tools.setAttribute('aria-label','阅读选项');
  const make=(attr,label,icon,action)=>{
     const btn=document.createElement('button');
     btn.type='button';btn.dataset[attr]='';btn.title=label;btn.setAttribute('aria-label',label);
     btn.textContent=icon;btn.addEventListener('click',action);tools.append(btn);return btn;
  };
  let level=0;
  function scale(to){
     level=Math.max(0,Math.min(3,to));
     if(level)page.dataset.textScale=String(level);else delete page.dataset.textScale;
     minus.disabled=!level;plus.disabled=level===3;
     meter.textContent=['原字号','大一档','大两档','大三档'][level];
  }
  const minus=make('readerMinus','缩小正文字号','A−',()=>scale(level-1));
  const plus=make('readerPlus','放大正文字号','A+',()=>scale(level+1));
  const meter=document.createElement('span');meter.className='sr79';
  meter.setAttribute('role','status');meter.setAttribute('aria-live','polite');tools.append(meter);
  let focus=false,own=false;
  function display(state){
     focus=state;
     doc.classList.toggle('focus79',state);
     full.textContent=state?'退出全屏':'全屏';
     full.setAttribute('aria-pressed',String(state));
     full.setAttribute('aria-label',full.title=state?'退出全屏阅读':'全屏阅读本次地震');
  }
  async function leave(){
     if(!focus)return;
     display(false);
     if(own&&document.fullscreenElement===doc)try{await document.exitFullscreen();}catch{}
     own=false;
  }
  async function enter(){
     if(focus){await leave();return;}
     display(true);
     if(!document.fullscreenElement && document.fullscreenEnabled&&doc.requestFullscreen){
        try{await doc.requestFullscreen({navigationUI:'hide'});own=true;
            if(!focus&&document.fullscreenElement===doc){await document.exitFullscreen();own=false;}
        }catch{own=false;}
     }
  }
  const full=make('readerFull','全屏阅读本次地震','全屏',enter);
  full.setAttribute('aria-pressed','false');
  const close=document.createElement('button');close.className='readerExit79';
  close.type='button';close.textContent='退出全屏';close.setAttribute('aria-label','退出全屏阅读');
  close.addEventListener('click',async()=>{await leave();full.focus({preventScroll:true});});
  document.body.append(close);
  document.addEventListener('fullscreenchange',()=>{if(own&&document.fullscreenElement!==doc){own=false;display(false);}});
  document.addEventListener('keydown',e=>{
     if(focus&&e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]')){e.preventDefault();leave();}
  });
  window.addEventListener('pagehide',()=>{display(false);own=false;});
  if('IntersectionObserver'in window){
     const watcher=new IntersectionObserver(([x])=>close.classList.toggle('beyond79',!x.isIntersecting));
     watcher.observe(full);
  }else close.classList.add('beyond79');
  crumb.classList.add('hasReader79');crumb.append(tools);scale(0);
})();
;(()=>{
  const tech=document.querySelector('details#finite');
  if(!tech)return;
  const locate=()=>{
    if(location.hash!=='#finite')return;
    tech.open=true;
    requestAnimationFrame(()=>tech.scrollIntoView({block:'start'}));
  };
  window.addEventListener('hashchange',locate);locate();
})();
