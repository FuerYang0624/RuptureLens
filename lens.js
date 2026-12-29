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
  for (const a of document.querySelectorAll('a.pic, a[data-view-image]')) a.addEventListener('click',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    big.alt=(a.querySelector('img') || a.closest('figure').querySelector('img')).alt;
    dialog.querySelector('h2').textContent=big.alt;
    dialog.showModal();reset();display(a.href);document.documentElement.style.overflow='hidden';
  });
  dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if (e.target===dialog && !dialog.querySelector('.tools').contains(e.target)) dialog.close();
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    revision++;
    big.onload=big.onerror=null;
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
    if(selected && selected!==candidates[0])next.searchParams.set('event',selected);
    else next.searchParams.delete('event');
    if(next.href!==location.href && location.protocol!=='file:')history.replaceState(null,'',next);
  };
  // In mixed catalogues, place the selected label first and leave close epicentres intact.
  function annotate(){
    if(!kinds.length)return;
    const svg=$('.world svg'),NS='http://www.w3.org/2000/svg';
    $$('.auto-caption',svg).forEach(x=>x.remove());
    if(!selected)return;
    const visible=pins.filter(x=>!x.classList.contains('off'));
    svg.classList.toggle('auto-locator',visible.some(e=>e.dataset.pin.startsWith('e-')));
    if(!svg.classList.contains('auto-locator'))return;
    const positions=visible.map(e=>{
      const p=$('.point',e);return {e,x:+p.getAttribute('cx'),y:+p.getAttribute('cy'),active:e.dataset.pin===selected};
    }).sort((a,b)=>Number(b.active)-Number(a.active));
    const used=positions.map(({x,y})=>[x-7,y-7,x+7,y+7]);
    const create=(el,attrs,parent)=>{
      const node=document.createElementNS(NS,el);
      for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
      parent.append(node);return node;
    };
    let count=0;
    for(const {e,x,y,active} of positions){
      if(count>=6)break;
      const g=create('g',{class:'auto-caption '+[...e.classList].find(c=>c.startsWith('tone-'))+(active?' active':''),'aria-hidden':'true'},svg);
      const path=create('path',{},g),t=create('text',{},g);
      t.textContent=e.dataset.name;
      const w=t.getComputedTextLength();
      let best=null;
      for(const [dx,dy] of [[22,-13],[-22,-13],[18,18],[-18,18],[8,30],[-8,30],[9,-29],[-9,-29],[40,-4],[-40,-4]]){
        const l=x+dx-(dx<0?w:0),v=y+dy;
        const rect=[l-3,v-9,l+w+3,v+9];
        if(rect[0]<1||rect[2]>359||rect[1]<1||rect[3]>179)continue;
        const n=used.filter(([a,b,c,d])=>a<rect[2]&&c>rect[0]&&b<rect[3]&&d>rect[1]).length;
        if(!best||best.n>n)best={n,rect,l,v,dx,dy};
        if(!n)break;
      }
      if(!best||(!active&&best.n)){g.remove();continue;}
      const {dx,dy,l,v,rect}=best;
      const scale=8/Math.hypot(dx,dy);
      path.setAttribute('d','M'+(x+scale*dx)+' '+(y+scale*dy)+' L'+(x+dx-Math.sign(dx)*2)+' '+v);
      t.setAttribute('x',l);t.setAttribute('y',v+3.5);
      used.push(rect);count++;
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
    annotate();if(store)setUrl();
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
    e.preventDefault();changeMap(pin.dataset.pin);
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
  if(kinds.length && document.fonts)document.fonts.ready.then(annotate);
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
