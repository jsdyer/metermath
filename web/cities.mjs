import {cities,dayNames,estimate,money} from './rates.mjs';
import {clock} from './model.mjs';
const $=id=>document.getElementById(id);
function node(tag,text,css){
  const e=document.createElement(tag);
  e.textContent=text;
  if(css)e.className=css;
  return e;
}
const original=$('coverage').textContent;
const minute=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(0,2))*60+Number(s.slice(3)):NaN;
const clean=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
for(const [k,name] of Object.entries(dayNames))$('day').add(new Option(name,k));
function compareCities(day,start,end){
  const box=$('ranges');
  box.replaceChildren();
  // A holiday in one city need not be free in the others.
  $('across').hidden=day==='holiday';
  if($('across').hidden)return;
  box.append(node('h3',dayNames[day]+' · '+clock(start)+'–'+clock(end)+' local time'));
  const ranges=Object.keys(cities).filter(k=>k!=='vancouver').map(city=>{
    const costs=estimate(city,day,start,end).filter(r=>!r.over).map(r=>r.cents);
    return {city,lo:Math.min(...costs),hi:Math.max(...costs)};
  });
  const top=Math.max(1,...ranges.map(r=>r.hi));
  for(const {city,lo,hi} of ranges){
    const row=node('button',''),bar=node('span','','bar');
    row.type='button';
    row.append(node('span',cities[city].name),node('b',hi<0?'Over limits':lo===hi?money(lo):money(lo)+'–'+money(hi)));
    // The bar ends at the highest estimate. Its darker part marks the lowest.
    bar.setAttribute('aria-hidden','true');
    if(hi>0){
      bar.style.width=(100*hi/top)+'%';
      const floor=node('span','');
      floor.style.width=(100*lo/hi)+'%';
      bar.append(floor);
    }else bar.style.width='0';
    const track=node('span','','rail');track.append(bar);row.append(track);
    row.onclick=()=>{
      navigate(city,[day,start,end]);
      $('rate-title').focus();
      $('rate-title').scrollIntoView({block:'start'});
    };
    box.append(row);
  }
  box.append(node('p','Dark bars show the lowest price. Light bars reach the highest. Select a city for details.'));
}
function display(){
  const city=$('city').value,day=$('day').value;
  const start=minute($('arrive').value),end=minute($('leave').value);
  const total=$('total'),list=$('prices');
  total.replaceChildren();list.replaceChildren();$('across').hidden=true;
  $('halifax-session').hidden=true;
  let rows;
  try{rows=estimate(city,day,start,end);}
  catch(e){total.textContent=e.message;return;}
  compareCities(day,start,end);
  const query=clean($('filter').value);
  rows=rows.filter(r=>clean(r.name).includes(query)).sort((a,b)=>a.over-b.over||a.cents-b.cents);
  if(!rows.length){total.textContent='No match. Try part of the street name or a zone number.';return;}
  const fits=rows.filter(r=>!r.over);
  const lo=fits[0]?.cents,hi=fits.at(-1)?.cents;
  total.append(node('span',dayNames[day]+' · '+clock(start)+'–'+clock(end)+' · '+(end-start)+' min','eyebrow'),
    node('strong',!fits.length?'Over the listed limits':lo===hi?money(lo):money(lo)+' to '+money(hi)),
    node('p',fits.length+' of '+rows.length+' options priced. '+(lo!==hi?'The difference is '+money(hi-lo)+'. ':'')+'Confirm the limit on your sign.'));
  if(city==='halifax'&&day==='sat'&&start<1080&&end>480){
    $('halifax-session').hidden=false;
    total.append(node('p','Downtown zones B, C and H cost '+money(rows.find(r=>r.name.startsWith('Zone B')).cents)+' each for this visit. Register during paid hours, even for a free stay. Other listed zones have no Saturday charge.'));
  }
  for(const r of rows){
    const card=node('details','',r.over?'over':''),head=node('summary',''),name=node('span','');
    name.append(node('b',r.name),node('small',r.limit));
    head.append(name,node('strong',r.over?'Over limit':money(r.cents)));
    card.append(head);
    if(r.over)card.append(node('p','Choose a shorter stay or another space. The breakdown below shows where the visit crosses paid hours.','notes'));
    for(const {from,to,rate} of r.lines){
      card.append(node('p',clock(from)+'–'+clock(to)+' · '+(to-from)+' min · '+(rate?money(rate)+'/h ≈ '+money(Math.round((to-from)*rate/60)):'Included at no charge')));
    }
    for(const note of r.notes)card.append(node('p',note,'notes'));
    if(!r.over)card.append(node('p','Estimated total '+money(r.cents),'reason'));
    if(r===rows[0]||(city==='halifax'&&day==='sat'&&r.name.startsWith('Zone B')))card.open=true;
    list.append(card);
  }
}
function sample(values){
  const [day,start,end]=values??cities[$('city').value].sample;
  $('day').value=day;$('arrive').value=clock(start);$('leave').value=clock(end);$('filter').value='';
  display();
}
function show(city,values){
  if(!Object.hasOwn(cities,city))city='vancouver';
  const nearby=city==='vancouver',info=cities[city];
  $('city').value=city;
  $('nearby').hidden=$('vancouver-source').hidden=!nearby;
  $('schedule').hidden=nearby;
  $('coverage').textContent=nearby?original:info.mode+' · Compare the published prices for a sample visit, then change the day or times. Only Vancouver supports a nearby meter search.';
  if(nearby){
    import('./app.mjs').catch(()=>{$('summary').textContent='Unable to load Vancouver meters. Reload to retry.';});
    return;
  }
  $('filter-box').hidden=city!=='st-johns';
  $('rate-title').textContent=info.name;
  $('example').textContent=info.try;
  $('hours').textContent=info.hours;
  $('fees').textContent=info.note;
  $('sources').replaceChildren(...info.links.map(([name,url])=>{const a=node('a',name);a.href=url;return a;}));
  sample(values);
}
function fromURL(){
  show(new URL(location.href).searchParams.get('city'));
  $('across').open=location.hash==='#across';
  if($('across').open)$('across').scrollIntoView();
}
function navigate(city,values){
  const url=new URL(location.href);
  url.hash='';
  if(city==='vancouver')url.searchParams.delete('city');
  else url.searchParams.set('city',city);
  if(url.href!==location.href)history.pushState(null,'',url);
  show(city,values);
}
$('city').onchange=()=>navigate($('city').value);
addEventListener('popstate',fromURL);
addEventListener('hashchange',()=>{if(location.hash==='#across')$('across').open=true;});
$('tariff').oninput=display;
$('tariff').onsubmit=e=>{e.preventDefault();display();$('total').scrollIntoView({block:'nearest'});};
$('reset-example').onclick=()=>sample();
fromURL();
