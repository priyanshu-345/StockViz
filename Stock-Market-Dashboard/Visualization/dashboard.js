/* StockViz PRO — Dashboard JS */
let rawData=[], isDark=true;
const CC={primary:'#6366f1',green:'#10b981',red:'#ef4444',orange:'#f59e0b',purple:'#a855f7',teal:'#14b8a6',blue:'#3b82f6',pink:'#ec4899',cyan:'#06b6d4'};
const COMPANIES=['TechCorp','FinanceX','GreenEnergy','HealthPlus','AutoDrive'];
const COMP_COLORS=['#6366f1','#10b981','#f59e0b','#ec4899','#06b6d4'];
const YEARS=[2018,2019,2020,2021,2022,2023,2024,2025];
const cDef={responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#94a3b8',font:{family:'Inter',size:11},boxWidth:12,padding:14}}},scales:{x:{ticks:{color:'#64748b',font:{size:10}},grid:{color:'rgba(255,255,255,0.03)'}},y:{ticks:{color:'#64748b',font:{size:10}},grid:{color:'rgba(255,255,255,0.03)'}}}};
const plotLayout={paper_bgcolor:'transparent',plot_bgcolor:'transparent',font:{color:'#94a3b8',family:'Inter'},margin:{t:20,b:40,l:50,r:20}};
function gc(k){return rawData.map(d=>d[k])}
function mean(a){return a.length?a.reduce((s,v)=>s+v,0)/a.length:0}
function std(a){const m=mean(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length)}
function byCompany(c){return c==='All'?rawData:rawData.filter(d=>d.Company===c)}
function byYear(y){return y==='All'?rawData:rawData.filter(d=>d.Year==y)}
function filtered(c,y){let d=rawData;if(c!=='All')d=d.filter(x=>x.Company===c);if(y!=='All')d=d.filter(x=>x.Year==y);return d}

async function loadData(){
    try{const r=await fetch('dashboard_data.json');rawData=await r.json();initAll();}
    catch(e){document.body.innerHTML+='<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);color:#ef4444;font-size:18px;z-index:9999">Failed to load data</div>';}
}

function initAll(){
    animateCount();renderKPIs();renderSparklines();
    renderCandlestick(100);renderPriceDist();renderOpenCloseScatter();renderVolumeBar();renderHighLow();
    renderRSI();renderMACD();renderBollinger();renderRSIDist();
    render3DScatter();render3DSurface();renderThreeJS();
    renderHeatmap();renderGDPInfl();renderRadar();
    renderSentTimeline();renderTargetDonut();renderMacro();
    renderCompanyTable();renderCompanyPriceChart();renderCompanyVolumeChart();renderCompanyRSIYear();renderCompanyMACDYear();
    renderCompareRateBar();renderCompareYearlyLine();renderCompareYearlyVol();renderCompareBuySignal();renderCompareRadar();renderCompare3D();renderCompareSentBox();renderCompareGrowth();
    initParticles();initNav();initTheme();initRangeBtns();initFilters();initScrollAnim();
}

function animateCount(){const el=document.getElementById('heroDataPoints');let c=0;const t=setInterval(()=>{c+=166;if(c>=10000){c=10000;clearInterval(t);}el.textContent=Math.floor(c).toLocaleString();},16);}

function renderKPIs(){
    const cl=gc('Close'),vol=gc('Volume'),rsi=gc('RSI'),macd=gc('MACD'),sent=gc('Sentiment_Score'),tgt=gc('Target');
    const last=cl[cl.length-1],prev=cl[cl.length-2],chg=((last-prev)/prev*100);
    document.getElementById('kpiCloseVal').textContent=last.toFixed(4);
    const ce=document.getElementById('kpiChange');ce.textContent=(chg>=0?'+':'')+chg.toFixed(2)+'%';ce.className='kpi-change '+(chg>=0?'positive':'negative');
    document.getElementById('kpiVolVal').textContent=mean(vol).toFixed(4);document.getElementById('kpiVolChange').textContent='Avg';document.getElementById('kpiVolChange').className='kpi-change neutral';
    const lr=rsi[rsi.length-1];document.getElementById('kpiRSIVal').textContent=(lr*100).toFixed(1);
    const rs=document.getElementById('kpiRSIStatus');rs.textContent=lr>0.7?'Overbought':lr<0.3?'Oversold':'Neutral';rs.className='kpi-change '+(lr>0.7?'negative':lr<0.3?'positive':'neutral');
    const lm=macd[macd.length-1];document.getElementById('kpiMACDVal').textContent=lm.toFixed(4);
    const ms=document.getElementById('kpiMACDStatus');ms.textContent=lm>0.5?'Bullish':'Bearish';ms.className='kpi-change '+(lm>0.5?'positive':'negative');
    const as=mean(sent);document.getElementById('kpiSentVal').textContent=as.toFixed(3);
    const ss=document.getElementById('kpiSentStatus');ss.textContent=as>0.5?'Positive':'Negative';ss.className='kpi-change '+(as>0.5?'positive':'negative');
    const br=(tgt.filter(t=>t===1).length/tgt.length*100);document.getElementById('kpiTargetVal').textContent=br.toFixed(1)+'%';
    document.getElementById('kpiTargetStatus').textContent=tgt.filter(t=>t===1).length+' buys';document.getElementById('kpiTargetStatus').className='kpi-change neutral';
}

function renderSparklines(){
    const sp=(data,color)=>({type:'line',data:{labels:data.slice(-50).map((_,i)=>i),datasets:[{data:data.slice(-50),borderColor:color,borderWidth:1.5,pointRadius:0,fill:true,backgroundColor:color+'20',tension:0.4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{display:false},y:{display:false}}}});
    new Chart(document.getElementById('sparkClose'),sp(gc('Close'),CC.green));
    new Chart(document.getElementById('sparkVol'),sp(gc('Volume'),CC.blue));
    new Chart(document.getElementById('sparkMACD'),sp(gc('MACD'),CC.orange));
    new Chart(document.getElementById('sparkSent'),sp(gc('Sentiment_Score'),CC.pink));
    new Chart(document.getElementById('sparkTarget'),sp(gc('Target'),CC.teal));
    const rv=gc('RSI').slice(-1)[0]*100;
    new Chart(document.getElementById('gaugeRSI'),{type:'doughnut',data:{datasets:[{data:[rv,100-rv],backgroundColor:[CC.purple,'rgba(255,255,255,0.05)'],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,cutout:'75%',plugins:{legend:{display:false}},rotation:-90,circumference:180}});
}

function renderCandlestick(range){
    const d=rawData.slice(0,range),x=d.map((_,i)=>i);
    Plotly.newPlot('candlestickChart',[
        {x,open:d.map(v=>v.Open),high:d.map(v=>v.High),low:d.map(v=>v.Low),close:d.map(v=>v.Close),type:'candlestick',name:'OHLC',increasing:{line:{color:'#10b981'}},decreasing:{line:{color:'#ef4444'}}},
        {x,y:d.map(v=>v.Bollinger_Upper),type:'scatter',mode:'lines',name:'BB Upper',line:{color:'#f59e0b',width:1,dash:'dot'}},
        {x,y:d.map(v=>v.Bollinger_Lower),type:'scatter',mode:'lines',name:'BB Lower',line:{color:'#3b82f6',width:1,dash:'dot'},fill:'tonexty',fillcolor:'rgba(99,102,241,0.04)'}
    ],{...plotLayout,xaxis:{gridcolor:'rgba(255,255,255,0.03)'},yaxis:{gridcolor:'rgba(255,255,255,0.03)'},legend:{x:0,y:1.12,orientation:'h',font:{size:11}},dragmode:'zoom'},{responsive:true,displayModeBar:false});
}

function renderPriceDist(){
    const cl=gc('Close'),bins=30,mn=Math.min(...cl),mx=Math.max(...cl),bw=(mx-mn)/bins,h=Array(bins).fill(0),lb=[];
    for(let i=0;i<bins;i++)lb.push((mn+i*bw).toFixed(2));
    cl.forEach(v=>{const i=Math.min(Math.floor((v-mn)/bw),bins-1);h[i]++;});
    new Chart(document.getElementById('priceDistChart'),{type:'bar',data:{labels:lb,datasets:[{label:'Freq',data:h,backgroundColor:h.map((_,i)=>`hsla(${240+i*2},75%,60%,0.7)`),borderRadius:3}]},options:{...cDef,plugins:{legend:{display:false}}}});
}

function renderOpenCloseScatter(){
    const o=gc('Open'),cl=gc('Close'),t=gc('Target');
    new Chart(document.getElementById('openCloseScatter'),{type:'scatter',data:{datasets:[
        {label:'Sell',data:o.map((v,i)=>t[i]===0?{x:v,y:cl[i]}:null).filter(Boolean),backgroundColor:'rgba(239,68,68,0.4)',pointRadius:2},
        {label:'Buy',data:o.map((v,i)=>t[i]===1?{x:v,y:cl[i]}:null).filter(Boolean),backgroundColor:'rgba(16,185,129,0.6)',pointRadius:3}
    ]},options:{...cDef,scales:{x:{...cDef.scales.x,title:{display:true,text:'Open',color:'#64748b'}},y:{...cDef.scales.y,title:{display:true,text:'Close',color:'#64748b'}}}}});
}

function renderVolumeBar(){
    const v=gc('Volume').slice(0,100),cl=gc('Close').slice(0,100);
    new Chart(document.getElementById('volumeBarChart'),{type:'bar',data:{labels:v.map((_,i)=>i),datasets:[{data:v,backgroundColor:v.map((_,i)=>cl[i]>(cl[i-1]||0)?'rgba(16,185,129,0.6)':'rgba(239,68,68,0.5)'),borderRadius:2}]},options:{...cDef,plugins:{legend:{display:false}},scales:{x:{display:false},y:cDef.scales.y}}});
}

function renderHighLow(){
    const d=rawData.slice(0,200),x=d.map((_,i)=>i);
    Plotly.newPlot('highLowRange',[
        {x,y:d.map(v=>v.High),type:'scatter',mode:'lines',name:'High',line:{color:'#10b981',width:1}},
        {x,y:d.map(v=>v.Low),type:'scatter',mode:'lines',name:'Low',line:{color:'#ef4444',width:1},fill:'tonexty',fillcolor:'rgba(99,102,241,0.06)'},
        {x,y:d.map(v=>v.Close),type:'scatter',mode:'lines',name:'Close',line:{color:'#6366f1',width:2}}
    ],{...plotLayout,xaxis:{gridcolor:'rgba(255,255,255,0.03)'},yaxis:{gridcolor:'rgba(255,255,255,0.03)'},legend:{x:0,y:1.1,orientation:'h'}},{responsive:true,displayModeBar:false});
}

function renderRSI(){
    const r=gc('RSI').slice(0,200).map(v=>v*100);
    new Chart(document.getElementById('rsiChart'),{type:'line',data:{labels:r.map((_,i)=>i),datasets:[
        {label:'RSI',data:r,borderColor:CC.purple,borderWidth:2,pointRadius:0,fill:false,tension:0.3},
        {label:'Overbought(70)',data:r.map(()=>70),borderColor:'rgba(239,68,68,0.4)',borderWidth:1,borderDash:[5,5],pointRadius:0,fill:false},
        {label:'Oversold(30)',data:r.map(()=>30),borderColor:'rgba(16,185,129,0.4)',borderWidth:1,borderDash:[5,5],pointRadius:0,fill:false}
    ]},options:{...cDef,scales:{x:{display:false},y:{...cDef.scales.y,min:0,max:100}}}});
}

function renderMACD(){
    const m=gc('MACD').slice(0,200),sig=m.map((v,i)=>{const s=Math.max(0,i-9);return mean(m.slice(s,i+1));}),hist=m.map((v,i)=>v-sig[i]);
    new Chart(document.getElementById('macdChart'),{type:'bar',data:{labels:m.map((_,i)=>i),datasets:[
        {type:'line',label:'MACD',data:m,borderColor:CC.blue,borderWidth:2,pointRadius:0,tension:0.3,order:0},
        {type:'line',label:'Signal',data:sig,borderColor:CC.orange,borderWidth:1.5,borderDash:[4,3],pointRadius:0,tension:0.3,order:0},
        {label:'Histogram',data:hist,backgroundColor:hist.map(v=>v>=0?'rgba(16,185,129,0.5)':'rgba(239,68,68,0.5)'),borderRadius:2,order:1}
    ]},options:{...cDef,scales:{x:{display:false},y:cDef.scales.y}}});
}

function renderBollinger(){
    const u=gc('Bollinger_Upper').slice(0,200),l=gc('Bollinger_Lower').slice(0,200),bw=u.map((v,i)=>v-l[i]);
    new Chart(document.getElementById('bollingerChart'),{type:'line',data:{labels:bw.map((_,i)=>i),datasets:[{label:'Bandwidth',data:bw,borderColor:CC.teal,borderWidth:2,pointRadius:0,fill:true,backgroundColor:'rgba(20,184,166,0.08)',tension:0.4}]},options:{...cDef,scales:{x:{display:false},y:cDef.scales.y}}});
}

function renderRSIDist(){
    const r=gc('RSI').map(v=>v*100),bins=20,h=Array(bins).fill(0),lb=[];
    for(let i=0;i<bins;i++){lb.push((i*5).toString());r.forEach(v=>{if(v>=i*5&&v<(i+1)*5)h[i]++;});}
    new Chart(document.getElementById('rsiDistChart'),{type:'bar',data:{labels:lb,datasets:[{data:h,backgroundColor:h.map((_,i)=>{const v=i*5;return v<30?'rgba(16,185,129,0.6)':v>70?'rgba(239,68,68,0.6)':'rgba(99,102,241,0.5)';}),borderRadius:4}]},options:{...cDef,plugins:{legend:{display:false}}}});
}

function render3DScatter(){
    const d=rawData.slice(0,300);
    Plotly.newPlot('scatter3D',[{x:d.map(v=>v.Close),y:d.map(v=>v.Volume),z:d.map(v=>v.RSI),mode:'markers',type:'scatter3d',marker:{size:3,color:d.map(v=>v.Sentiment_Score),colorscale:[[0,'#ef4444'],[0.5,'#f59e0b'],[1,'#10b981']],colorbar:{title:'Sentiment',tickfont:{color:'#94a3b8'}},opacity:0.8}}],{...plotLayout,scene:{bgcolor:'rgba(0,0,0,0)',xaxis:{title:'Close',gridcolor:'rgba(255,255,255,0.05)',color:'#64748b'},yaxis:{title:'Volume',gridcolor:'rgba(255,255,255,0.05)',color:'#64748b'},zaxis:{title:'RSI',gridcolor:'rgba(255,255,255,0.05)',color:'#64748b'},camera:{eye:{x:1.5,y:1.5,z:1.2}}},margin:{t:10,b:10,l:10,r:10}},{responsive:true,displayModeBar:false});
}

function render3DSurface(){
    const gs=25,cl=gc('Close').slice(0,gs*gs),z=[];
    for(let i=0;i<gs;i++){const r=[];for(let j=0;j<gs;j++){const idx=i*gs+j;r.push(idx<cl.length?cl[idx]:0);}z.push(r);}
    Plotly.newPlot('surface3D',[{z,type:'surface',colorscale:[[0,'#0a0a1a'],[0.25,'#4338ca'],[0.5,'#6366f1'],[0.75,'#a855f7'],[1,'#ec4899']],lighting:{ambient:0.6,diffuse:0.7,specular:0.4}}],{...plotLayout,scene:{bgcolor:'rgba(0,0,0,0)',xaxis:{gridcolor:'rgba(255,255,255,0.05)',color:'#64748b'},yaxis:{gridcolor:'rgba(255,255,255,0.05)',color:'#64748b'},zaxis:{gridcolor:'rgba(255,255,255,0.05)',color:'#64748b',title:'Price'},camera:{eye:{x:1.8,y:1.8,z:1.2}}},margin:{t:10,b:10,l:10,r:10}},{responsive:true,displayModeBar:false});
}

function renderThreeJS(){
    const c=document.getElementById('threeJsContainer'),w=c.clientWidth,h=500;
    const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,w/h,0.1,1000);cam.position.set(0,80,150);cam.lookAt(0,0,0);
    const ren=new THREE.WebGLRenderer({antialias:true,alpha:true});ren.setSize(w,h);ren.setPixelRatio(Math.min(devicePixelRatio,2));c.appendChild(ren.domElement);
    scene.add(new THREE.AmbientLight(0x404060,1));const dl=new THREE.DirectionalLight(0x6366f1,1.5);dl.position.set(50,100,50);scene.add(dl);
    scene.add(new THREE.GridHelper(200,40,0x0a0a14,0x0a0a14));
    const geo=new THREE.PlaneGeometry(200,200,49,49);geo.rotateX(-Math.PI/2);
    const pos=geo.attributes.position,cols=new Float32Array(pos.count*3),cd=gc('Close');
    for(let i=0;i<pos.count;i++){const di=i%cd.length,ht=cd[di]*40;pos.setY(i,ht);const t=cd[di];cols[i*3]=0.39+t*0.55;cols[i*3+1]=0.4-t*0.2;cols[i*3+2]=0.94;}
    geo.setAttribute('color',new THREE.BufferAttribute(cols,3));geo.computeVertexNormals();
    scene.add(new THREE.Mesh(geo,new THREE.MeshPhongMaterial({vertexColors:true,shininess:80,transparent:true,opacity:0.85,side:THREE.DoubleSide})));
    scene.add(new THREE.Mesh(geo.clone(),new THREE.MeshBasicMaterial({color:0x6366f1,wireframe:true,transparent:true,opacity:0.12})));
    const pc=150,pg=new THREE.BufferGeometry(),pp=new Float32Array(pc*3),pcl=new Float32Array(pc*3);
    for(let i=0;i<pc;i++){pp[i*3]=(Math.random()-0.5)*200;pp[i*3+1]=cd[i%cd.length]*40+2;pp[i*3+2]=(Math.random()-0.5)*200;const t=cd[i%cd.length];pcl[i*3]=t>0.5?0.06:0.94;pcl[i*3+1]=t>0.5?0.72:0.27;pcl[i*3+2]=t>0.5?0.5:0.27;}
    pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pcl,3));
    const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:2,vertexColors:true,transparent:true,opacity:0.9,sizeAttenuation:true}));scene.add(pts);
    let ang=0;(function anim(){requestAnimationFrame(anim);ang+=0.003;cam.position.x=150*Math.sin(ang);cam.position.z=150*Math.cos(ang);cam.lookAt(0,15,0);ren.render(scene,cam);})();
    window.addEventListener('resize',()=>{const nw=c.clientWidth;cam.aspect=nw/h;cam.updateProjectionMatrix();ren.setSize(nw,h);});
}

function renderHeatmap(){
    const feat=['Open','Close','High','Low','Volume','RSI','MACD','Bollinger_Upper','Bollinger_Lower','Sentiment_Score','GDP_Growth','Inflation_Rate'];
    const mx=[];for(let i=0;i<feat.length;i++){const r=[];const xi=gc(feat[i]);for(let j=0;j<feat.length;j++){const yj=gc(feat[j]);const n=xi.length,mxi=mean(xi),myj=mean(yj);let nm=0,dx=0,dy=0;for(let k=0;k<n;k++){const a=xi[k]-mxi,b=yj[k]-myj;nm+=a*b;dx+=a*a;dy+=b*b;}r.push(dx&&dy?nm/Math.sqrt(dx*dy):0);}mx.push(r);}
    const sn=feat.map(f=>f.replace('Bollinger_','BB_').replace('Sentiment_','Sent_').replace('Inflation_','Infl_'));
    Plotly.newPlot('correlationHeatmap',[{z:mx,x:sn,y:sn,type:'heatmap',colorscale:[[0,'#0a0020'],[0.25,'#4338ca'],[0.5,'#000'],[0.75,'#dc2626'],[1,'#fbbf24']],zmin:-1,zmax:1,text:mx.map(r=>r.map(v=>v.toFixed(2))),texttemplate:'%{text}',textfont:{size:9,color:'#e2e8f0'},colorbar:{title:'Corr',tickfont:{color:'#94a3b8'}}}],{...plotLayout,margin:{t:30,b:80,l:100,r:30},xaxis:{tickangle:-45},yaxis:{autorange:'reversed'}},{responsive:true,displayModeBar:false});
}

function renderGDPInfl(){
    new Chart(document.getElementById('gdpInflationChart'),{type:'scatter',data:{datasets:[{label:'GDP vs Inflation',data:rawData.slice(0,300).map(d=>({x:d.GDP_Growth,y:d.Inflation_Rate})),backgroundColor:rawData.slice(0,300).map(d=>d.Target===1?'rgba(16,185,129,0.5)':'rgba(239,68,68,0.3)'),pointRadius:3}]},options:{...cDef,scales:{x:{...cDef.scales.x,title:{display:true,text:'GDP Growth',color:'#64748b'}},y:{...cDef.scales.y,title:{display:true,text:'Inflation',color:'#64748b'}}}}});
}

function renderRadar(){
    const feat=['Close','Volume','RSI','MACD','Sentiment_Score','GDP_Growth','Inflation_Rate'];
    new Chart(document.getElementById('radarChart'),{type:'radar',data:{labels:feat.map(f=>f.replace('_',' ')),datasets:[{label:'Mean',data:feat.map(f=>mean(gc(f))),borderColor:CC.primary,backgroundColor:'rgba(99,102,241,0.12)',borderWidth:2,pointRadius:4},{label:'StdDev',data:feat.map(f=>std(gc(f))),borderColor:CC.pink,backgroundColor:'rgba(236,72,153,0.08)',borderWidth:2,pointRadius:4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#94a3b8'}}},scales:{r:{grid:{color:'rgba(255,255,255,0.05)'},angleLines:{color:'rgba(255,255,255,0.05)'},pointLabels:{color:'#94a3b8',font:{size:10}},ticks:{display:false}}}}});
}

function renderSentTimeline(){
    const s=gc('Sentiment_Score').slice(0,200);
    new Chart(document.getElementById('sentimentTimeline'),{type:'line',data:{labels:s.map((_,i)=>i),datasets:[{label:'Sentiment',data:s,borderColor:CC.pink,borderWidth:2,pointRadius:0,fill:true,backgroundColor:'rgba(236,72,153,0.08)',tension:0.4},{label:'Neutral',data:s.map(()=>0.5),borderColor:'rgba(255,255,255,0.12)',borderWidth:1,borderDash:[5,5],pointRadius:0,fill:false}]},options:{...cDef,scales:{x:{display:false},y:{...cDef.scales.y,min:0,max:1}}}});
}

function renderTargetDonut(){
    const t=gc('Target'),b=t.filter(v=>v===1).length,s=t.filter(v=>v===0).length;
    new Chart(document.getElementById('targetDonut'),{type:'doughnut',data:{labels:['Sell/Hold','Buy'],datasets:[{data:[s,b],backgroundColor:['rgba(239,68,68,0.7)','rgba(16,185,129,0.7)'],borderColor:['#ef4444','#10b981'],borderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,cutout:'65%',plugins:{legend:{position:'bottom',labels:{color:'#94a3b8',padding:20}}}}});
}

function renderMacro(){
    const d=rawData.slice(0,200),x=d.map((_,i)=>i);
    Plotly.newPlot('macroPanel',[
        {x,y:d.map(v=>v.GDP_Growth),type:'scatter',mode:'lines',name:'GDP',line:{color:'#10b981',width:2}},
        {x,y:d.map(v=>v.Inflation_Rate),type:'scatter',mode:'lines',name:'Inflation',line:{color:'#ef4444',width:2}},
        {x,y:d.map(v=>v.Sentiment_Score),type:'scatter',mode:'lines',name:'Sentiment',line:{color:'#a855f7',width:2},yaxis:'y2'}
    ],{...plotLayout,yaxis:{gridcolor:'rgba(255,255,255,0.03)',title:'GDP/Inflation'},yaxis2:{title:'Sentiment',overlaying:'y',side:'right'},legend:{x:0,y:1.12,orientation:'h'},margin:{t:20,b:50,l:60,r:60}},{responsive:true,displayModeBar:false});
}

// ====== COMPANY DATA SECTION ======
function renderCompanyTable(){
    const head=document.getElementById('companyTableHead');
    head.innerHTML='<th>Company</th><th>Avg Close</th><th>Avg Volume</th><th>Avg RSI</th><th>Avg MACD</th><th>Avg Sentiment</th><th>Buy Signals</th><th>Data Points</th>';
    const body=document.getElementById('companyTableBody');body.innerHTML='';
    COMPANIES.forEach((c,i)=>{
        const d=byCompany(c);const n=d.length;
        const tr=document.createElement('tr');
        tr.innerHTML=`<td><span class="company-dot" style="background:${COMP_COLORS[i]}"></span>${c}</td><td>${mean(d.map(x=>x.Close)).toFixed(4)}</td><td>${mean(d.map(x=>x.Volume)).toFixed(4)}</td><td>${(mean(d.map(x=>x.RSI))*100).toFixed(1)}</td><td>${mean(d.map(x=>x.MACD)).toFixed(4)}</td><td>${mean(d.map(x=>x.Sentiment_Score)).toFixed(3)}</td><td>${d.filter(x=>x.Target===1).length}</td><td>${n}</td>`;
        body.appendChild(tr);
    });
}

function renderCompanyPriceChart(){
    const el=document.getElementById('companyPriceChart');if(el._chart)el._chart.destroy();
    const ds=COMPANIES.map((c,i)=>{const d=byCompany(c).slice(0,100);return{label:c,data:d.map(x=>x.Close),borderColor:COMP_COLORS[i],borderWidth:2,pointRadius:0,tension:0.3,fill:false};});
    el._chart=new Chart(el,{type:'line',data:{labels:Array.from({length:100},(_,i)=>i),datasets:ds},options:{...cDef,scales:{x:{display:false},y:cDef.scales.y}}});
}

function renderCompanyVolumeChart(){
    const el=document.getElementById('companyVolumeChart');if(el._chart)el._chart.destroy();
    const ds=COMPANIES.map((c,i)=>({label:c,data:[mean(byCompany(c).map(x=>x.Volume))],backgroundColor:COMP_COLORS[i]+'90',borderColor:COMP_COLORS[i],borderWidth:2,borderRadius:6}));
    el._chart=new Chart(el,{type:'bar',data:{labels:['Avg Volume'],datasets:ds},options:{...cDef}});
}

function renderCompanyRSIYear(){
    const el=document.getElementById('companyRSIYearChart');if(el._chart)el._chart.destroy();
    const ds=COMPANIES.map((c,i)=>({label:c,data:YEARS.map(y=>{const d=rawData.filter(x=>x.Company===c&&x.Year===y);return d.length?mean(d.map(x=>x.RSI))*100:0;}),borderColor:COMP_COLORS[i],borderWidth:2,pointRadius:3,tension:0.3,fill:false}));
    el._chart=new Chart(el,{type:'line',data:{labels:YEARS.map(String),datasets:ds},options:{...cDef}});
}

function renderCompanyMACDYear(){
    const el=document.getElementById('companyMACDYearChart');if(el._chart)el._chart.destroy();
    const ds=COMPANIES.map((c,i)=>({label:c,data:YEARS.map(y=>{const d=rawData.filter(x=>x.Company===c&&x.Year===y);return d.length?mean(d.map(x=>x.MACD)):0;}),backgroundColor:COMP_COLORS[i]+'70',borderColor:COMP_COLORS[i],borderWidth:1,borderRadius:4}));
    el._chart=new Chart(el,{type:'bar',data:{labels:YEARS.map(String),datasets:ds},options:{...cDef}});
}

// ====== COMPANY COMPARISON SECTION ======
function renderCompareRateBar(){
    new Chart(document.getElementById('compareRateBar'),{type:'bar',data:{labels:COMPANIES,datasets:[
        {label:'Avg Close',data:COMPANIES.map(c=>mean(byCompany(c).map(x=>x.Close))),backgroundColor:COMP_COLORS.map(c=>c+'80'),borderColor:COMP_COLORS,borderWidth:2,borderRadius:6},
        {label:'Avg High',data:COMPANIES.map(c=>mean(byCompany(c).map(x=>x.High))),backgroundColor:COMP_COLORS.map(c=>c+'40'),borderColor:COMP_COLORS,borderWidth:1,borderRadius:6}
    ]},options:{...cDef,indexAxis:'y'}});
}

function renderCompareYearlyLine(){
    const ds=COMPANIES.map((c,i)=>({label:c,data:YEARS.map(y=>{const d=rawData.filter(x=>x.Company===c&&x.Year===y);return d.length?mean(d.map(x=>x.Close)):0;}),borderColor:COMP_COLORS[i],borderWidth:2,pointRadius:4,tension:0.3,fill:false}));
    new Chart(document.getElementById('compareYearlyLine'),{type:'line',data:{labels:YEARS.map(String),datasets:ds},options:cDef});
}

function renderCompareYearlyVol(){
    const ds=COMPANIES.map((c,i)=>({label:c,data:YEARS.map(y=>{const d=rawData.filter(x=>x.Company===c&&x.Year===y);return d.length?mean(d.map(x=>x.Volume)):0;}),backgroundColor:COMP_COLORS[i]+'70',borderColor:COMP_COLORS[i],borderWidth:1,borderRadius:4}));
    new Chart(document.getElementById('compareYearlyVolume'),{type:'bar',data:{labels:YEARS.map(String),datasets:ds},options:cDef});
}

function renderCompareBuySignal(){
    new Chart(document.getElementById('compareBuySignal'),{type:'bar',data:{labels:COMPANIES,datasets:[{label:'Buy Signal %',data:COMPANIES.map(c=>{const d=byCompany(c);return(d.filter(x=>x.Target===1).length/d.length*100);}),backgroundColor:COMP_COLORS.map(c=>c+'80'),borderColor:COMP_COLORS,borderWidth:2,borderRadius:6}]},options:cDef});
}

function renderCompareRadar(){
    const ds=COMPANIES.map((c,i)=>{const d=byCompany(c);return{label:c,data:[mean(d.map(x=>x.Close)),mean(d.map(x=>x.Volume)),mean(d.map(x=>x.RSI)),mean(d.map(x=>x.MACD)),mean(d.map(x=>x.Sentiment_Score)),mean(d.map(x=>x.GDP_Growth)),mean(d.map(x=>x.Inflation_Rate))],borderColor:COMP_COLORS[i],backgroundColor:COMP_COLORS[i]+'15',borderWidth:2,pointRadius:3};});
    new Chart(document.getElementById('compareRadar'),{type:'radar',data:{labels:['Close','Volume','RSI','MACD','Sentiment','GDP','Inflation'],datasets:ds},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#94a3b8',font:{size:10}}}},scales:{r:{grid:{color:'rgba(255,255,255,0.04)'},angleLines:{color:'rgba(255,255,255,0.04)'},pointLabels:{color:'#94a3b8',font:{size:10}},ticks:{display:false}}}}});
}

function renderCompare3D(){
    const traces=COMPANIES.map((c,i)=>{const d=byCompany(c).slice(0,60);return{x:d.map(v=>v.Close),y:d.map(v=>v.Volume),z:d.map(v=>v.RSI),mode:'markers',type:'scatter3d',name:c,marker:{size:4,color:COMP_COLORS[i],opacity:0.8}};});
    Plotly.newPlot('compare3DScatter',traces,{...plotLayout,scene:{bgcolor:'rgba(0,0,0,0)',xaxis:{title:'Close',gridcolor:'rgba(255,255,255,0.04)',color:'#64748b'},yaxis:{title:'Volume',gridcolor:'rgba(255,255,255,0.04)',color:'#64748b'},zaxis:{title:'RSI',gridcolor:'rgba(255,255,255,0.04)',color:'#64748b'},camera:{eye:{x:1.6,y:1.6,z:1.2}}},legend:{font:{size:11}},margin:{t:10,b:10,l:10,r:10}},{responsive:true,displayModeBar:false});
}

function renderCompareSentBox(){
    const traces=COMPANIES.map((c,i)=>({y:byCompany(c).map(x=>x.Sentiment_Score),type:'box',name:c,marker:{color:COMP_COLORS[i]},line:{color:COMP_COLORS[i]}}));
    Plotly.newPlot('compareSentimentBox',traces,{...plotLayout,yaxis:{gridcolor:'rgba(255,255,255,0.03)',title:'Sentiment'},showlegend:true,legend:{font:{size:11}}},{responsive:true,displayModeBar:false});
}

function renderCompareGrowth(){
    const ds=COMPANIES.map((c,i)=>{const yearly=YEARS.map(y=>{const d=rawData.filter(x=>x.Company===c&&x.Year===y);return d.length?mean(d.map(x=>x.Close)):0;});
    const growth=yearly.map((v,j)=>j===0?0:yearly[j-1]?((v-yearly[j-1])/yearly[j-1]*100):0);
    return{label:c,data:growth,borderColor:COMP_COLORS[i],borderWidth:2,pointRadius:4,tension:0.3,fill:false};});
    new Chart(document.getElementById('compareGrowthRate'),{type:'line',data:{labels:YEARS.map(String),datasets:ds},options:{...cDef,scales:{x:cDef.scales.x,y:{...cDef.scales.y,title:{display:true,text:'Growth %',color:'#64748b'}}}}});
}

// ====== PARTICLES ======
function initParticles(){
    const cv=document.getElementById('particleBg'),ctx=cv.getContext('2d');let ps=[];
    function rs(){cv.width=innerWidth;cv.height=innerHeight;}rs();addEventListener('resize',rs);
    for(let i=0;i<50;i++)ps.push({x:Math.random()*cv.width,y:Math.random()*cv.height,vx:(Math.random()-0.5)*0.25,vy:(Math.random()-0.5)*0.25,r:Math.random()*1.5+0.5,o:Math.random()*0.4+0.1});
    (function draw(){ctx.clearRect(0,0,cv.width,cv.height);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>cv.width)p.vx*=-1;if(p.y<0||p.y>cv.height)p.vy*=-1;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(99,102,241,${p.o})`;ctx.fill();});
    for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const dx=ps[i].x-ps[j].x,dy=ps[i].y-ps[j].y,d=Math.sqrt(dx*dx+dy*dy);if(d<130){ctx.beginPath();ctx.moveTo(ps[i].x,ps[i].y);ctx.lineTo(ps[j].x,ps[j].y);ctx.strokeStyle=`rgba(99,102,241,${0.06*(1-d/130)})`;ctx.lineWidth=0.5;ctx.stroke();}}
    requestAnimationFrame(draw);})();
}

function initNav(){
    const nav=document.getElementById('mainNav'),links=document.querySelectorAll('.nav-links a'),secs=document.querySelectorAll('section, #hero');
    addEventListener('scroll',()=>{nav.style.boxShadow=scrollY>50?'0 4px 30px rgba(0,0,0,0.5)':'none';let cur='';secs.forEach(s=>{if(s.getBoundingClientRect().top<=150)cur=s.id;});links.forEach(l=>{l.classList.toggle('active',l.getAttribute('href')==='#'+cur);});});
}

function initTheme(){document.getElementById('themeToggle').addEventListener('click',()=>{isDark=!isDark;document.body.classList.toggle('light-theme');document.getElementById('themeToggle').textContent=isDark?'🌙':'☀️';});}

function initRangeBtns(){document.querySelectorAll('.chart-btn[data-range]').forEach(b=>b.addEventListener('click',e=>{document.querySelectorAll('.chart-btn[data-range]').forEach(x=>x.classList.remove('active'));e.target.classList.add('active');renderCandlestick(parseInt(e.target.dataset.range));}));}

function initFilters(){
    document.querySelectorAll('#companyFilterBar .filter-btn').forEach(b=>b.addEventListener('click',e=>{document.querySelectorAll('#companyFilterBar .filter-btn').forEach(x=>x.classList.remove('active'));e.target.classList.add('active');}));
    document.querySelectorAll('#yearSelector .year-btn').forEach(b=>b.addEventListener('click',e=>{document.querySelectorAll('#yearSelector .year-btn').forEach(x=>x.classList.remove('active'));e.target.classList.add('active');}));
}

function initScrollAnim(){
    if(typeof gsap!=='undefined'&&typeof ScrollTrigger!=='undefined'){gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.chart-card').forEach(c=>gsap.from(c,{y:40,opacity:0,duration:0.8,ease:'power2.out',scrollTrigger:{trigger:c,start:'top 85%'}}));
    gsap.utils.toArray('.kpi-card').forEach((c,i)=>gsap.from(c,{y:30,opacity:0,duration:0.6,delay:i*0.1,ease:'power2.out',scrollTrigger:{trigger:c,start:'top 90%'}}));}
}

document.addEventListener('DOMContentLoaded',loadData);
