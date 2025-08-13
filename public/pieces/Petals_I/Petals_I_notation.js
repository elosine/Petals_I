//#ef NOTES
/*
Work out audio routing for recording - Loopback

*/
//#endef NOTES

//#ef General Variables
const TEMPO_COLORS = [clr_limeGreen, clr_mustard, clr_brightBlue, clr_brightOrange, clr_lavander, clr_darkRed2, clr_brightGreen, clr_lightGrey, clr_neonMagenta, clr_plum, clr_blueGrey];
//Timing
const FRAMERATE = 60;
const PX_PER_SEC = 50;
const PX_PER_FRAME = PX_PER_SEC / FRAMERATE;
const MS_PER_FRAME = 1000.0 / FRAMERATE;
let FRAMECOUNT = 0;
const LEADIN_SEC = 25;
const LEADIN_PX = LEADIN_SEC * PX_PER_SEC;
const LEADIN_FRAMES = Math.round(LEADIN_SEC * FRAMERATE);
const PIECE_DUR_SEC = 2.38 * 60;
let animationIsGo = false;
//Animation Engine Variables
let cumulativeChangeBtwnFrames_MS = 0;
let epochTimeOfLastFrame_MS;
//Canvas Variables
let WORLD_W; // Calculated later in notation variables; 9 beats of notation @ 105 pixels per beat
let WORLD_H; //calculated later with notation variables
let canvas = {}; // canvas.panel(jspanel); canvas.div(jspanel div); canvas.svg(svg container on top of canvas.div)
const CSRGO = 250;
let panelTitle = "Petals I"
let cursor;

/*
//#ef Generate Effects Timings
//Generate here then copy array below to have repeatable piece
let petalBarDur = 0.5;
let barsTiming = [];
//Goldilocks functions for gap length
function smallGap() {
  let tdur = rrand(1.3, 2.8);
  return tdur;
}

function medGap() {
  let tdur = rrand(5.7, 9.7);
  return tdur;
}

function bigGap() {
  let tdur = rrand(13, 18);
  return tdur;
}
// Generate 1000 choices of small, med or big
let smallMedBig = [];
for (var i = 0; i < 1000; i++) {
  let tch = chooseWeighted([0, 1, 2], [15, 8, 4]);
  smallMedBig.push(tch)
}
//Populate tempBarsTiming [barDur, gapDur]
let tempBarsTiming = [];
for (var i = 0; i < smallMedBig.length; i++) {
  let gapType = smallMedBig[i];
  let tempArr = [];
  tempArr.push(petalBarDur);
  let tgDur = 0;
  if (gapType == 0) {
    tgDur = smallGap();
  } else if (gapType == 1) {
    tgDur = medGap();
  } else {
    tgDur = bigGap();
  }
  tempArr.push(tgDur);
  tempBarsTiming.push(tempArr);
}
//Truncate barsTiming array to piece length
let tempAccumulatedTime = 0;
tempBarsTiming.forEach((timeArr, timeIx) => {
  let barLen = timeArr[0];
  let gapLen = timeArr[1];
  tempAccumulatedTime = tempAccumulatedTime + barLen + gapLen;
  if (tempAccumulatedTime <= PIECE_DUR_SEC) {
    barsTiming.push(timeArr);
  }
});
let barsTimingString = JSON.stringify(barsTiming);
console.log(barsTimingString);
//#endef Generate Effects Timings
*/
/*
let barsTiming = [[0.5,3.1357967272084597],[0.5,0.7420746292647586],[0.5,3.1461679467982533],[0.5,8.640391436781577],[0.5,0.6402840117812736],[0.5,0.5958498415351167],[0.5,0.5863336786477926],[0.5,2.546593311779519],[0.5,0.6094012458341441],[0.5,2.4160563242062123],[0.5,2.3066701571075674],[0.5,0.6522506520147587],[0.5,2.0856864034267133],[0.5,0.5999514194964409],[0.5,0.6699400614908437],[0.5,0.8061409699851951],[0.5,5.835874113211723],[0.5,3.659010927931666],[0.5,0.6113100520345396],[0.5,0.6442123174898016],[0.5,0.7820200556523758],[0.5,0.6756564972501176],[0.5,5.9199155087995114],[0.5,0.5663310919626894],[0.5,0.6022260584858017],[0.5,0.6238418828827306],[0.5,0.5914558773441075],[0.5,3.0096642501033077],[0.5,2.63462139891728],[0.5,3.204008867724152],[0.5,2.5457164115732764],[0.5,3.158744217354648],[0.5,0.6178511954218436],[0.5,2.9369527903914716],[0.5,0.7580386401550567],[0.5,0.7806711535363643],[0.5,1.8098173311234813],[0.5,1.8984429450626612],[0.5,2.7712901690075635],[0.5,7.217918168826136],[0.5,1.8011526224204142],[0.5,5.7030207730467595],[0.5,2.3703451199086505],[0.5,0.5630451910644129],[0.5,2.284858949823549],[0.5,0.7803277033295044],[0.5,2.034685512098519],[0.5,7.254057826277276],[0.5,7.452870879880491]]
*/
let barsTiming =[[0.5,1.7149314101726798],[0.5,8.010590953578523],[0.5,1.636997376314181],[0.5,9.605859149256418],[0.5,1.9049333787150267],[0.5,2.4618500374410783],[0.5,8.243987280973437],[0.5,2.5255784946196442],[0.5,2.165287222203243],[0.5,9.108878610801337],[0.5,1.3463048171100687],[0.5,1.9175830434084316],[0.5,1.770321639513047],[0.5,1.4274006678324729],[0.5,8.507359200563643],[0.5,8.598472844777492],[0.5,2.776298203136555],[0.5,2.44101341423356],[0.5,2.7523217332839653],[0.5,1.3072677501161827],[0.5,14.58386031157469],[0.5,1.7312209070395994],[0.5,2.0923260850699315],[0.5,2.505512764243904],[0.5,9.010810374799004],[0.5,5.77352833995009],[0.5,2.779936749510404],[0.5,2.421126046014397],[0.5,2.360051375431616]];

//Calculate Effects Timings
let barsTimingFrames = [];
let totalNumFrames = 0;
barsTiming.forEach((times, barIx) => {
  let ta = [];
  let barDur = times[0];
  let restDur = times[1];
  let tbarfrm = Math.round(barDur * FRAMERATE);
  ta.push(tbarfrm);
  totalNumFrames = totalNumFrames + tbarfrm;
  let trestfrm = Math.round(restDur * FRAMERATE);
  ta.push(trestfrm);
  totalNumFrames = totalNumFrames + trestfrm;
  barsTimingFrames.push(ta);
});
let barsPx = [];
barsTiming.forEach((times, barIx) => {
  let ta = [];
  let barDur = times[0];
  let restDur = times[1];
  let tbarpx = barDur * PX_PER_SEC;
  ta.push(tbarpx);
  let trestpx = restDur * PX_PER_SEC;
  ta.push(trestpx);
  barsPx.push(ta);
});
let bars = [];
WORLD_W = 945;
WORLD_H = 150;
let pie;
let pieOutline;
let pieTimingPerFrame = [];
const PIERAD = 18;
const PIEX = 250;
const PIEY = 18;
//Triggers
let trigFrames = [];
let currTrigFrame = 0;
//Timesync
const TS = timesync.create({
  server: '/timesync',
  interval: 1000
});

//Socket IO
let ioConnection;
//
// if (window.location.hostname == 'localhost') {
//   ioConnection = io();
// } else {
//   ioConnection = io.connect(window.location.hostname);
// }
ioConnection = io.connect('http://' + '192.168.1.15' + ':' + '5000'); //from remote client
const SOCKET = ioConnection;
//#endef General Variables

//#ef Animation Engine

function animationEngine(timestamp) { //timestamp not used; timeSync server library used instead
  let ts_Date = new Date(TS.now()); //Date stamp object from TimeSync library
  let tsNowEpochTime_MS = ts_Date.getTime();
  cumulativeChangeBtwnFrames_MS += tsNowEpochTime_MS - epochTimeOfLastFrame_MS;
  epochTimeOfLastFrame_MS = tsNowEpochTime_MS; //update epochTimeOfLastFrame_MS for next frame
  while (cumulativeChangeBtwnFrames_MS >= MS_PER_FRAME) { //if too little change of clock time will wait until 1 animation frame's worth of MS before updating etc.; if too much change will update several times until caught up with clock time
    if (cumulativeChangeBtwnFrames_MS > (MS_PER_FRAME * FRAMERATE)) cumulativeChangeBtwnFrames_MS = MS_PER_FRAME; //escape hatch if more than 1 second of frames has passed then just skip to next update according to clock
    update();
    FRAMECOUNT++;
    cumulativeChangeBtwnFrames_MS -= MS_PER_FRAME; //subtract from cumulativeChangeBtwnFrames_MS 1 frame worth of MS until while cond is satisified
  }
  if (animationIsGo) {
    requestAnimationFrame(animationEngine);
  }
}

// Update Functions
function update() {
  trigger();
  moveBars();
  movePie();
}
//#endef Animation Engine END

//#ef INIT
function init() { //runs from html file:  <body onload='init();'></body>
  makeCanvas();
  makePie();
  calcPieTimes_Trigs();

}
//#endef INIT

//#ef Make Canvas
function makeCanvas() {
  //Make Panel with jsPanel
  let tPanel = mkPanel({
    w: WORLD_W,
    h: WORLD_H,
    title: panelTitle,
    onwindowresize: true,
    clr: 'none',
    ipos: 'center-top',
  });
  // Enable Click/Tap to go to full screen mode
  tPanel.content.addEventListener('click', function() {
    document.documentElement.webkitRequestFullScreen({
      navigationUI: 'hide'
    });
    drawBars();
    //Initialize clock and start animation engine
    let ts_Date = new Date(TS.now()); //Date stamp object from TimeSync library
    let tsNowEpochTime_MS = ts_Date.getTime(); //current time at init in Epoch Time MS
    epochTimeOfLastFrame_MS = tsNowEpochTime_MS;
    animationIsGo = true;
    requestAnimationFrame(animationEngine); //kick off animation
  });
  //tPanel.content is the jspanel's div container
  //Change Background Color of Panel: tPanel.content.style.backgroundColor = clr_plum;
  canvas['panel'] = tPanel;
  canvas['div'] = tPanel.content;
  // SVG Container on top of jsPanel's div
  let tSvg = mkSVGcontainer({
    canvas: tPanel.content,
    w: WORLD_W,
    h: WORLD_H,
    x: 0,
    y: 0,
  });
  //Change Background Color of svg container tSvg.style.backgroundColor = clr_mustard
  canvas['svg'] = tSvg;
  tSvg.style.backgroundColor = 'black';
  //Draw static cursor
  cursor = mkSvgLine({
    svgContainer: canvas.svg,
    x1: CSRGO,
    y1: 0,
    x2: CSRGO,
    y2: WORLD_H,
    stroke: clr_limeGreen,
    strokeW: 3
  });
  cursor.setAttributeNS(null, 'stroke-linecap', 'round');
  cursor.setAttributeNS(null, 'display', 'yes');
}
//#endef Make Canvas

//#ef Bars
function drawBars() {
  let tCurPx = 0;
  let clrNum = 0;
  barsPx.forEach((pxAr, barIx) => {
    let barLen = pxAr[0];
    let gapLen = pxAr[1];
    let tBar = mkSvgRect({
      svgContainer: canvas.svg,
      x: tCurPx + CSRGO,
      y: 48,
      w: barLen,
      h: 25,
      fill: TEMPO_COLORS[0],
      stroke: 'black',
      strokeW: 0,
      roundR: 0
    });
    tBar.setAttributeNS(null, 'display', 'yes');
    bars.push(tBar);
    tCurPx = tCurPx + barLen + gapLen;
    clrNum = (clrNum + 1) % TEMPO_COLORS.length;
  });
}

function moveBars() {
  let tx = (FRAMECOUNT * -PX_PER_FRAME) + LEADIN_PX;
  bars.forEach((tBar) => {
    tBar.setAttributeNS(null, 'transform', "translate(" + tx.toString() + ",0)");
  });
}
//#endef Bars

//#ef Pie

function calcPieTimes_Trigs() {
  barsTimingFrames.forEach((barAr, bix) => {
    trigFrames.push(currTrigFrame);
    let tBarFrms = barAr[0];
    let tRestFrms = barAr[1];
    let degPerFrame = 360 / tBarFrms;
    currTrigFrame = currTrigFrame + tBarFrms + tRestFrms;
    for (var i = 0; i < tBarFrms; i++) {
      let td = {};
      td['clr'] = TEMPO_COLORS[0];
      td['deg'] = degPerFrame * i;
      pieTimingPerFrame.push(td);
    }
    for (var i = 0; i < tRestFrms; i++) {
      let td = {};
      td['clr'] = TEMPO_COLORS[0];
      td['deg'] = 0;
      pieTimingPerFrame.push(td);
    }
  });
}

function makePie() {
  pie = mkSvgArc({
    svgContainer: canvas.svg,
    x: PIEX,
    y: PIEY,
    radius: PIERAD,
    startAngle: 0,
    endAngle: 359,
    fill: TEMPO_COLORS[0],
    stroke: 'none',
    strokeW: 0,
    strokeCap: 'round' //square;round;butt
  });
  pie.setAttributeNS(null, 'display', 'yes');
  pieOutline = mkSvgArc({
    svgContainer: canvas.svg,
    x: PIEX,
    y: PIEY,
    radius: PIERAD,
    startAngle: 0,
    endAngle: 359,
    fill: 'none',
    stroke: clr_neonMagenta,
    strokeW: 2,
    strokeCap: 'round' //square;round;butt
  });
  pieOutline.setAttributeNS(null, 'display', 'yes');
}

function movePie() {
  let pieClock = FRAMECOUNT - LEADIN_FRAMES;
  if (pieClock >= 0) {
    let endAngle = pieTimingPerFrame[pieClock].deg;
    let tClr = pieTimingPerFrame[pieClock].clr
    let startAngle = 0;
    let start = polarToCartesian(PIEX, PIEY, PIERAD, endAngle);
    let end = polarToCartesian(PIEX, PIEY, PIERAD, startAngle);
    let arcSweep = endAngle - startAngle <= 180 ? "0" : "1";
    let d = [
      "M", start.x, start.y,
      "A", PIERAD, PIERAD, 0, arcSweep, 0, end.x, end.y,
      "L", PIEX, PIEY,
      "L", start.x, start.y
    ].join(" ");
    pie.setAttributeNS(null, "d", d); //describeArc makes 12'0clock =0degrees
    pie.setAttributeNS(null, "fill", tClr);
  }
}
//#endef Pie

//#ef Triggers
function trigger() {
  let tx = FRAMECOUNT - LEADIN_FRAMES;
  trigFrames.forEach((tTriggeringFrame) => {
    //Trigger DSP Here
    if (tx == tTriggeringFrame) {
      sendMSG();
    }
  });
}
//#endef Triggers

//##ef osc msg
function sendMSG() {
  // Send to Server

  SOCKET.emit('msgFromBrowser', {
    address: "/triggerResFilter",
    args: [{
        type: "f",
        value: Math.random()
      },
      {
        type: "f",
        value: Math.random()
      }
    ]
  });
  //Receive msg from server
  // SOCKET.on('msgFromServer', function(data) {
  //   console.log(data);
  // });
}
//##endef oscmsg


//
