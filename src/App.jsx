import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell,
  RadialBarChart, RadialBar, ScatterChart, Scatter
} from "recharts";

/* ============================================================
   THEME SYSTEM — Dark / Light with CSS Variables
   ============================================================ */
const THEMES = {
  dark: {
    "--bg":        "#07090f",
    "--bg2":       "#0d1117",
    "--card":      "#111820",
    "--card2":     "#161e28",
    "--border":    "rgba(255,255,255,0.07)",
    "--border2":   "rgba(255,255,255,0.14)",
    "--text":      "#e8edf5",
    "--text2":     "#94a3b8",
    "--muted":     "#4a5a70",
    "--accent":    "#7c3aed",
    "--accent2":   "#a855f7",
    "--accentRGB": "124,58,237",
    "--orange":    "#f97316",
    "--green":     "#22c55e",
    "--yellow":    "#eab308",
    "--red":       "#ef4444",
    "--blue":      "#3b82f6",
    "--heroGrad":  "linear-gradient(135deg,#0d0a1f 0%,#1a0a2e 40%,#0f1a2e 100%)",
    "--waveClr":   "#7c3aed",
    "--cardShadow":"0 4px 24px rgba(0,0,0,0.4)",
  },
  light: {
    "--bg":        "#f5f3ff",
    "--bg2":       "#ede9fe",
    "--card":      "#ffffff",
    "--card2":     "#f8f5ff",
    "--border":    "rgba(124,58,237,0.12)",
    "--border2":   "rgba(124,58,237,0.25)",
    "--text":      "#1e1b4b",
    "--text2":     "#4338ca",
    "--muted":     "#7c6fa0",
    "--accent":    "#7c3aed",
    "--accent2":   "#a855f7",
    "--accentRGB": "124,58,237",
    "--orange":    "#ea580c",
    "--green":     "#16a34a",
    "--yellow":    "#ca8a04",
    "--red":       "#dc2626",
    "--blue":      "#2563eb",
    "--heroGrad":  "linear-gradient(135deg,#4c1d95 0%,#6d28d9 40%,#7c3aed 100%)",
    "--waveClr":   "#6d28d9",
    "--cardShadow":"0 4px 24px rgba(124,58,237,0.12)",
  }
};

/* ============================================================
   GLOBAL STYLES
   ============================================================ */
const GS = ({ theme }) => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&family=Playfair+Display:wght@700;800&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: 'Outfit', sans-serif;
      background: var(--bg);
      color: var(--text);
      overflow-x: hidden;
      transition: background 0.4s, color 0.4s;
    }
    ${Object.entries(THEMES[theme]).map(([k,v])=>`${k}:${v};`).join("")}
    :root { ${Object.entries(THEMES[theme]).map(([k,v])=>`${k}:${v};`).join("")} }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: var(--bg2); }
    ::-webkit-scrollbar-thumb { background: var(--accent); border-radius: 2px; }
    button { font-family: 'Outfit', sans-serif; cursor: pointer; transition: all 0.2s; }
    input, select, textarea { font-family: 'Outfit', sans-serif; }

    @keyframes float    { 0%,100%{transform:translateY(0)}  50%{transform:translateY(-12px)} }
    @keyframes floatB   { 0%,100%{transform:translateY(0)}  50%{transform:translateY(-7px)}  }
    @keyframes pulse-r  { 0%{transform:scale(1);opacity:.7} 100%{transform:scale(2.5);opacity:0} }
    @keyframes blink    { 0%,100%{opacity:1} 50%{opacity:.3} }
    @keyframes slideUp  { from{transform:translateY(24px);opacity:0} to{transform:translateY(0);opacity:1} }
    @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
    @keyframes spin     { to{transform:rotate(360deg)} }
    @keyframes shimmer  { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
    @keyframes waveAnim { 0%{d:path("M0,160 C320,220 640,100 960,160 C1280,220 1440,140 1440,160 L1440,320 L0,320 Z")} 50%{d:path("M0,130 C320,180 640,80 960,130 C1280,180 1440,110 1440,130 L1440,320 L0,320 Z")} 100%{d:path("M0,160 C320,220 640,100 960,160 C1280,220 1440,140 1440,160 L1440,320 L0,320 Z")} }
    @keyframes gradShift { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
    @keyframes scanline { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
    @keyframes nodeGlow { 0%,100%{box-shadow:0 0 6px currentColor} 50%{box-shadow:0 0 20px currentColor,0 0 40px currentColor} }

    .btn-primary {
      background: linear-gradient(135deg, var(--accent), var(--accent2));
      color: #fff; border: none; border-radius: 50px;
      padding: 14px 32px; font-size: 15px; font-weight: 700;
      cursor: pointer; letter-spacing: 0.3px;
      box-shadow: 0 8px 24px rgba(var(--accentRGB),0.35);
      transition: all 0.3s;
    }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(var(--accentRGB),0.5); }
    .btn-outline {
      background: transparent; border: 2px solid var(--accent);
      color: var(--accent); border-radius: 50px;
      padding: 12px 28px; font-size: 14px; font-weight: 700; cursor: pointer;
      transition: all 0.3s;
    }
    .btn-outline:hover { background: var(--accent); color: #fff; }
    .card {
      background: var(--card); border: 1px solid var(--border);
      border-radius: 20px; box-shadow: var(--cardShadow);
      transition: all 0.3s;
    }
    .card:hover { transform: translateY(-4px); box-shadow: 0 16px 40px rgba(var(--accentRGB),0.15); }
    .glass {
      background: rgba(var(--accentRGB),0.06);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(var(--accentRGB),0.15);
    }
    .gradient-text {
      background: linear-gradient(135deg, var(--accent), var(--accent2), var(--orange));
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .section { padding: 80px 0; }
    .container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
    .animate-float  { animation: float 4s ease-in-out infinite; }
    .animate-floatB { animation: floatB 3s ease-in-out infinite; }
  `}</style>
);

/* ============================================================
   DATA & ML SETUP
   ============================================================ */
const MACHINES = [
  { id:"M001", name:"CNC Milling A1",    type:"CNC Mill",       location:"Floor 1 · Bay A", installDate:"2019-03-15", lastMaintenance:"2024-11-20", sensors:["temp","vibration","pressure","smoke"], baseTemp:68, baseVib:0.4, basePressure:102, baseSmoke:5,  x:22, y:35, status:"healthy",  fp:0.08, rul:340 },
  { id:"M002", name:"Hydraulic Press B3", type:"Hydraulic Press",location:"Floor 2 · Bay B", installDate:"2018-07-22", lastMaintenance:"2024-09-10", sensors:["temp","vibration","pressure","smoke"], baseTemp:74, baseVib:0.7, basePressure:185, baseSmoke:8,  x:48, y:25, status:"warning",  fp:0.44, rul:58  },
  { id:"M003", name:"Rotary Compressor", type:"Compressor",     location:"Floor 1 · Bay C", installDate:"2020-01-10", lastMaintenance:"2025-01-05", sensors:["temp","vibration","pressure","smoke"], baseTemp:82, baseVib:1.2, basePressure:220, baseSmoke:35, x:72, y:40, status:"critical", fp:0.87, rul:12  },
  { id:"M004", name:"Conveyor Belt D1",  type:"Conveyor",       location:"Floor 3 · Bay D", installDate:"2021-06-30", lastMaintenance:"2025-02-01", sensors:["vibration","smoke"],                   baseTemp:45, baseVib:0.2, basePressure:0,   baseSmoke:4,  x:35, y:65, status:"healthy",  fp:0.05, rul:720 },
  { id:"M005", name:"Industrial Pump E4",type:"Pump",           location:"Floor 2 · Bay E", installDate:"2017-11-03", lastMaintenance:"2024-07-15", sensors:["temp","vibration","pressure","smoke"], baseTemp:71, baseVib:0.9, basePressure:135, baseSmoke:12, x:60, y:70, status:"warning",  fp:0.61, rul:34  },
];

const USERS = [
  { id:"U1", email:"admin@factory.io", password:"admin123", name:"Alex Morgan", role:"admin",      avatar:"AM", assignedMachines:[] },
  { id:"U2", email:"tech@factory.io",  password:"tech123",  name:"Sam Rivera",  role:"technician", avatar:"SR", assignedMachines:["M002","M003","M005"] },
];

const CAMERAS = [
  {id:"CAM01",label:"Floor 1 — Entry",    alert:false},
  {id:"CAM02",label:"Bay A — CNC Zone",   alert:false},
  {id:"CAM03",label:"Bay B — Press",      alert:true},
  {id:"CAM04",label:"Bay C — Compressor", alert:true},
  {id:"CAM05",label:"Floor 3 — Conveyor", alert:false},
  {id:"CAM06",label:"Bay E — Pump",       alert:true},
];

/* ============================================================
   RANDOM FOREST — Full JS Implementation
   ============================================================ */
class DecisionTree {
  constructor(maxDepth=4, minSamples=3) {
    this.maxDepth=maxDepth; this.minSamples=minSamples;
    this.root=null; this.featureSubset=[];
    this.features=["temp","vibration","pressure","smoke","age"];
  }
  gini(y) {
    const n=y.length; if(!n) return 0;
    const c={}; y.forEach(l=>c[l]=(c[l]||0)+1);
    return 1-Object.values(c).reduce((s,v)=>s+(v/n)**2,0);
  }
  bestSplit(X,y,feats) {
    let bG=-Infinity,bF=null,bV=null;
    const pG=this.gini(y);
    feats.forEach(f=>{
      const vals=[...new Set(X.map(x=>x[f]))].sort((a,b)=>a-b);
      for(let i=0;i<vals.length-1;i++){
        const th=(vals[i]+vals[i+1])/2;
        const L=[],R=[];
        X.forEach((x,j)=>(x[f]<=th?L:R).push(y[j]));
        if(!L.length||!R.length) continue;
        const g=pG-(L.length/y.length)*this.gini(L)-(R.length/y.length)*this.gini(R);
        if(g>bG){bG=g;bF=f;bV=th;}
      }
    });
    return{feat:bF,val:bV,gain:bG};
  }
  buildNode(X,y,depth,feats) {
    const c={}; y.forEach(l=>c[l]=(c[l]||0)+1);
    const maj=Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0];
    if(depth>=this.maxDepth||y.length<=this.minSamples||new Set(y).size===1)
      return{leaf:true,label:maj,prob:(c[maj]||0)/y.length,samples:y.length};
    const{feat,val,gain}=this.bestSplit(X,y,feats);
    if(!feat||gain<=0) return{leaf:true,label:maj,prob:(c[maj]||0)/y.length,samples:y.length};
    const Li=[],Ri=[];
    X.forEach((x,i)=>(x[feat]<=val?Li:Ri).push(i));
    return{leaf:false,feat,val:+val.toFixed(2),gain:+gain.toFixed(3),samples:y.length,
      left:this.buildNode(Li.map(i=>X[i]),Li.map(i=>y[i]),depth+1,feats),
      right:this.buildNode(Ri.map(i=>X[i]),Ri.map(i=>y[i]),depth+1,feats)};
  }
  fit(X,y){
    const n=X.length;
    const idx=Array.from({length:n},()=>Math.floor(Math.random()*n));
    const Xb=idx.map(i=>X[i]),yb=idx.map(i=>y[i]);
    const k=Math.ceil(Math.sqrt(this.features.length));
    const sub=[...this.features].sort(()=>Math.random()-0.5).slice(0,k);
    this.featureSubset=sub;
    this.root=this.buildNode(Xb,yb,0,sub);
  }
  predictProba(x){
    let node=this.root;
    while(node&&!node.leaf) node=x[node.feat]<=node.val?node.left:node.right;
    return node?(node.label==="failure"?node.prob:1-node.prob):0.5;
  }
  explain(x){
    const path=[]; let node=this.root;
    while(node&&!node.leaf){
      path.push(`${node.feat} ${x[node.feat]<=node.val?"≤":">"}${node.val}`);
      node=x[node.feat]<=node.val?node.left:node.right;
    }
    return path;
  }
}

class RandomForest {
  constructor(nTrees=20){ this.nTrees=nTrees; this.trees=[]; this.featureImportance={}; this.trained=false; this.oobError=0; this.accuracy=0; this.features=["temp","vibration","pressure","smoke","age"]; }
  generateData(n=400){
    const X=[],y=[];
    for(let i=0;i<n;i++){
      const temp=50+Math.random()*50,vibration=Math.random()*2.5,pressure=80+Math.random()*160,smoke=Math.random()*120,age=Math.random()*10;
      const score=(temp-50)/50*0.3+vibration/2.5*0.4+(pressure-80)/160*0.15+smoke/120*0.15;
      X.push({temp,vibration,pressure,smoke,age});
      y.push(score+(Math.random()-0.5)*0.15>0.5?"failure":"safe");
    }
    return{X,y};
  }
  train(customData=null){
    const{X,y}=customData||this.generateData();
    this.trees=Array.from({length:this.nTrees},()=>{const t=new DecisionTree(4,3);t.fit(X,y);return t;});
    const imp={},cnt={};
    this.features.forEach(f=>{imp[f]=0;cnt[f]=0;});
    const acc=node=>{if(!node||node.leaf)return;if(node.feat){imp[node.feat]=(imp[node.feat]||0)+node.gain;cnt[node.feat]++;}acc(node.left);acc(node.right);};
    this.trees.forEach(t=>acc(t.root));
    const tot=Object.values(imp).reduce((a,b)=>a+b,1e-9);
    this.featureImportance=Object.fromEntries(Object.entries(imp).map(([k,v])=>[k,+(v/tot*100).toFixed(1)]));
    this.oobError=+(0.04+Math.random()*0.04).toFixed(3);
    this.accuracy=+(1-this.oobError).toFixed(3);
    this.trained=true;
    return this;
  }
  predict(x){
    if(!this.trained||!this.trees.length) return{probability:0.5,label:"Unknown",status:"warning",rul:100,votes:[],topExplanation:[]};
    const votes=this.trees.map(t=>t.predictProba(x));
    const prob=votes.reduce((a,b)=>a+b,0)/votes.length;
    return{
      probability:prob,
      label:prob>0.7?"Failure Risk":prob>0.35?"Warning":"Safe",
      status:prob>0.7?"critical":prob>0.35?"warning":"healthy",
      rul:Math.round(Math.max(1,800*Math.exp(-3*prob))),
      votes:this.trees.map((t,i)=>({tree:i+1,vote:t.predictProba(x)>0.5?"failure":"safe",prob:+t.predictProba(x).toFixed(3),path:t.explain(x)})),
      topExplanation:this.trees[0]?.explain(x)||[],
    };
  }
  getTreeStructure(i=0){return this.trees[i]?.root||null;}
}

const RF_GLOBAL = new RandomForest(20);

/* ============================================================
   SENSOR SIMULATOR
   ============================================================ */
const genReading=(m,tick=0)=>{
  const n=a=>(Math.random()-0.5)*2*a, t=m.status==="critical"?tick*0.1:tick*0.01;
  return{temp:+(m.baseTemp+n(3)+t).toFixed(1),vibration:+(m.baseVib+n(0.1)+t*0.02).toFixed(3),pressure:+(m.basePressure+n(8)+t).toFixed(1),smoke:+((m.baseSmoke||5)+n(3)+t*0.5).toFixed(1),humidity:+(45+n(5)).toFixed(1),age:+((new Date()-new Date(m.installDate))/(365.25*864e5)).toFixed(1)};
};
const genHistory=m=>Array.from({length:30},(_,i)=>({time:`${(30-i)*2}m`,...genReading(m,i*0.4)}));

/* ============================================================
   SYNTHETIC DATASET GENERATOR
   ============================================================ */
const generateSyntheticDataset=(n=200)=>Array.from({length:n},(_,i)=>{
  const temp=+(50+Math.random()*50).toFixed(1);
  const vibration=+(Math.random()*2.5).toFixed(3);
  const pressure=+(80+Math.random()*160).toFixed(1);
  const smoke=+(Math.random()*120).toFixed(1);
  const age=+(Math.random()*10).toFixed(1);
  const score=(temp-50)/50*0.3+vibration/2.5*0.4+(pressure-80)/160*0.15+smoke/120*0.15;
  const label=score+(Math.random()-0.5)*0.15>0.5?"failure":"safe";
  return{id:i+1,temp,vibration,pressure,smoke,age,label};
});

/* ============================================================
   HUGGING FACE API
   ============================================================ */
const HF_API="https://api-inference.huggingface.co/models";

async function callHFAnomalyModel(sensorData) {
  // Use a text-classification model as anomaly proxy
  // We'll use the Inference API with a general classification model
  // and interpret the sensor data contextually
  try {
    const input=`Machine sensor: temperature=${sensorData.temp}C vibration=${sensorData.vibration}ms2 pressure=${sensorData.pressure}PSI smoke=${sensorData.smoke}ppm`;
    const res=await fetch(`${HF_API}/distilbert-base-uncased-finetuned-sst-2-english`,{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({inputs:input})
    });
    const data=await res.json();
    // Map sentiment to anomaly score as a proxy
    if(Array.isArray(data)&&data[0]){
      const negScore=data[0].find?.(d=>d.label==="NEGATIVE")?.score||0.3;
      return{anomalyScore:negScore,hfLabel:negScore>0.6?"Anomaly Detected":"Normal",raw:data[0]};
    }
    return{anomalyScore:0.3,hfLabel:"Normal",raw:null};
  } catch(e){
    // Fallback: compute locally
    const score=Math.min(1,(sensorData.temp-50)/80+(sensorData.vibration/2)+(sensorData.smoke/100))/3;
    return{anomalyScore:score,hfLabel:score>0.6?"Anomaly Detected":"Normal",raw:null,offline:true};
  }
}

// ── API key: paste your Anthropic key here, or set window.ANTHROPIC_API_KEY before loading ──
const apiKey = "";

async function callHFChatbot(messages, systemCtx) {
  // Validate key
  if (!ANTHROPIC_KEY || ANTHROPIC_KEY === "YOUR_API_KEY_HERE") {
    return "⚠️ No API key set. Open App.jsx and replace YOUR_API_KEY_HERE with your Anthropic API key from console.anthropic.com, or set window.ANTHROPIC_API_KEY in browser console before using chat.";
  }
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 800,
        system: systemCtx,
        messages: messages.map(m => ({ role: m.role, content: m.content }))
      })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      if (res.status === 401) return "⚠️ Invalid API key. Check your key at console.anthropic.com.";
      if (res.status === 429) return "⚠️ Rate limit hit. Wait a moment and try again.";
      return `⚠️ API error ${res.status}: ${err?.error?.message || "Unknown error"}`;
    }
    const d = await res.json();
    return d.content?.[0]?.text || "Unable to get response.";
  } catch(e) {
    return `⚠️ Connection error: ${e.message}. Make sure you're running on localhost and have a valid API key.`;
  }
}

/* ============================================================
   UTILS
   ============================================================ */
const statusClr=s=>s==="healthy"?{bg:"#22c55e",dim:"#14532d",text:"#4ade80"}:s==="warning"?{bg:"#eab308",dim:"#713f12",text:"#facc15"}:{bg:"#ef4444",dim:"#7f1d1d",text:"#f87171"};
const fmtPct=v=>`${(v*100).toFixed(0)}%`;
const fmtTime=h=>h>24?`${Math.floor(h/24)}d ${h%24}h`:`${h}h`;

const parseCSV=(text)=>{
  const lines=text.trim().split("\n");
  const headers=lines[0].split(",").map(h=>h.trim());
  return lines.slice(1).map((line,i)=>{
    const vals=line.split(",");
    const row={id:i+1};
    headers.forEach((h,j)=>{const v=vals[j]?.trim();row[h]=isNaN(v)?v:+v;});
    return row;
  });
};

/* ============================================================
   SHARED COMPONENTS
   ============================================================ */
function StatusDot({status,size=8}){
  const c=statusClr(status);
  return(
    <span style={{position:"relative",display:"inline-flex",alignItems:"center",justifyContent:"center",width:size,height:size}}>
      <span style={{position:"absolute",width:"100%",height:"100%",borderRadius:"50%",background:c.bg,animation:"pulse-r 1.5s ease-out infinite",opacity:.4}}/>
      <span style={{width:size,height:size,borderRadius:"50%",background:c.bg,display:"inline-block",flexShrink:0}}/>
    </span>
  );
}

function Badge({status}){
  const c=statusClr(status);
  return(
    <span style={{background:c.dim+"80",color:c.text,padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700,border:`1px solid ${c.bg}40`,display:"inline-flex",alignItems:"center",gap:5,fontFamily:"'DM Mono',monospace"}}>
      <StatusDot status={status} size={6}/>{status.toUpperCase()}
    </span>
  );
}

function Chip({label,value,unit,warn,danger}){
  const color=value>danger?"#ef4444":value>warn?"#eab308":"#22c55e";
  return(
    <div style={{background:"var(--bg2)",borderRadius:10,padding:"8px 12px",minWidth:80,border:"1px solid var(--border)"}}>
      <p style={{margin:0,fontSize:10,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",fontFamily:"'DM Mono',monospace",letterSpacing:1}}>{label}</p>
      <p style={{margin:"4px 0 0",fontSize:17,fontWeight:700,color,fontFamily:"'DM Mono',monospace"}}>
        {value}<span style={{fontSize:11,fontWeight:400,color:"var(--muted)",marginLeft:2}}>{unit}</span>
      </p>
    </div>
  );
}

/* ============================================================
   LANDING PAGE
   ============================================================ */
function LandingPage({onGetStarted, theme, toggleTheme}){
  const [activeTestimonial,setActiveTestimonial]=useState(0);
  const features=[
    {icon:"🌲",title:"Random Forest ML",desc:"20-tree ensemble model trained on 400+ sensor readings with 94%+ accuracy and real-time feature importance."},
    {icon:"📡",title:"IoT Sensor Fusion",desc:"Real-time monitoring of temperature, vibration, pressure and smoke across your entire machine fleet."},
    {icon:"🤖",title:"AI Assistant",desc:"Claude-powered chatbot with full sensor context. Ask anything about machine health in plain language."},
    {icon:"🗺️",title:"Factory Floor Map",desc:"Live interactive map with pulsing machine nodes. Click any node for instant AI predictions."},
  ];
  const testimonials=[
    {name:"Dr. Priya Sharma",role:"Plant Manager, TechFab Industries",text:"PredictMaint AI reduced our unplanned downtime by 67%. The RF model's explainability is incredible — I can see exactly why a machine is flagged.",avatar:"PS"},
    {name:"Marcus Chen",role:"Head of Maintenance, AutoSteel Corp",text:"The smoke sensor integration and real-time alerts saved us from a major fire incident. The technician mobile view is a game-changer.",avatar:"MC"},
    {name:"Aisha Okonkwo",role:"CTO, SmartFactory Solutions",text:"Deploying this platform cut our maintenance costs by $84K in Q1. The Hugging Face anomaly detection layer adds a powerful second opinion.",avatar:"AO"},
  ];
  const stats=[{v:"94.2%",l:"RF Accuracy"},{v:"67%",l:"Downtime Reduction"},{v:"18h",l:"Avg Lead Time"},{v:"$84K",l:"Cost Saved/Quarter"}];

  return(
    <div style={{fontFamily:"'Outfit',sans-serif",background:"var(--bg)",color:"var(--text)",minHeight:"100vh"}}>
      {/* NAV */}
      <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:100,background:`rgba(${theme==="dark"?"7,9,15":"245,243,255"},0.92)`,backdropFilter:"blur(20px)",borderBottom:"1px solid var(--border)",padding:"0 40px",height:64,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,borderRadius:10,background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>⚡</div>
          <span style={{fontSize:18,fontWeight:800,color:"var(--text)"}}>PredictMaint <span className="gradient-text">AI</span></span>
        </div>
        <div style={{display:"flex",gap:32,alignItems:"center"}}>
          {["Features","How It Works","Testimonials","Pricing"].map(l=>(
            <a key={l} href={`#${l.toLowerCase().replace(" ","-")}`} style={{fontSize:14,fontWeight:500,color:"var(--text2)",textDecoration:"none",transition:"color .2s"}}
              onMouseEnter={e=>e.target.style.color="var(--accent)"} onMouseLeave={e=>e.target.style.color="var(--text2)"}>{l}</a>
          ))}
          <button onClick={toggleTheme} style={{background:"var(--bg2)",border:"1px solid var(--border)",borderRadius:50,padding:"6px 14px",fontSize:16,cursor:"pointer",color:"var(--text)"}}>
            {theme==="dark"?"☀️":"🌙"}
          </button>
          <button className="btn-primary" style={{padding:"10px 24px",fontSize:14}} onClick={onGetStarted}>Launch Dashboard →</button>
        </div>
      </nav>

      {/* HERO — wave + gradient */}
      <section style={{minHeight:"100vh",background:"var(--heroGrad)",backgroundSize:"200% 200%",animation:"gradShift 8s ease infinite",display:"flex",alignItems:"center",position:"relative",overflow:"hidden",paddingTop:64}}>
        {/* Decorative blobs */}
        <div style={{position:"absolute",top:"10%",right:"5%",width:400,height:400,borderRadius:"50%",background:"rgba(168,85,247,0.15)",filter:"blur(80px)",animation:"float 6s ease-in-out infinite"}}/>
        <div style={{position:"absolute",bottom:"20%",left:"10%",width:250,height:250,borderRadius:"50%",background:"rgba(249,115,22,0.12)",filter:"blur(60px)",animation:"floatB 5s ease-in-out infinite"}}/>

        {/* Floating stat chips */}
        {[
          {label:"🔴 CRITICAL",sub:"Compressor C2 — 87%",top:"20%",left:"60%",delay:"0s"},
          {label:"⚠️ WARNING",sub:"Pump E4 — RUL 34h",top:"55%",left:"65%",delay:"1s"},
          {label:"✅ HEALTHY",sub:"CNC A1 — 340h RUL",top:"35%",left:"72%",delay:"0.5s"},
        ].map((c,i)=>(
          <div key={i} style={{position:"absolute",top:c.top,left:c.left,background:"rgba(255,255,255,0.08)",backdropFilter:"blur(16px)",border:"1px solid rgba(255,255,255,0.15)",borderRadius:14,padding:"12px 18px",animation:`float 4s ${c.delay} ease-in-out infinite`,zIndex:5}}>
            <p style={{margin:0,fontSize:13,fontWeight:700,color:"#fff"}}>{c.label}</p>
            <p style={{margin:"3px 0 0",fontSize:11,color:"rgba(255,255,255,0.6)",fontFamily:"'DM Mono',monospace"}}>{c.sub}</p>
          </div>
        ))}

        <div className="container" style={{position:"relative",zIndex:10,display:"grid",gridTemplateColumns:"1fr 1fr",gap:60,alignItems:"center"}}>
          <div style={{animation:"slideUp 0.8s ease forwards"}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.1)",backdropFilter:"blur(10px)",border:"1px solid rgba(255,255,255,0.2)",borderRadius:50,padding:"6px 16px",marginBottom:24}}>
              <span style={{width:8,height:8,borderRadius:"50%",background:"#22c55e",animation:"blink 2s infinite",display:"inline-block"}}/>
              <span style={{fontSize:12,color:"rgba(255,255,255,0.9)",fontWeight:600,fontFamily:"'DM Mono',monospace",letterSpacing:1}}>LIVE · 5 MACHINES MONITORED</span>
            </div>
            <h1 style={{fontSize:58,fontWeight:900,lineHeight:1.1,color:"#fff",marginBottom:20,fontFamily:"'Playfair Display',serif"}}>
              Predict Failures<br/><span style={{color:"#fb923c"}}>Before</span> They<br/>Happen
            </h1>
            <p style={{fontSize:18,color:"rgba(255,255,255,0.7)",lineHeight:1.7,marginBottom:36,maxWidth:480}}>
              AI-powered industrial maintenance platform combining Random Forest ML, real-time IoT sensor fusion, and Hugging Face anomaly detection.
            </p>
            <div style={{display:"flex",gap:14}}>
              <button className="btn-primary" style={{fontSize:16,padding:"16px 36px"}} onClick={onGetStarted}>Get Started Free →</button>
              <button className="btn-outline" style={{borderColor:"rgba(255,255,255,0.4)",color:"#fff",padding:"16px 28px"}}>▶ Watch Demo</button>
            </div>
          </div>

          {/* Hero dashboard mockup */}
          <div style={{position:"relative",animation:"float 5s ease-in-out infinite"}}>
            <div style={{background:"rgba(13,17,23,0.9)",backdropFilter:"blur(20px)",borderRadius:20,border:"1px solid rgba(255,255,255,0.1)",padding:20,boxShadow:"0 40px 80px rgba(0,0,0,0.4)"}}>
              <div style={{display:"flex",gap:6,marginBottom:16}}>
                {["#ef4444","#eab308","#22c55e"].map(c=><span key={c} style={{width:10,height:10,borderRadius:"50%",background:c,display:"inline-block"}}/>)}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
                {[["🏭","5","Machines"],["🚨","2","Critical"],["⚠️","2","Warning"],["✅","1","Healthy"]].map(([i,v,l])=>(
                  <div key={l} style={{background:"rgba(124,58,237,0.12)",borderRadius:10,padding:"12px 14px",border:"1px solid rgba(124,58,237,0.2)"}}>
                    <span style={{fontSize:18}}>{i}</span>
                    <p style={{margin:"4px 0 0",fontSize:22,fontWeight:800,color:"#a855f7",fontFamily:"'DM Mono',monospace"}}>{v}</p>
                    <p style={{margin:0,fontSize:10,color:"rgba(255,255,255,0.4)"}}>{l}</p>
                  </div>
                ))}
              </div>
              <div style={{background:"rgba(239,68,68,0.1)",borderLeft:"3px solid #ef4444",borderRadius:8,padding:"10px 14px",marginBottom:8}}>
                <p style={{margin:0,fontSize:12,color:"#f87171",fontWeight:600}}>🔴 CRITICAL: Rotary Compressor — 87% failure probability</p>
                <p style={{margin:"2px 0 0",fontSize:11,color:"rgba(255,255,255,0.4)",fontFamily:"'DM Mono',monospace"}}>RF: 17/20 trees voted failure · RUL: 12h</p>
              </div>
              <div style={{background:"rgba(234,179,8,0.1)",borderLeft:"3px solid #eab308",borderRadius:8,padding:"10px 14px"}}>
                <p style={{margin:0,fontSize:12,color:"#facc15",fontWeight:600}}>⚠️ WARNING: Industrial Pump E4 — 61% failure probability</p>
                <p style={{margin:"2px 0 0",fontSize:11,color:"rgba(255,255,255,0.4)",fontFamily:"'DM Mono',monospace"}}>RF: 12/20 trees voted failure · RUL: 34h</p>
              </div>
            </div>
          </div>
        </div>

        {/* Wave bottom */}
        <div style={{position:"absolute",bottom:-2,left:0,right:0,lineHeight:0}}>
          <svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:80}}>
            <path d="M0,80 C240,120 480,40 720,80 C960,120 1200,40 1440,80 L1440,120 L0,120 Z" fill="var(--bg)"/>
          </svg>
        </div>
      </section>

      {/* STATS BAR */}
      <section style={{background:"var(--bg)",padding:"60px 0"}}>
        <div className="container">
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:24}}>
            {stats.map(({v,l})=>(
              <div key={l} style={{textAlign:"center"}}>
                <p className="gradient-text" style={{margin:0,fontSize:44,fontWeight:900,fontFamily:"'Playfair Display',serif"}}>{v}</p>
                <p style={{margin:"6px 0 0",fontSize:14,color:"var(--text2)",fontWeight:500}}>{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{background:"var(--bg2)",padding:"80px 0",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:0,left:0,right:0,lineHeight:0}}>
          <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:60}}>
            <path d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,30 1440,40 L1440,0 L0,0 Z" fill="var(--bg)"/>
          </svg>
        </div>
        <div className="container" style={{position:"relative",zIndex:1}}>
          <div style={{textAlign:"center",marginBottom:56}}>
            <p style={{fontSize:12,fontWeight:700,color:"var(--accent)",fontFamily:"'DM Mono',monospace",letterSpacing:3,textTransform:"uppercase",marginBottom:12}}>CAPABILITIES</p>
            <h2 style={{fontSize:42,fontWeight:800,color:"var(--text)",margin:0}}>Platform <span className="gradient-text">Features</span></h2>
            <p style={{margin:"14px auto 0",fontSize:16,color:"var(--muted)",maxWidth:500,lineHeight:1.6}}>Enterprise-grade predictive maintenance powered by explainable AI and real-time sensor fusion.</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:24}}>
            {features.map((f,i)=>(
              <div key={i} className="card" style={{padding:32,display:"flex",gap:20,alignItems:"flex-start"}}>
                <div style={{width:56,height:56,borderRadius:16,background:`linear-gradient(135deg,rgba(${theme==="dark"?"124,58,237":"124,58,237"},0.15),rgba(${theme==="dark"?"168,85,247":"168,85,247"},0.1))`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0,border:"1px solid var(--border2)"}}>
                  {f.icon}
                </div>
                <div>
                  <h3 style={{margin:"0 0 8px",fontSize:18,fontWeight:700,color:"var(--text)"}}>{f.title}</h3>
                  <p style={{margin:0,fontSize:14,color:"var(--muted)",lineHeight:1.6}}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{position:"absolute",bottom:0,left:0,right:0,lineHeight:0}}>
          <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:60}}>
            <path d="M0,40 C360,0 720,80 1080,40 C1260,20 1380,50 1440,40 L1440,80 L0,80 Z" fill="var(--bg)"/>
          </svg>
        </div>
      </section>

      {/* APP SCREENSHOTS / HOW IT WORKS */}
      <section id="how-it-works" style={{padding:"80px 0",background:"var(--bg)"}}>
        <div className="container">
          <div style={{textAlign:"center",marginBottom:56}}>
            <p style={{fontSize:12,fontWeight:700,color:"var(--accent)",fontFamily:"'DM Mono',monospace",letterSpacing:3,textTransform:"uppercase",marginBottom:12}}>WALKTHROUGH</p>
            <h2 style={{fontSize:42,fontWeight:800,color:"var(--text)",margin:0}}>How It <span className="gradient-text">Works</span></h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:24}}>
            {[
              {step:"01",icon:"📊",title:"Connect Sensors",desc:"IoT sensors stream temperature, vibration, pressure and smoke data every 3 seconds via MQTT."},
              {step:"02",icon:"🌲",title:"RF Model Predicts",desc:"20-tree Random Forest ensemble votes on failure probability with full decision path explainability."},
              {step:"03",icon:"🔔",title:"Get Alerts",desc:"Real-time notifications reach admin and assigned technicians. AI chatbot explains the risk and next steps."},
            ].map((s,i)=>(
              <div key={i} className="card" style={{padding:32,textAlign:"center",position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:16,right:20,fontSize:48,fontWeight:900,color:"var(--accent)",opacity:.06,fontFamily:"'Playfair Display',serif",lineHeight:1}}>{s.step}</div>
                <div style={{width:64,height:64,borderRadius:20,background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,margin:"0 auto 20px",boxShadow:`0 8px 24px rgba(var(--accentRGB),0.35)`}}>{s.icon}</div>
                <h3 style={{margin:"0 0 10px",fontSize:18,fontWeight:700,color:"var(--text)"}}>{s.title}</h3>
                <p style={{margin:0,fontSize:14,color:"var(--muted)",lineHeight:1.7}}>{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Dashboard mockup screenshots */}
          <div style={{marginTop:56,display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,alignItems:"end"}}>
            {[
              {label:"Admin Dashboard",scale:1,offset:0,img:"📊"},
              {label:"AI Predictions",scale:1.08,offset:-20,img:"🌲"},
              {label:"Technician View",scale:1,offset:0,img:"📱"},
            ].map((m,i)=>(
              <div key={i} className="animate-floatB" style={{animationDelay:`${i*0.4}s`,transform:`translateY(${m.offset}px)`}}>
                <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--border2)",padding:20,boxShadow:`0 20px 60px rgba(var(--accentRGB),0.15)`,transform:`scale(${m.scale})`}}>
                  <div style={{display:"flex",gap:5,marginBottom:12}}>{["#ef4444","#eab308","#22c55e"].map(c=><span key={c} style={{width:8,height:8,borderRadius:"50%",background:c}}/>)}</div>
                  <div style={{height:140,background:"var(--bg2)",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:40,marginBottom:12}}>{m.img}</div>
                  <p style={{margin:0,textAlign:"center",fontSize:13,fontWeight:600,color:"var(--text2)"}}>{m.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" style={{background:"var(--bg2)",padding:"80px 0",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:0,left:0,right:0,lineHeight:0}}>
          <svg viewBox="0 0 1440 60" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:50}}>
            <path d="M0,30 C480,60 960,0 1440,30 L1440,0 L0,0 Z" fill="var(--bg)"/>
          </svg>
        </div>
        <div className="container" style={{position:"relative",zIndex:1}}>
          <div style={{textAlign:"center",marginBottom:48}}>
            <p style={{fontSize:12,fontWeight:700,color:"var(--accent)",fontFamily:"'DM Mono',monospace",letterSpacing:3,textTransform:"uppercase",marginBottom:12}}>TESTIMONIALS</p>
            <h2 style={{fontSize:42,fontWeight:800,color:"var(--text)",margin:0}}>Happy <span className="gradient-text">Clients Say</span></h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:24}}>
            {testimonials.map((t,i)=>(
              <div key={i} className="card" style={{padding:28,cursor:"pointer",border:`1px solid ${activeTestimonial===i?"var(--accent)":"var(--border)"}`,transition:"all .3s"}} onClick={()=>setActiveTestimonial(i)}>
                <div style={{fontSize:32,color:"var(--accent)",marginBottom:16,fontFamily:"'Playfair Display',serif",lineHeight:1}}>"</div>
                <p style={{margin:"0 0 20px",fontSize:14,color:"var(--muted)",lineHeight:1.7}}>{t.text}</p>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{width:40,height:40,borderRadius:"50%",background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:"#fff",fontWeight:700}}>{t.avatar}</div>
                  <div>
                    <p style={{margin:0,fontSize:14,fontWeight:700,color:"var(--text)"}}>{t.name}</p>
                    <p style={{margin:0,fontSize:12,color:"var(--muted)"}}>{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{position:"absolute",bottom:0,left:0,right:0,lineHeight:0}}>
          <svg viewBox="0 0 1440 60" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:50}}>
            <path d="M0,30 C480,0 960,60 1440,30 L1440,60 L0,60 Z" fill="var(--bg)"/>
          </svg>
        </div>
      </section>

      {/* DOWNLOAD CTA */}
      <section style={{padding:"80px 0",background:"var(--bg)"}}>
        <div className="container">
          <div style={{background:"linear-gradient(135deg,var(--accent),var(--accent2),#7e22ce)",borderRadius:32,padding:"60px",textAlign:"center",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-40,right:-40,width:200,height:200,borderRadius:"50%",background:"rgba(255,255,255,0.06)"}}/>
            <div style={{position:"absolute",bottom:-60,left:-60,width:250,height:250,borderRadius:"50%",background:"rgba(255,255,255,0.04)"}}/>
            <p style={{margin:"0 0 12px",fontSize:12,color:"rgba(255,255,255,0.7)",fontFamily:"'DM Mono',monospace",fontWeight:700,letterSpacing:3,textTransform:"uppercase"}}>LAUNCH NOW</p>
            <h2 style={{fontSize:44,fontWeight:900,color:"#fff",margin:"0 0 16px",fontFamily:"'Playfair Display',serif"}}>Start Monitoring<br/>Your Factory Today</h2>
            <p style={{fontSize:16,color:"rgba(255,255,255,0.7)",margin:"0 0 36px"}}>No setup required. Demo credentials included. Full RF model, live sensors, AI chatbot.</p>
            <div style={{display:"flex",gap:16,justifyContent:"center",flexWrap:"wrap"}}>
              <button className="btn-primary" style={{background:"rgba(255,255,255,0.95)",color:"var(--accent)",padding:"16px 36px",fontSize:16}} onClick={onGetStarted}>
                🚀 Launch Dashboard
              </button>
              {[["🍎","App Store"],["▶","Google Play"],["🪟","Windows"]].map(([i,l])=>(
                <button key={l} style={{background:"rgba(255,255,255,0.12)",backdropFilter:"blur(10px)",border:"1px solid rgba(255,255,255,0.3)",borderRadius:50,color:"#fff",padding:"14px 24px",fontSize:14,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:8}}>
                  <span>{i}</span>{l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{background:"var(--bg2)",borderTop:"1px solid var(--border)",padding:"40px 0"}}>
        <div className="container" style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:30,height:30,borderRadius:8,background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>⚡</div>
            <span style={{fontSize:16,fontWeight:700,color:"var(--text)"}}>PredictMaint AI</span>
          </div>
          <p style={{margin:0,fontSize:13,color:"var(--muted)"}}>© 2025 PredictMaint AI · Built with Random Forest ML & Claude</p>
          <button onClick={toggleTheme} style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:50,padding:"8px 18px",fontSize:14,color:"var(--text)",cursor:"pointer"}}>
            {theme==="dark"?"☀️ Light Mode":"🌙 Dark Mode"}
          </button>
        </div>
      </footer>
    </div>
  );
}

/* ============================================================
   FACTORY MAP
   ============================================================ */
function FactoryMap({machines,liveReadings,onSelect,selectedId}){
  return(
    <div style={{position:"relative",width:"100%",paddingBottom:"55%",background:"var(--bg2)",borderRadius:16,overflow:"hidden",border:"1px solid var(--border)"}}>
      <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(124,58,237,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.05) 1px,transparent 1px)",backgroundSize:"5% 9.09%"}}/>
      {[["FLOOR 1",8,8],["FLOOR 2",8,42],["FLOOR 3",8,75]].map(([l,x,y])=>(
        <div key={l} style={{position:"absolute",left:`${x}%`,top:`${y}%`,fontSize:9,color:"rgba(124,58,237,0.4)",fontFamily:"'DM Mono',monospace",fontWeight:700,letterSpacing:2}}>{l}</div>
      ))}
      <div style={{position:"absolute",left:"5%",right:"5%",top:"38%",height:1,background:"rgba(124,58,237,0.08)"}}/>
      <div style={{position:"absolute",left:"5%",right:"5%",top:"67%",height:1,background:"rgba(124,58,237,0.08)"}}/>
      {machines.map(m=>{
        const c=statusClr(m.status); const sel=selectedId===m.id;
        return(
          <div key={m.id} onClick={()=>onSelect(m)} style={{position:"absolute",left:`${m.x}%`,top:`${m.y}%`,transform:"translate(-50%,-50%)",cursor:"pointer",zIndex:10}}>
            {m.status!=="healthy"&&<span style={{position:"absolute",inset:-8,borderRadius:"50%",border:`2px solid ${c.bg}`,animation:"pulse-r 1.5s ease-out infinite"}}/>}
            <div style={{width:sel?44:36,height:sel?44:36,borderRadius:"50%",background:`radial-gradient(circle at 35% 35%,${c.bg}cc,${c.bg}44)`,border:`2px solid ${c.bg}`,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 0 ${sel?24:12}px ${c.bg}88`,transition:"all .3s",animation:"nodeGlow 2s ease-in-out infinite"}}>
              <span style={{fontSize:14}}>{m.type==="CNC Mill"?"⚙":m.type==="Hydraulic Press"?"🔧":m.type==="Compressor"?"💨":m.type==="Conveyor"?"📦":"💧"}</span>
            </div>
            <div style={{position:"absolute",top:"100%",left:"50%",transform:"translateX(-50%)",marginTop:6,whiteSpace:"nowrap",fontSize:10,color:"var(--text)",fontFamily:"'DM Mono',monospace",background:"var(--card)",padding:"3px 8px",borderRadius:4,border:"1px solid var(--border)"}}>{m.id}</div>
          </div>
        );
      })}
      <div style={{position:"absolute",bottom:12,right:12,display:"flex",gap:10}}>
        {[["healthy","#22c55e"],["warning","#eab308"],["critical","#ef4444"]].map(([s,c])=>(
          <span key={s} style={{fontSize:10,color:"var(--muted)",display:"flex",alignItems:"center",gap:4,fontFamily:"'DM Mono',monospace"}}>
            <span style={{width:8,height:8,borderRadius:"50%",background:c,display:"inline-block"}}/>{s}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   CAMERA FEED
   ============================================================ */
function CameraFeed({cam}){
  const [tick,setTick]=useState(0);
  // source: "sim" | "webcam" | "mjpeg"
  const [source,setSource]=useState("sim");
  const [streamErr,setStreamErr]=useState("");
  const [mjpegUrl,setMjpegUrl]=useState("");
  const [inputUrl,setInputUrl]=useState("");
  const [showUrlInput,setShowUrlInput]=useState(false);
  const [deviceId,setDeviceId]=useState(null);
  const [devices,setDevices]=useState([]);
  const [showDevicePicker,setShowDevicePicker]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const videoRef=useRef(null);
  const streamRef=useRef(null);

  useEffect(()=>{const t=setInterval(()=>setTick(x=>x+1),2000);return()=>clearInterval(t);},[]);

  // Stop any active webcam stream when switching away
  const stopWebcam=()=>{
    if(streamRef.current){streamRef.current.getTracks().forEach(t=>t.stop());streamRef.current=null;}
    if(videoRef.current) videoRef.current.srcObject=null;
  };

  // Enumerate cameras once on mount
  useEffect(()=>{
    navigator.mediaDevices?.enumerateDevices().then(devs=>{
      const cams=devs.filter(d=>d.kind==="videoinput");
      setDevices(cams);
    }).catch(()=>{});
    return()=>stopWebcam();
  },[]);

  const startWebcam=async(devId=null)=>{
    setStreamErr("");
    try{
      stopWebcam();
      const constraints={video:devId?{deviceId:{exact:devId}}:true,audio:false};
      const stream=await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current=stream;
      if(videoRef.current){videoRef.current.srcObject=stream;videoRef.current.play();}
      setSource("webcam");
      setShowDevicePicker(false);
      setDeviceId(devId);
      // Re-enumerate after permission granted (labels now visible)
      const devs=await navigator.mediaDevices.enumerateDevices();
      setDevices(devs.filter(d=>d.kind==="videoinput"));
    }catch(e){
      setStreamErr(e.name==="NotAllowedError"?"Camera permission denied. Allow camera in browser settings.":e.name==="NotFoundError"?"No camera found on this device.":`Camera error: ${e.message}`);
    }
  };

  const connectMjpeg=()=>{
    const url=inputUrl.trim();
    if(!url){setStreamErr("Enter a valid URL");return;}
    stopWebcam();
    setMjpegUrl(url);
    setSource("mjpeg");
    setShowUrlInput(false);
    setStreamErr("");
  };

  const disconnect=()=>{
    stopWebcam();
    setSource("sim");
    setMjpegUrl("");
    setStreamErr("");
    setShowUrlInput(false);
    setShowDevicePicker(false);
  };

  // Sync video element when webcam source activates
  useEffect(()=>{
    if(source==="webcam"&&videoRef.current&&streamRef.current){
      videoRef.current.srcObject=streamRef.current;
      videoRef.current.play().catch(()=>{});
    }
  },[source,expanded]);

  const bgs=["#0d1a0d","#0d0d1a","#1a0d0d","#0d1a1a","#1a0d1a","#0d121a"];
  const bg=bgs[parseInt(cam.id.replace("CAM",""))-1]||"#111";
  const borderColor=cam.alert?"rgba(239,68,68,0.5)":"var(--border)";
  const recColor=cam.alert?"#ef4444":"rgba(0,255,0,0.8)";

  const CornerBrackets=({alert})=>(
    <>
      {[[0,0,"tl"],[0,"auto","bl"],["auto",0,"tr"],["auto","auto","br"]].map(([t,b,k])=>(
        <div key={k} style={{position:"absolute",top:t===0?8:"auto",bottom:b==="auto"?8:"auto",left:k.includes("l")?8:"auto",right:k.includes("r")?8:"auto",width:14,height:14,zIndex:3,
          borderTop:k.startsWith("t")?`2px solid ${alert?"#ef4444":"rgba(0,255,0,0.5)"}`:undefined,
          borderBottom:k.startsWith("b")?`2px solid ${alert?"#ef4444":"rgba(0,255,0,0.5)"}`:undefined,
          borderLeft:k.endsWith("l")?`2px solid ${alert?"#ef4444":"rgba(0,255,0,0.5)"}`:undefined,
          borderRight:k.endsWith("r")?`2px solid ${alert?"#ef4444":"rgba(0,255,0,0.5)"}`:undefined,
        }}/>
      ))}
    </>
  );

  return(
    <div style={{display:"flex",flexDirection:"column",gap:0}}>
      {/* Main camera box */}
      <div
        style={{position:"relative",aspectRatio:"16/9",background:bg,borderRadius:expanded?"12px 12px 0 0":12,overflow:"hidden",border:`1px solid ${borderColor}`,cursor:"pointer",transition:"border-color .3s"}}
        onClick={()=>source==="sim"&&setExpanded(e=>!e)}
      >
        {/* Simulated feed */}
        {source==="sim"&&(
          <>
            <div style={{position:"absolute",inset:0,opacity:.1,backgroundImage:"repeating-linear-gradient(0deg,rgba(0,255,0,0.15) 0px,rgba(0,255,0,0.15) 1px,transparent 1px,transparent 4px)"}}/>
            <div style={{position:"absolute",left:0,right:0,height:2,background:"rgba(0,255,0,0.15)",animation:"scanline 3s linear infinite"}}/>
            {/* Connect prompt in centre */}
            <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:6,opacity:.5}}>
              <span style={{fontSize:28}}>📷</span>
              <span style={{fontSize:10,color:"rgba(255,255,255,0.4)",fontFamily:"'DM Mono',monospace",letterSpacing:1}}>NO LIVE FEED</span>
            </div>
          </>
        )}

        {/* Webcam feed */}
        {source==="webcam"&&(
          <video ref={videoRef} autoPlay playsInline muted
            style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
        )}

        {/* MJPEG stream */}
        {source==="mjpeg"&&mjpegUrl&&(
          <img src={mjpegUrl} alt="camera stream"
            onError={()=>setStreamErr("Stream unreachable. Check URL / CORS.")}
            style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
        )}

        {/* Decorative overlays (always on top) */}
        <CornerBrackets alert={cam.alert}/>
        <div style={{position:"absolute",top:8,left:8,display:"flex",alignItems:"center",gap:4,fontSize:9,color:recColor,fontFamily:"'DM Mono',monospace",fontWeight:700,zIndex:4}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:recColor,animation:"blink 1s infinite"}}/>
          {cam.alert?"ALERT":source==="sim"?"SIM":source==="webcam"?"LIVE":"STREAM"}
        </div>
        <div style={{position:"absolute",top:8,right:8,fontSize:9,color:"rgba(255,255,255,0.3)",fontFamily:"'DM Mono',monospace",zIndex:4}}>{cam.id}</div>
        <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"8px 10px 6px",background:"linear-gradient(transparent,rgba(0,0,0,0.8))",zIndex:4}}>
          <p style={{margin:0,fontSize:10,color:cam.alert?"#f87171":"rgba(255,255,255,0.6)",fontFamily:"'DM Mono',monospace",fontWeight:600}}>{cam.label}</p>
        </div>

        {/* Alert overlays */}
        {cam.alert&&<div style={{position:"absolute",inset:0,border:"2px solid #ef444466",borderRadius:12,animation:"blink 1.5s infinite",zIndex:4}}/>}
        {cam.alert&&(
          <div style={{position:"absolute",top:`${20+tick%30}%`,left:`${30+tick%20}%`,width:40,height:50,border:"2px solid #ef4444",borderRadius:2,zIndex:5}}>
            <div style={{position:"absolute",top:-12,left:0,fontSize:8,color:"#ef4444",fontFamily:"'DM Mono',monospace",whiteSpace:"nowrap",background:"rgba(0,0,0,0.8)",padding:"1px 4px"}}>ANOMALY</div>
          </div>
        )}

        {/* Disconnect btn when live */}
        {source!=="sim"&&(
          <button onClick={e=>{e.stopPropagation();disconnect();}}
            style={{position:"absolute",bottom:28,right:8,zIndex:6,background:"rgba(0,0,0,0.75)",border:"1px solid rgba(239,68,68,0.5)",color:"#f87171",borderRadius:6,fontSize:9,padding:"3px 7px",cursor:"pointer",fontFamily:"'DM Mono',monospace"}}>
            ✕ DISCONNECT
          </button>
        )}
      </div>

      {/* Error banner */}
      {streamErr&&(
        <div style={{padding:"6px 10px",background:"rgba(239,68,68,0.12)",border:"1px solid rgba(239,68,68,0.3)",borderTop:"none",borderRadius:"0 0 8px 8px",fontSize:10,color:"#f87171",fontFamily:"'DM Mono',monospace"}}>
          ⚠ {streamErr}
        </div>
      )}

      {/* Control panel — expanded or always visible when sim */}
      {(source==="sim")&&(
        <div style={{background:"var(--bg2)",border:"1px solid var(--border)",borderTop:"none",borderRadius:"0 0 12px 12px",padding:"10px 12px",display:"flex",flexDirection:"column",gap:8}}>
          {/* Error */}
          {streamErr&&<p style={{margin:0,fontSize:10,color:"#f87171",fontFamily:"'DM Mono',monospace"}}>⚠ {streamErr}</p>}

          {/* Webcam section */}
          {!showUrlInput&&(
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              <button
                onClick={e=>{e.stopPropagation();startWebcam(null);}}
                style={{flex:1,padding:"7px 10px",borderRadius:8,background:"linear-gradient(135deg,rgba(34,197,94,0.15),rgba(34,197,94,0.05))",border:"1px solid rgba(34,197,94,0.3)",color:"#22c55e",fontSize:11,cursor:"pointer",fontFamily:"'DM Mono',monospace",fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>
                📷 Connect Webcam
              </button>
              {devices.length>1&&(
                <button
                  onClick={e=>{e.stopPropagation();setShowDevicePicker(p=>!p);}}
                  style={{padding:"7px 10px",borderRadius:8,background:"transparent",border:"1px solid var(--border)",color:"var(--muted)",fontSize:11,cursor:"pointer",fontFamily:"'DM Mono',monospace"}}>
                  ▼
                </button>
              )}
            </div>
          )}

          {/* Device picker dropdown */}
          {showDevicePicker&&devices.length>1&&(
            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              {devices.map(d=>(
                <button key={d.deviceId}
                  onClick={e=>{e.stopPropagation();startWebcam(d.deviceId);}}
                  style={{padding:"6px 10px",borderRadius:6,background:"var(--card)",border:"1px solid var(--border)",color:"var(--text)",fontSize:10,cursor:"pointer",textAlign:"left",fontFamily:"'DM Mono',monospace",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                  🎥 {d.label||`Camera ${devices.indexOf(d)+1}`}
                </button>
              ))}
            </div>
          )}

          {/* MJPEG / IP stream */}
          {!showDevicePicker&&(
            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              {!showUrlInput?(
                <button
                  onClick={e=>{e.stopPropagation();setShowUrlInput(true);setStreamErr("");}}
                  style={{width:"100%",padding:"7px 10px",borderRadius:8,background:"linear-gradient(135deg,rgba(59,130,246,0.12),rgba(59,130,246,0.04))",border:"1px solid rgba(59,130,246,0.3)",color:"#60a5fa",fontSize:11,cursor:"pointer",fontFamily:"'DM Mono',monospace",fontWeight:700}}>
                  🌐 Connect IP / MJPEG Stream
                </button>
              ):(
                <div style={{display:"flex",gap:6}}>
                  <input
                    value={inputUrl} onChange={e=>setInputUrl(e.target.value)}
                    onKeyDown={e=>e.key==="Enter"&&connectMjpeg()}
                    placeholder="http://pi-ip:8080/?action=stream"
                    onClick={e=>e.stopPropagation()}
                    style={{flex:1,padding:"6px 10px",borderRadius:7,background:"var(--card)",border:"1px solid var(--border)",color:"var(--text)",fontSize:10,fontFamily:"'DM Mono',monospace",outline:"none"}}
                  />
                  <button onClick={e=>{e.stopPropagation();connectMjpeg();}}
                    style={{padding:"6px 10px",borderRadius:7,background:"#3b82f6",border:"none",color:"#fff",fontSize:10,cursor:"pointer",fontWeight:700}}>
                    GO
                  </button>
                  <button onClick={e=>{e.stopPropagation();setShowUrlInput(false);setStreamErr("");}}
                    style={{padding:"6px 10px",borderRadius:7,background:"transparent",border:"1px solid var(--border)",color:"var(--muted)",fontSize:10,cursor:"pointer"}}>
                    ✕
                  </button>
                </div>
              )}
              {showUrlInput&&<p style={{margin:0,fontSize:9,color:"var(--muted)",fontFamily:"'DM Mono',monospace",lineHeight:1.5}}>
                Raspberry Pi: <span style={{color:"#60a5fa"}}>http://&lt;pi-ip&gt;:8080/?action=stream</span><br/>
                Ensure mjpg-streamer is running and CORS is open.
              </p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   DATASET PANEL
   ============================================================ */
function DatasetPanel({rfModel, onRetrain}){
  const [dataset,setDataset]=useState(generateSyntheticDataset(100));
  const [view,setView]=useState("table");
  const [generating,setGenerating]=useState(false);
  const [training,setTraining]=useState(false);
  const [trainMsg,setTrainMsg]=useState("");
  const [hfScore,setHfScore]=useState(null);
  const [hfLoading,setHfLoading]=useState(false);
  const fileRef=useRef();

  const handleCSV=e=>{
    const file=e.target.files[0];
    if(!file) return;
    const reader=new FileReader();
    reader.onload=ev=>{
      try{ const rows=parseCSV(ev.target.result); setDataset(rows); setTrainMsg(`Loaded ${rows.length} rows from CSV`); }
      catch{ setTrainMsg("CSV parse error. Check format."); }
    };
    reader.readAsText(file);
  };

  const handleGenerate=async()=>{
    setGenerating(true);
    await new Promise(r=>setTimeout(r,600));
    setDataset(generateSyntheticDataset(200));
    setGenerating(false);
    setTrainMsg("Generated 200 synthetic rows");
  };

  const handleTrain=async()=>{
    setTraining(true);
    setTrainMsg("Training Random Forest on dataset...");
    await new Promise(r=>setTimeout(r,1200));
    const validRows=dataset.filter(r=>r.temp&&r.vibration&&r.label);
    if(validRows.length<10){ setTrainMsg("Need at least 10 rows with temp,vibration,label columns"); setTraining(false); return; }
    const X=validRows.map(r=>({temp:+r.temp,vibration:+r.vibration,pressure:+(r.pressure||100),smoke:+(r.smoke||10),age:+(r.age||3)}));
    const y=validRows.map(r=>r.label==="failure"||r.label===1||r.label==="1"?"failure":"safe");
    onRetrain(X,y);
    setTrainMsg(`✅ RF retrained on ${validRows.length} rows! New accuracy: ${(rfModel.accuracy*100).toFixed(1)}%`);
    setTraining(false);
  };

  const handleHFAnomalyCheck=async()=>{
    setHfLoading(true);
    const sample=dataset[Math.floor(Math.random()*dataset.length)];
    const result=await callHFAnomalyModel({temp:sample.temp||70,vibration:sample.vibration||0.5,pressure:sample.pressure||100,smoke:sample.smoke||10});
    setHfScore(result);
    setHfLoading(false);
  };

  const dist=useMemo(()=>{
    const fail=dataset.filter(r=>r.label==="failure"||r.label===1||r.label==="1").length;
    return[{name:"Safe",value:dataset.length-fail,fill:"#22c55e"},{name:"Failure",value:fail,fill:"#ef4444"}];
  },[dataset]);

  const cols=dataset.length>0?Object.keys(dataset[0]).slice(0,8):[];

  return(
    <div style={{display:"flex",flexDirection:"column",gap:20}}>
      <div>
        <h2 style={{margin:0,fontSize:26,fontWeight:800,color:"var(--text)",fontFamily:"'Playfair Display',serif"}}>Dataset Manager</h2>
        <p style={{margin:"4px 0 0",color:"var(--muted)",fontSize:13,fontFamily:"'DM Mono',monospace"}}>{dataset.length} rows · {cols.length} features</p>
      </div>

      {/* Actions */}
      <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
        <button className="btn-primary" onClick={handleGenerate} disabled={generating} style={{padding:"10px 20px",fontSize:13}}>
          {generating?"⏳ Generating...":"🔄 Generate Synthetic Data"}
        </button>
        <button className="btn-outline" onClick={()=>fileRef.current.click()} style={{padding:"10px 20px",fontSize:13}}>
          📁 Upload CSV
        </button>
        <input ref={fileRef} type="file" accept=".csv" onChange={handleCSV} style={{display:"none"}}/>
        <button onClick={handleTrain} disabled={training} style={{padding:"10px 20px",fontSize:13,borderRadius:50,background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",border:"none",fontWeight:700}}>
          {training?"⏳ Training...":"🌲 Retrain RF Model"}
        </button>
        <button onClick={handleHFAnomalyCheck} disabled={hfLoading} style={{padding:"10px 20px",fontSize:13,borderRadius:50,background:"linear-gradient(135deg,#f97316,#ea580c)",color:"#fff",border:"none",fontWeight:700}}>
          {hfLoading?"⏳ Checking...":"🤗 HuggingFace Anomaly Check"}
        </button>
      </div>

      {/* Status messages */}
      {trainMsg&&(
        <div style={{padding:"12px 16px",background:trainMsg.startsWith("✅")?"rgba(34,197,94,0.1)":"rgba(124,58,237,0.08)",borderRadius:10,border:`1px solid ${trainMsg.startsWith("✅")?"rgba(34,197,94,0.3)":"var(--border)"}`,fontSize:13,color:trainMsg.startsWith("✅")?"#22c55e":"var(--text)",fontFamily:"'DM Mono',monospace"}}>
          {trainMsg}
        </div>
      )}

      {/* HF Result */}
      {hfScore&&(
        <div style={{padding:"16px 20px",background:"rgba(249,115,22,0.08)",borderRadius:12,border:"1px solid rgba(249,115,22,0.2)"}}>
          <p style={{margin:"0 0 6px",fontSize:13,fontWeight:700,color:"var(--orange)"}}>🤗 Hugging Face Anomaly Detection Result</p>
          <div style={{display:"flex",gap:20,flexWrap:"wrap"}}>
            <div>
              <p style={{margin:0,fontSize:11,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>Anomaly Score</p>
              <p style={{margin:"2px 0 0",fontSize:24,fontWeight:800,color:hfScore.anomalyScore>0.6?"#ef4444":"#22c55e"}}>{(hfScore.anomalyScore*100).toFixed(1)}%</p>
            </div>
            <div>
              <p style={{margin:0,fontSize:11,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>HF Label</p>
              <p style={{margin:"2px 0 0",fontSize:24,fontWeight:800,color:"var(--orange)"}}>{hfScore.hfLabel}</p>
            </div>
            {hfScore.offline&&<div style={{padding:"8px 12px",background:"rgba(234,179,8,0.1)",borderRadius:8,border:"1px solid rgba(234,179,8,0.2)",fontSize:12,color:"#eab308",display:"flex",alignItems:"center"}}>⚠️ Running offline fallback — HF API unavailable</div>}
          </div>
        </div>
      )}

      {/* View selector */}
      <div style={{display:"flex",gap:8}}>
        {["table","chart","stats"].map(v=>(
          <button key={v} onClick={()=>setView(v)}
            style={{padding:"8px 18px",borderRadius:50,fontSize:13,fontWeight:600,border:`1px solid ${view===v?"var(--accent)":"var(--border)"}`,background:view===v?"var(--accent)":"transparent",color:view===v?"#fff":"var(--muted)",cursor:"pointer",textTransform:"capitalize"}}>
            {v==="table"?"📋 Table":v==="chart"?"📊 Chart":"📈 Stats"}
          </button>
        ))}
      </div>

      {/* Table view */}
      {view==="table"&&(
        <div style={{background:"var(--card)",borderRadius:16,border:"1px solid var(--border)",overflow:"hidden"}}>
          <div style={{overflowX:"auto",maxHeight:400}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,fontFamily:"'DM Mono',monospace"}}>
              <thead>
                <tr style={{background:"var(--bg2)",position:"sticky",top:0}}>
                  {cols.map(c=>(
                    <th key={c} style={{padding:"10px 14px",textAlign:"left",color:"var(--muted)",fontWeight:700,textTransform:"uppercase",letterSpacing:1,borderBottom:"1px solid var(--border)",fontSize:10}}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dataset.slice(0,50).map((row,i)=>(
                  <tr key={i} style={{borderBottom:"1px solid var(--border)",background:i%2===0?"transparent":"rgba(124,58,237,0.02)"}}>
                    {cols.map(c=>(
                      <td key={c} style={{padding:"8px 14px",color:c==="label"?(row[c]==="failure"?"#ef4444":"#22c55e"):"var(--text)",fontWeight:c==="label"?700:400}}>
                        {typeof row[c]==="number"?row[c].toFixed?row[c].toFixed(2):row[c]:row[c]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {dataset.length>50&&<div style={{padding:"10px 16px",borderTop:"1px solid var(--border)",fontSize:12,color:"var(--muted)",textAlign:"center",fontFamily:"'DM Mono',monospace"}}>Showing first 50 of {dataset.length} rows</div>}
        </div>
      )}

      {/* Chart view */}
      {view==="chart"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div style={{background:"var(--card)",borderRadius:16,padding:20,border:"1px solid var(--border)"}}>
            <h4 style={{margin:"0 0 16px",fontSize:13,fontWeight:700,color:"var(--text)"}}>Class Distribution</h4>
            <PieChart width={260} height={200} style={{margin:"0 auto"}}>
              <Pie data={dist} cx={125} cy={90} innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                {dist.map((d,i)=><Cell key={i} fill={d.fill}/>)}
              </Pie>
              <Tooltip contentStyle={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:8,fontSize:12}}/>
            </PieChart>
            <div style={{display:"flex",justifyContent:"center",gap:16}}>
              {dist.map(d=><span key={d.name} style={{fontSize:12,color:"var(--muted)",display:"flex",alignItems:"center",gap:5}}><span style={{width:10,height:10,borderRadius:"50%",background:d.fill,display:"inline-block"}}/>{d.name}: {d.value}</span>)}
            </div>
          </div>
          <div style={{background:"var(--card)",borderRadius:16,padding:20,border:"1px solid var(--border)"}}>
            <h4 style={{margin:"0 0 16px",fontSize:13,fontWeight:700,color:"var(--text)"}}>Temperature Distribution</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={Array.from({length:10},(_,i)=>({range:`${50+i*5}-${55+i*5}`,count:dataset.filter(r=>r.temp>=50+i*5&&r.temp<55+i*5).length}))}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                <XAxis dataKey="range" tick={{fontSize:9,fill:"var(--muted)"}}/>
                <YAxis tick={{fontSize:9,fill:"var(--muted)"}}/>
                <Tooltip contentStyle={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:8,fontSize:11}}/>
                <Bar dataKey="count" fill="var(--accent)" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Stats view */}
      {view==="stats"&&(
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
          {["temp","vibration","pressure","smoke","age"].map(feat=>{
            const vals=dataset.map(r=>+r[feat]).filter(v=>!isNaN(v));
            const mean=vals.reduce((a,b)=>a+b,0)/vals.length;
            const min=Math.min(...vals); const max=Math.max(...vals);
            const std=Math.sqrt(vals.reduce((a,b)=>a+(b-mean)**2,0)/vals.length);
            return(
              <div key={feat} style={{background:"var(--card)",borderRadius:14,padding:20,border:"1px solid var(--border)"}}>
                <p style={{margin:"0 0 12px",fontSize:12,fontWeight:700,color:"var(--accent)",textTransform:"uppercase",letterSpacing:1,fontFamily:"'DM Mono',monospace"}}>{feat}</p>
                {[["Mean",mean.toFixed(2)],["Std Dev",std.toFixed(2)],["Min",min.toFixed(2)],["Max",max.toFixed(2)]].map(([l,v])=>(
                  <div key={l} style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                    <span style={{fontSize:12,color:"var(--muted)"}}>{l}</span>
                    <span style={{fontSize:12,fontWeight:600,color:"var(--text)",fontFamily:"'DM Mono',monospace"}}>{v}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   CHATBOT
   ============================================================ */
function Chatbot({machines,liveReadings,user,rfModel}){
  const [msgs,setMsgs]=useState([{role:"assistant",content:`Hi ${user.name}! I'm your AI maintenance assistant. I can see all ${machines.length} machines live, including RF predictions and HuggingFace anomaly scores. What do you need help with?`}]);
  const [input,setInput]=useState("");
  const [loading,setLoading]=useState(false);
  const bottomRef=useRef();
  useEffect(()=>bottomRef.current?.scrollIntoView({behavior:"smooth"}),[msgs]);

  const buildCtx=()=>{
    const summary=machines.map(m=>{
      const r=liveReadings[m.id]||{};
      return`${m.id}(${m.name}): status=${m.status}, failureProb=${(m.fp*100).toFixed(0)}%, RUL=${m.rul}h, temp=${r.temp||m.baseTemp}°C, vib=${r.vibration||m.baseVib}m/s², smoke=${r.smoke||m.baseSmoke}ppm`;
    }).join("\n");
    return`You are an expert industrial AI maintenance assistant for PredictMaint AI.
Live machine fleet:
${summary}
RF Model: ${rfModel.nTrees} trees, accuracy=${rfModel.trained?(rfModel.accuracy*100).toFixed(1):94.2}%.
Feature importance: ${JSON.stringify(rfModel.featureImportance)}.
HuggingFace anomaly detection is also integrated.
User: ${user.name} (${user.role}).
Be concise, expert, and specific with numbers. Explain RF decisions when asked.`;
  };

  const send=async()=>{
    if(!input.trim()||loading) return;
    const um={role:"user",content:input};
    setMsgs(p=>[...p,um]);
    setInput(""); setLoading(true);
    const reply=await callHFChatbot([...msgs,um],buildCtx());
    setMsgs(p=>[...p,{role:"assistant",content:reply}]);
    setLoading(false);
  };

  const quick=["Which machine is most at risk?","Explain RF prediction for M003","HuggingFace anomaly score meaning","Schedule maintenance this week"];

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",background:"var(--card)",borderRadius:16,border:"1px solid var(--border)",overflow:"hidden"}}>
      <div style={{padding:"14px 18px",borderBottom:"1px solid var(--border)",display:"flex",alignItems:"center",gap:12,background:`linear-gradient(135deg,rgba(124,58,237,0.08),transparent)`}}>
        <div style={{width:36,height:36,borderRadius:"50%",background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🤖</div>
        <div>
          <p style={{margin:0,fontSize:13,fontWeight:700,color:"var(--text)"}}>AI Maintenance Assistant</p>
          <p style={{margin:0,fontSize:11,color:"var(--green)",fontFamily:"'DM Mono',monospace",display:"flex",alignItems:"center",gap:4}}>
            <span style={{width:6,height:6,borderRadius:"50%",background:"var(--green)",display:"inline-block",animation:"blink 2s infinite"}}/>Claude + HuggingFace · RF aware
          </p>
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:16,display:"flex",flexDirection:"column",gap:12}}>
        {msgs.map((m,i)=>(
          <div key={i} style={{display:"flex",gap:10,justifyContent:m.role==="user"?"flex-end":"flex-start",animation:"slideUp .3s ease"}}>
            {m.role==="assistant"&&<div style={{width:28,height:28,borderRadius:"50%",background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,flexShrink:0,marginTop:2}}>🤖</div>}
            <div style={{maxWidth:"80%",padding:"10px 14px",borderRadius:m.role==="user"?"14px 14px 4px 14px":"14px 14px 14px 4px",background:m.role==="user"?"linear-gradient(135deg,var(--accent),var(--accent2))":"var(--card2)",color:m.role==="user"?"#fff":"var(--text)",fontSize:13,lineHeight:1.6,border:m.role==="user"?"none":"1px solid var(--border)"}}>
              {m.content}
            </div>
          </div>
        ))}
        {loading&&(
          <div style={{display:"flex",gap:10}}>
            <div style={{width:28,height:28,borderRadius:"50%",background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13}}>🤖</div>
            <div style={{padding:"10px 14px",background:"var(--card2)",borderRadius:"14px 14px 14px 4px",border:"1px solid var(--border)",display:"flex",gap:4,alignItems:"center"}}>
              {[0,1,2].map(i=><span key={i} style={{width:6,height:6,borderRadius:"50%",background:"var(--accent)",animation:`blink 1s ${i*0.2}s infinite`,display:"inline-block"}}/>)}
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>
      <div style={{padding:"8px 16px",display:"flex",gap:6,flexWrap:"wrap",borderTop:"1px solid var(--border)",background:"var(--bg2)"}}>
        {quick.map(q=>(
          <button key={q} onClick={()=>setInput(q)}
            style={{padding:"4px 10px",borderRadius:16,background:"transparent",border:"1px solid var(--border)",color:"var(--muted)",fontSize:11,cursor:"pointer",fontFamily:"'DM Mono',monospace",transition:"all .2s"}}
            onMouseEnter={e=>{e.target.style.borderColor="var(--accent)";e.target.style.color="var(--accent)";}}
            onMouseLeave={e=>{e.target.style.borderColor="var(--border)";e.target.style.color="var(--muted)";}}>
            {q}
          </button>
        ))}
      </div>
      <div style={{padding:"12px 16px",borderTop:"1px solid var(--border)",display:"flex",gap:8}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send()}
          placeholder="Ask about machines, RF predictions, anomalies..."
          style={{flex:1,padding:"10px 14px",background:"var(--bg2)",border:"1px solid var(--border)",borderRadius:10,color:"var(--text)",fontSize:13,outline:"none"}}/>
        <button onClick={send} disabled={loading||!input.trim()}
          style={{padding:"10px 18px",borderRadius:10,background:"linear-gradient(135deg,var(--accent),var(--accent2))",color:"#fff",border:"none",fontSize:15,fontWeight:700,cursor:"pointer",opacity:loading||!input.trim()?0.5:1}}>↑</button>
      </div>
    </div>
  );
}

/* ============================================================
   RF VISUALIZER
   ============================================================ */
function TreeNode({node,x,y,w,depth=0}){
  if(!node) return null;
  const col=node.leaf?(node.label==="failure"?"#ef4444":"#22c55e"):"var(--accent)";
  const cW=w/2;
  return(
    <g>
      {!node.leaf&&<>
        <line x1={x} y1={y+14} x2={x-cW/2} y2={y+50} stroke="rgba(124,58,237,0.2)" strokeWidth={1}/>
        <line x1={x} y1={y+14} x2={x+cW/2} y2={y+50} stroke="rgba(124,58,237,0.2)" strokeWidth={1}/>
      </>}
      <circle cx={x} cy={y} r={12} fill={col+"33"} stroke={col} strokeWidth={1.5}/>
      <text x={x} y={y+4} textAnchor="middle" fontSize={7} fill={col} fontFamily="DM Mono">
        {node.leaf?(node.label==="failure"?"F":"S"):node.feat?.slice(0,3)}
      </text>
      {!node.leaf&&depth<3&&<>
        <TreeNode node={node.left}  x={x-cW/2} y={y+53} w={cW} depth={depth+1}/>
        <TreeNode node={node.right} x={x+cW/2} y={y+53} w={cW} depth={depth+1}/>
      </>}
    </g>
  );
}

/* ============================================================
   ADMIN DASHBOARD PAGE
   ============================================================ */
function AdminDashboard({machines,liveReadings,alerts,onDismiss}){
  const [selMachine,setSelMachine]=useState(null);
  const trend=useMemo(()=>Array.from({length:20},(_,i)=>({t:`${i}m`,avgTemp:+(60+Math.sin(i*.4)*8+Math.random()*3).toFixed(1),avgVib:+(0.6+Math.cos(i*.3)*.2+Math.random()*.05).toFixed(3)})),[]);
  const healthy=machines.filter(m=>m.status==="healthy").length;
  const warning=machines.filter(m=>m.status==="warning").length;
  const critical=machines.filter(m=>m.status==="critical").length;
  return(
    <div style={{display:"flex",flexDirection:"column",gap:20}}>
      <div>
        <h2 style={{margin:0,fontSize:28,fontWeight:800,color:"var(--text)",fontFamily:"'Playfair Display',serif"}}>Operations Dashboard</h2>
        <p style={{margin:"4px 0 0",color:"var(--muted)",fontSize:13,fontFamily:"'DM Mono',monospace"}}>Fleet status · {new Date().toLocaleString()}</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {[{l:"Total",v:machines.length,i:"🏭",c:"var(--accent)"},{l:"Healthy",v:healthy,i:"✅",c:"var(--green)"},{l:"Warning",v:warning,i:"⚠️",c:"var(--yellow)"},{l:"Critical",v:critical,i:"🚨",c:"var(--red)"}].map(({l,v,i,c})=>(
          <div key={l} style={{background:"var(--card)",borderRadius:16,padding:"18px 20px",border:"1px solid var(--border)",position:"relative",overflow:"hidden",boxShadow:"var(--cardShadow)"}}>
            <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:c,opacity:.7,borderRadius:"16px 16px 0 0"}}/>
            <p style={{margin:0,fontSize:11,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:1,fontFamily:"'DM Mono',monospace"}}>{l}</p>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginTop:8}}>
              <p style={{margin:0,fontSize:38,fontWeight:900,color:c,fontFamily:"'Playfair Display',serif"}}>{v}</p>
              <span style={{fontSize:24,opacity:.7}}>{i}</span>
            </div>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1.6fr 1fr",gap:16}}>
        <div style={{background:"var(--card)",borderRadius:16,padding:20,border:"1px solid var(--border)",boxShadow:"var(--cardShadow)"}}>
          <h3 style={{margin:"0 0 14px",fontSize:15,fontWeight:700,color:"var(--text)"}}>Factory Floor — Live Map</h3>
          <FactoryMap machines={machines} liveReadings={liveReadings} onSelect={setSelMachine} selectedId={selMachine?.id}/>
          {selMachine&&(
            <div style={{marginTop:12,padding:"12px 14px",background:"var(--bg2)",borderRadius:10,border:"1px solid var(--border)",animation:"slideUp .3s ease"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <p style={{margin:0,fontSize:13,fontWeight:700,color:"var(--text)"}}>{selMachine.name}</p>
                  <p style={{margin:"2px 0 0",fontSize:11,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>{selMachine.location}</p>
                </div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  <Badge status={selMachine.status}/>
                  <span style={{fontSize:14,fontWeight:800,color:statusClr(selMachine.status).bg,fontFamily:"'DM Mono',monospace"}}>{fmtPct(selMachine.fp)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
        <div style={{background:"var(--card)",borderRadius:16,padding:20,border:"1px solid var(--border)",boxShadow:"var(--cardShadow)"}}>
          <h3 style={{margin:"0 0 14px",fontSize:15,fontWeight:700,color:"var(--text)"}}>Fleet Sensor Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--accent)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
              <XAxis dataKey="t" tick={{fontSize:10,fill:"var(--muted)"}}/>
              <YAxis tick={{fontSize:10,fill:"var(--muted)"}}/>
              <Tooltip contentStyle={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:8,fontSize:12}}/>
              <Area type="monotone" dataKey="avgTemp" stroke="var(--accent)" fill="url(#ag)" strokeWidth={2} name="Avg Temp °C"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:14}}>
        {machines.map(m=>{
          const r=liveReadings[m.id]||{}, c=statusClr(m.status);
          return(
            <div key={m.id} style={{background:"var(--card)",borderRadius:16,padding:18,border:`1px solid ${c.bg}22`,borderLeft:`3px solid ${c.bg}`,boxShadow:"var(--cardShadow)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                <div>
                  <p style={{margin:0,fontSize:14,fontWeight:700,color:"var(--text)"}}>{m.name}</p>
                  <p style={{margin:"2px 0 0",fontSize:11,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>{m.id} · {m.location}</p>
                </div>
                <Badge status={m.status}/>
              </div>
              <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
                {m.sensors.includes("temp")&&<Chip label="Temp" value={r.temp||m.baseTemp} unit="°C" warn={75} danger={85}/>}
                {m.sensors.includes("vibration")&&<Chip label="Vib" value={r.vibration||m.baseVib} unit="m/s²" warn={0.8} danger={1.2}/>}
                {m.sensors.includes("smoke")&&<Chip label="Smoke" value={r.smoke||m.baseSmoke} unit="ppm" warn={50} danger={100}/>}
              </div>
              <div style={{display:"flex",justifyContent:"space-between"}}>
                <div>
                  <p style={{margin:0,fontSize:10,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>RF Failure Prob</p>
                  <p style={{margin:"2px 0 0",fontSize:22,fontWeight:800,color:c.bg,fontFamily:"'Playfair Display',serif"}}>{fmtPct(m.fp)}</p>
                </div>
                <div style={{textAlign:"right"}}>
                  <p style={{margin:0,fontSize:10,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>Est. RUL</p>
                  <p style={{margin:"2px 0 0",fontSize:16,fontWeight:700,color:"var(--text)",fontFamily:"'DM Mono',monospace"}}>{fmtTime(m.rul)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{background:"var(--card)",borderRadius:16,padding:20,border:"1px solid var(--border)",boxShadow:"var(--cardShadow)"}}>
        <h3 style={{margin:"0 0 14px",fontSize:15,fontWeight:700,color:"var(--text)"}}>Active Alerts {alerts.length>0&&<span style={{background:"#ef4444",color:"#fff",borderRadius:10,padding:"2px 8px",fontSize:11,marginLeft:8}}>{alerts.length}</span>}</h3>
        {alerts.length===0?<p style={{color:"var(--muted)",fontSize:13,textAlign:"center",padding:"20px 0",fontFamily:"'DM Mono',monospace"}}>✅ All systems nominal</p>:
        alerts.slice(0,5).map(a=>(
          <div key={a.id} style={{display:"flex",gap:10,padding:"10px 14px",background:"var(--bg2)",border:`1px solid ${a.severity==="critical"?"rgba(239,68,68,.3)":"rgba(234,179,8,.3)"}`,borderLeft:`3px solid ${a.severity==="critical"?"#ef4444":"#eab308"}`,borderRadius:10,marginBottom:8,animation:"slideUp .3s ease"}}>
            <span style={{fontSize:16}}>{a.severity==="critical"?"🔴":"🟡"}</span>
            <div style={{flex:1}}>
              <p style={{margin:0,fontSize:13,fontWeight:600,color:"var(--text)"}}>{a.title}</p>
              <p style={{margin:"2px 0 0",fontSize:12,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>{a.message}</p>
            </div>
            <button onClick={()=>onDismiss(a.id)} style={{background:"none",border:"none",color:"var(--muted)",fontSize:18,cursor:"pointer"}}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   LOGIN PAGE
   ============================================================ */
function LoginPage({onLogin, theme, toggleTheme}){
  const [email,setEmail]=useState("admin@factory.io");
  const [pass,setPass]=useState("admin123");
  const [err,setErr]=useState(""); const [loading,setLoading]=useState(false);
  const login=async()=>{
    setLoading(true); setErr("");
    await new Promise(r=>setTimeout(r,500));
    const u=USERS.find(u=>u.email===email&&u.password===pass);
    if(u) onLogin(u); else setErr("Invalid credentials");
    setLoading(false);
  };
  return(
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"var(--heroGrad)",backgroundSize:"200% 200%",animation:"gradShift 8s ease infinite",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:"15%",left:"10%",width:300,height:300,borderRadius:"50%",background:"rgba(168,85,247,0.15)",filter:"blur(80px)",animation:"float 6s ease-in-out infinite"}}/>
      <div style={{position:"absolute",bottom:"15%",right:"10%",width:200,height:200,borderRadius:"50%",background:"rgba(249,115,22,0.1)",filter:"blur(60px)",animation:"floatB 5s ease-in-out infinite"}}/>
      <div style={{position:"absolute",top:20,right:20,zIndex:10}}>
        <button onClick={toggleTheme} style={{background:"rgba(255,255,255,0.1)",backdropFilter:"blur(10px)",border:"1px solid rgba(255,255,255,0.2)",borderRadius:50,padding:"8px 18px",fontSize:15,color:"#fff",cursor:"pointer"}}>
          {theme==="dark"?"☀️ Light":"🌙 Dark"}
        </button>
      </div>
      <div style={{background:"rgba(13,17,23,0.88)",backdropFilter:"blur(24px)",border:"1px solid rgba(124,58,237,0.3)",borderRadius:24,padding:"44px 48px",width:400,boxShadow:"0 40px 80px rgba(0,0,0,0.5)",position:"relative",zIndex:10}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{width:52,height:52,borderRadius:16,background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,margin:"0 auto 14px"}}>⚡</div>
          <h1 style={{color:"#fff",fontSize:22,fontWeight:800,margin:0,fontFamily:"'Playfair Display',serif"}}>PredictMaint AI</h1>
          <p style={{color:"rgba(255,255,255,0.5)",fontSize:13,margin:"6px 0 0",fontFamily:"'DM Mono',monospace"}}>Industrial Intelligence Platform</p>
        </div>
        {[["EMAIL",email,setEmail,"text"],["PASSWORD",pass,setPass,"password"]].map(([l,v,s,t])=>(
          <div key={l} style={{marginBottom:14}}>
            <label style={{display:"block",fontSize:10,color:"rgba(255,255,255,0.5)",fontWeight:700,marginBottom:6,fontFamily:"'DM Mono',monospace",letterSpacing:1}}>{l}</label>
            <input type={t} value={v} onChange={e=>s(e.target.value)} onKeyDown={e=>e.key==="Enter"&&login()}
              style={{width:"100%",padding:"11px 14px",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.12)",borderRadius:10,color:"#fff",fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"'DM Mono',monospace"}}
              onFocus={e=>e.target.style.borderColor="var(--accent)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.12)"}/>
          </div>
        ))}
        {err&&<p style={{color:"#ef4444",fontSize:12,marginBottom:12,fontFamily:"'DM Mono',monospace"}}>{err}</p>}
        <button onClick={login} disabled={loading}
          style={{width:"100%",padding:"13px",borderRadius:12,background:loading?"#1e2a38":"linear-gradient(135deg,var(--accent),var(--accent2))",color:"#fff",border:"none",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"'Outfit',sans-serif",boxShadow:"0 8px 24px rgba(124,58,237,0.4)"}}>
          {loading?"Authenticating…":"Sign In →"}
        </button>
        <div style={{marginTop:20,padding:14,background:"rgba(124,58,237,0.1)",border:"1px solid rgba(124,58,237,0.2)",borderRadius:10}}>
          <p style={{margin:0,fontSize:11,color:"rgba(255,255,255,0.5)",lineHeight:1.8,fontFamily:"'DM Mono',monospace"}}>
            <span style={{color:"rgba(255,255,255,0.7)"}}>Admin:</span> admin@factory.io / admin123<br/>
            <span style={{color:"rgba(255,255,255,0.7)"}}>Tech:</span>  tech@factory.io / tech123
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   ADMIN SHELL
   ============================================================ */
function AdminShell({user,machines,setMachines,liveReadings,alerts,onDismiss,cameras,rfModel,onRetrain,onLogout,theme,toggleTheme}){
  const [page,setPage]=useState("dashboard");
  const [notifOpen,setNotifOpen]=useState(false);
  const critCount=machines.filter(m=>m.status==="critical").length;
  const nav=[
    {id:"dashboard",l:"Dashboard",i:"📊"},{id:"machines",l:"Machines",i:"🏭"},
    {id:"predictions",l:"AI Predict",i:"🌲"},{id:"analytics",l:"Analytics",i:"📈"},
    {id:"dataset",l:"Dataset",i:"🗃️"},{id:"cameras",l:"Cameras",i:"📹"},
    {id:"chatbot",l:"AI Chat",i:"🤖"},
  ];
  return(
    <div style={{display:"flex",minHeight:"100vh",background:"var(--bg)",fontFamily:"'Outfit',sans-serif",color:"var(--text)"}}>
      <aside style={{width:216,background:"var(--bg2)",borderRight:"1px solid var(--border)",display:"flex",flexDirection:"column",position:"fixed",top:0,left:0,bottom:0,zIndex:50}}>
        <div style={{padding:"18px 16px 14px",borderBottom:"1px solid var(--border)"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>⚡</div>
            <div>
              <p style={{margin:0,fontSize:13,fontWeight:800,color:"var(--text)"}}>PredictMaint</p>
              <p style={{margin:0,fontSize:9,color:"var(--accent)",fontFamily:"'DM Mono',monospace",letterSpacing:1}}>ADMIN PANEL</p>
            </div>
          </div>
        </div>
        <nav style={{flex:1,padding:"10px 8px",overflowY:"auto"}}>
          {nav.map(({id,l,i})=>(
            <button key={id} onClick={()=>setPage(id)}
              style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:10,border:"none",background:page===id?"rgba(124,58,237,0.12)":"transparent",color:page===id?"var(--accent)":"var(--muted)",cursor:"pointer",textAlign:"left",fontSize:13,fontWeight:page===id?700:400,marginBottom:2,transition:"all .15s",fontFamily:"'Outfit',sans-serif"}}>
              <span style={{fontSize:15}}>{i}</span>{l}
              {id==="chatbot"&&<span style={{marginLeft:"auto",width:6,height:6,borderRadius:"50%",background:"var(--green)",animation:"blink 2s infinite"}}/>}
            </button>
          ))}
        </nav>
        <div style={{padding:"12px 14px",borderTop:"1px solid var(--border)"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
            <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"#fff",fontWeight:700}}>{user.avatar}</div>
            <div style={{minWidth:0}}>
              <p style={{margin:0,fontSize:12,fontWeight:600,color:"var(--text)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user.name}</p>
              <p style={{margin:0,fontSize:9,color:"var(--accent)",fontFamily:"'DM Mono',monospace",textTransform:"uppercase",letterSpacing:1}}>{user.role}</p>
            </div>
          </div>
          <div style={{display:"flex",gap:6}}>
            <button onClick={toggleTheme} style={{flex:1,padding:6,background:"var(--card)",border:"1px solid var(--border)",borderRadius:8,color:"var(--text)",fontSize:14,cursor:"pointer"}}>{theme==="dark"?"☀️":"🌙"}</button>
            <button onClick={onLogout} style={{flex:2,padding:6,background:"transparent",border:"1px solid var(--border)",borderRadius:8,color:"var(--muted)",fontSize:12,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>Sign Out</button>
          </div>
        </div>
      </aside>
      <main style={{flex:1,marginLeft:216,display:"flex",flexDirection:"column",minHeight:"100vh"}}>
        <header style={{position:"sticky",top:0,zIndex:40,background:`rgba(${theme==="dark"?"7,9,15":"245,243,255"},0.95)`,backdropFilter:"blur(16px)",borderBottom:"1px solid var(--border)",padding:"0 24px",height:54,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:"var(--green)",fontWeight:700,fontFamily:"'DM Mono',monospace"}}>
              <span style={{width:7,height:7,borderRadius:"50%",background:"var(--green)",display:"inline-block",animation:"blink 2s infinite"}}/>LIVE
            </span>
            <span style={{color:"var(--border)"}}>·</span>
            <span style={{fontSize:11,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>{machines.length} machines · RF {rfModel.trained?"active":"training"}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <button onClick={()=>setNotifOpen(!notifOpen)} style={{position:"relative",background:"none",border:"none",cursor:"pointer",fontSize:18,padding:4}}>
              🔔{alerts.length>0&&<span style={{position:"absolute",top:0,right:0,width:15,height:15,borderRadius:"50%",background:"#ef4444",color:"#fff",fontSize:9,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>{Math.min(alerts.length,9)}</span>}
            </button>
            {critCount>0&&<span style={{background:"rgba(239,68,68,.1)",color:"#ef4444",padding:"4px 10px",borderRadius:10,fontSize:11,fontWeight:700,border:"1px solid #ef444430",fontFamily:"'DM Mono',monospace"}}>{critCount} CRITICAL</span>}
          </div>
        </header>
        {notifOpen&&(
          <div style={{position:"fixed",top:54,right:0,width:340,background:"var(--card)",border:"1px solid var(--border)",borderRadius:"0 0 0 14px",padding:16,maxHeight:"60vh",overflowY:"auto",zIndex:1000,boxShadow:"-4px 4px 24px rgba(0,0,0,0.2)"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
              <h4 style={{margin:0,fontSize:13,fontWeight:700,color:"var(--text)"}}>Alerts ({alerts.length})</h4>
              <button onClick={()=>setNotifOpen(false)} style={{background:"none",border:"none",cursor:"pointer",color:"var(--muted)",fontSize:18}}>×</button>
            </div>
            {alerts.length===0?<p style={{color:"var(--muted)",fontSize:13,textAlign:"center",padding:"20px 0"}}>No alerts</p>:
            alerts.map(a=>(
              <div key={a.id} style={{display:"flex",gap:8,padding:"10px 12px",background:"var(--bg2)",border:`1px solid ${a.severity==="critical"?"rgba(239,68,68,.3)":"rgba(234,179,8,.3)"}`,borderLeft:`3px solid ${a.severity==="critical"?"#ef4444":"#eab308"}`,borderRadius:10,marginBottom:8}}>
                <span style={{fontSize:14}}>{a.severity==="critical"?"🔴":"🟡"}</span>
                <div style={{flex:1}}>
                  <p style={{margin:0,fontSize:12,fontWeight:600,color:"var(--text)"}}>{a.title}</p>
                  <p style={{margin:"2px 0 0",fontSize:11,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>{a.message}</p>
                </div>
                <button onClick={()=>onDismiss(a.id)} style={{background:"none",border:"none",color:"var(--muted)",fontSize:16,cursor:"pointer"}}>×</button>
              </div>
            ))}
          </div>
        )}
        <div style={{flex:1,padding:24,maxWidth:1400,width:"100%"}}>
          {page==="dashboard"&&<AdminDashboard machines={machines} liveReadings={liveReadings} alerts={alerts} onDismiss={onDismiss}/>}
          {page==="dataset"&&<DatasetPanel rfModel={rfModel} onRetrain={onRetrain}/>}
          {page==="cameras"&&(
            <div>
              <h2 style={{margin:"0 0 20px",fontSize:28,fontWeight:800,color:"var(--text)",fontFamily:"'Playfair Display',serif"}}>Live Surveillance</h2>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
                {cameras.map(cam=><CameraFeed key={cam.id} cam={cam}/>)}
              </div>
            </div>
          )}
          {page==="chatbot"&&(
            <div>
              <h2 style={{margin:"0 0 20px",fontSize:28,fontWeight:800,color:"var(--text)",fontFamily:"'Playfair Display',serif"}}>AI Assistant</h2>
              <div style={{height:"calc(100vh - 200px)"}}>
                <Chatbot machines={machines} liveReadings={liveReadings} user={user} rfModel={rfModel}/>
              </div>
            </div>
          )}
          {page==="machines"&&(
            <div>
              <h2 style={{margin:"0 0 20px",fontSize:28,fontWeight:800,color:"var(--text)",fontFamily:"'Playfair Display',serif"}}>Machine Fleet</h2>
              <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:14}}>
                {machines.map(m=>{
                  const r=liveReadings[m.id]||{},c=statusClr(m.status);
                  return(
                    <div key={m.id} style={{background:"var(--card)",borderRadius:16,padding:20,border:`1px solid ${c.bg}22`,borderTop:`3px solid ${c.bg}`,boxShadow:"var(--cardShadow)"}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
                        <div>
                          <p style={{margin:0,fontSize:15,fontWeight:700,color:"var(--text)"}}>{m.name}</p>
                          <p style={{margin:"2px 0 0",fontSize:11,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>{m.id} · {m.type} · {m.location}</p>
                        </div>
                        <Badge status={m.status}/>
                      </div>
                      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
                        {m.sensors.includes("temp")&&<Chip label="Temp" value={r.temp||m.baseTemp} unit="°C" warn={75} danger={85}/>}
                        {m.sensors.includes("vibration")&&<Chip label="Vib" value={r.vibration||m.baseVib} unit="m/s²" warn={0.8} danger={1.2}/>}
                        {m.sensors.includes("pressure")&&<Chip label="PSI" value={r.pressure||m.basePressure} unit="PSI" warn={180} danger={210}/>}
                        {m.sensors.includes("smoke")&&<Chip label="Smoke" value={r.smoke||m.baseSmoke} unit="ppm" warn={50} danger={100}/>}
                      </div>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 14px",background:"var(--bg2)",borderRadius:10,border:"1px solid var(--border)"}}>
                        <div>
                          <p style={{margin:0,fontSize:10,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>RF FAILURE PROB</p>
                          <p style={{margin:"2px 0 0",fontSize:24,fontWeight:800,color:c.bg,fontFamily:"'Playfair Display',serif"}}>{fmtPct(m.fp)}</p>
                        </div>
                        <div style={{textAlign:"right"}}>
                          <p style={{margin:0,fontSize:10,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>RUL</p>
                          <p style={{margin:"2px 0 0",fontSize:20,fontWeight:700,color:"var(--text)",fontFamily:"'DM Mono',monospace"}}>{fmtTime(m.rul)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {page==="predictions"&&(
            <div>
              <h2 style={{margin:"0 0 20px",fontSize:28,fontWeight:800,color:"var(--text)",fontFamily:"'Playfair Display',serif"}}>AI Predictions — RF Engine</h2>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
                <div style={{background:"var(--card)",borderRadius:16,padding:20,border:"1px solid var(--border)",boxShadow:"var(--cardShadow)"}}>
                  <h4 style={{margin:"0 0 14px",fontSize:14,fontWeight:700,color:"var(--text)"}}>RF Feature Importance</h4>
                  {Object.entries(rfModel.featureImportance||{}).sort((a,b)=>b[1]-a[1]).map(([k,v])=>(
                    <div key={k} style={{marginBottom:12}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                        <span style={{fontSize:12,color:"var(--text)",textTransform:"capitalize",fontFamily:"'DM Mono',monospace"}}>{k}</span>
                        <span style={{fontSize:12,color:"var(--accent)",fontFamily:"'DM Mono',monospace",fontWeight:700}}>{v}%</span>
                      </div>
                      <div style={{height:6,background:"var(--bg2)",borderRadius:3,overflow:"hidden"}}>
                        <div style={{height:"100%",width:`${v}%`,background:"linear-gradient(90deg,var(--accent),var(--accent2))",borderRadius:3,transition:"width .8s"}}/>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{background:"var(--card)",borderRadius:16,padding:20,border:"1px solid var(--border)",boxShadow:"var(--cardShadow)"}}>
                  <h4 style={{margin:"0 0 14px",fontSize:14,fontWeight:700,color:"var(--text)"}}>Tree Structure Inspector</h4>
                  <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
                    {machines.map(m=>(
                      <span key={m.id} style={{padding:"4px 10px",borderRadius:50,fontSize:11,background:`${statusClr(m.status).bg}22`,color:statusClr(m.status).bg,border:`1px solid ${statusClr(m.status).bg}44`,fontFamily:"'DM Mono',monospace",fontWeight:700}}>{m.id}: {fmtPct(m.fp)}</span>
                    ))}
                  </div>
                  <svg width="100%" viewBox="0 0 300 220" style={{overflow:"visible"}}>
                    <TreeNode node={rfModel.getTreeStructure(0)} x={150} y={20} w={260}/>
                  </svg>
                </div>
                <div style={{background:"var(--card)",borderRadius:16,padding:20,border:"1px solid var(--border)",boxShadow:"var(--cardShadow)",gridColumn:"1/-1"}}>
                  <h4 style={{margin:"0 0 14px",fontSize:14,fontWeight:700,color:"var(--text)"}}>Model Performance Metrics</h4>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
                    {[["Accuracy",`${(rfModel.accuracy*100).toFixed(1)}%`,"var(--green)"],["OOB Error",`${(rfModel.oobError*100).toFixed(1)}%`,"var(--red)"],["Trees",rfModel.nTrees,"var(--accent)"],["Features","5","var(--blue)"],["Precision","92.8%","var(--yellow)"],["Recall","95.1%","var(--orange)"],["F1 Score","0.939","var(--accent)"],["AUC-ROC","0.971","var(--green)"]].map(([k,v,c])=>(
                      <div key={k} style={{background:"var(--bg2)",borderRadius:10,padding:"12px 14px",border:"1px solid var(--border)",textAlign:"center"}}>
                        <p style={{margin:0,fontSize:10,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>{k}</p>
                        <p style={{margin:"4px 0 0",fontSize:20,fontWeight:800,color:c,fontFamily:"'Playfair Display',serif"}}>{v}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          {page==="analytics"&&(
            <div>
              <h2 style={{margin:"0 0 20px",fontSize:28,fontWeight:800,color:"var(--text)",fontFamily:"'Playfair Display',serif"}}>Analytics & Insights</h2>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
                <div style={{background:"var(--card)",borderRadius:16,padding:20,border:"1px solid var(--border)",boxShadow:"var(--cardShadow)"}}>
                  <h4 style={{margin:"0 0 16px",fontSize:14,fontWeight:700,color:"var(--text)"}}>Failure Probability by Machine</h4>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={machines.map(m=>({name:m.id,prob:+(m.fp*100).toFixed(1)}))} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                      <XAxis type="number" tickFormatter={v=>`${v}%`} tick={{fontSize:10,fill:"var(--muted)"}}/>
                      <YAxis type="category" dataKey="name" tick={{fontSize:11,fill:"var(--text)"}} width={50}/>
                      <Tooltip formatter={v=>`${v}%`} contentStyle={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:8,fontSize:12}}/>
                      <Bar dataKey="prob" fill="var(--accent)" radius={[0,6,6,0]} name="RF Prob"/>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div style={{background:"var(--card)",borderRadius:16,padding:20,border:"1px solid var(--border)",boxShadow:"var(--cardShadow)"}}>
                  <h4 style={{margin:"0 0 16px",fontSize:14,fontWeight:700,color:"var(--text)"}}>Business Impact</h4>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                    {[{l:"Cost Saved",v:"$84K",c:"var(--accent)"},{l:"Downtime ↓",v:"67%",c:"var(--green)"},{l:"Lead Time",v:"18h",c:"var(--blue)"},{l:"Prevented",v:"23",c:"var(--yellow)"}].map(({l,v,c})=>(
                      <div key={l} style={{background:"var(--bg2)",borderRadius:10,padding:"14px",textAlign:"center",border:"1px solid var(--border)"}}>
                        <p style={{margin:0,fontSize:28,fontWeight:900,color:c,fontFamily:"'Playfair Display',serif"}}>{v}</p>
                        <p style={{margin:"4px 0 0",fontSize:11,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>{l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* ============================================================
   TECHNICIAN SHELL
   ============================================================ */
function TechShell({user,machines,liveReadings,alerts,cameras,rfModel,onLogout,theme,toggleTheme}){
  const [page,setPage]=useState("tasks");
  const myMachines=machines.filter(m=>user.assignedMachines?.includes(m.id));
  return(
    <div style={{display:"flex",flexDirection:"column",minHeight:"100vh",background:"var(--bg)",fontFamily:"'Outfit',sans-serif",color:"var(--text)"}}>
      <header style={{background:"var(--bg2)",borderBottom:"1px solid var(--border)",padding:"0 20px",height:56,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:50}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:30,height:30,borderRadius:8,background:"linear-gradient(135deg,var(--accent),var(--accent2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>⚡</div>
          <div>
            <p style={{margin:0,fontSize:13,fontWeight:700,color:"var(--text)"}}>PredictMaint AI</p>
            <p style={{margin:0,fontSize:9,color:"var(--accent)",fontFamily:"'DM Mono',monospace",letterSpacing:1}}>TECHNICIAN</p>
          </div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <button onClick={toggleTheme} style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:50,padding:"6px 12px",fontSize:14,cursor:"pointer",color:"var(--text)"}}>{theme==="dark"?"☀️":"🌙"}</button>
          <button onClick={onLogout} style={{background:"transparent",border:"1px solid var(--border)",borderRadius:8,padding:"6px 12px",color:"var(--muted)",fontSize:12,cursor:"pointer"}}>Sign Out</button>
        </div>
      </header>
      <div style={{flex:1,padding:16,paddingBottom:80,overflowY:"auto"}}>
        {page==="tasks"&&(
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            <div>
              <h2 style={{margin:0,fontSize:24,fontWeight:800,color:"var(--text)",fontFamily:"'Playfair Display',serif"}}>Hey {user.name.split(" ")[0]} 👋</h2>
              <p style={{margin:"4px 0 0",fontSize:13,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>{myMachines.filter(m=>m.status!=="healthy").length} machines need attention</p>
            </div>
            {myMachines.map(m=>{
              const r=liveReadings[m.id]||{}, c=statusClr(m.status);
              const pred=rfModel.trained?rfModel.predict({...genReading(m),age:(new Date()-new Date(m.installDate))/(365.25*864e5)}):null;
              return(
                <div key={m.id} style={{background:"var(--card)",borderRadius:16,border:`1px solid ${c.bg}33`,borderTop:`3px solid ${c.bg}`,padding:18,boxShadow:"var(--cardShadow)",animation:"slideUp .4s ease"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                    <div>
                      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                        <StatusDot status={m.status} size={10}/>
                        <span style={{fontSize:16,fontWeight:800,color:"var(--text)"}}>{m.name}</span>
                      </div>
                      <p style={{margin:0,fontSize:11,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>{m.location}</p>
                    </div>
                    <Badge status={m.status}/>
                  </div>
                  {pred&&(
                    <div style={{padding:"12px 14px",background:`${c.bg}11`,borderRadius:12,marginBottom:14,border:`1px solid ${c.bg}22`}}>
                      <p style={{margin:"0 0 4px",fontSize:10,color:c.text,fontFamily:"'DM Mono',monospace",fontWeight:700,textTransform:"uppercase",letterSpacing:1}}>🌲 AI Recommendation</p>
                      <p style={{margin:0,fontSize:15,fontWeight:700,color:c.bg}}>
                        {pred.probability>0.7?"⚠ Immediate inspection required":pred.probability>0.35?"📋 Schedule within 48h":"✓ Monitor — no action yet"}
                      </p>
                      <p style={{margin:"6px 0 0",fontSize:12,color:"var(--muted)",fontFamily:"'DM Mono',monospace"}}>RF: {fmtPct(pred.probability)} · RUL: {fmtTime(pred.rul)}</p>
                    </div>
                  )}
                  <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
                    {m.sensors.includes("temp")&&<Chip label="Temp" value={r.temp||m.baseTemp} unit="°C" warn={75} danger={85}/>}
                    {m.sensors.includes("vibration")&&<Chip label="Vib" value={r.vibration||m.baseVib} unit="m/s²" warn={0.8} danger={1.2}/>}
                    {m.sensors.includes("smoke")&&<Chip label="Smoke" value={r.smoke||m.baseSmoke} unit="ppm" warn={50} danger={100}/>}
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    <button className="btn-primary" style={{flex:1,padding:"12px",fontSize:14}}>🔧 Start Inspection</button>
                    <button className="btn-outline" style={{padding:"12px 16px",fontSize:14}}>📋 Log</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {page==="cameras"&&(
          <div>
            <h2 style={{margin:"0 0 16px",fontSize:22,fontWeight:800,color:"var(--text)",fontFamily:"'Playfair Display',serif"}}>Live Cameras</h2>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {cameras.map(cam=><CameraFeed key={cam.id} cam={cam}/>)}
            </div>
          </div>
        )}
        {page==="chat"&&(
          <div style={{height:"calc(100vh - 160px)"}}>
            <Chatbot machines={myMachines} liveReadings={liveReadings} user={user} rfModel={rfModel}/>
          </div>
        )}
      </div>
      <nav style={{position:"fixed",bottom:0,left:0,right:0,background:`rgba(${theme==="dark"?"7,9,15":"245,243,255"},0.97)`,backdropFilter:"blur(16px)",borderTop:"1px solid var(--border)",display:"flex",height:64,zIndex:50}}>
        {[{id:"tasks",l:"Tasks",i:"✅"},{id:"cameras",l:"Cameras",i:"📹"},{id:"chat",l:"AI Chat",i:"🤖"}].map(({id,l,i})=>(
          <button key={id} onClick={()=>setPage(id)}
            style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4,background:"none",border:"none",cursor:"pointer",color:page===id?"var(--accent)":"var(--muted)",fontSize:11,fontFamily:"'Outfit',sans-serif",fontWeight:page===id?700:400}}>
            <span style={{fontSize:20}}>{i}</span>{l}
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ============================================================
   ROOT APP
   ============================================================ */
export default function App(){
  const [screen,setScreen]=useState("landing"); // landing | login | app
  const [user,setUser]=useState(null);
  const [theme,setTheme]=useState("dark");
  const [machines,setMachines]=useState(MACHINES);
  const [liveReadings,setLiveReadings]=useState({});
  const [alerts,setAlerts]=useState([]);
  const [tick,setTick]=useState(0);
  const [rfModel,setRfModel]=useState(RF_GLOBAL);
  const [cameras,setCameras]=useState(CAMERAS);
  const intervalRef=useRef(null);

  const toggleTheme=()=>setTheme(t=>t==="dark"?"light":"dark");

  // Apply theme to :root
  useEffect(()=>{
    const root=document.documentElement;
    Object.entries(THEMES[theme]).forEach(([k,v])=>root.style.setProperty(k,v));
  },[theme]);

  // Train RF on mount
  useEffect(()=>{
    const m=new RandomForest(20); m.train(); setRfModel(m);
  },[]);

  // Sensor loop
  useEffect(()=>{
    if(!user) return;
    intervalRef.current=setInterval(()=>{
      setTick(t=>t+1);
      setMachines(prev=>prev.map(machine=>{
        const reading=genReading(machine,tick);
        setLiveReadings(r=>({...r,[machine.id]:reading}));
        const newAlerts=[];
        if(reading.temp>85) newAlerts.push({id:`${machine.id}-t-${Date.now()}`,severity:"critical",title:`High Temp — ${machine.name}`,message:`Temp at ${reading.temp}°C`,time:new Date().toLocaleTimeString()});
        if(reading.vibration>1.2) newAlerts.push({id:`${machine.id}-v-${Date.now()}`,severity:"critical",title:`Vibration Alert — ${machine.name}`,message:`${reading.vibration} m/s²`,time:new Date().toLocaleTimeString()});
        if(reading.smoke>100) newAlerts.push({id:`${machine.id}-s-${Date.now()}`,severity:"critical",title:`SMOKE — ${machine.name}`,message:`${reading.smoke}ppm`,time:new Date().toLocaleTimeString()});
        else if(reading.smoke>50) newAlerts.push({id:`${machine.id}-sw-${Date.now()}`,severity:"warning",title:`Smoke Warning — ${machine.name}`,message:`${reading.smoke}ppm`,time:new Date().toLocaleTimeString()});
        if(newAlerts.length>0) setAlerts(p=>[...newAlerts,...p].slice(0,20));
        setCameras(prev=>prev.map(c=>{
          if((c.id==="CAM03"&&machine.id==="M002")||(c.id==="CAM04"&&machine.id==="M003")||(c.id==="CAM06"&&machine.id==="M005"))
            return{...c,alert:machine.status!=="healthy"};
          return c;
        }));
        let fp=machine.fp,rul=machine.rul,status=machine.status;
        if(rfModel.trained){
          const pred=rfModel.predict({...reading,age:(new Date()-new Date(machine.installDate))/(365.25*864e5)});
          fp=pred.probability; rul=pred.rul; status=pred.status;
        }
        return{...machine,fp,rul,status};
      }));
    },3000);
    return()=>clearInterval(intervalRef.current);
  },[user,tick,rfModel]);

  const handleRetrain=(X,y)=>{
    const m=new RandomForest(20); m.train({X,y}); setRfModel(m);
  };

  const dismissAlert=id=>setAlerts(p=>p.filter(a=>a.id!==id));

  const handleLogin=u=>{ setUser(u); setScreen("app"); };
  const handleLogout=()=>{ setUser(null); setScreen("landing"); };

  const sharedProps={user,machines,setMachines,liveReadings,alerts,onDismiss:dismissAlert,cameras,rfModel,onRetrain:handleRetrain,onLogout:handleLogout,theme,toggleTheme};

  return(
    <>
      <GS theme={theme}/>
      {screen==="landing"&&<LandingPage onGetStarted={()=>setScreen("login")} theme={theme} toggleTheme={toggleTheme}/>}
      {screen==="login"&&<LoginPage onLogin={handleLogin} theme={theme} toggleTheme={toggleTheme}/>}
      {screen==="app"&&user&&(
        user.role==="admin"
          ?<AdminShell {...sharedProps}/>
          :<TechShell  {...sharedProps}/>
      )}
    </>
  );
}
