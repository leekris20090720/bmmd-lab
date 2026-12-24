/* One on-demand Three renderer travels between the existing BM//MD pages. */
(() => {
  'use strict';
  const B = window.BM = window.BM || {};
  const t = (z,e) => B.i18n?.getLanguage() === 'en' ? e : z;
  const rooms = {
    train: {title:['训练','Train'],note:['记录每组重量与次数','Log weights and reps'],route:'train/plans',x:-3.62,z:2.54,yaw:-.42},
    learn: {title:['学习','Learn'],note:['看动作，动手调参数','Watch a movement and adjust its inputs'],route:'learn',x:3.62,z:2.54,yaw:.57},
    lab: {title:['力学实验','Mechanics'],note:['改变参数，验证原理','Change a variable and test it'],route:'learn/experiments',x:-3.62,z:-2.54,yaw:-.52},
    interact: {title:['互动','Explore'],note:['认器械挑战与节奏实验','Equipment quiz and rhythm game'],x:3.62,z:-2.54,yaw:1.22}
  };
  const homeDoors = ['train','learn','interact'];
  const stations = {
    train: [
      ['训练椅','Train now','train/session',[-3.68,.58,3.35]],
      ['记录台','History','train/history',[-1.13,.94,2.92]]
    ],
    learn: [
      ['观察钢索','Cable course','course/arm',[3.33,1.32,3.63]],
      ['课程目录','Course catalog','learn/courses',[6.08,.93,2.91]]
    ],
    lab: [
      ['有效力臂','Moment arm','experiment/lever',[-3.26,1.88,-2.24]],
      ['滑轮效率','Pulley efficiency','experiment/pulley-efficiency',[-1.16,.96,-2.14]]
    ]
  };
  const roomEntries = {'train/plans':'train','learn':'learn','learn/experiments':'lab'};
  const cameraHome = {x:0,z:0,yaw:.36};
  function door(id, mark=false, trainRoute) {
    const room = rooms[id];
    const attrs = mark ? `class="spatial-marker" data-spatial-marker="${id}" tabindex="-1"` : `data-spatial-door="${id}"`;
    const detail = mark ? '' : `<small>${t(...room.note)}</small>`;
    const actions = {train:trainRoute==='train/session'?['继续训练','Resume session']:['训练计划','Training plans'],learn:['课程与实验','Lessons and labs'],interact:['互动展厅','Interactive gallery']};
    const body = `<span class="spatial-door-text"><strong>${t(...(mark?room.title:actions[id]))}</strong>${detail}</span>${mark?'':'<span class="spatial-arrow" aria-hidden="true">↗</span>'}`;
    return room.route ? `<a ${attrs} href="#${id==='train'&&trainRoute?trainRoute:room.route}">${body}</a>` :
      `<button ${attrs} type="button" data-pd-explore aria-haspopup="dialog">${body}</button>`;
  }
  function stage(view, full, entry=false, trainRoute) {
    const stops = entry ? stations[view] : [];
    const stationLinks = mark => stops.map(([z,e,route],index)=>`<a href="#${route}" ${mark?`class="spatial-marker" data-spatial-station="${index}" tabindex="-1"`:''}>${t(z,e)} ↗</a>`).join('');
    const trace = view==='trace';
    const label = trace ? t('三维实验曲线','3D experiment trace') :
      view==='hall' ? t('力学馆全景','Studio overview') : t(...rooms[view].title);
    return `<figure class="spatial-view ${full?'spatial-view-full':'spatial-view-room'}${entry?' spatial-view-entry':''}" data-spatial-view="${view}" aria-label="${label}">
      <div class="spatial-stage">
        ${trace?'':`<img class="spatial-poster" src="assets/spatial-studio/${view}.webp?v=contour-20261111-1" alt="" width="1080" height="720" decoding="async" ${full?'fetchpriority="high"':''}>`}
        ${full||entry?`<div class="spatial-markers">${full?homeDoors.map(id=>door(id,true,trainRoute)).join(''):stationLinks(true)}</div>`:''}
      </div>
      <figcaption class="spatial-caption">
        <span>${trace?t('三维曲线 · 橙为当前，浅蓝为对照','3D trace · Amber current, pale blue comparison'):full?t('力学馆俯瞰','Studio overview'):`<a href="#home" class="spatial-return">${t('← 全馆视图','← Studio overview')}</a>`}</span>
        <span class="spatial-instructions">${t('拖动转动视角','Drag to orbit')}</span>
        <span class="spatial-controls">
          <button type="button" data-spatial-turn="-1" aria-label="${t('向左转','Turn left')}">↶</button>
          <button type="button" data-spatial-turn="1" aria-label="${t('向右转','Turn right')}">↷</button>
          ${B.ModelViewTools.buttons('data-spatial-zoom')}
          <button type="button" data-spatial-reset>${t('重置视角','Reset view')}</button>
        </span>
      </figcaption>
      ${entry?`<nav class="spatial-station-links" aria-label="${t('区域入口','Room stations')}">${stationLinks(false)}</nav>`:''}
    </figure>`;
  }
  function home(trainRoute) {
    return `<section class="deck-hub" aria-labelledby="bm-spatial-title">
      <header class="deck-hub-title">
        <h1 id="bm-spatial-title" data-heading-renderer="studio">${t('动作力学馆','Movement mechanics')}</h1>
        <p>${t('看懂器械怎样传递力量，记录你完成的每一组。','See how machines transmit force and log the sets you complete.')}</p>
      </header>
      <div class="deck-hub-model">${stage('hall',true,false,trainRoute)}</div>
      <nav class="deck-bays spatial-doors" aria-label="${t('舱室入口','Deck stations')}">
        ${homeDoors.map(id=>door(id,false,trainRoute)).join('')}
      </nav>
      <footer class="deck-hub-footer"><a href="#settings/data">${t('备份与恢复','Backup and restore')} ↗</a><span>${t('训练记录存于本机','Training records are stored locally')}</span></footer>
    </section>`;
  }
  function header(route) {
    if (route==='learn' || route==='learn/courses' || route==='learn/experiments') return '';
    if (/^(course\/|engineering\/)|^learn\/map$/.test(route) || route==='experiment/kinematics') return '';
    if (route.startsWith('experiment/')) return stage('trace',false);
    if (roomEntries[route]) return stage(roomEntries[route],false,true);
    if (route.startsWith('train/')) return stage('train',false);
    if (route.startsWith('learn')) return stage('learn',false);
    if (route.startsWith('settings')) return stage('hall',false);
    return '';
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => motion.matches || document.documentElement.classList.contains('pd-reduced');
  const clamp = (n,lo,hi) => Math.min(hi,Math.max(lo,n));
  let graphics, host, pageHost, galleryHost, listeners, resize, visibility, visible = false, load, failed = false, frame = 0;
  let instrumentSignal={}, instrumentKind;
  const SCAN_PASS=2400, IDLE_HOLD=2600;
  let scanReading, scanRequested=false, demoTap=null, instrumentSelection;
  let idleStage=false, idleTime=0, idleYaw=0, idleUntil=0, orbitHeld=false, scanHeld=false;
  let scanTime=0, lastScanStep=0, lastTick=0, ambientWake=0;
  function cue(name) {
    if(document.body.hasAttribute('data-explore-open')&&!document.hidden)
      window.dispatchEvent(new CustomEvent('bm:explore-sound',{detail:name}));
  }
  let turn=0,pitch=0,zoom=1,shownTurn=0,shownPitch=0,lastDraw=0,previousView,transition,lost=false,traceData,markers=[],callouts=[];
  const stop=()=>{
    cancelAnimationFrame(frame);clearTimeout(ambientWake);frame=ambientWake=0;lastDraw=0;
  };
  function createGraphics() {
    const T = B.ThreeRuntime.THREE;
    const renderer = new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
    const scene = new T.Scene();
    B.lightSpatialScene(T,renderer,scene);
    const model = B.buildSpatialStudio(B.ThreeRuntime), trace = B.buildSpatialTrace(T);
    scene.add(model.world,trace.world);
    const camera = new T.PerspectiveCamera(34,1,.12,100);
    const canvas = renderer.domElement;
    canvas.className='spatial-canvas';
    canvas.tabIndex=0;
    canvas.setAttribute('role','img');
    canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault(); lost=true; stop();
      host?.removeAttribute('data-spatial-ready');
      host?.setAttribute('data-spatial-unavailable','true');
    });
    canvas.addEventListener('webglcontextrestored',()=>{
      lost=false; host?.removeAttribute('data-spatial-unavailable'); drawSoon();
    });
    return {T,renderer,scene,model,trace,camera,canvas,point:new T.Vector3(),look:new T.Vector3(),ray:new T.Raycaster()};
  }
  function pose() {
    const {T,camera} = graphics;
    const view=host.dataset.spatialView,isTrace=view==='trace',isExhibit=view==='exhibit',isInstrument=view==='instrument';
    if(isInstrument&&instrumentKind==='pulse'){
      const y=1.55,z=6.45*Math.max(1,1/camera.aspect)*zoom;
      return {center:new T.Vector3(0,y,0),position:new T.Vector3(0,y,z)};
    }
    const layout = isTrace || isExhibit || isInstrument ? {x:0,z:0,yaw:.42} : rooms[view] || cameraHome;
    const isHall = view==='hall';
    const compact = host.classList.contains('spatial-view-room');
    const preview=host.classList.contains('pg-model');
    const isWayfinder=instrumentKind==='wayfinder',isBench=instrumentKind==='bench';
    const fit=isWayfinder&&callouts.length?1:Math.max(1,(isHall?1.46:isBench?1.59:preview?1:1.25)/camera.aspect);
    const radius=(isHall?(compact?30:graphics.width<660?18.3:21.4):isTrace?8.05:isWayfinder?wayfinderDistance():isBench?7.45:isInstrument?6.65:isExhibit?8.55:9.2)*fit*zoom;
    const angle=(isWayfinder?.16:isBench?.11:layout.yaw)+shownTurn+idleYaw;
    const elevation = clamp((isHall?.56:isTrace?.29:isExhibit?.37:isInstrument?isWayfinder?.67:.34:.47)+shownPitch,.22,1.26);
    const center = new T.Vector3(layout.x,isHall?.53:isTrace?1.14:isInstrument?isWayfinder?.05:isBench?1.19:1.05:.89,layout.z);
    const ground = radius*Math.cos(elevation);
    const position = new T.Vector3(center.x+ground*Math.sin(angle),center.y+radius*Math.sin(elevation),center.z+ground*Math.cos(angle));
    return {center,position};
  }
  function wayfinderLabelWidth(){
    const english=document.documentElement.lang==="en";
    return graphics.width<370?(english?74:61):(english?108:77);
  }
  function wayfinderDistance(){
    const {width,height}=graphics;
    if(!callouts.length||!width||!height)return 8.25;
    const labelReserve=2*(wayfinderLabelWidth()+9);
    const modelWidth=Math.max(105,width-labelReserve+(width<300?16:0));
    return Math.max(8.25,7.45*height/modelWidth);
  }
  function positionCallouts(){
    if(!callouts.length)return;
    const {model,point,camera,width,height}=graphics;
    const pins=[];
    for(const node of callouts){
      if(!model.instrumentAnchor(node.dataset.spatialCallout,point))continue;
      point.project(camera);
      pins.push({node,x:(point.x+1)*width/2,y:(1-point.y)*height/2});
    }
    pins.sort((a,b)=>a.x-b.x);
    const size=wayfinderLabelWidth(), inset=7, minY=28,maxY=height-44;
    const middle=Math.ceil(pins.length/2);
    [pins.slice(0,middle),pins.slice(middle)].forEach((lane,side)=>{
      lane.sort((a,b)=>a.y-b.y);
      const gap=Math.min(49,(maxY-minY)/Math.max(1,lane.length-1));
      const left=side?width-inset-size:inset,edge=side?left:left+size;
      const rowSpan=(lane.length-1)*gap;
      const crowded=width<300&&lane.length>1&&lane.at(-1).y-lane[0].y<rowSpan;
      const firstRow=crowded?clamp(lane.reduce((sum,pin)=>sum+pin.y,0)/lane.length-rowSpan/2,minY,maxY-rowSpan):minY;
      lane.forEach((pin,i)=>{
        const previous=lane[i-1]?.top??firstRow-gap;
        const desired=crowded?firstRow+i*gap:pin.y;
        pin.top=clamp(desired,previous+gap,maxY-(lane.length-1-i)*gap);
        const dx=edge-pin.x,dy=pin.top-pin.y;
        const css=pin.node.style;
        css.setProperty('--callout-left',left+'px');
        css.setProperty('--callout-top',pin.top.toFixed(1)+'px');
        css.setProperty('--callout-width',size+'px');
        css.setProperty('--line-x',pin.x.toFixed(1)+'px');
        css.setProperty('--line-y',pin.y.toFixed(1)+'px');
        css.setProperty('--line-size',Math.hypot(dx,dy).toFixed(1)+'px');
        css.setProperty('--line-angle',Math.atan2(dy,dx).toFixed(3)+'rad');
      });
    });
  }
  function draw(now) {
    frame=0;
    if (!host || !graphics || !visible || document.hidden || lost) return;
    const {renderer,scene,camera,model,trace,point,look}=graphics;
    const dt=lastDraw?Math.min(70,now-lastDraw):0;
    lastDraw=now;
    const relax=reduced()?1:1-Math.exp(-dt/43);
    shownTurn=Math.abs(turn-shownTurn)<.002?turn:shownTurn+(turn-shownTurn)*relax;
    shownPitch=Math.abs(pitch-shownPitch)<.002?pitch:shownPitch+(pitch-shownPitch)*relax;
    const isTrace=host.dataset.spatialView==='trace';
    model.world.visible=!isTrace;
    if(isTrace && traceData?.route===document.body.dataset.bmRoute)trace.update(...traceData.args);
    else trace.world.visible=false;
    const quiet=reduced(),isScanner=instrumentKind==='scanner',isBench=instrumentKind==='bench',isDemo=instrumentKind==='metronome';
    const canIdle=idleStage&&!quiet;
    const autonomous=canIdle&&!orbitHeld&&!scanHeld&&now>=idleUntil;
    if(autonomous)idleTime+=dt;
    const demoTime=isDemo&&demoTap!==null?clamp((now-demoTap)/650,0,1):1;
    const demoActive=isDemo&&demoTime<1;
    const rocking=isDemo&&!quiet;
    const tickIndex=Math.floor(idleTime/700),tickPhase=idleTime%700/700;
    if(rocking&&autonomous&&tickIndex!==lastTick){
      lastTick=tickIndex;
      if(!demoActive)cue('tick');
    }
    const swing=Math.cos(idleTime*Math.PI/700)*.47;
    const state=demoActive
      ? {scale:1+.30*demoTime,near:true,beat:1,reaction:'on-time',strength:quiet?1:1-demoTime}
      : rocking ? {scale:1.04+.22*Math.sin(Math.PI*tickPhase),swing,near:tickPhase<.14} : instrumentSignal;

    let scanFraction=0;
    if(isScanner||isBench){
      if(autonomous)scanTime+=dt;
      const travel=scanTime/SCAN_PASS,step=Math.floor(travel),phase=travel%2;
      scanFraction=quiet&&!scanRequested?(isBench?0:.55):phase<=1?phase:2-phase;
      if(autonomous&&step!==lastScanStep){lastScanStep=step;if(isScanner)cue('scan');}
      const reading=Math.round(scanFraction*100)+'/'+autonomous;
      if(reading!==scanReading){
        scanReading=reading;
        host.dispatchEvent(new CustomEvent('bm:stage-progress',{detail:{fraction:scanFraction,moving:autonomous}}));
      }
    }

    if(!isScanner&&!isDemo&&idleStage)idleYaw=quiet?0:(isBench?.10:.30)*Math.sin(idleTime/2200);
    const aligning=instrumentKind&&model.updateInstrument(state,quiet,scanFraction,quiet?0:idleTime/1000,instrumentSelection,dt);
    const target = pose();
    if (transition && !reduced()) {
      const time = clamp((now-transition.start)/660,0,1), ease=1-Math.pow(1-time,3);
      camera.position.lerpVectors(transition.position,target.position,ease);
      look.lerpVectors(transition.center,target.center,ease);
      if (time===1) transition=null;
    } else {
      transition=null; camera.position.copy(target.position); look.copy(target.center);
    }
    camera.lookAt(look); camera.updateMatrixWorld();
    renderer.render(scene,camera);
    positionCallouts();
    for(const marker of markers){
      const anchor=model.anchors[marker.dataset.spatialMarker];
      if(anchor)point.copy(anchor);
      else point.fromArray(stations[host.dataset.spatialView][Number(marker.dataset.spatialStation)][3]);
      point.project(camera);
      marker.style.setProperty('--spatial-x',`${((point.x+1)*.5*graphics.width).toFixed(1)}px`);
      marker.style.setProperty('--spatial-y',`${((1-point.y)*.5*graphics.height).toFixed(1)}px`);
      marker.hidden = Math.abs(point.x)>.91 || Math.abs(point.y)>.91 || point.z>1;
    }
    host.setAttribute('data-spatial-ready','true');
    if(transition||shownTurn!==turn||shownPitch!==pitch||demoActive||aligning)drawSoon();
    else if(canIdle&&!orbitHeld&&!scanHeld)ambientWake=setTimeout(drawSoon,Math.max(30,idleUntil-now));
  }
  function drawSoon() {
    clearTimeout(ambientWake);ambientWake=0;
    if(!frame && host && visible && !document.hidden && !lost) frame=requestAnimationFrame(draw);
  }
  function fit() {
    if(!host || !graphics) return;
    const stage=host.querySelector('.spatial-stage');
    const width=stage.clientWidth,height=stage.clientHeight;
    if(!width || !height) return;
    const {renderer,camera}=graphics;
    if(width!==graphics.width||height!==graphics.height){
      graphics.width=width;graphics.height=height;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.40,Math.sqrt(690000/(width*height))));
      renderer.setSize(width,height,false);
      camera.aspect=width/height;camera.updateProjectionMatrix();
    }
    drawSoon();
  }
  function holdIdle() {
    if(idleStage)idleUntil=performance.now()+IDLE_HOLD;
  }
  function restoreView() {
    turn=pitch=0;zoom=1;transition=null;
    if(idleStage){idleYaw=idleTime=0;lastTick=0;holdIdle();}
    drawSoon();
  }
  function selectRoom(id) { graphics.model.select(id); drawSoon(); }
  function changeZoom(factor){
    zoom=B.ModelViewTools.limits(zoom*factor);
    transition=null;holdIdle();drawSoon();
  }
  function bind(canvas, signal) {
    const input=B.ModelViewTools.bind(canvas,{zoom:changeZoom,signal,available:()=>host?.hasAttribute('data-spatial-ready')});
    const controls = host.querySelector('.spatial-controls');
    controls?.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button)return;
      if(button.hasAttribute('data-spatial-reset'))restoreView();
      else if(button.dataset.spatialZoom)changeZoom(Number(button.dataset.spatialZoom)>0 ? .8 : 1.25);
      else { transition=null; turn+=.34*Number(button.dataset.spatialTurn); drawSoon(); }
    },{signal});
    canvas.addEventListener('keydown',event=>{
      const directions={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]};
      if(event.key==='Home'){event.preventDefault();restoreView();return;}
      const shift=directions[event.key];
      if(!shift)return;
      event.preventDefault(); transition=null; holdIdle();
      turn+=shift[0]; pitch=clamp(pitch+shift[1],-.55,.65); drawSoon();
    },{signal});
    let drag;
    canvas.addEventListener('pointerdown',event=>{
      if (!event.isPrimary || event.button!==0) return;
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
      orbitHeld=true;holdIdle();
      canvas.setPointerCapture(event.pointerId);
    },{signal});
    canvas.addEventListener('pointermove',event=>{
      if(drag?.id!==event.pointerId||input.pinching())return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(!drag.moved && Math.hypot(dx,dy)<5)return;
      drag.moved=true; drag.x=event.clientX; drag.y=event.clientY;
      transition=null; turn-=dx*.007; pitch=clamp(pitch+dy*.006,-.55,.65);
      drawSoon();
    },{signal});
    const endDrag=()=>{drag=null;orbitHeld=false;holdIdle();drawSoon();};
    canvas.addEventListener('pointercancel',endDrag,{signal});
    canvas.addEventListener('lostpointercapture',()=>{if(drag)endDrag();},{signal});
    canvas.addEventListener('pointerup',event=>{
      if(drag?.id!==event.pointerId)return;
      const click=!drag.moved;
      endDrag();
      if(!click)return;
      const {T,ray,camera,model}=graphics;
      const rect=canvas.getBoundingClientRect();
      ray.setFromCamera(new T.Vector2((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2),camera);
      if(instrumentKind==='wayfinder'||instrumentKind==='bench'){
        const id=model.pickInstrument(ray);
        if(id)host.dispatchEvent(new CustomEvent('bm:stage-pick',{detail:id}));
      }else if(host.classList.contains('spatial-view-full')){
        const hit=ray.intersectObjects(Object.values(model.tiles),false)[0];
        if(hit)host.closest('.deck-hub').querySelector(`[data-spatial-door="${hit.object.name}"]`)?.click();
      }
    },{signal});
    const entry = host.closest('.deck-hub');
    if(!entry)return;
    for(const control of entry.querySelectorAll('[data-spatial-door],[data-spatial-marker]')){
      const id=control.dataset.spatialDoor || control.dataset.spatialMarker;
      control.addEventListener('pointerenter',()=>selectRoom(id),{signal});
      control.addEventListener('pointerleave',()=>selectRoom(null),{signal});
      control.addEventListener('focus',()=>selectRoom(id),{signal});
      control.addEventListener('blur',()=>selectRoom(null),{signal});
    }
  }
  function detach() {
    stop(); listeners?.abort(); resize?.disconnect(); visibility?.disconnect();
    if(host)host.removeAttribute('data-spatial-ready');
    graphics?.canvas.remove(); host=null; visible=false; transition=null;
  }
  async function mount(next) {
    if(next===host)return;
    detach(); if(!next)return;
    if(failed){next.setAttribute('data-spatial-unavailable','true');return;}
    host=next;
    listeners=new AbortController();
    const {signal}=listeners;
    try {
      // The shared loader also serves courses and engineering. Only fetch it once.
      load ||= B.Product.script('assets/ui/three-runtime.js');
      await load;
      if(signal.aborted)return;
      graphics ||= createGraphics();
      const {canvas,camera,look,model}=graphics;
      const view=next.dataset.spatialView;
      if(previousView && previousView!==view && ![previousView,view].some(key=>key==='trace'||key==='exhibit'||key==='instrument')){
        transition={start:performance.now(),position:camera.position.clone(),center:look.clone()};
      }
      previousView=view; turn=shownTurn=0; pitch=shownPitch=0; zoom=1; lastDraw=0;
      markers=[...next.querySelectorAll('[data-spatial-marker],[data-spatial-station]')];
      callouts=[...next.querySelectorAll('[data-spatial-callout]')];
      model.select(view);
      updateGallery(next);
      const passive=next.dataset.spatialPassive==='true';
      canvas.tabIndex=passive?-1:0;
      canvas.setAttribute('aria-label',next.dataset.spatialLabel||t('立体视图，方向键转动，Home 键复位','3D view. Arrow keys rotate, Home resets.'));
      next.querySelector('.spatial-stage').prepend(canvas);
      if(!passive)bind(canvas,signal);
      resize=new ResizeObserver(fit);resize.observe(next.querySelector('.spatial-stage'));
      visibility=new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;
        if(visible){fit();drawSoon();}else stop();
      });
      visibility.observe(next);
      fit();
    } catch(error) {
      if(!signal.aborted){ failed=true; next.setAttribute('data-spatial-unavailable','true'); detach(); }
    }
  }
  function currentHost() {
    mount(galleryHost?.isConnected ? galleryHost : pageHost?.isConnected ? pageHost : null);
  }
  function updateGallery(element) {
    const {model,canvas}=graphics,view=element.dataset.spatialView;
    model.show(view);
    if(view==='exhibit')model.showExhibit(element.dataset.spatialVariant);
    instrumentKind=view==='instrument'?element.dataset.spatialVariant:undefined;
    instrumentSelection=element.dataset.spatialSelection;
    idleStage=Boolean(element.closest('.pg-dialog'))&&(view==='exhibit'||Boolean(instrumentKind&&instrumentKind!=='pulse'));
    idleTime=idleYaw=idleUntil=scanTime=lastScanStep=lastTick=0;
    orbitHeld=scanHeld=scanRequested=false;
    scanReading=undefined;
    demoTap=null;instrumentSignal={};
    if(instrumentKind)model.showInstrument(instrumentKind);
    if(element.dataset.spatialLabel)canvas.setAttribute('aria-label',element.dataset.spatialLabel);
  }
  function gallery(element) {
    galleryHost=element;
    if(host===element && graphics && element){
      updateGallery(element);
      turn=pitch=0;zoom=1;transition=null;drawSoon();
      if(element.dataset.spatialControls==='orbit'||element.dataset.spatialView==='exhibit')cue('select');
    }else currentHost();
  }
  function releaseGallery(element){if(galleryHost===element)gallery(null);}
  function pulse(element,scale,near,beat,reaction,strength){
    if(host!==element)return;
    const current=instrumentSignal;
    if(current.scale===scale&&current.near===near&&current.beat===beat&&current.reaction===reaction&&current.strength===strength)return;
    instrumentSignal={scale,near,beat,reaction,strength};
    drawSoon();
  }
  function scan(element,fraction){
    if(host!==element||!['scanner','bench'].includes(instrumentKind))return;
    const scrub=typeof fraction==='number';
    scanTime=(scrub?clamp(fraction,0,1):reduced()&&instrumentKind==='scanner'?1:0)*SCAN_PASS;
    lastScanStep=Math.floor(scanTime/SCAN_PASS);
    scanRequested=true;
    if(scrub)holdIdle();
    else {idleUntil=0;if(instrumentKind==='scanner')cue('scan');}
    drawSoon();
  }
  function holdScanner(element,held){
    if(host!==element||!['scanner','bench'].includes(instrumentKind))return;
    scanHeld=held;holdIdle();drawSoon();
  }
  function selectInstrument(element,selection){
    if(host!==element||selection===instrumentSelection)return;
    instrumentSelection=selection;
    if(instrumentKind==='bench')scanTime=0;
    cue('select');drawSoon();
  }
  function tap(element){
    if(host!==element||instrumentKind!=='metronome')return;
    demoTap=performance.now();holdIdle();cue('tap');drawSoon();
  }
  function turnPreview(element,direction){
    if(host!==element)return;
    holdIdle();
    if(direction===0)restoreView();
    else {turn+=direction*.34;drawSoon();}
  }
  window.addEventListener('bm:page-ready',event=>{
    const route=event.detail.route;
    const root=document.getElementById(route==='home'?'portal-welcome-stage':'product-root');
    pageHost=root?.querySelector('[data-spatial-view]');
    currentHost();
  });
  new MutationObserver(()=>{
    if(host && !host.isConnected)currentHost();
    if(host===pageHost && host && (document.body.dataset.bmRoute==='home')!==host.classList.contains('spatial-view-full')){
      pageHost=null; currentHost();
    }
  }).observe(document.body,{attributes:true,attributeFilter:['data-bm-route']});
  motion.addEventListener('change',drawSoon);
  document.addEventListener('bm:language-change',drawSoon);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden)stop(); else drawSoon(); });
  window.addEventListener('pagehide',event=>{if(event.persisted)stop();else detach();});
  window.addEventListener('pageshow',event=>{if(event.persisted)drawSoon();});
  function zoomPreview(element,direction){if(host===element)changeZoom(direction>0 ? .8 : 1.25);}
  function updateExperiment(rows,reference,x,y) {
    traceData={route:document.body.dataset.bmRoute,args:[rows,reference,x,y]};
    if(host?.dataset.spatialView==='trace')drawSoon();
  }
  B.SpatialStudio={home,header,gallery,releaseGallery,pulse,scan,holdScanner,select:selectInstrument,tap,turn:turnPreview,zoom:zoomPreview,updateExperiment};
})();
