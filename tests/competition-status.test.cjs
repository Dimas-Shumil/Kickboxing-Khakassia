const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const statusModule=import('../site/scripts/competition-status.js');
const service=import('../services/competitions.service.js');
const render=import('../services/competitions-render.service.js');
const catalog=import('../services/catalog-render.service.js');
const draft={title:'Турнир',startDate:'2026-12-01',endDate:'2026-12-05',location:'Абакан',description:'Описание',disciplines:['Лоу-кик'],program:[],documents:[],results:[],photos:[],participants:[]};
test('Статус соревнования: все границы календарных дат по Хакасии',async()=>{
 const {competitionDay,competitionStatus}=await statusModule;
 const cases=[['2026-11-30T16:59:59Z','2026-11-30','upcoming'],['2026-11-30T17:00:00Z','2026-12-01','ongoing'],['2026-12-03T00:00:00Z','2026-12-03','ongoing'],['2026-12-05T16:59:59Z','2026-12-05','ongoing'],['2026-12-05T17:00:00Z','2026-12-06','completed']];
 for(const [instant,day,status] of cases){assert.equal(competitionDay(new Date(instant)),day);assert.equal(competitionStatus(draft.startDate,draft.endDate,day),status);}
 assert.equal(competitionStatus('2026-12-05','2026-12-05','2026-12-05'),'ongoing');
 assert.equal(competitionStatus('2026-12-05','2026-12-05','2026-12-06'),'completed');
 assert.equal(competitionStatus('2026-12-31','2027-01-02','2027-01-01'),'ongoing');
 assert.equal(competitionStatus('2028-02-29','2028-02-29','2028-02-29'),'ongoing');
 for(const [a,b] of [['',''],['2026-12-01',''],['2026-02-30','2026-03-01'],['2026-12-05','2026-12-01']])assert.equal(competitionStatus(a,b,'2026-12-03'),'undated');
});
test('Ручной статус не управляет датами; старые записи читаются без миграции',async()=>{
 const {validateCompetition,publicCompetition,competitionDTO,competitionHasChanges}=await service;
 const {competitionDay,competitionStatus}=await statusModule;
 const p=validateCompetition({...draft,eventStatus:'completed'},true);
 assert.equal(Object.hasOwn(p,'eventStatus'),false);assert.deepEqual(validateCompetition(draft,true),p);
 assert.throws(()=>validateCompetition({...draft,eventStatus:'published'}),{status:422});
 assert.throws(()=>validateCompetition({...draft,endDate:''},true),{status:422});
 const row={id:'a',slug:'a',status:'published',version:7,payload:JSON.stringify({...p,eventStatus:'upcoming'}),publishedPayload:JSON.stringify({...p,eventStatus:'completed'})};
 const original=JSON.stringify(row);
 for(const [day,status] of [['2026-11-30','upcoming'],['2026-12-05','ongoing'],['2026-12-06','completed']])assert.equal(publicCompetition(row,day).eventStatus,status);
 assert.equal(JSON.stringify(row),original);assert.equal(competitionHasChanges(row),false);assert.equal(competitionDTO(row).hasChanges,false);assert.equal(competitionDTO(row).eventStatus,competitionStatus(p.startDate,p.endDate,competitionDay()));assert.equal(competitionDTO(row).status,'published');
 const edited={...row,payload:JSON.stringify({...p,title:'Черновик',startDate:'2099-12-01',endDate:'2099-12-05'})};
 assert.equal(competitionDTO(edited).eventStatus,'upcoming');assert.equal(competitionDTO(edited).hasChanges,true);assert.equal(publicCompetition(edited,'2026-12-06').eventStatus,'completed');assert.equal(publicCompetition(edited,'2026-12-06').title,'Турнир');
 const newDraft={...row,publishedPayload:null,payload:JSON.stringify(validateCompetition({...draft,startDate:'',endDate:''}))};assert.equal(competitionDTO(newDraft).eventStatus,'undated');assert.equal(competitionDTO(newDraft).hasChanges,false);
});
test('Публичный каталог, карточка и главная используют три автоматических состояния',async()=>{
 const {renderCompetition,renderHomeCompetitions}=await render;const {renderCompetitionCatalog}=await catalog;
 const {validateCompetition,publicCompetition}=await service;
 const p=validateCompetition(draft,true),today='2026-12-03';
 const fixture=(slug,startDate,endDate)=>publicCompetition({id:slug,slug,publishedPayload:JSON.stringify({...p,title:slug,startDate,endDate,eventStatus:'completed'})},today);
 const upcoming=fixture('FUTURE','2026-12-06','2026-12-08'),ongoing=fixture('LIVE','2026-12-01','2026-12-05'),completed=fixture('PAST','2026-11-20','2026-11-25');
 const rows=[upcoming,completed,ongoing],source=await fs.readFile(path.join(root,'public/competitions.html'),'utf8');
 const full=renderCompetitionCatalog(source,rows);assert.match(full,/<h3>Идут<\/h3>/);assert.match(full,/<h3>Предстоящие<\/h3>/);assert.match(full,/<h3>Пройденные<\/h3>/);
 for(const [x,label] of [[upcoming,'Предстоящие'],[ongoing,'Идут'],[completed,'Пройденные']]){
  const filtered=renderCompetitionCatalog(source,rows,{status:x.eventStatus});assert.match(filtered,new RegExp('href="/competitions/'+x.slug+'"'));for(const other of rows.filter(r=>r!==x))assert.ok(!filtered.includes('href="/competitions/'+other.slug+'"'));
  const detail=await renderCompetition({ROOT:root},x,[]);assert.ok(detail.includes('<span class="stage-status">'+label+'</span>'));
 }
 const homeSource=await fs.readFile(path.join(root,'public/index.html'),'utf8'),home=renderHomeCompetitions(homeSource,rows);
 assert.match(home,/Соревнования идут/);assert.match(home,/id="hero-event-name">LIVE</);assert.ok(home.includes('/competitions/FUTURE'));assert.ok(!home.includes('/competitions/PAST'));assert.match(home,/Идут · Лоу-кик/);
 const empty=renderHomeCompetitions(homeSource,[completed]);assert.ok(!empty.includes('/competitions/PAST'));assert.match(empty,/Текущих и предстоящих соревнований пока нет/);
});
