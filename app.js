const el=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),main='667#swag',now=()=>Date.now(),day=86400000,tz='America/Toronto',date=t=>new Date(t).toLocaleDateString('fr-CA',{timeZone:tz}),hour=t=>Number(new Date(t).toLocaleString('en-GB',{timeZone:tz,hour:'2-digit',hourCycle:'h23'})),blank=id=>({id,games:[],snap:[],mastery:[]}),tiers=['IRON','BRONZE','SILVER','GOLD','PLATINUM','EMERALD','DIAMOND','MASTER','GRANDMASTER','CHALLENGER'],div=['IV','III','II','I'],names=['Fer','Bronze','Argent','Or','Platine','Émeraude','Diamant','Maître','Grand maître','Challenger'],roles={TOP:'Top',JUNGLE:'Jungle',MIDDLE:'Mid',BOTTOM:'ADC',UTILITY:'Support'},queues={420:'Solo/Duo',440:'Flex'},champs=['Azir','Cassiopeia','TahmKench','Jinx','LeeSin','Garen','Ahri','Thresh'],tabs=['Vue d’ensemble','Parties','Champions','Analyse','Amis','Face-à-face']
let real=JSON.parse(localStorage.getItem('trio-live')||'null')||[main,'ノウゼン#Eren','KevinBBLSexyBoy#Loïc'].map(blank),demo=false,idx=0,tab=0,other=1,queue='',role='',champ='',period=30,search='',key='',ready=false,busy=false,version='',dd={},message='',sort='score'
const rankedGame=g=>g&&(g.q===420||g.q===440)
for(const p of real)p.games=p.games.filter(rankedGame).sort((a,b)=>b.ts-a.ts).slice(0,100)
let fake=[main,'Sable#NA1','Poro#QC1','Baron#GG1'].map((id,i)=>{
let p=blank(id);p.u=id;p.updated=now();p.rank={tier:i===1?'PLATINUM':'GOLD',rank:div[(i+1)%4],leaguePoints:58-i*9};let seed=i+21,r=()=>((seed=seed*16807%2147483647)/2147483647)
for(let n=0;n<100;n++){let j=Math.floor(r()*8),min=19+r()*22;p.games.push({mid:'D'+n,ts:p.updated-n*day*.52-r()*day*.45,champ:champs[j],role:['MIDDLE','MIDDLE','UTILITY','BOTTOM','JUNGLE','TOP','MIDDLE','UTILITY'][j],q:n%9?420:440,min,win:r()<.54,k:Math.floor(r()*16),d:Math.floor(r()*10),a:Math.floor(r()*19),cs:Math.round((4+r()*5)*min),dmg:Math.round(min*(380+r()*600)),v:Math.round(r()*54),team:[]})}
for(let n=90;n>=0;n--)p.snap.push({ts:now()-day*n,val:1258+i*24-n*2+Math.round(r()*55)})
p.mastery=champs.slice(0,5).map((name,n)=>({name,championLevel:31-n*5,championPoints:352010-n*67891}));return p})
fake.slice(1).forEach((p,i)=>fake[0].games.forEach((g,n)=>{if(n%(3+i)===i){g.team.push(p.u);p.games[n]={...p.games[n],ts:g.ts,win:g.win,team:[main]}}}))
const group=()=>demo?fake:real,cur=()=>group()[idx],save=()=>{try{localStorage.setItem('trio-live',JSON.stringify(real))}catch{message='Stockage plein. Les nouvelles parties ne sont pas sauvegardées.'}},rank=p=>p.rank?names[tiers.indexOf(p.rank.tier)]+' '+p.rank.rank+' · '+p.rank.leaguePoints+' LP':p.issues?.some(x=>x.startsWith('Rang'))?'Indisponible':p.updated?'Non classé':'—',score=p=>p.rank?tiers.indexOf(p.rank.tier)*400+div.indexOf(p.rank.rank)*100+p.rank.leaguePoints:-1
const sum=(g,k)=>g.reduce((s,x)=>s+x[k],0),pct=g=>g.length?Math.round(sum(g,'win')*100/g.length)+' %':'—',rate=g=>g.length?sum(g,'win')/g.length:-1,kda=g=>g.length?((sum(g,'k')+sum(g,'a'))/Math.max(1,sum(g,'d'))).toFixed(2):'—',per=(g,k)=>g.length?(sum(g,k)/sum(g,'min')).toFixed(k==='dmg'?0:1):'—',filtered=p=>p.games.filter(x=>(!queue||x.q==queue)&&(!role||x.role===role)&&(!champ||x.champ===champ)),table=(heads,rows,keys=[])=>rows.length?'<div class=scroll><table><tr>'+heads.map((h,i)=>keys[i]?sortHeader(h,keys[i]):'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table></div>':'<p>Aucune partie pour cette sélection.</p>',card=(title,value,sub='')=>'<article><small>'+title+'</small><div class=num>'+value+'</div><span class=muted>'+sub+'</span></article>',panel=(title,html)=>'<article><h2>'+title+'</h2>'+html+'</article>',grid=(a,b)=>'<div class=grid>'+a+b+'</div>',stats=(...a)=>'<div class=stats>'+a.join('')+'</div>',options=(arr,v)=>arr.map(([k,l])=>'<option value="'+esc(k)+'" '+(k==v?'selected':'')+'>'+esc(l)+'</option>').join(''),icon=n=>(version&&/^\w+$/.test(n)?'<img alt="" src="https://ddragon.leagueoflegends.com/cdn/'+version+'/img/champion/'+n+'.png" onerror="this.remove()">':'<span class=icon>'+esc(n.slice(0,2))+'</span>')+esc(n),bar=n=>'<div class=track><div style="width:'+Math.max(0,Math.min(100,n))+'%"></div></div>',groups=(g,f)=>Object.entries(Object.groupBy(g,f)).sort((a,b)=>b[1].length-a[1].length)
let boardQueue='',boardRole='',ascending=false,canCoach=false,reviewId=0
const metrics=[
['Taux de victoire',g=>+((rate(g))*100).toFixed(1),'Victoires'],
['KDA',g=>+kda(g),'KDA'],
['CS/min',g=>+per(g,'cs'),'CS/min'],
['Dégâts/min',g=>+per(g,'dmg'),'Dég./min'],
['Vision/min',g=>+(sum(g,'v')/sum(g,'min')).toFixed(2),'Vision/min'],
['Morts par partie',g=>+(sum(g,'d')/g.length).toFixed(1),'Morts/p.'],
['Forme sur 10 parties',g=>Math.round(rate(g.slice(0,10))*100),'Forme']
]
function sortHeader(label,k){
let active=sort===k,dir=active?(ascending?'ascending':'descending'):'none'
return '<th scope="col" aria-sort="'+dir+'"><button class="sortColumn" id="sort-'+k+'" onclick="sortBy(this.id.slice(5))">'+label+' <span aria-hidden="true">'+(active?(ascending?'↑':'↓'):'↕')+'</span></button></th>'
}
function sortBy(k){
let box=document.querySelector('#board .scroll'),left=box?.scrollLeft||0
ascending=sort===k?!ascending:k==='name'||k==='5'
sort=k;render()
box=document.querySelector('#board .scroll')
if(box)box.scrollLeft=left
el('sort-'+k)?.focus({preventScroll:true})
}
function standings(arr){
let modes=Object.entries(queues)
for(let o of arr)o.g=o.g.slice(0,100).filter(x=>(!boardQueue||x.q==boardQueue)&&(!boardRole||x.role===boardRole))
let value=(o,n)=>n==='name'?o.p.id:n==='count'?(o.p.updated?o.g.length:null):n==='score'?(o.p.rank?score(o.p):null):o.g.length?metrics[n][1](o.g):null
let order=(a,b)=>{let x=value(a,sort),y=value(b,sort);return x===y?0:x===null?1:y===null?-1:(ascending?1:-1)*(sort==='name'?x.localeCompare(y,'fr-CA',{numeric:true}):x-y)}
let top=metrics.map((m,n)=>{let v=arr.map(o=>value(o,n)).filter(x=>x!==null);return new Set(v).size<2?null:n===5?Math.min(...v):Math.max(...v)})
let headers=['Joueur','Solo/Duo','N',...metrics.map(m=>m[2]),'Actions']
let rows=arr.sort(order).map(o=>{
 let {p,i,g}=o
 return ['<button class=plain onclick="choose('+i+')"><span class=avatar>'+crest(i)+'</span>'+esc(p.id)+'</button>',rank(p),p.updated?g.length:'—',...metrics.map((m,n)=>{
 if(!g.length)return '—'
 let v=value(o,n),show=v.toLocaleString('fr-CA')+(n===0||n===6?' %':'')
 if(n===6)show+='<div class=formdots title="Plus récente à droite">'+g.slice(0,10).reverse().map(x=>'<i class="'+(x.win?'yes':'no')+'"></i>').join('')+'</div>'
 return '<span class="'+(top[n]===v?'best':'')+'">'+show+'</span>'}),'<button onclick="compare('+i+')">Comparer</button> '+(i?'<button onclick="removeFriend('+i+')">Retirer</button>':'')]
})
return panel('Classement du groupe','<div class="row boardTools"><select aria-label="Mode du groupe" onchange="boardQueue=this.value;render()">'+options([['','Solo/Duo + Flex'],...modes],boardQueue)+'</select><select aria-label="Rôle du groupe" onchange="boardRole=this.value;render()">'+options([['','Tous les rôles'],...Object.entries(roles)],boardRole)+'</select></div>'+table(headers,rows,['name','score','count',...metrics.map((m,i)=>String(i))])+'<p>N = parties retenues parmi les 100 dernières classées disponibles (Solo/Duo et Flex). <span class=best>Or</span> = meilleur résultat de la colonne. Forme = taux de victoire sur les 10 dernières retenues, la plus récente à droite.</p>')
}
function matches(g){
return '<div class="games">'+table(['Résultat','Champion','K / D / A','CS/min','Dég./min','Vision','Mode','Date'],g.map(x=>['<button class="plain '+(x.win?'win':'loss')+'" onclick="review('+cur().games.indexOf(x)+')">'+(x.win?'Victoire':'Défaite')+' ↗</button>',icon(x.champ)+(roles[x.role]?' · '+roles[x.role]:''),x.k+' / '+x.d+' / '+x.a,per([x],'cs'),per([x],'dmg'),x.v,queues[x.q]||x.q,date(x.ts)+' · '+Math.round(x.min)+' min']))+'</div>'}
function breakdownGame(p,x){
let ref=p.games.slice(0,100).filter(y=>y.mid!==x.mid&&y.q===x.q&&y.role===x.role)
let mode=queues[x.q]||'Mode '+x.q,roleName=roles[x.role]||'—'
let lines=[1,2,3,4,5].filter(n=>!(x.q===450&&n===4)).map(n=>{
 let [label,f]=metrics[n],v=f([x]),avg=ref.length?f(ref):null
 let diff=avg===null?0:+(v-avg).toFixed(2)
 return {n,label,v,avg,diff,good:n===5?-diff:diff}})
let lead=lines.filter(l=>l.good>0).sort((a,b)=>b.good/(b.avg||1)-a.good/(a.avg||1))[0]
let focus=lines.filter(l=>l.good<0&&l.n!==1&&!(l.n===2&&x.role==='UTILITY')).sort((a,b)=>a.good/(a.avg||1)-b.good/(b.avg||1))[0]
let tips={2:'Sur le replay, repère deux vagues perdues et vérifie si tu pouvais les prendre avant ton prochain rappel.',3:'Revois le premier combat d’équipe. À quel moment pouvais-tu infliger des dégâts sans t’exposer davantage ?',4:'Avant le prochain objectif, prépare la vision avec un allié et garde une sortie sûre.',5:'Revois les 20 secondes avant ta première mort. Quel adversaire manquait sur la carte et quelle était ta sortie ?'}
let insight=lead?lead.label+' au-dessus de ta référence'+(lead.n===5?' en efficacité, avec moins de morts':'')+'.':''
if(lead?.n===5)insight='Tu as concédé '+Math.abs(lead.diff)+' mort(s) de moins que ta moyenne.'
let advice=tips[focus?.n]||(x.d?tips[5]:'Revois ton premier avantage. As-tu pu le convertir en tour ou en objectif avec ton équipe ?')
let details={champion:String(x.champ).replace(/[^a-zA-Z0-9]/g,'').slice(0,32),mode,role:roleName,minutes:+x.min.toFixed(1),victoire:x.win,kills:x.k,morts:x.d,assists:x.a,cs:x.cs,degats:x.dmg,vision:x.v,autresParties:ref.length,comparaison:lines.map(({label,v,avg})=>[label,v,avg])}
return {ref,lines,insight,advice,details}}
const instruction='Analyse cette partie de League of Legends en français québécois. Chaque ligne compare [statistique, match, référence du même rôle et mode]. Donne un point fort, une priorité et un exercice précis en 150 mots maximum. Tiens compte du rôle et de la taille de l’échantillon. Ne suppose aucune action ou cause sans replay. Utilise seulement ces chiffres.'
function review(i){
let x=cur().games[i];if(!x)return
let rid=++reviewId,{ref,lines,insight,advice,details}=breakdownGame(cur(),x)
let dialog=el('review'),data=JSON.stringify(details)
el('report').innerHTML='<small>'+(demo?'Démo · ':'')+date(x.ts)+' · '+esc(details.mode)+' · '+esc(details.role)+'</small><h2>'+icon(x.champ)+' · <span class="'+(x.win?'win':'loss')+'">'+(x.win?'Victoire':'Défaite')+'</span></h2><b>'+x.k+' / '+x.d+' / '+x.a+' · '+details.minutes+' min</b><p>'+ref.length+' autres parties du même rôle et du même mode dans ton historique.'+(ref.length<5?' Échantillon limité.':'')+'</p>'+table(['Statistique','Match','Référence','Écart'],lines.map(l=>[l.label,l.v,l.avg??'—',!ref.length?'—':'<span class="'+(l.good>0?'win':l.good<0?'loss':'')+'">'+(l.diff>0?'+':'')+l.diff+'</span>']))+'<h3>Bilan statistique</h3>'+esc(insight)+'<p>'+esc(advice)+'</p><div class=row><button class=gold id=copyGame>Copier pour ChatGPT</button>'+(canCoach?'<button id=coach>Analyser avec OpenAI</button>':'')+'</div><p id=reply>Colle le bilan dans ChatGPT pour approfondir. Aucun pseudo ni identifiant de compte n’est inclus.</p><textarea readonly hidden id=manual></textarea>'
dialog.showModal();dialog.scrollTop=0
let reply=el('reply')
el('copyGame').onclick=async()=>{let t=instruction+' '+data;try{await navigator.clipboard.writeText(t);reply.textContent='Copié ! Colle le texte dans cette conversation.'}catch{let a=el('manual');a.hidden=false;a.value=t;a.select();reply.textContent='Copie le texte sélectionné et colle-le dans ChatGPT.'}}
if(canCoach)el('coach').onclick=async e=>{
let b=e.currentTarget;b.disabled=true;reply.textContent='Analyse en cours…'
try{let r=await fetch('/coach',{method:'POST',headers:{'Content-Type':'application/json','X-Trio':'1'},body:data});let j=await r.json();if(!j.text)throw Error();if(rid===reviewId)reply.textContent=j.text}catch{reply.textContent='Analyse indisponible. Utilise Copier pour ChatGPT.'}finally{b.disabled=false}}
}
function breakdown(g,by,n=100){return table([by==='champ'?'Champion':'Rôle','Parties','Victoires','KDA','CS/min'],groups(by==='role'?g.filter(x=>Object.hasOwn(roles,x.role)):g,x=>x[by]).slice(0,n).map(([k,a])=>[by==='champ'?icon(k):roles[k],a.length,pct(a),kda(a),per(a,'cs')]))}
function chart(p){
let a=p.snap.filter(s=>now()-s.ts<=period*day),v=a.map(s=>s.val),lo=Math.min(...v),hi=Math.max(...v),delta=v.at(-1)-v[0]
return panel('Progression Solo/Duo', [7,30,90].map(n=>'<button class="'+(period===n?'gold':'plain')+'" onclick="period='+n+';render()">'+n+' j</button>').join(' ')+(a.length<2?'<p>Deux relevés de rang sont nécessaires. Chaque actualisation ajoute un relevé si ton rang a changé ou si la journée a changé.</p>':' <b class="'+(delta>=0?'win':'loss')+'">'+(delta>0?'+':'')+delta+' LP</b><svg viewBox="0 0 500 136" style="width:100%"><path stroke="#28374a" d="M0 30H500M0 70H500M0 110H500"/><polyline fill="none" stroke="#5dd9bd" stroke-width="3" points="'+a.map(s=>[5+490*(s.ts-a[0].ts)/(a.at(-1).ts-a[0].ts||1),118-100*(s.val-lo)/(hi-lo||1)].join(',')).join(' ')+'"/></svg><div class="spread muted">'+date(a[0].ts)+'<span>'+date(a.at(-1).ts)+'</span></div>'))}
function streak(g){let n=g.findIndex(x=>x.win!==g[0].win);return g.length?(n<0?g.length:n)+(g[0].win?' V':' D'):'—'}
function overview(p,g){let s=score(p),wins=sum(g,'win')
return stats(card('Solo / Duo',rank(p),'Amérique du Nord'),card('Victoires',pct(g),wins+' V · '+(g.length-wins)+' D'),card('KDA',kda(g),per(g,'cs')+' CS/min'),card('Série',streak(g),g.length+' parties sélectionnées'))+grid(chart(p),panel('Objectif Platine',s<0?'En attente de classement':(s>=1600?'<b class=win>Objectif atteint</b>':'<div class=num>'+(1600-s)+' LP</div>avant Platine IV')+bar((s-1200)/4)+'<div class="spread muted">Or IV <span>Platine IV</span></div><p>Estimation à 100 LP par division, hors séries de placement et réinitialisations.</p>'))+panel('Dernières parties',matches(g.slice(0,5))+'<button class=plain onclick="go(1)">Tout voir →</button>')+panel('Champions les plus joués',breakdown(g,'champ',5))}
function analysis(p,g){
let tilt=g.filter((x,i)=>i+2<g.length&&!g[i+1].win&&!g[i+2].win),hours=groups(g,x=>Math.floor(hour(x.ts)/3)*3).sort((a,b)=>rate(b[1])-rate(a[1])),best=hours.find(x=>x[1].length>=3)
return stats(card('Dégâts / min',per(g,'dmg')),card('Vision / min',per(g,'v')),card('Après 2 défaites',pct(tilt),tilt.length+' parties suivantes'),card('Meilleur créneau',best?best[0]+' h – '+(+best[0]+3)+' h':'—','Minimum 3 parties'))+grid(panel('Heures de jeu · Toronto',table(['Début','Parties','Victoires','KDA'],hours.map(([h,a])=>[h+' h – '+(+h+3)+' h',a.length,pct(a),kda(a)]))),panel('Synergie en duo',table(['Allié','Parties','Victoires'],group().filter(x=>x!==p&&x.u).map(x=>[x.id,g.filter(y=>y.team.includes(x.u))]).sort((a,b)=>rate(b[1])-rate(a[1])).map(([id,a])=>[esc(id),a.length,pct(a)]))+'<p>Même équipe, sans présumer que vous étiez en groupe. Le calcul après deux défaites utilise les parties filtrées.</p>'))+panel('Par rôle',breakdown(g,'role'))}
function crest(i){
let path=['M3 8l5 4 4-8 4 8 5-4-3 10H6ZM7 21h10','M12 2l8 8-8 12-8-12ZM4 10h16M12 2v20','M12 3l9 4-2 10-7 5-7-5L3 7ZM8 12l3 3 5-6'][i%3]
return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'
}
function friends(){
let start=new Date(date(now())+'T00:00Z');start.setUTCDate(start.getUTCDate()-(start.getUTCDay()+6)%7)
let week=group().map(p=>[p,p.games.filter(x=>(!boardQueue||x.q==boardQueue)&&(!boardRole||x.role===boardRole)&&date(x.ts)>=start.toISOString().slice(0,10))]).filter(x=>x[1].length>=3)
function award(label,f){let w=week.slice().sort((a,b)=>f(b[1])-f(a[1]))[0];return card(label,w?esc(w[0].id):'—',w?f(w[1]).toFixed(2):'3 parties requises')}
return standings(group().map((p,i)=>({p,i,g:p.games})))+(!week.length?'<p>Les trophées de la semaine apparaîtront après trois parties jouées depuis lundi par un même joueur.</p>':'<h2 style="margin-top:22px">Trophées de la semaine</h2>'+stats(award('MVP · victoires',g=>sum(g,'win')),award('Meilleur KDA',g=>+kda(g)),award('Farm · CS/min',g=>+per(g,'cs')),award('Morts / partie',g=>sum(g,'d')/g.length))+'<p>Depuis lundi, minimum 3 parties disponibles. En cas d’égalité, le premier ajouté gagne.</p>')}
function versus(p,g){let opts=group().map((x,i)=>[i,x.id]).filter(([i])=>i!==idx);if(!opts.length)return panel('Face-à-face','Ajoute un ami pour lancer la comparaison.')
if(other===idx||!group()[other])other=opts[0][0];let q=group()[other],b=filtered(q)
return panel('Comparer avec…','<select aria-label=Adversaire onchange="other=+this.value;render()">'+options(opts,other)+'</select>'+table(['Statistique',esc(p.id),esc(q.id)],[['Rang',rank(p),rank(q)],...Object.entries({'Parties':x=>x.length,'Victoires':pct,KDA:kda,'CS/min':x=>per(x,'cs'),'Dégâts/min':x=>per(x,'dmg'),'Vision/min':x=>per(x,'v'),'Série':streak}).map(([n,f])=>[n,f(g),f(b)])]))}
const pages=['Profil','Parties','Champions','Analyse','Groupe','Comparer'],routes=['profil','parties','champions','analyse','groupe','comparer']
function go(i,push=true){
tab=i
if(push&&location.hash!=='#'+routes[i])history.pushState(null,'','#'+routes[i])
el('filterBox').open=false;render();window.scrollTo(0,0)}
window.onpopstate=()=>{let i=routes.indexOf(location.hash.slice(1));go(i<0?4:i,false)}
function decorate(p){
let linked=!!(ready||key),groupView=tab===4
el('nav').innerHTML=[4,0,1,2,3,5].map(i=>'<button class="plain '+(tab===i?'on':'')+'" '+(tab===i?'aria-current="page"':'')+' onclick="go('+i+')">'+pages[i]+'</button>').join('')
el('heading').textContent=groupView?'Mon groupe':pages[tab]
el('accounts').hidden=groupView
el('sync').hidden=demo||!linked
el('sync').textContent=busy?'Chargement…':groupView?'↻ Actualiser le groupe':'↻ Actualiser'
el('notice').hidden=demo||linked
el('local').hidden=demo;el('importFile').disabled=busy;el('replaceKey').hidden=!key||busy
el('reason').textContent=real.some(x=>x.updated)?'Données enregistrées sur cet appareil':'Les joueurs sont ajoutés'
el('hint').textContent=real.some(x=>x.updated)?'Reconnecte Riot pour mettre à jour les statistiques.':'Pour afficher les rangs et les parties, ajoute ta clé API Riot. Une seule clé suffit pour tout le groupe.'
el('connect').textContent='Connecter Riot'
el('filterBox').hidden=groupView||!p.games.length
el('filterBox').querySelector('summary').textContent='Filtres'+([queue,champ,role].some(Boolean)?' actifs':'')
}
function render(){
let p=cur(),g=filtered(p),[name,tag]=p.id.split('#')
el('mode').textContent=demo?'Quitter la démo':'Voir la démo'
el('connect').textContent=ready||key?'Riot · connecté':'Connecter Riot'
el('status').textContent=(demo?'DÉMO · Toutes les statistiques sont fictives. ':'')+message

el('accounts').innerHTML=options(group().map((x,i)=>[i,x.id]),idx)
el('sync').textContent=demo?'Passer au réel →':busy?'Chargement…':'↻ Actualiser'
decorate(p)
el('filters').innerHTML=tab===4?'':[[queue,'Solo/Duo + Flex',Object.entries(queues)],[role,'Tous les rôles',Object.entries(roles)],[champ,'Tous les champions',[...new Set(group().flatMap(x=>x.games.map(y=>y.champ)).concat(['Azir','Cassiopeia']))].sort().map(x=>[x,x])]].map(([v,l,a],i)=>'<select aria-label="'+l+'" onchange="filter('+i+',this.value)">'+options([['',l],...a],v)+'</select>').join('')+'<button onclick="clearFilters();render()">Réinitialiser</button>'
let empty=!p.updated&&!p.games.length
el('body').innerHTML=(!demo&&tab!==4&&p.updated?'<p>Dernier relevé · '+new Date(p.updated).toLocaleString('fr-CA')+' · '+p.games.length+' parties</p>':'')+(empty&&![4,5].includes(tab)?panel(esc(p.id),'<p>'+(busy?'Chargement en cours…':ready||key?'Clique sur Actualiser pour charger les parties.':'Aucune partie importée pour ce joueur.')+'</p>'):[()=>overview(p,g),()=>panel(g.length+' parties',matches(g)),()=>panel('Statistiques par champion',breakdown(g,'champ'))+grid(...['Azir','Cassiopeia'].map(n=>{let a=p.games.filter(x=>x.champ===n&&(!queue||queue==x.q)&&(!role||role===x.role));return panel(icon(n),a.length?a.length+' parties · '+pct(a)+' de victoires<p>KDA '+kda(a)+' · '+per(a,'cs')+' CS/min · '+per(a,'dmg')+' dégâts/min</p>':'Aucune partie sur ce champion.')})),()=>analysis(p,g),()=>'<div id=board>'+friends()+'</div>',()=>versus(p,g)][tab]())
for(let id of ['mode','sync','accounts','connect','add'])el(id).disabled=busy
}
function filter(i,v){if(i===0)queue=v;if(i===1)role=v;if(i===2)champ=v;render()}
function clearFilters(){queue=role=champ=''}

function choose(i){if(busy)return;idx=i;message='';clearFilters();go(0)}
function compare(i){if(busy)return;other=i;idx=i===0?1:0;if(!group()[idx])idx=0;clearFilters();go(5)}
function removeFriend(i){if(!busy&&confirm('Retirer '+group()[i].id+' et ses relevés ?')){group().splice(i,1);idx=0;save();render()}}
function live(){demo=false;choose(0)}
el('mode').onclick=()=>{demo=!demo;idx=0;message='';clearFilters();render()}
el('accounts').onchange=e=>{idx=+e.target.value;message='';clearFilters();render()}
function modal(title,html,fn){
el('title').textContent=title;el('fields').innerHTML=html;el('error').textContent=''
el('form').onsubmit=e=>{e.preventDefault();let err=fn(el('entry').value.trim());if(err)el('error').textContent=err;else el('popup').close()}
el('popup').onclose=()=>el('fields').replaceChildren();el('popup').showModal()}
el('add').onclick=()=>modal('Ajouter un joueur · NA','<p>Entre son nom et son tag, par exemple Pseudo#NA1.</p><input id=entry required maxlength=39 placeholder="Pseudo#TAG" aria-label="Riot ID">',id=>{
if(!/^[^#\/]{1,30}#[\w\p{L}]{2,8}$/u.test(id))return 'Utilise le format Pseudo#TAG.'
if(real.some(x=>x.id.toLowerCase()===id.toLowerCase()))return 'Déjà dans ta liste.'
real.push(blank(id));save();demo=false;idx=real.length-1;message='Ami ajouté.';clearFilters();go(4);if(ready||key)sync()})
function connect(){
if(ready){message='Clé serveur configurée.';render();return}
modal('Connexion à Riot','<p>Obtiens ta clé sur le <a href="https://developer.riotgames.com/" target="_blank" rel=noopener>portail Riot</a>. La clé de développement expire après 24 h. Pour ton groupe privé, demande une clé personnelle.</p><input type=password id=entry required autocomplete=off placeholder="RGAPI-…" aria-label="Clé Riot"><p>La clé reste en mémoire dans cet onglet et transite par le serveur privé pour interroger Riot. Recharge la page pour l’effacer. Ne partage jamais ta clé.</p>',v=>{
if(!/^RGAPI-[a-z0-9-]{20,80}$/i.test(v))return 'Vérifie le format de ta clé.'
key=v;if(demo)live();syncGroup()})}
el('connect').onclick=connect;el('replaceKey').onclick=connect
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function api(payload){
for(let i=0;i<3;i++){
let res=await fetch('/riot',{method:'POST',headers:{'Content-Type':'application/json','X-Trio':'1',...(key?{'X-Riot-Token':key}:{})},body:JSON.stringify(payload)})
let data=await res.json().catch(()=>{throw Error('Réponse du site illisible (HTTP '+res.status+')')})
if(res.status===429&&i<2){el('status').textContent='Limite Riot · reprise dans '+data.retry+' s';await sleep(1000*data.retry);continue}
if(!res.ok){if([401,403].includes(res.status))key='';throw Error(data.error||'Réponse Riot invalide.')}
return data}}
async function sync(target=cur()){
if(busy)return
if(demo){live();if(!ready&&!key)return connect()}
if(!ready&&!key)return connect()
let p=target;busy=true;message='Recherche du compte…';render()
try{
let {u,ids,rank:r,mastery,issues=[]}=await api({id:p.id})
if(real.some(x=>x!==p&&x.u===u))throw Error('Ce compte est déjà dans ta liste.')
if(p.u&&p.u!==u)throw Error('Le Riot ID a changé de propriétaire. Vérifie le compte.')
Object.assign(p,{u,rank:issues.some(x=>x.startsWith('Rang'))?p.rank:r,mastery:mastery||p.mastery,updated:now(),issues})
let last=p.snap.at(-1)
if(r&&(!last||date(last.ts)!==date(now())||last.val!==score(p)))p.snap.push({ts:now(),val:score(p)})
p.snap=p.snap.filter(x=>now()-x.ts<91*day)
p.games=p.games.filter(g=>ids.includes(g.mid));p.skip=(p.skip||[]).filter(x=>ids.includes(x));save()
let missing=ids.filter(x=>!p.skip.includes(x)&&!p.games.some(g=>g.mid===x))
for(let i=0;i<missing.length;i++){
message='Synchronisation de '+p.id+' · '+(i+1)+' / '+missing.length+' nouvelles parties';el('status').textContent=message
let g;try{g=await api({puuid:u,match:missing[i]})}catch(e){if(e.message.includes('HTTP 404'))continue;throw e}
if(g.skip||!rankedGame(g))p.skip.push(missing[i]);else p.games.push(g)
p.games.sort((a,b)=>b.ts-a.ts);save();if(i%5===0)render()
if(i+1<missing.length)await sleep(1200)}
message='Profil à jour · '+p.games.length+' parties. '+issues.join(' / ');return true}
catch(e){message=e.message}
finally{busy=false;render()}}
async function syncGroup(){
if(busy)return
let errors=[]
for(const p of real){
if(!await sync(p)){errors.push(p.id+' · '+message);if((!key&&!ready)||message.includes('Connexion du serveur'))break}else if(p.issues?.length)errors.push(p.id+' · '+p.issues.join(' / '))}
message=errors.length?errors.join(' / '):'Groupe à jour.';render()}
el('sync').onclick=()=>tab===4?syncGroup():sync()
el('body').onclick=e=>{let row=e.target.closest('.games tr');if(row&&!e.target.closest('button'))row.querySelector('button')?.click()}
window.onpopstate()
fetch('/status').then(r=>r.json()).then(d=>{canCoach=!!d.coach;ready=d.ready;render()}).catch(()=>{})
fetch('https://ddragon.leagueoflegends.com/api/versions.json').then(r=>r.json()).then(a=>fetch('https://ddragon.leagueoflegends.com/cdn/'+a[0]+'/data/fr_FR/champion.json').then(r=>r.json()).then(d=>{version=a[0];for(let v of Object.values(d.data))dd[v.key]=v.id;render()})).catch(()=>{})
el('downloadLocal').onclick=()=>{
const template=LOCAL_TEMPLATE
const ids=real.map(p=>"'"+encodeURIComponent(p.id).replaceAll("'","%27")+"'").join(',')
const script=template.replace('__PLAYERS__',()=>'@('+ids+') | ForEach-Object { [uri]::UnescapeDataString($_) }')
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([script],{type:'text/plain'}));a.download='TrioLeague.ps1';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function importLocal(rows){
if(!Array.isArray(rows))throw Error()
let count=0,total=0
for(let x of rows){
let p=real.find(v=>v.id===x?.id)
if(!p||!Array.isArray(x.games)||typeof x.u!=='string'||(p.u&&p.u!==x.u))continue
let games=x.games.filter(g=>rankedGame(g)&&/^NA1_[0-9]+$/.test(g.mid)&&typeof g.champ==='string'&&typeof g.win==='boolean'&&Array.isArray(g.team)&&['ts','q','min','k','d','a','cs','dmg','v'].every(k=>Number.isFinite(g[k])&&g[k]>=0)&&g.min>0&&g.ts<now()+day).map(g=>({...g,role:Object.hasOwn(roles,g.role)?g.role:'OTHER'}))
let r=x.rank
if(r&&tiers.includes(r.tier)&&div.includes(r.rank)&&Number.isFinite(r.leaguePoints)){
p.rank={tier:r.tier,rank:r.rank,leaguePoints:r.leaguePoints};p.snap.push({ts:now(),val:score(p)})}
if(!games.length&&!p.rank)continue
p.u=x.u;p.updated=now();p.issues=[];p.games=[...new Map([...p.games,...games].map(g=>[g.mid,g])).values()].sort((a,b)=>b.ts-a.ts).slice(0,100);count++;total+=games.length}
if(!count)throw Error()
message=count+' profil(s) importé(s) · '+total+' parties lues.';save();demo=false;idx=0;go(4)}
el('importFile').onchange=async e=>{try{let f=e.target.files[0];if(!f||f.size>5000000)throw Error();importLocal(JSON.parse(await f.text()))}catch{message='Aucun profil compatible. Choisis le fichier TrioLeague.json généré par le script.';render()}finally{e.target.value=''}}
