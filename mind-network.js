"use strict";
const modules = [
  [
    "knowledge",
    "产品知识",
    -0.59,
    -0.4,
    0.1,
    [
      [
        "raw",
        "原始文件",
        -0.86,
        -0.78,
        "批量收录原件",
        "识别适用型号"
      ],
      [
        "ev",
        "资料与页码索引",
        -0.15,
        -0.83,
        "定位参数表和图纸",
        "记录文件版本"
      ],
      [
        "card",
        "型号卡片",
        -0.9,
        0.03,
        "拆分订货后缀",
        "绑定参数出处"
      ]
    ]
  ],
  [
    "selection",
    "选型与替换",
    0.5,
    -0.24,
    -0.16,
    [
      [
        "req",
        "客户需求",
        0.76,
        -0.79,
        "识别替换目标",
        "确认现场条件"
      ],
      [
        "select",
        "候选选型",
        0.03,
        -0.12,
        "过滤硬约束",
        "比较候选差异"
      ],
      [
        "result",
        "替换结论",
        0.91,
        0.12,
        "标注证据等级",
        "列出待核项"
      ]
    ]
  ],
  [
    "feedback",
    "交付与验证",
    0,
    0.54,
    0.2,
    [
      [
        "pack",
        "资料交付",
        0.54,
        0.78,
        "按型号配套资料",
        "回报缺项和发送结果"
      ],
      [
        "field",
        "现场验证",
        -0.29,
        0.85,
        "记录试用结果",
        "复核安装差异"
      ],
      [
        "history",
        "历史案例",
        -0.77,
        0.57,
        "检索相似工况",
        "登记已核结果"
      ]
    ]
  ]
];
const links = [
  [
    "req",
    "history",
    "按原型号查案例"
  ],
  [
    "req",
    "pack",
    "点名资料直接查找"
  ],
  [
    "req",
    "card",
    "识别完整订货号"
  ],
  [
    "req",
    "select",
    "用现场条件筛选"
  ],
  [
    "history",
    "select",
    "命中带入候选，未命中独立选型"
  ],
  [
    "card",
    "select",
    "提供两侧参数"
  ],
  [
    "ev",
    "card",
    "逐项绑定出处"
  ],
  [
    "raw",
    "ev",
    "自动提取并定位"
  ],
  [
    "ev",
    "pack",
    "按型号和类别配文件"
  ],
  [
    "select",
    "result",
    "保留匹配、排除和缺口"
  ],
  [
    "result",
    "field",
    "提交待核项"
  ],
  [
    "field",
    "select",
    "实测不符，重筛"
  ],
  [
    "field",
    "history",
    "复核后登记适用工况"
  ],
  [
    "result",
    "pack",
    "按选中的完整型号交付"
  ]
];
const names = ["","一级模块","二级功能","三级任务"];
const colors = ["","#ffca89","#8ce1e8","#c6afea"];
const nodes = new Map();
function add(id,label,level,x,y,z,parent=null){
  nodes.set(id,{id,label,level,x,y,z,parent});
}
for(const [group,title,gx,gy,gz,features] of modules){
  add(group,title,1,gx,gy,gz);
  for(const [i,[id,name,x,y,...tasks]] of features.entries()){
    add(id,name,2,x,y,gz+(i-1)*.23,group);
    tasks.forEach((task,j)=>{
      // Fan tasks out beside their function, with different depths when rotated.
      const direction=x>0.6?-1:x<-.6?1:(i%2===0?1:-1);
      add(id+"-"+j,task,3,x+direction*(.11+j*.07),y+.135*(j===0?-1:1),gz+(j===0?.42:-.34),id);
    });
  }
}
const el=id=>document.getElementById(id);
const canvas=document.querySelector("canvas"),ctx=canvas.getContext("2d");
const select=el("node"),depthSelect=el("depth");
let yaw=0,pitch=0,zoom=1,depth=2,selected="select",hits=[],drag=null,frame=0;
for(const n of nodes.values()) select.add(new Option(names[n.level]+" · "+n.label,n.id));
function choose(id){
  const n=nodes.get(id);selected=id;select.value=id;
  if(n.level>depth){depth=n.level;depthSelect.value=String(depth)}
  const family=[];for(let p=n;p;p=nodes.get(p.parent))family.unshift(p.label);
  el("crumb").textContent=names[n.level]+(family.length>1?" · "+family.slice(0,-1).join(" / "):"");
  el("name").textContent=n.label;
  const panel=el("details");panel.replaceChildren();
  function heading(text){const h=document.createElement("h3");h.textContent=text;panel.append(h)}
  function row(id,title,description){const b=document.createElement("button");b.textContent=title;b.onclick=()=>choose(id);if(description){const s=document.createElement("small");s.textContent=description;b.append(s)}panel.append(b)}
  if(n.parent){heading("上一级");row(n.parent,nodes.get(n.parent).label)}
  const children=[...nodes.values()].filter(x=>x.parent===id);
  if(children.length){heading(n.level===1?"所属功能":"具体任务");children.forEach(c=>row(c.id,c.label))}
  if(n.level===2){heading("业务关系");for(const [a,b,why] of links.filter(([a,b])=>a===id||b===id)){row(a===id?b:a,nodes.get(a).label+" → "+nodes.get(b).label,why)}}
  invalidate();
}
function invalidate(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
function draw(){
  const W=canvas.clientWidth,H=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(W*ratio)||canvas.height!==Math.round(H*ratio)){canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);
  for(let i=1;i<=120;i++){ctx.fillStyle=i%7?"#364857":"#67849b";ctx.fillRect((i*.618034%1)*W,(i*i*.03981%1)*H,1,1)}
  const pos=new Map(),sx=Math.min(W*.425,H*.83)*zoom,sy=Math.min(H*.47,W*.40)*zoom;
  for(const n of nodes.values()){
    const x=n.x*Math.cos(yaw)+n.z*Math.sin(yaw),z=n.z*Math.cos(yaw)-n.x*Math.sin(yaw);
    const y=n.y*Math.cos(pitch)-z*Math.sin(pitch),zz=n.y*Math.sin(pitch)+z*Math.cos(pitch),k=3.5/(3.5-zz*.35);
    pos.set(n.id,{x:W/2+x*sx*k,y:H/2+y*sy*k,z:zz})
  }
  function line(a,b,color,width,arrow,dashed){
    const p=pos.get(a),q=pos.get(b);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dashed?[4,5]:[]);ctx.stroke();ctx.setLineDash([]);
    if(arrow){const d=Math.atan2(q.y-p.y,q.x-p.x);ctx.save();ctx.translate(p.x+(q.x-p.x)*.62,p.y+(q.y-p.y)*.62);ctx.rotate(d);ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-4,-3);ctx.lineTo(-4,3);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.restore()}
  }
  const visible=[...nodes.values()].filter(n=>n.level<=depth);
  const focus=nodes.get(selected);
  const active=new Set([selected]);if(focus.parent)active.add(focus.parent);
  for(const n of visible){if(!n.parent)continue;const on=n.id===selected||n.parent===selected;if(on)active.add(n.id);line(n.parent,n.id,on?"#96a0c0":"#455369",on?1.5:1,false,false)}
  if(depth>=2)for(const [a,b] of links){const on=a===selected||b===selected;if(on){active.add(a);active.add(b)}line(a,b,on?(a==="field"?"#f7b582":"#7fdfdd"):"rgba(103,166,173,.35)",on?1.9:.8,true,a==="field")}
  hits=[];const labels=[];
  for(const n of visible){const p=pos.get(n.id),r=[0,8,5.6,3.8][n.level];ctx.fillStyle=colors[n.level];ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=n.level===1?11:4;
    ctx.beginPath();if(n.level===1){ctx.moveTo(p.x,p.y-r);ctx.lineTo(p.x+r,p.y);ctx.lineTo(p.x,p.y+r);ctx.lineTo(p.x-r,p.y);ctx.closePath()}else if(n.level===2){ctx.arc(p.x,p.y,r,0,Math.PI*2)}else{ctx.rect(p.x-r,p.y-r,r*2,r*2)}ctx.fill();ctx.shadowBlur=0;
    if(n.id===selected){ctx.beginPath();ctx.arc(p.x,p.y,r+5,0,Math.PI*2);ctx.strokeStyle="#fff";ctx.lineWidth=1;ctx.stroke()}hits.push({...p,id:n.id});
  }
  // Prefer the selected branch when space is tight. All nodes remain in the selector.
  visible.sort((a,b)=>Number(b.id===selected)-Number(a.id===selected)||a.level-b.level||Number(active.has(b.id))-Number(active.has(a.id)));
  for(const n of visible){const p=pos.get(n.id),font=n.level===1?16:n.level===2?14:12;ctx.font=(n.level===1?"600 ":"")+font+"px system-ui";const w=ctx.measureText(n.label).width+8,h=font+6;
    const opts=[[12,-h/2],[-w-12,-h/2],[-w/2,10],[-w/2,-h-10]];
    for(const [dx,dy] of opts){const x=p.x+dx,y=p.y+dy;if(x<0||x+w>W||y<0||y+h>H||labels.some(b=>x<b.x+b.w&&x+w>b.x&&y<b.y+b.h&&y+h>b.y)||hits.some(b=>b.id!==n.id&&b.x>=x-3&&b.x<=x+w+3&&b.y>=y-3&&b.y<=y+h+3))continue;
      labels.push({x,y,w,h});Object.assign(hits.find(v=>v.id===n.id),{label:{x,y,w,h}});ctx.fillStyle="rgba(11,23,38,.92)";ctx.fillRect(x,y,w,h);ctx.fillStyle=colors[n.level];ctx.fillText(n.label,x+4,y+font);break}
  }
}
select.onchange=()=>choose(select.value);
depthSelect.onchange=()=>{depth=Number(depthSelect.value);let n=nodes.get(selected);while(n.level>depth)n=nodes.get(n.parent);choose(n.id)};
function scale(f){zoom=Math.max(.65,Math.min(2,zoom*f));invalidate()}
el("plus").onclick=()=>scale(1.15);el("minus").onclick=()=>scale(1/1.15);
el("home").onclick=()=>{yaw=pitch=0;zoom=1;depth=2;depthSelect.value="2";choose("select")};
canvas.onpointerdown=e=>{if(drag)return;canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false}};
canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;if(Math.hypot(x,y)>4)drag.moved=true;if(drag.moved){yaw=drag.yaw+x*.008;pitch=drag.pitch+y*.008;invalidate()}};
canvas.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.moved){const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const h=hits.find(h=>Math.hypot(h.x-x,h.y-y)<10)||hits.find(h=>h.label&&x>=h.label.x&&x<=h.label.x+h.label.w&&y>=h.label.y&&y<=h.label.y+h.label.h);if(h)choose(h.id)}drag=null};
canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
canvas.addEventListener("wheel",e=>{e.preventDefault();scale(e.deltaY<0?1.08:1/1.08)},{passive:false});
canvas.onkeydown=e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();yaw+=(e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0)*.12;pitch+=(e.key==="ArrowUp"?1:e.key==="ArrowDown"?-1:0)*.12;invalidate()};
new ResizeObserver(invalidate).observe(canvas);choose("select");
