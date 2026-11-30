// Runs on every Vercel build (after unzip.js). Writes today's horoscope and lucky colours
// (Asia/Bangkok date) into the static HTML so search engines see fresh text every day.
const fs=require('fs'),path=require('path'),vm=require('vm');
const dist=path.join(__dirname,'dist'),SITE='https://luckystory.online',INDEXNOW_KEY='f870cdf80694f8cd808194201f7658b8';
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const f of['d-main','d-more'])vm.runInContext(fs.readFileSync(path.join(dist,'js',f+'.js'),'utf8'),ctx);
const D=ctx.D,T='︎';
const bkk=new Date(Date.now()+7*3600e3),Y=bkk.getUTCFullYear(),M=bkk.getUTCMonth(),Dd=bkk.getUTCDate();
const pad=n=>String(n).padStart(2,'0'),KEY=`${Y}-${pad(M+1)}-${pad(Dd)}`;
const dateObj=new Date(Date.UTC(Y,M,Dd,5)),WD=dateObj.getUTCDay();
const thLong=dateObj.toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
function rng(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}
 return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
const ASPN={all:'ภาพรวม',love:'ความรัก',work:'การงาน',money:'การเงิน',health:'สุขภาพ'};
function reading(i){const r=rng(D.zod[i].k+KEY+'day');
 const asp=Object.keys(ASPN).map(a=>{const sc=Math.min(5,Math.max(1,Math.round(1.5+r()*3.9))),t=sc>=4?0:sc===3?1:2,b=D.hs[a][t],i1=Math.floor(r()*b.length);let i2=Math.floor(r()*b.length);if(i2===i1)i2=(i1+1)%b.length;const tp=D.tip[a][t];return{a,sc,txt:b[i1],txt2:b[i2],tip:tp[Math.floor(r()*tp.length)]}});
 return{asp,color:D.luckyColors[Math.floor(r()*12)],num:1+Math.floor(r()*99),time:D.goodTime[Math.floor(r()*5)],dir:D.dirs[Math.floor(r()*8)]}}
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const P=D.planets,ORD=D.taksaOrder,ROLE=D.taksaRole;
const rolesFrom=p=>{const s=ORD.indexOf(p);return ROLE.map((x,i)=>({...x,i,p:ORD[(s+i)%8]}))};
const sec=h=>`<section class="band seo" id="today-text">${h}</section>`;
function put(file,marker,html){const f=path.join(dist,file);if(!fs.existsSync(f))return;let s=fs.readFileSync(f,'utf8');if(!s.includes(marker))return;
 s=s.replace(marker,html).replace(/<meta name="description" content="([^"]*)">/,(m0,c)=>m0).replace('</head>',`<meta property="article:modified_time" content="${KEY}T00:05:00+07:00">\n</head>`);fs.writeFileSync(f,s)}

/* each sign page */
const R=D.zod.map((z,i)=>({z,r:reading(i)}));
R.forEach(({z,r})=>put(`horoscope/${z.k}.html`,`<!--DAILY:${z.k}-->`,sec(`<div class="post"><h2>ดวงราศี${z.th}วันนี้ ${thLong}</h2>${r.asp.map(x=>`<h3>${ASPN[x.a]} ${stars(x.sc)}</h3><p>${x.txt} ${x.txt2}</p><p><b>คำแนะนำ:</b> ${x.tip}</p>`).join('')}<p class="tp">สีนำโชค <b>${r.color}</b> · เลขนำโชค <b>${r.num}</b> · เวลาดี <b>${r.time}</b> · ทิศมงคล <b>${r.dir}</b></p></div>`)));
/* horoscope overview */
put('horoscope.html','<!--DAILY-->',sec(`<h2>ดวงวันนี้ 12 ราศี ประจำ${thLong}</h2>${R.map(({z,r})=>`<h3><a href="/horoscope/${z.k}">${z.g}${T} ราศี${z.th}</a> ${stars(r.asp[0].sc)}</h3><p>${r.asp[0].txt} ความรัก ${stars(r.asp[1].sc)} การงาน ${stars(r.asp[2].sc)} การเงิน ${stars(r.asp[3].sc)} · สีนำโชค ${r.color} · เลขนำโชค ${r.num}</p>`).join('')}`));
/* colours */
const rs=rolesFrom(WD+1);
const colorsHtml=h=>`<h2>${h}</h2><ul>${[2,3,6,1,4,5,0].map(i=>`<li><b>สี${P[rs[i].p].c}</b> ตำแหน่ง${rs[i].k} (${rs[i].m}) ${D.colorUse[i]}</li>`).join('')}<li><b>ควรเลี่ยงสี${P[rs[7].p].c}</b> ตำแหน่งกาลกิณี</li></ul>`;
put('lucky-colors.html','<!--DAILY-COLORS-->',sec(colorsHtml(`สีเสื้อมงคลวันนี้ ${thLong}`)));
put('index.html','<!--DAILY-HOME-->',sec(colorsHtml(`สีเสื้อมงคลวันนี้ ${thLong}`)+`<h2>ดวงวันนี้ 12 ราศีแบบย่อ</h2><div class="linkgrid">${R.map(({z,r})=>`<a href="/horoscope/${z.k}"><b>${z.g}${T} ราศี${z.th} ${stars(r.asp[0].sc)}</b><small>สีนำโชค ${r.color} · เลข ${r.num}</small></a>`).join('')}</div>`));
/* sitemap lastmod for daily pages */
const smf=path.join(dist,'sitemap.xml');let sm=fs.readFileSync(smf,'utf8');
const daily=new Set(['/','/horoscope','/lucky-colors',...D.zod.map(z=>'/horoscope/'+z.k)].map(u=>SITE+u));
sm=sm.replace(/<url><loc>([^<]+)<\/loc><lastmod>[^<]+<\/lastmod>/g,(m0,loc)=>daily.has(loc)?`<url><loc>${loc}</loc><lastmod>${KEY}</lastmod>`:m0);fs.writeFileSync(smf,sm);
/* IndexNow key file */
fs.writeFileSync(path.join(dist,INDEXNOW_KEY+'.txt'),INDEXNOW_KEY);
console.log('daily content written for',KEY);
