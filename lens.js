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
    const i=Math.max(0,parts.findIndex(p=>p.id===key||(anchor&&p.contains(anchor))));
    selected=i;
    for(let n=0;n<parts.length;n++){
      if(n===i){tabs[n].setAttribute('aria-current','location');parts[n].classList.add('active');}
      else{tabs[n].removeAttribute('aria-current');parts[n].classList.remove('active');}
    }
    const x=tabs[i].offsetLeft,w=tabs[i].offsetWidth;
    if (x<toc.scrollLeft||x+w>toc.scrollLeft+toc.clientWidth)toc.scrollLeft=Math.max(0,x-26);
    if(scroll&&key&&key===parts[i].id)book.scrollIntoView({behavior:'instant',block:'start'});
    else if(scroll&&anchor&&parts[i].contains(anchor)){
      const pad=(toc.closest('.event-toc')||toc).getBoundingClientRect().height+12;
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
    part.appendChild(footer);
  });
  book.classList.add('enhanced');
  show(false);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a||!a.hash||a.pathname!==location.pathname||!tabs.some(t=>t.hash===a.hash)||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(location.hash!==a.hash) history.pushState({},'',a.hash);
    show(true);tabs[selected].focus({preventScroll:true});
  });
  toc.addEventListener('keydown',e=>{
    const move=({ArrowLeft:-1,ArrowRight:1,Home:-selected,End:tabs.length-1-selected})[e.key];
    if(typeof move!=='number')return;
    e.preventDefault();
    const idx=(selected+move+tabs.length)%tabs.length;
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
  const form=document.querySelector('.filters'), root=document.querySelector('.catalog');
  if (!form || !root) return;
  const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
  const rows=$$('article.entry',root), empty=$('[data-empty]'), count=$('[data-count]'), search=$('[name=q]');
  const type=$('[data-filter]'), mechanism=$('[data-mechanism]'), sort=$('[data-sort]');
  const lo=$('[data-from]'), hi=$('[data-to]'), cal=$('.range60'), months=$('.months'), period=$('[data-period]');
  const map=$('#mapview'), pins=$$('[data-pin]'), panels=$$('[data-inset]'), steps=$('.stepper');
  const params=new URLSearchParams(location.search);
  const bindings={q:search,product:type,mechanism,sort,from:lo,to:hi};
  const defaults=Object.fromEntries(Object.entries(bindings).map(([k,e])=>[k,e.value]));
  let zone='cst', selected='', candidates=[], kind='all';
  const kinds=$$('[data-kind-choice]');
  const code=(s)=>s.normalize('NFKC').toLowerCase().replace(/[年月/.]/g,'-').replace(/日/g,'').replace(/[·\s]+/g,' ').trim();
  const display=t=>new Date(Date.parse(t)+(zone==='cst'?28800000:0)).toISOString();
  const day=t=>display(t).slice(0,10);
  const setUrl=()=>{
    const next=new URL(location.href);
    for (const [k,v] of Object.entries(bindings)){
      if(v.value && v.value!==defaults[k])next.searchParams.set(k,v.value);
      else next.searchParams.delete(k);
    }
    if(kind!=='all')next.searchParams.set('kind',kind);else next.searchParams.delete('kind');
    if(zone==='utc')next.searchParams.set('tz',zone);else next.searchParams.delete('tz');
    if(selected)next.searchParams.set('event',selected);
    else next.searchParams.delete('event');
    if(next.href!==location.href && location.protocol!=='file:')history.replaceState(null,'',next);
  };
  function locate(id) {
    changeMap(id);
    const top=map.getBoundingClientRect().top;
    if(top<-6 || top>innerHeight*.65) {
      const smooth=!matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({top:Math.max(0,scrollY+top-16),behavior:smooth?'smooth':'instant'});
    }
  }
  function changeMap(id,store=true){
    selected=candidates.includes(id)?id:candidates[0]||'';
    map.hidden=!selected; steps.hidden=candidates.length<2;
    $('.stepper [data-index]').textContent=(1+candidates.indexOf(selected))+' / '+candidates.length;
    for(const x of panels)x.hidden=x.dataset.inset!==selected;
    for(const x of pins){
      x.classList.toggle('off',!candidates.includes(x.dataset.pin));
      if(x.dataset.pin===selected)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current');
    }
    for(const row of rows)row.classList.toggle('onmap',row.dataset.entry===selected);
    if(store)setUrl();
  }
  function changeZone(value){
    zone=value==='utc'?'utc':'cst';
    for (const el of $$('[data-zone]'))el.textContent=zone==='utc'?'UTC':'北京时间';
    for (const btn of $$('[data-zone-choice]'))btn.setAttribute('aria-pressed',String(btn.dataset.zoneChoice===zone));
    for (const t of $$('[data-time]')){
      const s=display(t.dateTime);
      $('span',t).textContent=s.slice(0,10);$('b',t).textContent=s.slice(11,19);
    }
    months.replaceChildren();
    const all=Array.from(new Set(rows.map(r=>day(r.dataset.origin).slice(0,7)))).sort().reverse();
    for(const m of all){
      const b=document.createElement('button'); b.type='button'; b.textContent=m;b.dataset.month=m;
      b.addEventListener('click',()=>{
        lo.value=m+'-01'; hi.value=new Date(Date.UTC(Number(m.slice(0,4)),Number(m.slice(5,7)),0)).toISOString().slice(0,10);
        done();update();
      });months.append(b);
    }
  }
  function update(use=''){
    const terms=code(search.value).split(' ').filter(Boolean);
    const bad=!!(lo.value && hi.value && hi.value<lo.value);
    $('[data-error]').hidden=!bad;
    period.textContent=(lo.value||hi.value)?(lo.value===hi.value?lo.value:(lo.value||'开始')+' – '+(hi.value||'至今')):'全部时间';
    period.title=period.textContent;cal.classList.toggle('active',!!(lo.value||hi.value));
    for(const b of $$('[data-month]'))b.classList.toggle('active',lo.value===b.dataset.month+'-01'&&hi.value.startsWith(b.dataset.month));
    const diff=(a,b)=>Date.parse(b.dataset.origin)-Date.parse(a.dataset.origin);
    rows.sort((a,b)=>(sort.value==='size'?Number(b.dataset.magnitude)-Number(a.dataset.magnitude):0)||(sort.value==='old'?-1:1)*diff(a,b));
    const visible=[];
    for(const row of rows){
      const data=row.dataset, d=day(data.origin), text=code(data.search+' '+d+' '+display(data.origin).slice(11,19));
      const match=(kind==='all'||data.kind===kind)&&terms.every(t=>text.includes(t)||(/^\d{4}-/.test(t)&&text.includes(t.replace(/-(\d)(?!\d)/g,'-0$1').replace(/-$/,'')))) &&
        (type.value==='all'||data.product.split(' ').includes(type.value)) &&
        (mechanism.value==='all'||data.mech===mechanism.value) &&
        (!lo.value||d>=lo.value) && (!hi.value||d<=hi.value);
      row.hidden=!match; if(match)visible.push(data.entry);
      if(row.nextSibling!==empty)root.insertBefore(row,empty);
    }
    for(const x of kinds)x.setAttribute('aria-pressed',String(kind===x.dataset.kindChoice));
    empty.hidden=!!visible.length; count.textContent=visible.length+' 场';
    candidates=visible.filter(k=>panels.some(p=>p.dataset.inset===k));
    changeMap(use);
  }
  function done(){cal.open=false;$('summary',cal).focus({preventScroll:true});}
  for(const pin of pins)pin.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();locate(pin.dataset.pin);
  });
  for (const row of rows)row.addEventListener('click',e=>{
    if(!e.target.closest('a,button,select,input,summary') && !getSelection()?.toString())locate(row.dataset.entry);
  });
  map.addEventListener('keydown',ev=>{
    const dir=ev.key==='ArrowLeft'?-1:ev.key==='ArrowRight'?1:0;
    if(!dir || ev.altKey || ev.metaKey || ev.ctrlKey || !candidates.length)return;
    ev.preventDefault();changeMap(candidates[(candidates.indexOf(selected)+dir+candidates.length)%candidates.length]);
  });
  for (const btn of $$('[data-next]'))btn.addEventListener('click',()=>{
    if(candidates.length)changeMap(candidates[(candidates.indexOf(selected)+Number(btn.dataset.next)+candidates.length)%candidates.length]);
  });
  for(const button of kinds)button.addEventListener('click',()=>{kind=button.dataset.kindChoice;update();});
  for(const button of $$('[data-zone-choice]'))button.addEventListener('click',()=>{changeZone(button.dataset.zoneChoice);update(selected);});
  for(const btn of $$('[data-reset]'))btn.addEventListener('click',()=>{
    for(const [k,v] of Object.entries(bindings))v.value=defaults[k];
    kind='all';cal.open=false;update();search.focus({preventScroll:true});
  });
  for(const field of [type,mechanism,sort,lo,hi])field.addEventListener('change',()=>update());
  search.addEventListener('input',()=>update());
  $('[data-done]').addEventListener('click',()=>{if(lo.value&&hi.value&&hi.value<lo.value){lo.focus();return;}done();update();});
  $('[data-period-reset]').addEventListener('click',()=>{lo.value=hi.value='';done();update();});
  for(const kind of ['click','focusin'])document.addEventListener(kind,e=>{if(cal.open&&!cal.contains(e.target))cal.open=false;});
  cal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();done();}});
  for(const [k,el] of Object.entries(bindings)){
    if(!params.has(k))continue;
    el.value=params.get(k);if(!el.value)el.value=defaults[k];
  }
  if(kinds.length){$('.switchset').hidden=false;if(kinds.some(x=>x.dataset.kindChoice===params.get('kind')))kind=params.get('kind');}
  changeZone(params.get('tz'));update(params.get('event'));
  form.hidden=false;$('.timebuttons').hidden=false;

  window.addEventListener('pageshow',e=>{if(e.persisted)update(selected);});
})();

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
        if(idx>=0)move(keys[idx].dataset.choose,false,false);
      });
    }
  }
})();
