(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  let toastTimer = null;
  const STORE_KEY = 'stride-runlog-v1';
  let data = loadData();
  const RUNNA_PLAN_ID = 'runna-return-to-running-2026';
  const RUNNA_V6_VERSION = 6;
  // Source: Return To Running Plan.pdf, pages 5-6 and 7-26.
  // Distances below are the prescribed running distance only; warm-up/cool-down walks are time-based.
  const RUNNA_PDF_SESSIONS = [
    ['2026-11-13',1,'Interval Training',1.00,'4×250m run / 90s walk',[[250,90],[250,90],[250,90],[250,null]]],
    ['2026-11-14',1,'Interval Training',1.50,'6×250m run / 90s walk',[[250,90],[250,90],[250,90],[250,90],[250,90],[250,null]]],
    ['2026-11-16',2,'Easy Run',0.50,'500m easy run at conversational pace',null],
    ['2026-11-18',2,'Interval Training',1.00,'2×500m run / 90s walk',[[500,90],[500,null]]],
    ['2026-11-20',2,'Interval Training',1.25,'500m run / 90s walk; 250m run / 60s walk; 500m run',[[500,90],[250,60],[500,null]]],
    ['2026-11-22',2,'Interval Training',1.75,'2 reps: 250m run / 60s walk + 500m run / 90s walk; then 250m run',[[250,60],[500,90],[250,60],[500,90],[250,null]]],
    ['2026-11-23',3,'Easy Run',1.00,'1km easy run at conversational pace',null],
    ['2026-11-25',3,'Interval Training',2.00,'2×1km run / 90s walk',[[1000,90],[1000,null]]],
    ['2026-11-27',3,'Easy Run',1.50,'1.5km easy run at conversational pace',null],
    ['2026-11-29',3,'Interval Training',2.25,'1km run / 90s walk; 250m run / 60s walk; 1km run',[[1000,90],[250,60],[1000,null]]],
    ['2026-11-30',4,'Easy Run',2.25,'2.25km easy run at conversational pace',null],
    ['2026-12-02',4,'Interval Training',2.50,'2×1.25km run / 60s walk',[[1250,60],[1250,null]]],
    ['2026-12-04',4,'Interval Training',2.50,'2×1.25km run / 60s walk',[[1250,60],[1250,null]]],
    ['2026-12-06',4,'Interval Training',2.75,'1.25km run / 60s walk; 1.5km run',[[1250,60],[1500,null]]],
    ['2026-12-07',5,'Easy Run',2.25,'2.25km easy run at conversational pace',null],
    ['2026-12-09',5,'Interval Training',2.00,'2×1km run / 60s walk',[[1000,60],[1000,null]]],
    ['2026-12-11',5,'Interval Training',2.00,'2×1km run / 60s walk',[[1000,60],[1000,null]]],
    ['2026-12-13',5,'Interval Training',2.50,'2×1.25km run / 60s walk',[[1250,60],[1250,null]]],
    ['2026-12-14',6,'Easy Run',2.00,'2km easy run at conversational pace',null],
    ['2026-12-16',6,'Easy Run',2.50,'2.5km easy run at conversational pace',null],
    ['2026-12-18',6,'Interval Training',3.25,'1.5km run / 60s walk; 250m run / 30s walk; 1.5km run',[[1500,60],[250,30],[1500,null]]],
    ['2026-12-20',6,'Easy Run',2.75,'2.75km easy run at conversational pace',null],
    ['2026-12-21',7,'Easy Run',2.25,'2.25km easy run at conversational pace',null],
    ['2026-12-23',7,'Easy Run',3.00,'3km easy run at conversational pace',null],
    ['2026-12-25',7,'Interval Training',3.75,'1.75km run / 60s walk; 250m run / 30s walk; 1.75km run',[[1750,60],[250,30],[1750,null]]],
    ['2026-12-27',7,'Easy Run',3.25,'3.25km easy run at conversational pace',null],
    ['2026-12-28',8,'Easy Run',2.75,'2.75km easy run at conversational pace',null],
    ['2026-12-30',8,'Interval Training',4.00,'2×2km run / 60s walk',[[2000,60],[2000,null]]],
    ['2027-01-01',8,'Interval Training',4.25,'2km run / 60s walk; 2.25km run',[[2000,60],[2250,null]]],
    ['2027-01-03',8,'Easy Run',3.75,'3.75km easy run at conversational pace',null],
    ['2027-01-04',9,'Easy Run',3.00,'3km easy run at conversational pace',null],
    ['2027-01-06',9,'Easy Run',4.00,'4km easy run at conversational pace',null],
    ['2027-01-08',9,'Interval Training',5.00,'2×2.5km run / 60s walk',[[2500,60],[2500,null]]],
    ['2027-01-10',9,'Easy Run',4.25,'4.25km easy run at conversational pace',null],
    ['2027-01-11',10,'Easy Run',3.50,'3.5km easy run at conversational pace',null],
    ['2027-01-13',10,'Easy Run',4.25,'4.25km easy run at conversational pace',null],
    ['2027-01-15',10,'Interval Training',5.00,'2×2.5km run / 60s walk',[[2500,60],[2500,null]]],
    ['2027-01-17',10,'Easy Run',5.00,'5km easy run at conversational pace · Your Final Run',null]
  ];
  function makeRunnaStages(distanceKm, intervals){
    const stages=[{name:'Warm-up',kind:'time',target:300,detail:'5-minute walking warm-up',cue:'Start a 5-minute walking warm-up.'}];
    if(intervals){
      intervals.forEach(([metres,rest],i)=>{
        stages.push({name:`Run ${i+1}`,kind:'distance',target:metres,detail:`${metres>=1000?(metres/1000)+' km':metres+' m'} · Easy, conversational pace`,cue:`Start run segment ${i+1} at a conversational effort.`});
        if(rest!=null) stages.push({name:`Rest ${i+1}`,kind:'time',target:rest,detail:`${rest}-second walk recovery`,cue:`Run segment complete. Walk for ${rest} seconds.`});
      });
    } else {
      stages.push({name:'Easy Run',kind:'distance',target:Math.round(distanceKm*1000),detail:`${distanceKm} km · conversational pace`,cue:'Start your Easy Run at a conversational effort. Do not chase pace.'});
    }
    stages.push({name:'Cool-down',kind:'time',target:300,detail:'5-minute walking cool-down',cue:'Main running stage complete. Start a 5-minute walking cool-down.'});
    return stages;
  }
  const LEGACY_NOV29_V5_STAGES = [
    {name:'Warm-up',kind:'time',target:300,detail:'5-minute walking warm-up',cue:'Start a 5-minute walking warm-up.'},
    {name:'Run 1',kind:'distance',target:1000,detail:'1 km · conversational pace',cue:'Start the first 1 km run at a conversational effort.'},
    {name:'Walk 1',kind:'time',target:90,detail:'90-second walk recovery',cue:'First segment complete. Walk for 90 seconds.'},
    {name:'Run 2',kind:'distance',target:250,detail:'250 m · conversational pace',cue:'Start a 250 m easy run.'},
    {name:'Walk 2',kind:'time',target:60,detail:'60-second walk recovery',cue:'Walk for 60 seconds.'},
    {name:'Run 3',kind:'distance',target:1000,detail:'1 km · conversational pace',cue:'Start the final 1 km run.'},
    {name:'Cool-down',kind:'time',target:300,detail:'5-minute walking cool-down',cue:'Run segment complete. Start a 5-minute walking cool-down.'}
  ];
  function importRunnaPlan(){
    data.settings=data.settings||{};
    const byDate=new Map(data.plans.filter(p=>p.programId===RUNNA_PLAN_ID).map(p=>[p.date,p]));
    RUNNA_PDF_SESSIONS.forEach(([date,week,type,distance,description,intervals],i)=>{
      let p=byDate.get(date);
      if(!p){
        p={id:RUNNA_PLAN_ID+'-'+(i+1),programId:RUNNA_PLAN_ID,source:'Runna PDF',completed:false};
        data.plans.push(p);
      }
      const oldV=p.runnaStructuredVersion||0;
      const isUntouchedLegacyNov29=date==='2026-11-29' && data.settings.runnaNov29StructuredV1 && JSON.stringify(p.customStages||[])===JSON.stringify(LEGACY_NOV29_V5_STAGES);
      const mayRefresh=!p.customStages || (isUntouchedLegacyNov29 && oldV<6);
      p.week=week;p.title=`Week ${week} · ${type}`;p.date=date;p.type=type;p.distance=distance;p.pace='';p.notes=`PDF workout: ${description}. Include a 5-minute walking warm-up; ${type==='Easy Run'?'keep the main run conversational': 'complete each run and walking recovery segment in order'}; finish with a 5-minute walking cool-down.`;
      if(mayRefresh) p.customStages=makeRunnaStages(distance,intervals);
      p.runnaStructuredVersion=6;
    });
    data.settings.runnaStructuredVersion=RUNNA_V6_VERSION;
    saveData();
  }
  importRunnaPlan();
  data.settings = data.settings || {};
  if(typeof data.settings.voiceEnabled!=='boolean') data.settings.voiceEnabled=true;
  data.settings.voiceLanguage='en-AU';
  function importInitialTrainingLog(){
    if(data.settings.initialLogImported) return;
    const rows=[
      ['2026-11-13','Your First Walk Run Back',2.30,20*60+36,61.5,''],
      ['2026-11-14','Walk Run',3.04,25*60+37,63.5,''],
      ['2026-11-16','Your First Easy Run Back',1.14,10*60+43,59.9,''],
      ['2026-11-18','Walk Run',1.76,15*60+48,63.0,''],
      ['2026-11-20','Walk Run',2.14,17*60+8,64.6,''],
      ['2026-11-22','Walk Run',2.94,22*60+29,66.0,''],
      ['2026-11-23','Easy Run',1.60,12*60+41,66.1,''],
      ['2026-11-25','Walk Run',2.96,24*60+19,68.5,''],
      ['2026-11-27','Easy Run · Cardiorespiratory Rehab',2.01,13*60+14,null,'RPE 8/10; ran continuously for about 1.7 km; fastest kilometre 5:05/km.']
    ];
    rows.forEach(([date,title,km,elapsed,cadence,note])=>{
      const existing=data.runs.some(r=>r.source==='Strava import' && String(r.date).slice(0,10)===date);
      if(existing) return;
      const plan=data.plans.find(p=>p.date===date);
      const dateObj=new Date(date+'T08:00:00');
      data.runs.push({id:uid(),date:dateObj.toISOString(),distanceKm:km,elapsed,paceSec:elapsed/km,maxSpeed:0,planTitle:title,planId:plan?plan.id:null,note:[note,cadence?`Strava cadence ${cadence} (single-leg)`:'', 'Includes walking warm-up and cool-down'].filter(Boolean).join('; '),source:'Strava import',rpe:date==='2026-11-27'?8:null});
      if(plan) plan.completed=true;
    });
    data.settings.initialLogImported=true;
    saveData();
  }
  importInitialTrainingLog();
  data.runs.forEach(r=>{if(r.source==='Strava import'){r.planTitle=(r.planTitle||'').replace('Cardiorespiratory Rehab','Cardiorespiratory Rehab');r.note=(r.note||'').replace('Includes walking warm-up and cool-down','Includes walking warm-up and cool-down').replace('RPE 8/10；ran continuously for about 1.7 km; fastest kilometre 5:05/km.','RPE 8/10; ran continuously for about 1.7 km; fastest kilometre 5:05/km.').replace(/；/g,'; ');}});saveData();
  function findWorkoutById(id){
    if(!id)return null;
    return data.plans.find(p=>p.id===id)||data.extraWorkouts.find(p=>p.id===id)||null;
  }
  function getTodayExtraWorkout(type,preferredId=null){
    if(preferredId){
      const preferred=data.extraWorkouts.find(p=>p.id===preferredId&&!p.completed&&p.type===type&&p.date===dateKey(new Date()));
      if(preferred)return preferred;
    }
    const today=dateKey(new Date());
    return data.extraWorkouts
      .filter(p=>p.date===today&&!p.completed&&p.type===type)
      .sort((a,b)=>(a.createdAt||'').localeCompare(b.createdAt||''))[0]||null;
  }
  function parseMmSs(value){
    const match=String(value||'').trim().match(/^(\d{1,3}):([0-5]\d)$/);
    return match?Number(match[1])*60+Number(match[2]):NaN;
  }
  function makeIntervalStages(settings){
    const mode=settings.runMode==='time'?'time':'distance';
    const runTarget=mode==='time'?Number(settings.runTargetSeconds):Number(settings.runTargetMetres);
    const restTarget=mode==='time'?Number(settings.restTargetSeconds):Number(settings.restTargetMetres);
    const rounds=Math.max(1,Math.min(50,Number(settings.rounds)||1));
    const warm=Math.max(0,Math.min(60,Number(settings.warmupMinutes)||0));
    const cool=Math.max(0,Math.min(60,Number(settings.cooldownMinutes)||0));
    const stages=[];
    if(warm)stages.push({name:'Warm-up',kind:'time',target:warm*60,detail:`${warm}-minute warm-up`,cue:`Start a ${warm}-minute warm-up.`});
    const runStage={name:'Run',kind:mode,target:runTarget,detail:mode==='time'?`Run ${formatClock(runTarget)}`:`Run ${runTarget>=1000?(runTarget/1000)+' km':runTarget+' m'}`,cue:'Start running.'};
    const restStage={name:'Rest',kind:mode,target:restTarget,detail:mode==='time'?`Rest ${formatClock(restTarget)}`:`Rest ${restTarget>=1000?(restTarget/1000)+' km':restTarget+' m'}`,cue:mode==='time'?'Start time-based recovery.':'Start distance-based recovery.'};
    stages.push({type:'repeat',name:'Intervals',repetitions:rounds,skipLastStageOnFinal:true,stages:[runStage,restStage]});
    if(cool)stages.push({name:'Cool-down',kind:'time',target:cool*60,detail:`${cool}-minute cool-down`,cue:`Intervals complete. Start a ${cool}-minute cool-down.`});
    return stages;
  }
  function getDefaultIntervalStages(){
    const preset=data.settings.intervalDefaults||{runMode:'distance',rounds:5,runTargetMetres:400,restTargetMetres:200,runTargetSeconds:1800,restTargetSeconds:120,warmupMinutes:0,cooldownMinutes:0};
    return makeIntervalStages(preset);
  }
  const ACTIVE_RUN_KEY='stride-active-run-v1';
  let watchId = null, timerId = null, running = false, paused = false;
  let finishingRun=false, lastActivePersistAt=0;
  function loadActiveRun(){
    try{const raw=localStorage.getItem(ACTIVE_RUN_KEY);if(!raw)return null;const saved=JSON.parse(raw);if(!saved||!saved.run||!Array.isArray(saved.run.points)||!Array.isArray(saved.run.stages))return null;saved.run.activeSince=null;return saved.run;}catch(e){return null;}
  }
  let run = loadActiveRun();
  function persistActiveRun(force=false){
    try{
      if(!run){localStorage.removeItem(ACTIVE_RUN_KEY);lastActivePersistAt=0;return;}
      const now=Date.now();if(!force&&now-lastActivePersistAt<5000)return;
      localStorage.setItem(ACTIVE_RUN_KEY,JSON.stringify({savedAt:now,run:{...run,activeSince:null}}));lastActivePersistAt=now;
    }catch(e){console.warn('Unable to persist active run',e);}
  }
  function syncElapsed(){
    if(!run||!running||paused||!run.activeSince)return;
    const now=Date.now(),delta=Math.max(0,Math.floor((now-run.activeSince)/1000));
    if(delta>0){run.elapsed+=delta;run.activeSince+=delta*1000;persistActiveRun();}
  }
  async function stopWatch(){
    if(watchId!==null && navigator.geolocation){navigator.geolocation.clearWatch(watchId);watchId=null;}
  }
  let calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let selectedCalendarDate = dateKey(new Date());
  let selectedCalendarWorkoutId = null;

  function loadData(){
    try { const d = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); return {plans:Array.isArray(d.plans)?d.plans:[], extraWorkouts:Array.isArray(d.extraWorkouts)?d.extraWorkouts:[], runs:Array.isArray(d.runs)?d.runs:[], settings: d.settings && typeof d.settings==='object' ? d.settings : {}}; }
    catch(e){ return {plans:[],extraWorkouts:[],runs:[],settings:{}}; }
  }
  function saveData(){ try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch(e){ toast('Storage is full. Export your data first.'); } }
  function uid(){ return (crypto.randomUUID ? crypto.randomUUID() : Date.now()+'-'+Math.random().toString(16).slice(2)); }
  // Keep the PDF plan immutable. Any sessions created by earlier app versions are migrated to the separate calendar-workout collection.
  data.extraWorkouts = Array.isArray(data.extraWorkouts) ? data.extraWorkouts : [];
  const legacyCustomWorkouts = data.plans.filter(p => !p.programId && p.source !== 'Runna PDF');
  legacyCustomWorkouts.forEach(p => { if (!data.extraWorkouts.some(x => x.id === p.id)) data.extraWorkouts.push(p); });
  data.plans = data.plans.filter(p => !!p.programId || p.source === 'Runna PDF');
  function toast(msg){ const el=$('toast'); el.textContent=msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2600); }
  function pad(n){ return String(n).padStart(2,'0'); }
  function formatClock(seconds){ seconds=Math.max(0,Math.floor(seconds||0)); const h=Math.floor(seconds/3600),m=Math.floor((seconds%3600)/60),s=seconds%60; return h?`${pad(h)}:${pad(m)}:${pad(s)}`:`${pad(m)}:${pad(s)}`; }
  function formatPace(secondsPerKm){ if(!isFinite(secondsPerKm)||secondsPerKm<=0) return '--:--'; const v=Math.round(secondsPerKm); return `${Math.floor(v/60)}:${pad(v%60)}`; }
  function formatDate(iso){ const d=new Date(iso); return d.toLocaleDateString('en-AU',{day:'2-digit',month:'short'}); }
  function weekStart(d=new Date()){ const x=new Date(d); x.setHours(0,0,0,0); const day=(x.getDay()+6)%7; x.setDate(x.getDate()-day); return x; }
  function haversine(a,b){ const R=6371000,rad=x=>x*Math.PI/180; const dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon); const v=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2; return 2*R*Math.atan2(Math.sqrt(v),Math.sqrt(1-v)); }
  function setGps(text,mode=''){ $('gpsText').textContent=text; $('gpsDot').className='dot '+mode; }
  function currentElapsed(){ return run ? run.elapsed : 0; }
  function resetMetrics(){ $('distance').textContent='0.00';$('currentPace').textContent='--:--';$('avgPace').textContent='--:--';$('speed').textContent='0.0';$('maxSpeed').textContent='0.0';$('elapsed').textContent='00:00';$('accuracy').textContent='--'; }

  function spokenDuration(totalSeconds){
    const n=Math.max(0,Math.floor(totalSeconds||0)),h=Math.floor(n/3600),m=Math.floor((n%3600)/60),sec=n%60;
    return h?`${h} hours ${m} minutes ${sec} seconds`:`${m} minutes ${sec} seconds`;
  }
  function spokenPace(pace){
    if(!pace||pace==='--:--'||/not available/i.test(String(pace))) return 'not available';
    const [m,sec]=pace.split(':').map(Number);
    return `${m} minutes ${sec} seconds`;
  }
  const voiceQueue=[]; let voiceBusy=false;
  function speakEnglish(text,priority='normal'){
    if(!('speechSynthesis' in window) || !data.settings.voiceEnabled || !text) return;
    try{
      if(priority==='urgent'){voiceQueue.length=0;window.speechSynthesis.cancel();voiceBusy=false;}
      voiceQueue.push(text); if(!voiceBusy) playNextVoice();
    }catch(e){ console.warn('Browser speech synthesis unavailable',e); }
  }
  function playNextVoice(){
    if(!voiceQueue.length || !data.settings.voiceEnabled){voiceBusy=false;return;}
    if(!('speechSynthesis' in window)){voiceQueue.length=0;voiceBusy=false;return;}
    voiceBusy=true;
    const utterance=new SpeechSynthesisUtterance(voiceQueue.shift());
    utterance.lang='en-AU'; utterance.rate=0.92; utterance.pitch=0.98;
    const voices=window.speechSynthesis.getVoices();
    const englishVoice=voices.filter(v=>/^en[-_]AU/i.test(v.lang)).sort((a,b)=>String(b.name).localeCompare(String(a.name)))[0]||voices.find(v=>/^en[-_]GB/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));
    if(englishVoice) utterance.voice=englishVoice;
    utterance.onend=()=>{voiceBusy=false;playNextVoice();};
    utterance.onerror=()=>{voiceBusy=false;playNextVoice();};
    window.speechSynthesis.speak(utterance);
  }
  function announceKilometre(currentSpeed){
    if(!run || !running || paused || !data.settings.voiceEnabled) return;
    const completed=Math.floor(run.distance/1000);
    if(!run.lastAnnouncedKm) run.lastAnnouncedKm=0;
    if(completed<=run.lastAnnouncedKm) return;
    run.lastAnnouncedKm=completed;
    const average=run.distance>0?formatPace(run.elapsed/(run.distance/1000)):'not available';
    const current=currentSpeed>=1?formatPace(3600/currentSpeed):'not available';
    const msg=`Distance update. ${completed} kilometres completed. Elapsed time: ${spokenDuration(run.elapsed)}. Current pace: ${spokenPace(current)} per kilometre. Average pace: ${spokenPace(average)} per kilometre.`;
    speakEnglish(msg);
    toast(`${completed} km completed · Voice update`);
  }
  function dateKey(date){const d=new Date(date);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
  function localDateFromKey(key){const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d,12,0,0);}

  function updateMetrics(){
    if(!run) return;
    syncElapsed();
    $('distance').textContent=(run.distance/1000).toFixed(2);
    $('elapsed').textContent=formatClock(run.elapsed);
    $('avgPace').textContent=run.distance>0?formatPace(run.elapsed/(run.distance/1000)):'--:--';
    const recent=run.points.filter(p=>Date.now()-p.t<=25000);
    let currentSpeed=0;
    if(recent.length>=2){ const first=recent[0],last=recent[recent.length-1],dt=(last.t-first.t)/1000,dist=haversine(first,last); if(dt>0&&dist>3) currentSpeed=dist/dt*3.6; }
    if(!currentSpeed && run.lastSpeed && Date.now()-run.lastFixTime<6000) currentSpeed=run.lastSpeed*3.6;
    if(!running || paused || currentSpeed<1) currentSpeed=0;
    $('speed').textContent=currentSpeed.toFixed(1);
    $('currentPace').textContent=currentSpeed>0?formatPace(3600/currentSpeed):'--:--';
    $('maxSpeed').textContent=run.maxSpeed.toFixed(1);
    checkLapProgress();
    announceKilometre(currentSpeed);
    persistActiveRun();
  }
  function onPosition(pos){
    if(!run || !running || paused) return;
    const c=pos.coords, point={lat:c.latitude,lon:c.longitude,t:pos.timestamp||Date.now(),accuracy:c.accuracy||999};
    $('accuracy').textContent=Math.round(point.accuracy);
    if(point.accuracy>35){ setGps(`Weak GPS signal · ±${Math.round(point.accuracy)}m`,'bad');syncElapsed();persistActiveRun();return; }
    setGps(`GPS active · ±${Math.round(point.accuracy)}m`,'good');
    if(!run.points.length){ run.points.push(point); run.lastFixTime=point.t; if(c.speed!=null&&c.speed>=0)run.lastSpeed=c.speed; updateMetrics(); return; }
    const prev=run.points[run.points.length-1], dt=(point.t-prev.t)/1000, dist=haversine(prev,point);
    if(dt<=0 || dt>30){ run.points.push(point); run.lastFixTime=point.t;syncElapsed();persistActiveRun();return; }
    const speed=dist/dt;
    // Reject implausible GPS jumps and tiny jitter. Kept thresholds conservative for phone GPS.
    if(dist>2.5 && speed<10 && point.accuracy<=35){ run.distance+=dist; run.points.push(point); run.lastSpeed=c.speed!=null&&c.speed>0?c.speed:speed; run.maxSpeed=Math.max(run.maxSpeed,run.lastSpeed*3.6); }
    run.lastFixTime=point.t;
    updateMetrics();
  }
  function onGeoError(err){ let msg='GPS signal lost'; if(err.code===1)msg='Location access denied. Allow location access in your browser settings.'; else if(err.code===2)msg='Unable to get a GPS signal'; else if(err.code===3)msg='GPS timed out. Move outdoors and try again.'; setGps(msg,'bad'); toast(msg); }
  async function startWatch(){
    if(!window.isSecureContext){ toast('GPS requires an HTTPS connection'); setGps('HTTPS required for location','bad'); return false; }
    if(!('geolocation' in navigator)){ toast('This browser does not support GPS location.'); return false; }
    setGps('Acquiring GPS…');
    watchId=navigator.geolocation.watchPosition(onPosition,onGeoError,{enableHighAccuracy:true,maximumAge:1000,timeout:20000});
    return true;
  }
  let selectedRunType='Easy Run';
  let selectedRunPlanId=null;
  function renderRunControls(){
    const hasRun=!!run;
    $('runView').classList.toggle('run-active',hasRun);
    $('runActiveMetrics').hidden=!hasRun;
    $('startBtn').hidden=hasRun;
    $('pauseBtn').hidden=!hasRun;
    $('pauseBtn').disabled=!hasRun;
    $('pauseBtn').textContent=paused?'Resume':'Pause';
    $('holdFinishBtn').hidden=!hasRun||!paused;
    $('runTypeWrap').hidden=hasRun;
  }
  function renderRunTypeSelector(){
    const easy=$('runTypeEasy'),interval=$('runTypeInterval');
    if(!easy||!interval)return;
    easy.classList.toggle('active',selectedRunType==='Easy Run');
    interval.classList.toggle('active',selectedRunType==='Interval Training');
    easy.disabled=!!run;interval.disabled=!!run;
    $('runTypeWrap').hidden=!!run;
    renderRunControls();
  }
  function selectRunType(type,preferredId=null){
    if(run)return;
    selectedRunType=type==='Interval Training'?'Interval Training':'Easy Run';
    const extra=preferredId?findWorkoutById(preferredId):null;
    selectedRunPlanId=extra?extra.id:null;
    renderRunTypeSelector();renderLap();
  }
  function openRunForPlan(plan,autoStart=false){
    if(!plan||plan.completed||plan.cancelled)return;
    $('runCompletePanel').hidden=true;$('runHero').hidden=false;
    if(plan.programId){
      selectedRunType=plan.type;selectedRunPlanId=plan.id;renderRunTypeSelector();renderLap();
    } else {
      selectRunType(plan.type,plan.id);
    }
    showView('runView');
    if(autoStart)startRun();else toast(plan.programId?'Today’s fixed workout loaded':'Calendar workout loaded');
  }

  function buildWorkoutStages(plan){
    if(!plan) return [];
    if(Array.isArray(plan.customStages)&&plan.customStages.length){
      const flattened=[];
      plan.customStages.forEach(item=>{
        if(item.type==='repeat'){
          const reps=Math.max(1,Math.min(50,Number(item.repetitions)||1));
          for(let rep=1;rep<=reps;rep++) (item.stages||[]).forEach((st,j)=>{
            if(item.skipLastStageOnFinal && rep===reps && j===item.stages.length-1)return;
            flattened.push({...st,name:`${st.name} · ${rep}/${reps}`,groupName:item.name,repIndex:rep,repTotal:reps,roundCue:true});
          });
        } else flattened.push({...item});
      });
      return flattened;
    }
    // Safe fallback for newly created plans; imported PDF sessions always carry explicit stages.
    return makeRunnaStages(Number(plan.distance)||1,null);
  }
  function renderLap(){
    const panel=$('lapPanel'); if(!panel)return;
    const hasStarted=!!run&&(running||paused);
    panel.hidden=!hasStarted;
    if(!hasStarted)return;
    const stages=run.stages||[]; const idx=run.stageIndex??0; const stage=stages[idx]; const activeRun=run;
    if(!stage){panel.hidden=true;return;}
    const elapsed=activeRun.elapsed-(activeRun.stageStartElapsed||0),dist=activeRun.distance-(activeRun.stageStartDistance||0),progress=stage.kind==='time'?elapsed/stage.target:dist/stage.target;
    const remaining=stage.kind==='time'?Math.max(0,stage.target-elapsed):Math.max(0,stage.target-dist);
    $('lapHeading').textContent=stage.repIndex?`ROUND ${stage.repIndex} OF ${stage.repTotal}`:`LAP ${idx+1}`;$('lapCount').textContent=stage.repIndex?`Round ${stage.repIndex} of ${stage.repTotal}`:`${idx+1} / ${stages.length}`;$('lapType').textContent=stage.name.startsWith('Run')?'RUN':stage.name.startsWith('Rest')?'REST':stage.kind.toUpperCase();$('lapStage').textContent=stage.name;$('lapTarget').textContent=stage.detail;$('lapProgressBar').style.width=`${Math.min(100,Math.max(0,progress*100))}%`;
    $('lapProgressText').textContent=stage.kind==='time'?`${formatClock(elapsed)} / ${formatClock(stage.target)}`:`${dist<1000?Math.floor(dist)+' m':(dist/1000).toFixed(2)+' km'} / ${stage.target<1000?stage.target+' m':(stage.target/1000).toFixed(2)+' km'}`;
    $('lapRemaining').textContent=stage.kind==='time'?`${formatClock(remaining)} remaining`:`${remaining<1000?Math.ceil(remaining)+' m':(remaining/1000).toFixed(2)+' km'} remaining`;
    const next=stages[idx+1];$('lapNext').textContent=next?`Next · ${next.name} — ${next.detail}`:'Final stage';$('prevLapBtn').disabled=idx<=0;$('nextLapBtn').disabled=idx>=stages.length-1;
  }
  function stageVoiceCue(stage){
    if(!stage)return '';
    if(stage.repIndex){
      const phase=stage.name.startsWith('Run')?'Start running':'Start recovery';
      return `Round ${stage.repIndex} of ${stage.repTotal}. ${stage.repIndex===stage.repTotal?'Final round. ':''}${phase}.`;
    }
    return stage.cue||`Start ${stage.name}.`;
  }
  function advanceLap(manual=false){
    if(!run?.stages?.length)return;
    const previous=run.stages[run.stageIndex];
    if(!previous)return;
    run.lapRecords=run.lapRecords||[];
    if(run.stageIndex>=run.stages.length-1){speakEnglish('All workout stages complete. Great work.');finishRun();return;}
    run.lapRecords.push({name:previous.name,kind:previous.kind,distanceKm:(run.distance-run.stageStartDistance)/1000,elapsed:run.elapsed-run.stageStartElapsed});
    run.stageIndex++;run.stageStartDistance=run.distance;run.stageStartElapsed=run.elapsed;renderLap();persistActiveRun(true);
    const stage=run.stages[run.stageIndex];speakEnglish(stageVoiceCue(stage));toast(stage.repIndex?`Round ${stage.repIndex} of ${stage.repTotal} · ${stage.name.split(' · ')[0]}`:`Starting ${stage.name}`);
  }
  function retreatLap(){if(!run?.stages?.length||run.stageIndex<=0)return;run.stageIndex--;run.stageStartDistance=run.distance;run.stageStartElapsed=run.elapsed;renderLap();speakEnglish(`Back to ${run.stages[run.stageIndex].name}`);}
  let lapSwipeStart=null;
  function requestNextLap(){
    if(!run?.stages?.length||!running||paused)return;
    if($('nextLapConfirmDialog')?.open)return;
    const nextIndex=(run.stageIndex||0)+1;
    const next=run.stages[nextIndex];
    if(!next){toast('You are already on the final lap.');return;}
    $('nextLapConfirmName').textContent=next.repIndex?`Round ${next.repIndex} of ${next.repTotal} · ${next.name.split(' · ')[0]}`:`Lap ${nextIndex+1} · ${next.name}`;
    $('nextLapConfirmDetail').textContent=next.detail||formatStageTarget(next);
    $('nextLapConfirmDialog').dataset.fromStage=String(run.stageIndex||0);
    $('nextLapConfirmDialog').showModal();
  }
  function bindLapSwipe(){
    const surface=$('lapPanel');if(!surface)return;
    surface.addEventListener('pointerdown',event=>{
      if(!run||!running||paused||event.button!==0||event.target.closest('button,a,input,select')){lapSwipeStart=null;return;}
      if(event.clientX<24){lapSwipeStart=null;return;}
      lapSwipeStart={x:event.clientX,y:event.clientY,pointerId:event.pointerId};
      try{surface.setPointerCapture(event.pointerId);}catch(error){}
    });
    surface.addEventListener('pointerup',event=>{
      if(!lapSwipeStart)return;
      const dx=event.clientX-lapSwipeStart.x,dy=event.clientY-lapSwipeStart.y;
      lapSwipeStart=null;
      if(dx<=-64&&Math.abs(dy)<=72){
        surface.classList.add('swipe-armed');
        window.setTimeout(()=>surface.classList.remove('swipe-armed'),180);
        requestNextLap();
      }
    });
    surface.addEventListener('pointercancel',()=>{lapSwipeStart=null;});
    surface.addEventListener('lostpointercapture',()=>{lapSwipeStart=null;});
  }
  function checkLapProgress(){if(!run?.stages?.length||!running||paused)return;if($('nextLapConfirmDialog')?.open){renderLap();return;}const st=run.stages[run.stageIndex];const done=st.kind==='time'?(run.elapsed-(run.stageStartElapsed||0))>=st.target:(run.distance-(run.stageStartDistance||0))>=st.target;if(done)advanceLap();else renderLap();}

  async function startRun(){
    if(running) return;
    const newlyPrepared=!run;
    if(!run){
      const plan=selectedRunPlanId?findWorkoutById(selectedRunPlanId):null;
      if(!plan || plan.completed || plan.cancelled){toast(`Set up today’s ${selectedRunType} first.`);return;}
      const stages=buildWorkoutStages(plan);
      if(!stages.length){toast('This workout has no usable stages. Please set it up again.');return;}
      run={id:uid(),startTime:new Date().toISOString(),planId:plan.id,planTitle:plan.title,workoutCategory:plan.programId?'fixed':'extra',distance:0,elapsed:0,maxSpeed:0,points:[],lastSpeed:0,lastFixTime:0,lastAnnouncedKm:0,stages,stageIndex:0,stageStartDistance:0,stageStartElapsed:0,lapRecords:[]};
    }
    if(!await startWatch()){
      if(newlyPrepared){run=null;persistActiveRun();renderRunTypeSelector();renderLap();}
      return;
    }
    running=true;paused=false;run.activeSince=Date.now();renderRunTypeSelector();
    if(timerId===null)timerId=setInterval(()=>{if(running&&!paused){syncElapsed();updateMetrics();}},1000);
    renderLap();persistActiveRun(true);if(run.stageIndex===0&&run.elapsed===0&&run.stages.length)speakEnglish(stageVoiceCue(run.stages[0]));toast('Run started. Have a great run!');
  }
  async function pauseRun(){
    if(!run||!running)return;
    if(!paused){syncElapsed();paused=true;run.activeSince=null;await stopWatch();setGps('Paused','');toast('Paused');}
    else {if(!await startWatch())return;paused=false;run.activeSince=Date.now();toast('Resumed');}
    renderRunControls();updateMetrics();persistActiveRun(true);
  }
  let completedRouteMapInstance=null;
  let mapLibreLoadPromise=null;
  function loadMapLibre(){
    if(window.maplibregl?.Map)return Promise.resolve(window.maplibregl);
    if(mapLibreLoadPromise)return mapLibreLoadPromise;
    mapLibreLoadPromise=Promise.all([
      new Promise((resolve,reject)=>{
        const id='maplibre-gl-css-v620';
        if(document.getElementById(id)){resolve();return;}
        const link=document.createElement('link');link.id=id;link.rel='stylesheet';link.href='https://unpkg.com/maplibre-gl@6.20.0/dist/maplibre-gl.css';
        link.onload=resolve;link.onerror=()=>reject(new Error('MapLibre stylesheet could not be loaded'));document.head.appendChild(link);
      }),
      import('https://unpkg.com/maplibre-gl@6.20.0/dist/maplibre-gl.mjs')
    ]).then(([,lib])=>{
      window.maplibregl=lib;
      if(typeof lib.Map!=='function')throw new Error('MapLibre GL JS did not expose a Map constructor');
      return lib;
    }).catch(error=>{mapLibreLoadPromise=null;throw error;});
    return mapLibreLoadPromise;
  }
  function routeFeatureCollection(points){
    const coordinates=points.map(p=>[Number(p.lon),Number(p.lat)]);
    return {type:'FeatureCollection',features:[
      {type:'Feature',properties:{kind:'route'},geometry:{type:'LineString',coordinates}},
      {type:'Feature',properties:{kind:'start'},geometry:{type:'Point',coordinates:coordinates[0]}},
      {type:'Feature',properties:{kind:'finish'},geometry:{type:'Point',coordinates:coordinates[coordinates.length-1]}}
    ]};
  }
  async function showStreetRoute(points){
    const container=$('completedRouteMap');
    const status=$('completedRouteMapStatus');
    const canvas=$('completedRouteCanvas');
    container.hidden=false;canvas.hidden=true;status.hidden=false;status.textContent='Loading street map…';
    if(completedRouteMapInstance){try{completedRouteMapInstance.remove();}catch(e){}completedRouteMapInstance=null;}
    const lib=await loadMapLibre();
    const coords=points.map(p=>[Number(p.lon),Number(p.lat)]);
    const bounds=new lib.LngLatBounds();coords.forEach(c=>bounds.extend(c));
    const map=new lib.Map({
      container,
      style:'https://tiles.openfreemap.org/styles/dark',
      center:coords[0],zoom:16,
      attributionControl:true,
      pitchWithRotate:false,dragRotate:false,touchPitch:false,maxPitch:0,
      cooperativeGestures:false,
      fadeDuration:0
    });
    completedRouteMapInstance=map;
    let settled=false;
    await new Promise((resolve,reject)=>{
      const timeout=window.setTimeout(()=>fail(new Error('Street map timed out')) ,12000);
      const fail=error=>{if(settled)return;settled=true;clearTimeout(timeout);reject(error);};
      map.on('error',event=>{if(event?.error)console.warn('Map tile/style error:',event.error);});
      map.once('load',()=>{
        if(settled)return;
        try{
          map.addSource('stride-completed-route',{type:'geojson',data:routeFeatureCollection(points)});
          map.addLayer({id:'stride-route-casing',type:'line',source:'stride-completed-route',filter:['==',['get','kind'],'route'],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#111820','line-width':10,'line-opacity':0.96}});
          map.addLayer({id:'stride-route-line',type:'line',source:'stride-completed-route',filter:['==',['get','kind'],'route'],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#FF7A3D','line-width':5,'line-opacity':1}});
          map.addLayer({id:'stride-start-marker',type:'circle',source:'stride-completed-route',filter:['==',['get','kind'],'start'],paint:{'circle-radius':7,'circle-color':'#42C58A','circle-stroke-color':'#081015','circle-stroke-width':3}});
          map.addLayer({id:'stride-finish-marker',type:'circle',source:'stride-completed-route',filter:['==',['get','kind'],'finish'],paint:{'circle-radius':8,'circle-color':'#FF7A3D','circle-stroke-color':'#081015','circle-stroke-width':3}});
          if(coords.length>1){
            const first=coords[0],last=coords[coords.length-1];
            const sw=bounds.getSouthWest(),ne=bounds.getNorthEast();
            if(Math.abs(ne.lng-sw.lng)<0.000001&&Math.abs(ne.lat-sw.lat)<0.000001)map.jumpTo({center:first,zoom:16});
            else map.fitBounds(bounds,{padding:{top:38,bottom:48,left:34,right:34},maxZoom:17,duration:0});
          }
          settled=true;clearTimeout(timeout);status.hidden=true;canvas.hidden=true;map.resize();resolve();
        }catch(error){fail(error);}
      });
    });
    window.setTimeout(()=>{if(completedRouteMapInstance===map)map.resize();},100);
  }
  async function showCompletedRun(record){
    if(!record)return;
    $('runHero').hidden=true;
    $('runCompletePanel').hidden=false;
    $('completedRunLabel').textContent=`${record.planTitle||'Run'} · ${formatDate(record.date)}`;
    $('completedDistance').textContent=Number(record.distanceKm||0).toFixed(2);
    $('completedDuration').textContent=formatClock(record.elapsed);
    $('completedPace').textContent=formatPace(record.paceSec);
    const points=Array.isArray(record.routePoints)?record.routePoints.filter(p=>Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lon))&&Math.abs(Number(p.lat))<=90&&Math.abs(Number(p.lon))<=180):[];
    const hasRoute=points.length>=2;
    const map=$('completedRouteMap'),canvas=$('completedRouteCanvas'),status=$('completedRouteMapStatus');
    map.hidden=true;status.hidden=true;canvas.hidden=true;
    $('completedRouteSection').hidden=!hasRoute;
    $('completedRouteUnavailable').hidden=hasRoute;
    if(!hasRoute)return;
    try{
      await showStreetRoute(points);
    }catch(error){
      console.warn('OpenFreeMap unavailable; showing the saved GPS trace instead.',error);
      if(completedRouteMapInstance){try{completedRouteMapInstance.remove();}catch(e){}completedRouteMapInstance=null;}
      map.hidden=true;status.hidden=false;status.textContent='Street map unavailable. Showing your saved GPS route.';
      canvas.hidden=false;drawRoute(points,'completedRouteCanvas');
    }
  }
  function closeCompletedRun(){
    if(completedRouteMapInstance){try{completedRouteMapInstance.remove();}catch(e){}completedRouteMapInstance=null;}
    $('completedRouteMap').hidden=true;$('completedRouteMapStatus').hidden=true;$('completedRouteCanvas').hidden=true;
    $('runCompletePanel').hidden=true;
    $('runHero').hidden=false;
    selectedRunPlanId=null;
    renderRunTypeSelector();renderRunControls();renderLap();resetMetrics();
  }

  async function finishRun(){
    if(!run||finishingRun)return;
    syncElapsed();finishingRun=true;running=false;paused=false;run.activeSince=null;persistActiveRun(true);
    if('speechSynthesis' in window) window.speechSynthesis.cancel();
    voiceQueue.length=0;voiceBusy=false;
    await stopWatch();clearInterval(timerId);timerId=null;
    let savedRun=null;
    if(run.distance>=30 && run.elapsed>0){
      const rpeInput=window.prompt('RPE for this run (0–10, optional). For example, 3 = easy and 8 = very hard.','');
      const rpeValue=rpeInput===null||rpeInput.trim()===''?null:Math.max(0,Math.min(10,Number(rpeInput)));
      const noteInput=window.prompt('How did you feel? Any symptoms or talk-test notes? (Optional)','');
      const completedStages=(run.lapRecords||[]).concat(run.stageIndex<run.stages.length?[{name:run.stages[run.stageIndex].name,kind:run.stages[run.stageIndex].kind,distanceKm:(run.distance-run.stageStartDistance)/1000,elapsed:run.elapsed-run.stageStartElapsed}]:[]);
      const routePoints=(run.points||[]).filter(p=>Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lon))&&Math.abs(Number(p.lat))<=90&&Math.abs(Number(p.lon))<=180).map(p=>({lat:Number(p.lat),lon:Number(p.lon),t:Number(p.t)||0}));
      const saved={id:run.id,date:run.startTime,distanceKm:run.distance/1000,elapsed:run.elapsed,paceSec:run.elapsed/(run.distance/1000),maxSpeed:run.maxSpeed,planTitle:run.planTitle,planId:run.planId,workoutCategory:run.workoutCategory||'extra',note:noteInput||'',source:'GPS',rpe:Number.isFinite(rpeValue)?rpeValue:null,stages:completedStages,routePoints};
      data.runs.unshift(saved);savedRun=saved;
      const p=findWorkoutById(run.planId);if(p)p.completed=true;
      saveData();toast('Run saved.');
    } else { toast('Run was too short to save.'); }
    run=null;finishingRun=false;persistActiveRun();selectedRunPlanId=null;renderRunTypeSelector();renderRunControls();setGps('GPS not started');resetMetrics();renderLap();renderAll();
    if(savedRun)await showCompletedRun(savedRun);
  }
  function drawRoute(points,canvasId='completedRouteCanvas'){
    const canvas=$(canvasId);if(!canvas)return;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#0A0E13';ctx.fillRect(0,0,w,h);
    if(!points||points.length<2)return;
    const lats=points.map(p=>Number(p.lat)),lons=points.map(p=>Number(p.lon));
    const minLat=Math.min(...lats),maxLat=Math.max(...lats),minLon=Math.min(...lons),maxLon=Math.max(...lons);
    const meanLat=(minLat+maxLat)/2,lonScale=Math.max(.15,Math.cos(meanLat*Math.PI/180));
    const dx=Math.max(.00001,(maxLon-minLon)*lonScale),dy=Math.max(.00001,maxLat-minLat),pad=30;
    const scale=Math.min((w-pad*2)/dx,(h-pad*2)/dy);
    const drawW=dx*scale,drawH=dy*scale,offsetX=(w-drawW)/2,offsetY=(h-drawH)/2;
    const coords=points.map(p=>({x:offsetX+(Number(p.lon)-minLon)*lonScale*scale,y:h-offsetY-(Number(p.lat)-minLat)*scale}));
    ctx.strokeStyle='rgba(105,183,227,.16)';ctx.lineWidth=12;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
    coords.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
    ctx.strokeStyle='#69B7E3';ctx.lineWidth=5;ctx.beginPath();coords.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
    const first=coords[0],last=coords[coords.length-1];
    ctx.fillStyle='#F4F6F8';ctx.beginPath();ctx.arc(first.x,first.y,7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#69B7E3';ctx.beginPath();ctx.arc(last.x,last.y,8,0,Math.PI*2);ctx.fill();
  }

  function renderPlans(){
    // The fixed PDF plan is shown in the Home Today's Plan card and Calendar week view.
  }
  function renderHistory(){
    const list=$('historyList');list.innerHTML='';const runs=[...data.runs].sort((a,b)=>new Date(b.date)-new Date(a.date));
    const totalKm=runs.reduce((s,r)=>s+r.distanceKm,0),totalTime=runs.reduce((s,r)=>s+r.elapsed,0);
    $('historyTotalKm').textContent=totalKm.toFixed(1);$('historyTotalRuns').textContent=runs.length;$('historyTotalTime').textContent=(totalTime/3600).toFixed(1)+'h';
    if(!runs.length){list.innerHTML='<div class="empty">No runs yet.<br>Record a GPS run or add one manually.</div>';return;}
    runs.forEach(r=>{const item=document.createElement('div');item.className='run-item';item.innerHTML=`<div class="run-icon">↗</div><div class="item-main"><div class="item-title"></div><div class="item-meta"></div></div><div class="run-value"><strong>${r.distanceKm.toFixed(2)} km</strong><span>${formatPace(r.paceSec)} /km</span></div>`;
      item.querySelector('.item-title').textContent=r.planTitle||'Free run';item.querySelector('.item-meta').textContent=`${formatDate(r.date)} · ${formatClock(r.elapsed)} · ${r.source||'Manual'}${r.note?' · '+r.note:''}`;
      item.title='Tap to delete this run';item.style.cursor='pointer';item.addEventListener('click',()=>{if(confirm(`Delete the ${r.distanceKm.toFixed(2)} km run from ${formatDate(r.date)}?`)){data.runs=data.runs.filter(x=>x.id!==r.id);saveData();renderAll();}});list.appendChild(item);
    });
  }
  function renderSummary(){
    const runs=data.runs,week=weekStart(),weekEnd=new Date(week.getTime()+7*86400000);const weekly=runs.filter(r=>{const d=new Date(r.date);return d>=week&&d<weekEnd;});const weekKm=weekly.reduce((s,r)=>s+r.distanceKm,0);const totalKm=runs.reduce((s,r)=>s+r.distanceKm,0);const totalSec=runs.reduce((s,r)=>s+r.elapsed,0);
    $('weekDistance').textContent=weekKm.toFixed(1)+' km';$('weekRuns').textContent=weekly.length;$('totalDistance').textContent=totalKm.toFixed(1)+' km';$('overallPace').textContent=totalKm?formatPace(totalSec/totalKm):'--:--';
  }
  function renderHome(){
    const now=new Date(),today=dateKey(now),start=weekStart(now),end=new Date(start.getTime()+7*86400000);
    $('homeDateLabel').textContent=now.toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'short'});
    $('homeWeekRange').textContent=`${start.toLocaleDateString('en-AU',{day:'numeric',month:'short'})} – ${new Date(end.getTime()-86400000).toLocaleDateString('en-AU',{day:'numeric',month:'short'})}`;
    const weekDays=$('homeWeekDays');weekDays.innerHTML='';
    const weekdayLabels=['MON','TUE','WED','THU','FRI','SAT','SUN'];
    for(let i=0;i<7;i++){
      const d=new Date(start.getTime()+i*86400000),key=dateKey(d),fixed=data.plans.filter(p=>p.programId===RUNNA_PLAN_ID&&!p.cancelled&&p.date===key),extras=data.extraWorkouts.filter(p=>p.date===key),runs=data.runs.filter(r=>dateKey(r.date)===key);
      const hasPlan=fixed.length+extras.length>0,done=fixed.some(p=>p.completed)||extras.some(p=>p.completed),isToday=key===today;
      const day=document.createElement('button');day.type='button';day.className='home-week-day'+(isToday?' today':'')+(hasPlan?' has-plan':'');day.setAttribute('aria-label',`${weekdayLabels[i]} ${d.getDate()}${hasPlan?' · workout scheduled':''}${runs.length?' · run recorded':''}`);
      day.innerHTML=`<span class="home-week-weekday">${weekdayLabels[i]}</span><span class="home-week-number">${d.getDate()}</span><span class="home-week-dots">${hasPlan?`<i class="home-week-dot ${done?'completed':''}"></i>`:''}${runs.length?'<i class="home-week-dot run"></i>':''}</span>`;
      day.addEventListener('click',()=>{calendarCursor=new Date(d.getFullYear(),d.getMonth(),1);selectedCalendarDate=key;renderCalendar();showView('planView');});
      weekDays.appendChild(day);
    }

    const fixedToday=data.plans.filter(p=>p.programId===RUNNA_PLAN_ID&&!p.cancelled&&p.date===today);
    const extraToday=data.extraWorkouts.filter(p=>p.date===today);
    const todayRuns=data.runs.filter(r=>dateKey(r.date)===today);
    const plan=fixedToday.find(p=>!p.completed)||extraToday.find(p=>!p.completed)||fixedToday[0]||extraToday[0]||null;
    const hasIncomplete=!!plan&&!plan.completed;
    $('homeTodayTitle').textContent=plan?plan.type:(todayRuns.length?'Run completed':'Rest day');
    $('homeTodaySource').textContent='';
    $('homeTodayMeta').textContent=plan
      ? (plan.programId?`Week ${plan.week||'—'} · Return to Running`:'Extra workout · Added to this week')
      : (todayRuns.length?'You completed a run today.':'No fixed workout today. Take a rest day or add an extra run.');
    const mainStage=plan?.customStages?.find(s=>s.name==='Easy Run');
    const repeat=plan?.customStages?.find(s=>s.type==='repeat'),runStage=repeat?.stages?.[0];
    const target=plan?.programId?Number(plan.distance||0)>0?`${Number(plan.distance).toFixed(2)} km`:'Complete by stages'
      : mainStage?(mainStage.kind==='time'?formatClock(mainStage.target):`${mainStage.target>=1000?(mainStage.target/1000).toFixed(2)+' km':mainStage.target+' m'}`)
      : runStage?(runStage.kind==='time'?formatClock(runStage.target):`${runStage.target>=1000?(runStage.target/1000).toFixed(2)+' km':runStage.target+' m'} × ${repeat.repetitions||1}`):'Extra workout';
    $('homeTodayDistance').textContent=plan?(plan.completed?'COMPLETED':target):(todayRuns.length?todayRuns.reduce((a,r)=>a+r.distanceKm,0).toFixed(2)+' km':'REST');
    $('homeTodayStatus').textContent=plan?(plan.completed?'COMPLETED':'PLANNED'):(todayRuns.length?'COMPLETED':'REST DAY');
    $('homeTodayExtraSummary').hidden=extraToday.length===0;
    $('homeTodayExtraSummary').textContent=extraToday.length?`${extraToday.length} extra workout(s) today` : '';
    $('homeStartBtn').textContent=hasIncomplete?(plan.programId?'Start Today’s Plan':'Start Extra Workout'):'Go to Run';

    const fixedWeek=data.plans.filter(p=>p.programId===RUNNA_PLAN_ID&&!p.cancelled&&p.date>=dateKey(start)&&p.date<dateKey(end));
    const completed=fixedWeek.filter(p=>p.completed).length,total=fixedWeek.length,pct=total?Math.round(completed/total*100):0;
    $('homeWeekProgressText').textContent=`${completed} / ${total}`;
    $('homeWeekProgressBar').style.width=pct+'%';
  }
  function workoutCalendarMeta(p){
    const status=p.completed?'Completed':'Scheduled';
    if(p.programId){
      const target=Number(p.distance||0)>0?`${Number(p.distance).toFixed(2)} km`:'By workout stages';
      return `${p.type} · ${target} · ${status} · Fixed plan${p.notes?' · '+p.notes:''}`;
    }
    const stages=Array.isArray(p.customStages)?p.customStages:[];
    const warm=stages.find(x=>x.name==='Warm-up');
    const cool=stages.find(x=>x.name==='Cool-down');
    const mins=x=>x?`${Math.round((x.target||0)/60)} min`:'None';
    if(p.type==='Interval Training'){
      const group=stages.find(x=>x.type==='repeat'),run=group?.stages?.[0],rest=group?.stages?.[1];
      const target=x=>!x?'—':x.kind==='time'?formatClock(x.target):`${x.target>=1000?(x.target/1000)+' km':x.target+' m'}`;
      return `Extra workout · ${status} · ${group?.repetitions||0} rounds · Run ${target(run)} · Rest ${target(rest)} · Warm-up ${mins(warm)} · Cool-down ${mins(cool)}${p.notes?' · '+p.notes:''}`;
    }
    const main=stages.find(x=>x.name==='Easy Run');
    const target=main?(main.kind==='time'?formatClock(main.target):`${main.target>=1000?(main.target/1000).toFixed(2)+' km':main.target+' m'}`):'—';
    return `Extra workout · Easy Run ${target} · ${status} · Warm-up ${mins(warm)} · Cool-down ${mins(cool)}${p.notes?' · '+p.notes:''}`;
  }
  function formatStageTarget(stage){
    if(!stage)return '—';
    const target=Number(stage.target)||0;
    if(stage.kind==='time')return formatClock(target);
    if(target>=1000)return `${Number.isInteger(target/1000)?(target/1000).toFixed(0):(target/1000).toFixed(2)} km`;
    return `${Math.round(target)} m`;
  }
  function renderStageRows(container,stages){
    if(!Array.isArray(stages)||!stages.length)return;
    const list=document.createElement('div');list.className='selected-day-stage-list';
    stages.forEach(stage=>{
      if(stage.type==='repeat'){
        const head=document.createElement('div');head.className='selected-day-stage';
        const left=document.createElement('span');left.textContent=stage.name||'Intervals';
        const right=document.createElement('span');right.textContent=`${stage.repetitions||1} Rounds`;
        head.append(left,right);list.appendChild(head);
        (stage.stages||[]).forEach(child=>{
          const row=document.createElement('div');row.className='selected-day-stage';
          const a=document.createElement('span');a.textContent=`↳ ${child.name||'Stage'}`;
          const b=document.createElement('span');b.textContent=formatStageTarget(child);
          row.append(a,b);list.appendChild(row);
        });
      }else{
        const row=document.createElement('div');row.className='selected-day-stage';
        const a=document.createElement('span');a.textContent=stage.name||'Stage';
        const b=document.createElement('span');b.textContent=formatStageTarget(stage);
        row.append(a,b);list.appendChild(row);
      }
    });
    container.appendChild(list);
  }
  function deleteCalendarPlan(planId){
    const plan=findWorkoutById(planId);if(!plan)return;
    const fixed=!!plan.programId;
    const message=fixed
      ? `Remove “${plan.type||plan.title}” from the fixed-plan calendar? The original plan data will remain, and completed run records will not be deleted.`
      : `Delete the extra workout “${plan.type||plan.title}”? Related run records will be kept.`;
    if(!window.confirm(message))return;
    if(fixed){plan.cancelled=true;plan.cancelledAt=new Date().toISOString();}
    else data.extraWorkouts=data.extraWorkouts.filter(p=>p.id!==planId);
    if(selectedCalendarWorkoutId===planId)selectedCalendarWorkoutId=null;
    saveData();renderAll();renderCalendar();toast('Workout plan deleted');
  }
  function deleteCalendarRun(runId){
    const record=data.runs.find(r=>r.id===runId);if(!record)return;
    if(!window.confirm(`Delete the ${Number(record.distanceKm||0).toFixed(2)} km run from ${formatDate(record.date)}? This cannot be undone.`))return;
    data.runs=data.runs.filter(r=>r.id!==runId);
    if(record.planId){
      const linked=findWorkoutById(record.planId);
      if(linked)linked.completed=data.runs.some(r=>r.planId===record.planId);
    }
    saveData();renderAll();renderCalendar();toast('Run record deleted');
  }
  function renderSelectedDayDetails(){
    const selected=localDateFromKey(selectedCalendarDate);
    $('selectedDayTitle').textContent=selected.toLocaleDateString('en-AU',{month:'long',day:'numeric',weekday:'long'});
    const plans=[
      ...data.plans.filter(p=>p.programId===RUNNA_PLAN_ID&&!p.cancelled&&p.date===selectedCalendarDate),
      ...data.extraWorkouts.filter(p=>p.date===selectedCalendarDate)
    ];
    const selectedPlan=plans.find(p=>p.id===selectedCalendarWorkoutId)||null;
    const records=data.runs.filter(r=>dateKey(r.date)===selectedCalendarDate).sort((a,b)=>new Date(a.date)-new Date(b.date));
    $('selectedDayCount').textContent='';
    const panel=$('selectedDayPanel');panel.hidden=!selectedPlan&&!records.length;
    const planHost=$('selectedDayPlans');planHost.innerHTML='';
    const recordHost=$('selectedDayRuns');recordHost.innerHTML='';
    if(selectedPlan){
      const planHeading=document.createElement('div');planHeading.className='selected-day-group';
      const planTitle=document.createElement('div');planTitle.className='selected-day-group-title';planTitle.textContent='Dosage';planHeading.appendChild(planTitle);
      const card=document.createElement('article');card.className='selected-day-card';
      const head=document.createElement('div');head.className='selected-day-card-head';
      const titleWrap=document.createElement('div');
      const title=document.createElement('strong');title.textContent=selectedPlan.type||selectedPlan.title||'Workout';
      titleWrap.appendChild(title);
      const del=document.createElement('button');del.type='button';del.className='small-btn delete';del.textContent='Delete Plan';del.addEventListener('click',()=>deleteCalendarPlan(selectedPlan.id));
      head.append(titleWrap,del);card.appendChild(head);
      renderStageRows(card,selectedPlan.customStages);
      if(!selectedPlan.customStages?.length){const fallback=document.createElement('div');fallback.className='selected-day-note';fallback.textContent=workoutCalendarMeta(selectedPlan);card.appendChild(fallback);}
      if(selectedPlan.notes&&!selectedPlan.programId){const note=document.createElement('div');note.className='selected-day-note';note.textContent=selectedPlan.notes;card.appendChild(note);}
      planHeading.appendChild(card);planHost.appendChild(planHeading);
    }
    if(records.length){
      const runHeading=document.createElement('div');runHeading.className='selected-day-group';
      const runTitle=document.createElement('div');runTitle.className='selected-day-group-title';runTitle.textContent='Run Records';runHeading.appendChild(runTitle);
      records.forEach(record=>{
        const card=document.createElement('article');card.className='selected-day-card';
        const head=document.createElement('div');head.className='selected-day-card-head';
        const titleWrap=document.createElement('div');const title=document.createElement('strong');title.textContent=record.planTitle||'Free Run';
        const meta=document.createElement('span');meta.textContent=new Date(record.date).toLocaleTimeString('en-AU',{hour:'2-digit',minute:'2-digit'});
        titleWrap.append(title,meta);
        const del=document.createElement('button');del.type='button';del.className='small-btn delete';del.textContent='Delete Record';del.addEventListener('click',()=>deleteCalendarRun(record.id));
        head.append(titleWrap,del);card.appendChild(head);
        const metrics=document.createElement('div');metrics.className='selected-day-record-metrics';
        const metric=(label,value)=>{const box=document.createElement('div');const span=document.createElement('span');span.textContent=label;const strong=document.createElement('strong');strong.textContent=value;box.append(span,strong);metrics.appendChild(box);};
        metric('DISTANCE',`${Number(record.distanceKm||0).toFixed(2)} km`);metric('TIME',formatClock(record.elapsed));metric('AVG PACE',`${formatPace(record.paceSec)} /km`);
        card.appendChild(metrics);
        if(record.rpe!=null){const note=document.createElement('div');note.className='selected-day-note';note.textContent=`RPE ${record.rpe}/10`;card.appendChild(note);}
        if(record.note){const note=document.createElement('div');note.className='selected-day-note';note.textContent=record.note;card.appendChild(note);}
        if(record.stages?.length)renderStageRows(card,record.stages);
        runHeading.appendChild(card);
      });
      recordHost.appendChild(runHeading);
    }
  }

  function renderCalendar(){
    const year=calendarCursor.getFullYear(),month=calendarCursor.getMonth();
    $('calendarMonthLabel').textContent=calendarCursor.toLocaleDateString('en-AU',{month:'long',year:'numeric'});
    const grid=$('calendarGrid');grid.innerHTML='';
    ['M','T','W','T','F','S','S'].forEach(label=>{const head=document.createElement('div');head.className='calendar-weekday';head.textContent=label;grid.appendChild(head);});
    const first=new Date(year,month,1),offset=(first.getDay()+6)%7,daysInMonth=new Date(year,month+1,0).getDate();
    const today=dateKey(new Date());
    for(let i=0;i<offset;i++){const blank=document.createElement('div');blank.className='calendar-day empty';blank.setAttribute('aria-hidden','true');grid.appendChild(blank);}
    for(let day=1;day<=daysInMonth;day++){
      const d=new Date(year,month,day),key=dateKey(d);
      const fixed=data.plans.filter(p=>p.programId===RUNNA_PLAN_ID&&!p.cancelled&&p.date===key),extras=data.extraWorkouts.filter(p=>p.date===key),runs=data.runs.filter(r=>dateKey(r.date)===key);
      const hasPlan=fixed.length+extras.length>0,completed=fixed.some(p=>p.completed)||extras.some(p=>p.completed);
      const btn=document.createElement('button');btn.type='button';btn.className='calendar-day'+(key===selectedCalendarDate?' selected':'')+(key===today?' today':'');
      btn.setAttribute('aria-label',`${key}${hasPlan?' · workout planned':''}${runs.length?' · run recorded':''}`);
      const dots=[];if(hasPlan)dots.push(completed?'completed':'planned');if(runs.length)dots.push('run');
      btn.innerHTML=`<span>${day}</span><span class="day-dots">${dots.map(kind=>`<i class="day-dot ${kind}"></i>`).join('')}</span>`;
      btn.addEventListener('click',()=>{selectedCalendarDate=key;selectedCalendarWorkoutId=null;renderCalendar();});grid.appendChild(btn);
    }
    const trailing=(7-((offset+daysInMonth)%7))%7;
    for(let i=0;i<trailing;i++){const blank=document.createElement('div');blank.className='calendar-day empty';blank.setAttribute('aria-hidden','true');grid.appendChild(blank);}

    const selected=localDateFromKey(selectedCalendarDate),week=weekStart(selected),weekEnd=new Date(week.getTime()+7*86400000);
    const lastDay=new Date(weekEnd.getTime()-86400000);
    $('calendarWeekRange').textContent=`${week.toLocaleDateString('en-AU',{day:'numeric',month:'short'})} – ${lastDay.toLocaleDateString('en-AU',{day:'numeric',month:'short'})}`;
    const list=$('calendarWeekPlan');list.innerHTML='';
    const weekdays=['MON','TUE','WED','THU','FRI','SAT','SUN'];let workoutRows=0;
    for(let i=0;i<7;i++){
      const d=new Date(week.getTime()+i*86400000),key=dateKey(d);
      const fixed=data.plans.filter(p=>p.programId===RUNNA_PLAN_ID&&!p.cancelled&&p.date===key),extras=data.extraWorkouts.filter(p=>p.date===key);
      const sessions=[...fixed,...extras];
      if(!sessions.length)continue;
      workoutRows++;
      const row=document.createElement('div');row.className='calendar-week-row'+(key===selectedCalendarDate?' selected':'')+(key===today?' today':'');
      const day=document.createElement('div');day.className='calendar-week-date';day.innerHTML=`<span>${weekdays[i]}</span><strong>${d.getDate()}</strong>`;
      const body=document.createElement('div');body.className='calendar-week-body';
      sessions.forEach(p=>{
        const workout=document.createElement('button');workout.type='button';workout.className='calendar-week-workout'+(selectedCalendarWorkoutId===p.id?' selected':'');
        workout.setAttribute('aria-label',`View ${p.type||p.title} dosage`);
        const name=document.createElement('span');name.className='calendar-week-workout-name';name.textContent=p.type||p.title||'Workout';
        const status=document.createElement('span');status.className='calendar-week-workout-status'+(p.completed?' completed':'');status.setAttribute('aria-label',p.completed?'Completed':'Scheduled');
        const chevron=document.createElement('span');chevron.className='calendar-week-workout-chevron';chevron.textContent='›';
        workout.append(name,status,chevron);
        workout.addEventListener('click',()=>{
          selectedCalendarDate=key;selectedCalendarWorkoutId=p.id;
          if(d.getMonth()!==calendarCursor.getMonth()||d.getFullYear()!==calendarCursor.getFullYear())calendarCursor=new Date(d.getFullYear(),d.getMonth(),1);
          renderCalendar();$('selectedDayPanel').scrollIntoView({behavior:'smooth',block:'nearest'});
        });
        body.appendChild(workout);
      });
      row.append(day,body);list.appendChild(row);
    }
    if(!workoutRows){const empty=document.createElement('div');empty.className='empty calendar-week-empty';empty.textContent='No workouts scheduled this week';list.appendChild(empty);}
    renderSelectedDayDetails();
  }

  function renderAnalysis(){
    const now=new Date(), since=new Date(now.getTime()-28*86400000), recent=data.runs.filter(r=>new Date(r.date)>=since);
    const km=recent.reduce((a,r)=>a+r.distanceKm,0),sec=recent.reduce((a,r)=>a+r.elapsed,0);
    $('analysisRuns').textContent=recent.length;$('analysisKm').textContent=km.toFixed(1)+' km';$('analysisPace').textContent=km?formatPace(sec/km):'--:--';
    $('analysisFrequency').textContent=(recent.length/4).toFixed(1)+' / wk';
    const priorFrom=new Date(now.getTime()-56*86400000),prior=data.runs.filter(r=>new Date(r.date)>=priorFrom&&new Date(r.date)<since),priorKm=prior.reduce((a,r)=>a+r.distanceKm,0);
    $('analysisVolumeChange').textContent=priorKm?`${((km-priorKm)/priorKm*100>=0?'+':'')}${((km-priorKm)/priorKm*100).toFixed(0)}%`: (km?'New':'--');
    $('analysisPaceChange').textContent='Compare like-for-like workouts';
    const today=dateKey(now),pastPlans=data.plans.filter(p=>p.programId===RUNNA_PLAN_ID&&!p.cancelled&&p.date<=today),done=pastPlans.filter(p=>p.completed).length;
    $('analysisAdherence').textContent=pastPlans.length?`${Math.round(done/pastPlans.length*100)}%`:'--';
    const last=[...data.runs].sort((a,b)=>new Date(b.date)-new Date(a.date))[0], highRpe=data.runs.find(r=>r.rpe>=8||/RPE\s*8/i.test(r.note||''));
    let insight=`You have recorded ${data.runs.length} runs covering ${data.runs.reduce((a,r)=>a+r.distanceKm,0).toFixed(1)} km. Compare pace across similar workout types, routes and perceived effort. Average pace from different run-walk ratios should not be treated as a direct measure of fitness change.`;
    if(highRpe)insight+=` A recent workout had an RPE of about 8/10 (${formatDate(highRpe.date)}), which is harder than expected for an Easy Run. Keep your next easy run conversational and monitor next-day fatigue or discomfort.`;
    if(last){
      insight+=` Your latest run was on ${formatDate(last.date)}: ${last.distanceKm.toFixed(2)} km at an average pace of ${formatPace(last.paceSec)}/km.`;
      const linked=last.planId?findWorkoutById(last.planId):null;
      if(linked){const diff=last.distanceKm-Number(linked.distance||0);insight+=` ${linked.programId?'Fixed-plan':'Extra-workout'} target distance: ${Number(linked.distance||0).toFixed(2)} km; GPS distance difference: ${diff>=0?'+':''}${diff.toFixed(2)} km. For timed sessions or workouts with walking warm-ups and cool-downs, GPS distance includes those sections and is not the same as running-only distance.`;}
      if(last.rpe!=null)insight+=` RPE: ${last.rpe}/10.`;
      if(last.note)insight+=` Notes: ${last.note}.`;
    }
    $('analysisInsights').textContent=insight;
    const weeks=[];for(let i=3;i>=0;i--){const start=weekStart(new Date(now.getTime()-i*7*86400000)),end=new Date(start.getTime()+7*86400000);const val=data.runs.filter(r=>new Date(r.date)>=start&&new Date(r.date)<end).reduce((a,r)=>a+r.distanceKm,0);weeks.push({label:`${start.getMonth()+1}/${start.getDate()}`,km:val});}
    const max=Math.max(1,...weeks.map(w=>w.km));$('weeklyChart').innerHTML=`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:9px;align-items:end;height:132px">${weeks.map(w=>`<div style="display:flex;flex-direction:column;align-items:center;justify-content:end;height:100%;gap:6px"><span style="font-size:10px;color:var(--text)">${w.km.toFixed(1)}</span><div style="width:100%;max-width:42px;height:${Math.max(4,w.km/max*82)}px;background:var(--lime);border-radius:7px 7px 3px 3px"></div><span style="font-size:9px;color:var(--muted)">${w.label}</span></div>`).join('')}</div>`;
  }
  function renderAll(){renderHistory();renderSummary();renderAnalysis();renderCalendar();renderHome();renderRunTypeSelector();renderLap();}
  function showView(id){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.view===id));window.scrollTo({top:0,behavior:'smooth'});}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}



  $('nextLapBtn').addEventListener('click',()=>requestNextLap());
  $('prevLapBtn').addEventListener('click',retreatLap);
  $('cancelNextLapBtn').addEventListener('click',()=>$('nextLapConfirmDialog').close());
  $('confirmNextLapBtn').addEventListener('click',()=>{
    const dialog=$('nextLapConfirmDialog');
    const fromStage=Number(dialog.dataset.fromStage);
    if(!run||!running||paused||run.stageIndex!==fromStage){dialog.close();toast('The current lap has changed.');return;}
    dialog.close();
    advanceLap(true);
  });
  $('nextLapConfirmDialog').addEventListener('close',()=>{
    if(running&&!paused)checkLapProgress();
  });
  bindLapSwipe();
  $('runTypeEasy').addEventListener('click',()=>selectRunType('Easy Run'));
  $('runTypeInterval').addEventListener('click',()=>selectRunType('Interval Training'));
  $('startBtn').addEventListener('click',()=>{if(run||selectedRunPlanId){startRun();return;}openRunSetupDialog();});
  $('homeStartBtn').addEventListener('click',()=>{const today=dateKey(new Date());const p=data.plans.find(x=>x.programId===RUNNA_PLAN_ID&&!x.cancelled&&x.date===today&&!x.completed)||data.extraWorkouts.find(x=>x.date===today&&!x.completed);if(p){openRunForPlan(p,true);}else{selectedRunType='Easy Run';selectedRunPlanId=null;renderRunTypeSelector();renderLap();showView('runView');}});
  $('homeCalendarBtn').addEventListener('click',()=>{const now=new Date();calendarCursor=new Date(now.getFullYear(),now.getMonth(),1);selectedCalendarDate=dateKey(now);renderCalendar();showView('planView');});
  function shiftCalendarMonth(delta){const selected=localDateFromKey(selectedCalendarDate),next=new Date(calendarCursor.getFullYear(),calendarCursor.getMonth()+delta,1),last=new Date(next.getFullYear(),next.getMonth()+1,0).getDate();selectedCalendarDate=dateKey(new Date(next.getFullYear(),next.getMonth(),Math.min(selected.getDate(),last)));selectedCalendarWorkoutId=null;calendarCursor=next;renderCalendar();}
  $('calendarPrev').addEventListener('click',()=>shiftCalendarMonth(-1));
  $('calendarNext').addEventListener('click',()=>shiftCalendarMonth(1));
  $('calendarToday').addEventListener('click',()=>{
    const now=new Date();
    calendarCursor=new Date(now.getFullYear(),now.getMonth(),1);
    selectedCalendarDate=dateKey(now);
    selectedCalendarWorkoutId=null;
    renderCalendar();
    $('calendarToday').setAttribute('aria-label',`Today, ${now.toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'})}`);
  });
  $('voiceEnabled').checked=!!data.settings.voiceEnabled;
  $('voiceEnabled').addEventListener('change',e=>{data.settings.voiceEnabled=e.target.checked;saveData();if(!e.target.checked){voiceQueue.length=0;if('speechSynthesis' in window)window.speechSynthesis.cancel();voiceBusy=false;}toast(e.target.checked?'Voice guidance enabled':'Voice guidance disabled');});
  $('voiceTestBtn').addEventListener('click',()=>{if(!('speechSynthesis' in window)){toast('Voice guidance is not supported in this browser.');return;}const msg='STRIDE voice check. Two kilometres completed. Total time: twelve minutes thirty-five seconds. Current pace: six minutes forty-five seconds per kilometre. Average pace: seven minutes two seconds per kilometre.';const was=data.settings.voiceEnabled;data.settings.voiceEnabled=true;speakEnglish(msg);data.settings.voiceEnabled=was;toast('Voice test played');});
  $('copyAnalysisBtn').addEventListener('click',async()=>{const payload={generatedAt:new Date().toISOString(),fixedPlans:data.plans,extraWorkouts:data.extraWorkouts,runs:data.runs,question:'Analyse training volume, the relationship between pace and RPE, plan adherence and recovery. Provide progressive recommendations for the next training phase.'};const txt=JSON.stringify(payload,null,2);try{await navigator.clipboard.writeText(txt);toast('Training data copied');}catch(e){const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast('Training data copied');}});
  $('openChatGPTBtn').addEventListener('click',()=>window.open('https://chatgpt.com/','_blank','noopener'));$('pauseBtn').addEventListener('click',pauseRun);$('completedRunDone').addEventListener('click',closeCompletedRun);
  const holdFinishButton=$('holdFinishBtn');let holdFinishTimer=null,holdFinishTriggered=false;
  function cancelFinishHold(){if(holdFinishTimer){clearTimeout(holdFinishTimer);holdFinishTimer=null;}if(!holdFinishTriggered)holdFinishButton.classList.remove('holding');holdFinishButton.setAttribute('aria-pressed','false');}
  function beginFinishHold(event){if(!run||!paused||holdFinishTimer)return;if(event?.button!==undefined&&event.button!==0)return;event?.preventDefault?.();holdFinishTriggered=false;holdFinishButton.classList.add('holding');holdFinishButton.setAttribute('aria-pressed','true');holdFinishTimer=setTimeout(()=>{holdFinishTimer=null;holdFinishTriggered=true;holdFinishButton.classList.remove('holding');holdFinishButton.classList.add('triggered');finishRun().finally(()=>holdFinishButton.classList.remove('triggered'));},1100);}
  holdFinishButton.addEventListener('pointerdown',beginFinishHold);holdFinishButton.addEventListener('pointerup',cancelFinishHold);holdFinishButton.addEventListener('pointercancel',cancelFinishHold);holdFinishButton.addEventListener('pointerleave',cancelFinishHold);holdFinishButton.addEventListener('contextmenu',e=>e.preventDefault());
  holdFinishButton.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){if(!e.repeat)beginFinishHold(e);}});holdFinishButton.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' ')cancelFinishHold();});
  holdFinishButton.addEventListener('click',e=>{if(!holdFinishTriggered){e.preventDefault();toast('Keep holding to finish and save.');}holdFinishTriggered=false;});
  document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>showView(t.dataset.view)));
  document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));
  $('planDate').value=dateKey(new Date());
  let intervalModeValues={distance:{run:'400',rest:'200'},time:{run:'30:00',rest:'02:00'}};
  let easyModeValues={distance:'3000',time:'30:00'};

  // Apple-style numeric wheel pickers. Hidden inputs remain the single source of truth,
  // so the existing workout creation and localStorage formats stay unchanged.
  const WHEEL_ITEM_HEIGHT=34;
  const WHEEL_NUMBER_CONFIG={
    easyWarmup:{min:0,max:60,step:1,unit:'min'},
    easyCooldown:{min:0,max:60,step:1,unit:'min'},
    intervalRepeatCount:{min:1,max:50,step:1,unit:'rounds'},
    intervalWarmup:{min:0,max:60,step:1,unit:'min'},
    intervalCooldown:{min:0,max:60,step:1,unit:'min'}
  };
  function buildWheelColumn(parent,values,selectedIndex,formatValue,ariaLabel,onPick,unitLabel=''){
    const wrap=document.createElement('div');wrap.className='wheel-column-wrap';
    const column=document.createElement('div');column.className='wheel-column';column.setAttribute('role','listbox');column.setAttribute('aria-label',ariaLabel);column.tabIndex=0;
    const options=[];
    values.forEach((value,index)=>{
      const option=document.createElement('div');option.className='wheel-option';option.setAttribute('role','option');option.setAttribute('aria-selected',index===selectedIndex?'true':'false');option.textContent=formatValue(value);option.dataset.index=String(index);
      option.addEventListener('click',()=>selectIndex(index,true,true));
      column.appendChild(option);options.push(option);
    });
    let activeIndex=-1;
    function selectIndex(next,scroll,notify){
      next=Math.max(0,Math.min(values.length-1,next));
      const changed=next!==activeIndex;activeIndex=next;
      options.forEach((option,index)=>{const selected=index===activeIndex;option.classList.toggle('selected',selected);option.setAttribute('aria-selected',selected?'true':'false');});
      if(scroll){column.scrollTo({top:next*WHEEL_ITEM_HEIGHT,behavior:'auto'});}
      if(notify&&changed)onPick(values[next]);
    }
    column.addEventListener('scroll',()=>{
      const next=Math.max(0,Math.min(values.length-1,Math.round(column.scrollTop/WHEEL_ITEM_HEIGHT)));
      if(next!==activeIndex)selectIndex(next,false,true);
    },{passive:true});
    column.addEventListener('keydown',event=>{
      let next=activeIndex;
      if(event.key==='ArrowDown')next+=1;
      else if(event.key==='ArrowUp')next-=1;
      else if(event.key==='PageDown')next+=5;
      else if(event.key==='PageUp')next-=5;
      else if(event.key==='Home')next=0;
      else if(event.key==='End')next=values.length-1;
      else return;
      event.preventDefault();selectIndex(next,true,true);
    });
    wrap.appendChild(column);
    if(unitLabel){const unit=document.createElement('span');unit.className='wheel-unit';unit.textContent=unitLabel;wrap.appendChild(unit);}
    parent.appendChild(wrap);
    selectIndex(selectedIndex,true,false);
    return {setValue(value){const index=values.indexOf(value);if(index>=0)selectIndex(index,true,false);},column};
  }
  function renderParamWheel(inputId,kind){
    const input=$(inputId),picker=document.querySelector(`[data-wheel-for="${inputId}"]`);
    if(!input||!picker)return;
    picker.replaceChildren();picker.dataset.wheelKind=kind;picker.classList.toggle('wheel-time',kind==='time');
    if(kind==='time'){
      const match=String(input.value||'').match(/^(\d{1,3}):([0-5]\d)$/);
      const minutes=Math.max(0,Math.min(180,match?Number(match[1]):30));
      const seconds=match?Number(match[2]):0;
      const minuteValues=Array.from({length:181},(_,i)=>i),secondValues=Array.from({length:60},(_,i)=>i);
      const update=(m,s)=>{input.value=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;};
      let currentMinutes=minutes,currentSeconds=seconds;
      buildWheelColumn(picker,minuteValues,minutes,v=>String(v).padStart(2,'0'),'Minutes',v=>{currentMinutes=v;update(currentMinutes,currentSeconds);},'min');
      buildWheelColumn(picker,secondValues,seconds,v=>String(v).padStart(2,'0'),'Seconds',v=>{currentSeconds=v;update(currentMinutes,currentSeconds);},'sec');
      update(minutes,seconds);
      return;
    }
    let config;
    if(kind==='distance')config={min:50,max:30000,step:50,unit:'m'};
    else config=WHEEL_NUMBER_CONFIG[inputId]||{min:0,max:60,step:1,unit:''};
    const values=[];for(let value=config.min;value<=config.max;value+=config.step)values.push(value);
    let current=Number(input.value);
    if(!Number.isFinite(current))current=config.min;
    current=Math.max(config.min,Math.min(config.max,Math.round((current-config.min)/config.step)*config.step+config.min));
    const selectedIndex=Math.max(0,values.indexOf(current));
    input.value=String(values[selectedIndex]);
    buildWheelColumn(picker,values,selectedIndex,v=>String(v),inputId==='intervalRepeatCount'?'Rounds':kind==='distance'?'Distance in metres':`${config.unit} value`,v=>{input.value=String(v);},kind==='distance'?'m':config.unit==='rounds'?'':config.unit);
  }
  function refreshWorkoutWheels(){
    renderParamWheel('easyRunTarget',$('createRunMode').value==='time'?'time':'distance');
    renderParamWheel('intervalRunTarget',$('intervalRunMode').value==='time'?'time':'distance');
    renderParamWheel('intervalRestTarget',$('intervalRunMode').value==='time'?'time':'distance');
    ['easyWarmup','easyCooldown','intervalRepeatCount','intervalWarmup','intervalCooldown'].forEach(id=>renderParamWheel(id,'number'));
  }
  refreshWorkoutWheels();
  function setCreatePlanType(type){
    $('planType').value=type;
    document.querySelectorAll('.plan-type-choice').forEach(b=>b.classList.toggle('active',b.dataset.planType===type));
    $('easyRunFields').hidden=type!=='Easy Run';$('intervalFields').hidden=type!=='Interval Training';
    // Rebuild after the selected section becomes visible so its wheels can scroll to the current values.
    refreshWorkoutWheels();
  }
  function setCreateRunMode(mode){
    const next=mode==='time'?'time':'distance';
    const current=$('createRunMode').value;
    if(current==='time') easyModeValues.time=$('easyRunTarget').value;
    else easyModeValues.distance=$('easyRunTarget').value;
    const oldIntMode=$('intervalRunMode').value;
    if(oldIntMode==='time') intervalModeValues.time={run:$('intervalRunTarget').value,rest:$('intervalRestTarget').value};
    else intervalModeValues.distance={run:$('intervalRunTarget').value,rest:$('intervalRestTarget').value};
    $('createRunMode').value=next;$('intervalRunMode').value=next;
    document.querySelectorAll('[data-run-mode]').forEach(b=>b.classList.toggle('active',b.dataset.runMode===next));
    $('easyRunTargetLabel').textContent=next==='time'?'Run Time (mm:ss)':'Run Distance (m)';
    $('intervalRunTargetLabel').textContent=next==='time'?'Run Time (mm:ss)':'Run Distance (m)';
    $('intervalRestTargetLabel').textContent=next==='time'?'Rest Time (mm:ss)':'Rest Distance (m)';
    $('easyRunTarget').inputMode=next==='time'?'text':'decimal';
    $('intervalRunTarget').inputMode=next==='time'?'text':'decimal';
    $('intervalRestTarget').inputMode=next==='time'?'text':'decimal';
    $('easyRunTarget').placeholder=next==='time'?'30:00':'3000';
    $('intervalRunTarget').placeholder=next==='time'?'30:00':'400';
    $('intervalRestTarget').placeholder=next==='time'?'02:00':'200';
    $('easyRunTarget').value=easyModeValues[next];
    $('intervalRunTarget').value=intervalModeValues[next].run;
    $('intervalRestTarget').value=intervalModeValues[next].rest;
    renderParamWheel('easyRunTarget',next);
    renderParamWheel('intervalRunTarget',next);
    renderParamWheel('intervalRestTarget',next);
  }
  document.querySelectorAll('.plan-type-choice').forEach(b=>b.addEventListener('click',()=>setCreatePlanType(b.dataset.planType)));
  document.querySelectorAll('[data-run-mode]').forEach(b=>b.addEventListener('click',()=>setCreateRunMode(b.dataset.runMode)));
  function openRunSetupDialog(){
    $('runCompletePanel').hidden=true;$('runHero').hidden=false;
    $('planDate').value=dateKey(new Date());$('planNotes').value='';
    $('createDialogTitle').textContent=`${selectedRunType} Setup`;
    $('createPlanSubmit').textContent='Save & Start Run';
    setCreatePlanType(selectedRunType);
    setCreateRunMode($('createRunMode').value||'distance');
    $('createPlanDialog').showModal();
    // A hidden dialog has no scrollable layout; position all wheels after it is displayed.
    refreshWorkoutWheels();
  }
  $('closeCreatePlan').addEventListener('click',()=>$('createPlanDialog').close());
  $('cancelCreatePlan').addEventListener('click',()=>$('createPlanDialog').close());
  setCreatePlanType('Easy Run');setCreateRunMode('distance');
  $('planForm').addEventListener('submit',e=>{
    e.preventDefault();
    const type=$('planType').value,date=$('planDate').value,notes=$('planNotes').value.trim(),mode=$('createRunMode').value;
    if(!date){toast('Choose a workout date.');return;}
    let distance=0,customStages=[];
    if(type==='Easy Run'){
      const runTarget=mode==='time'?parseMmSs($('easyRunTarget').value):Number($('easyRunTarget').value);
      if(!(runTarget>0&&Number.isFinite(runTarget))){toast(mode==='time'?'Enter Run Time as mm:ss, for example 30:00.':'Enter a valid Run Distance in metres.');return;}
      const warm=Math.max(0,Math.min(60,Number($('easyWarmup').value)||0));
      const cool=Math.max(0,Math.min(60,Number($('easyCooldown').value)||0));
      if(warm)customStages.push({name:'Warm-up',kind:'time',target:warm*60,detail:`${warm}-minute warm-up`,cue:`Start a ${warm}-minute warm-up.`});
      customStages.push({name:'Easy Run',kind:mode==='time'?'time':'distance',target:runTarget,detail:mode==='time'?`Easy Run ${formatClock(runTarget)}`:`Easy Run ${runTarget>=1000?(runTarget/1000).toFixed(2)+' km':runTarget+' m'}`,cue:'Start an easy run at a comfortable, conversational effort.'});
      if(cool)customStages.push({name:'Cool-down',kind:'time',target:cool*60,detail:`${cool}-minute cool-down`,cue:`Start a ${cool}-minute walking cool-down.`});
      distance=mode==='distance'?runTarget/1000:0;
      easyModeValues[mode]=$('easyRunTarget').value;
    } else {
      const rounds=Number($('intervalRepeatCount').value);
      const runTarget=mode==='time'?parseMmSs($('intervalRunTarget').value):Number($('intervalRunTarget').value);
      const restTarget=mode==='time'?parseMmSs($('intervalRestTarget').value):Number($('intervalRestTarget').value);
      if(!(runTarget>0&&restTarget>0&&Number.isFinite(runTarget)&&Number.isFinite(restTarget))){toast(mode==='time'?'Enter Run / Rest times as mm:ss, for example 30:00 and 02:00.':'Enter valid Run / Rest distances in metres.');return;}
      if(!Number.isInteger(rounds)||rounds<1||rounds>50){toast('Rounds must be a whole number from 1 to 50.');return;}
      const warm=Math.max(0,Math.min(60,Number($('intervalWarmup').value)||0));
      const cool=Math.max(0,Math.min(60,Number($('intervalCooldown').value)||0));
      const preset={runMode:mode,rounds,runTargetMetres:mode==='distance'?runTarget:0,restTargetMetres:mode==='distance'?restTarget:0,runTargetSeconds:mode==='time'?runTarget:0,restTargetSeconds:mode==='time'?restTarget:0,warmupMinutes:warm,cooldownMinutes:cool};
      customStages=makeIntervalStages(preset);
      distance=mode==='distance'?(runTarget*rounds/1000):0;
      data.settings.intervalDefaults=preset;
      intervalModeValues[mode]={run:$('intervalRunTarget').value,rest:$('intervalRestTarget').value};
    }
    const created={id:uid(),title:type,date,type,runMode:mode,distance,notes,completed:false,customStages,source:'Run page extra workout',createdAt:new Date().toISOString()};
    data.extraWorkouts.push(created);saveData();$('createPlanDialog').close();
    $('planForm').reset();$('planDate').value=dateKey(new Date());$('planNotes').value='';
    $('easyRunTarget').value='3000';$('easyWarmup').value='0';$('easyCooldown').value='0';$('intervalRepeatCount').value='5';$('intervalWarmup').value='0';$('intervalCooldown').value='0';
    easyModeValues={distance:'3000',time:'30:00'};intervalModeValues={distance:{run:'400',rest:'200'},time:{run:'30:00',rest:'02:00'}};
    setCreateRunMode('distance');refreshWorkoutWheels();setCreatePlanType(selectedRunType);
    selectRunType(created.type,created.id);renderAll();showView('runView');toast(`${created.title} added. Get ready to run.`);startRun();
  });
  $('manualAddBtn').addEventListener('click',()=>{
    const now=new Date();
    $('manualDate').value=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,16);
    $('manualDistance').value='';$('manualTime').value='';$('manualNote').value='';
    if(!$('manualDialog').open)$('manualDialog').showModal();
  });
  $('manualCancelBtn').addEventListener('click',()=>{if($('manualDialog').open)$('manualDialog').close('cancel');});
  $('manualForm').addEventListener('submit',e=>{
    e.preventDefault();
    const dateValue=$('manualDate').value,km=Number($('manualDistance').value),mins=Number($('manualTime').value);
    const date=dateValue?new Date(dateValue):null;
    if(!dateValue||!date||Number.isNaN(date.getTime())){toast('Choose a valid date and time.');$('manualDate').focus();return;}
    if(!(Number.isFinite(km)&&km>0&&km<=300)){toast('Enter a distance between 0.01 and 300 km.');$('manualDistance').focus();return;}
    if(!(Number.isFinite(mins)&&mins>0&&mins<=2000)){toast('Enter a duration greater than 0 and no more than 2,000 minutes.');$('manualTime').focus();return;}
    const elapsed=Math.round(mins*60);
    data.runs.unshift({id:uid(),date:date.toISOString(),distanceKm:km,elapsed,paceSec:Math.round(elapsed/km),maxSpeed:0,planTitle:'Manual Run',planId:null,note:$('manualNote').value.trim(),source:'Manual'});
    saveData();if($('manualDialog').open)$('manualDialog').close('saved');$('manualForm').reset();renderAll();toast('Manual run saved');
  });
  $('exportBtn').addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),...data},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='stride-running-backup.json';a.click();URL.revokeObjectURL(url);toast('JSON backup exported');
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='hidden'){syncElapsed();persistActiveRun(true);return;}
    if(run&&running&&!paused){syncElapsed();updateMetrics();persistActiveRun();}
  });
  window.addEventListener('pagehide',()=>{syncElapsed();persistActiveRun(true);});
  window.addEventListener('pageshow',()=>{if(run&&running&&!paused){syncElapsed();updateMetrics();}});
  if(run){const linked=run.planId?findWorkoutById(run.planId):null;selectedRunType=linked?.type||(/interval/i.test(run.planTitle||'')?'Interval Training':'Easy Run');selectedRunPlanId=run.planId||null;}else{selectedRunPlanId=null;}
  renderAll();resetMetrics();showView('homeView');
  const backgroundNotice=$('backgroundNotice');
  if(backgroundNotice){
    backgroundNotice.hidden=false;
    backgroundNotice.querySelector('div').textContent='Keep Safari open and the screen awake while running. iOS may pause GPS when the page is locked or sent to the background.';
  }
  if(run){paused=true;running=false;run.activeSince=null;$('startBtn').textContent='Resume Run';$('startBtn').disabled=false;renderRunTypeSelector();updateMetrics();renderLap();toast('Unfinished run restored. Tap Resume to restart GPS.');}
  if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();