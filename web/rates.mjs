import {streets} from './st-johns.mjs';

// Ordinary passenger spaces. Hours use local clock minutes. Rates are integer
// cents per hour. Source links and the scope of each comparison travel together.
const wpa='https://theparkingstore.winnipeg.ca/theparkingstore/';
export const cities={
  vancouver:{name:'Vancouver, BC',mode:'Nearby meters'},
  victoria:{
    name:'Victoria, BC',mode:'Five downtown zones',sample:['sun',660,780],try:'Compare a two-hour visit on Sunday and Saturday. Zone 1 changes both its price and its time limit.',
    hours:'Daily from 8 a.m. to 8 p.m. Sunday has its own rates. Use the pay station or ParkVictoria for Sunday pricing.',
    note:'These are regular spaces. Check signs for shorter stays, including 20-minute spaces. Accessible permit holders have a separate Sunday concession.',
    links:[['City rates and free holidays','https://www.victoria.ca/getting-around/parking/street-parking'],['Find a parking zone','https://vicmap.maps.arcgis.com/apps/instant/basic/index.html?appid=a76d480f508d4236b251534ffe4bbe2b']]
  },
  halifax:{
    name:'Halifax and Dartmouth, NS',mode:'Zones A to H',sample:['sat',660,750],try:'Try 90 minutes on Saturday in downtown Halifax or Dartmouth. Then switch to a weekday to see the midday rate changes.',
    hours:'Weekdays from 8 a.m. to 6 p.m. Saturday charges apply only in B, C and H during those hours. Register even for the free first hour. Sundays have no meter charge.',
    note:'Rates from July 2026. Buy time in 15-minute steps. The estimate rounds paid parking time up to the next step. Check the sign for exceptions. HotSpot can add 10¢ per transaction or a subscription fee. Pay stations have no session fee.',
    links:[['Municipal rates and Saturday rules','https://www.halifax.ca/transportation/parking/street-parking'],['Find a zone (PDF)','https://www.halifax.ca/sites/default/files/documents/transportation/parking/Parking%20Pay%20Zones%20Map_1.pdf']]
  },
  'st-johns':{
    name:'St. John’s, NL',mode:'Street names and zone numbers',sample:['weekday',960,1110],try:'Compare Water Street with Churchill Square. Only the part before 6 p.m. carries a weekday charge.',
    hours:'Weekdays from 8 a.m. to 6 p.m. Weekends and listed holidays have no meter charge.',
    note:'The city lists downtown at $1.75 an hour and Churchill Square at $1. Optional PayByPhone texts cost extra. Check winter bans, street cleaning and seasonal closures. Two locations marked inactive are omitted.',
    links:[['City rates, locations and holidays','https://www.stjohns.ca/resident-services/parking/paid-on-street-parking/'],['Find your zone number','https://experience.arcgis.com/experience/dd3f31b7844d4355af5a0eda56039743/']]
  },
  fredericton:{
    name:'Fredericton, NB',mode:'Four meter types',sample:['weekday',600,690],try:'Compare a 90-minute visit at a two-hour and a four-hour meter. The longer limit also has a lower hourly price.',
    hours:'Weekdays from 8 a.m. to 5 p.m., excluding holidays.',
    note:'Match the time limit printed on a single-space meter. HST is included. Lots, garages and permit spaces have separate rules.',
    links:[['City meter prices and limits','https://www.fredericton.ca/resident-services/parking/and-street-parking']]
  },
  regina:{
    name:'Regina, SK',mode:'Two downtown zones',sample:['weekday',900,1020],try:'Compare two hours in the downtown core and on its edge. Change the arrival to 4 p.m. to see when charges stop.',
    hours:'Weekdays from 8 a.m. to 5 p.m. Weekends and statutory holidays have no meter charge.',
    note:'Check the posted limit even outside paid hours. It usually ranges from two to four hours. Ordinary spaces only. Loading rates, voucher prices and promotions are separate.',
    links:[['City rates, signs and map','https://www.regina.ca/transportation-roads-parking/parking/']]
  },
  saskatoon:{
    name:'Saskatoon, SK',mode:'Pay station and app',sample:['weekday',510,570],try:'Arrive at 8:30 a.m. and leave at 9:30. Compare the pay station with one Parkedin transaction.',
    hours:'Monday to Saturday from 9 a.m. to 6 p.m. Sundays and listed holidays have no meter charge.',
    note:'Public pay areas use $2.50 an hour. Unused time follows your plate across city pay areas. Observe each sign’s limit. The app uses zone 1333 and adds 15¢ per transaction.',
    links:[['City rates and payment rules','https://www.saskatoon.ca/moving-around/parking/public-pay-parking'],['Pay areas (PDF)','https://www.saskatoon.ca/sites/default/files/documents/community-services/parking-services/flexparking_map.pdf']]
  },
  winnipeg:{
    name:'Winnipeg, MB',mode:'Downtown and hospital rates',sample:['sat',600,780],try:'Try three hours on Saturday. Most downtown spaces include two hours at no charge. Hospital areas are an exception.',
    hours:'Typical paid hours run from 8 a.m. to 5:30 p.m. Monday to Saturday. Check the sign for rush-hour closures and shorter hours. Sundays have no charge.',
    note:'Examples assume the usual two-hour downtown signs or four-hour hospital signs. On Saturday use the downtown offer only where permitted. The two free hours can come before or after paid time. Check limits on holidays. Optional PayByPhone texts cost extra.',
    links:[['City rates and extensions',wpa+'parkingInfo/onStreetParking.stm'],['Saturday and holiday rules',wpa+'parkingInfo/PaidParkingPaymentMethods.stm'],['Demand areas',wpa+'parkinginfo/parking-demand-area-map.stm']]
  }
};
export const dayNames={weekday:'Monday to Friday',sat:'Saturday',sun:'Sunday',holiday:'Confirmed free holiday'};
const fixed=(name,rate,from,to,limit=null,extra={})=>({name,bands:[[from,to,rate]],limit,...extra});
const halifaxBands={
  A:[[480,1020,250],[1020,1080,150]],
  B:[[480,600,325],[600,780,475],[780,1020,325],[1020,1080,150]],
  C:[[480,660,325],[660,840,475],[840,1020,325],[1020,1080,150]],
  D:[[480,840,475],[840,1020,250],[1020,1080,150]],
  H:[[480,660,325],[660,840,400],[840,1080,150]]
};
export function schedules(city,day){
  const sat=day==='sat',sun=day==='sun',weekday=day==='weekday';
  if(city==='halifax')return [...'ABCDEFGH'].map(z=>({
    name:'Zone '+z+('BC'.includes(z)?' · Downtown Halifax':z==='H'?' · Downtown Dartmouth':''),
    bands:weekday?(halifaxBands[z]??halifaxBands.A):sat&&'BCH'.includes(z)?[[480,1080,200]]:[],
    free:sat?60:0,step:15
  }));
  if(city==='victoria')return [400,300,300,250,200].map((r,i)=>fixed('Zone '+(i+1),sun?(i?150:250):r,480,1200,sun?[240,240,240,240,1440][i]:[90,240,120,240,1440][i]));
  if(city==='st-johns')return streets.map(([id,street,limit])=>fixed(id+' · '+street,[1392,1393].includes(id)?100:175,480,1080,limit));
  if(city==='fredericton')return [[30,300],[60,250],[120,250],[240,200]].map(([m,r])=>fixed(m===30?'30-minute meter':m/60+'-hour meter',r,480,1020,m));
  if(city==='regina')return [fixed('Zone A · Downtown core',250,480,1020),fixed('Zone B · Downtown edge',150,480,1020)];
  if(city==='saskatoon')return [fixed('Pay station',250,540,1080,null,{minimum:25}),fixed('Parkedin app',250,540,1080,null,{minimum:50,app:true})];
  if(city==='winnipeg')return [['Downtown · Lower demand',175],['Downtown · Higher demand',275],['Health Sciences Centre or St. Boniface Hospital area',275]].map(([name,r],i)=>
    fixed(name,r,480,1050,i===2?240:sat?240:120,{free:sat&&i!==2?120:0,extension:weekday?30:0}));
  throw Error('Choose a city with a published schedule.');
}
export const money=cents=>'$'+(cents/100).toFixed(2);
const duration=m=>m%60?m+' min':m/60+' h';
export function estimate(city,day,start,end){
  if(!Object.hasOwn(dayNames,day)||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>1440)throw Error('Choose an arrival and a later departure on the same day.');
  const open=day!=='holiday'&&(day==='weekday'||city==='victoria'||(day==='sat'&&['halifax','winnipeg','saskatoon'].includes(city)));
  return schedules(city,day).map(r=>{
    const bands=open?r.bands:[];
    const overlap=(a,b)=>Math.max(0,Math.min(b,end)-Math.max(a,start));
    const inside=bands.reduce((n,[a,b])=>n+overlap(a,b),0);
    const step=r.step||1;
    const rounded=inside?Math.min(Math.max(0,bands.at(-1)[1]-end),Math.ceil(inside/step)*step-inside):0;
    const lines=[],notes=[];
    let free=r.free||0,units=0,paid=0;
    if(end-start>inside)notes.push(duration(end-start-inside)+' outside paid hours.');
    if(rounded)notes.push('Added '+rounded+' min to reach the next 15-minute purchase.');
    if(city==='halifax'&&inside&&free)notes.push('Register your plate, even if you owe $0.');
    for(const [a,b,rate] of bands){
      const from=Math.max(start,a),to=Math.min(end+rounded,b);
      if(to<=from)continue;
      const gift=Math.min(free,to-from);
      if(gift)lines.push({from,to:from+gift,rate:0});
      free-=gift;
      if(to>from+gift)lines.push({from:from+gift,to,rate});
      units+=(to-from-gift)*rate;
      paid+=to-from-gift;
    }
    let cents=Math.round(units/60);
    if(paid&&r.minimum>cents){cents=r.minimum;notes.push('Minimum purchase applies at '+money(r.minimum)+'.');}
    if(paid&&r.app){
      const count=Math.ceil(paid/180);
      // Each new purchase has its own 50-cent minimum.
      const last=paid%180||180;
      if(count>1&&last<12){
        cents=(count-1)*750+50;
        notes.push('The final app transaction has a 50¢ minimum.');
      }
      cents+=15*count;
      notes.push('Includes '+money(15*count)+' for '+count+' app transaction'+(count===1?'':'s')+' at 15¢ each. One session covers up to three hours.');
    }
    let over=false,limit='Check the posted limit';
    if(r.limit&&day!=='holiday'&&!(city==='winnipeg'&&day==='sun')){
      limit=duration(r.limit)+' usual limit';
      if(inside>r.limit){
        if(inside<=r.limit+(r.extension||0))notes.push('Requires a separately purchased extension after the maximum expires. Confirm the sign permits it.');
        else over=true;
      }else if(end-start>r.limit)notes.push('Your whole stay exceeds the usual limit. Check when that limit applies.');
    }
    return {name:r.name,cents,over,limit,lines,notes};
  });
}
