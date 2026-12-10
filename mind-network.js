"use strict";
const modules = [
  ["assistant","助手对话",78,-40,[
    ["dialog","本轮对话",19,27,"自然回应或澄清","承接上下文与切换话题"],
    ["capabilities","业务能力调用",105,42,"按需选择或组合能力","整合证据与回执"]
  ]],

  [
    "knowledge",
    "产品知识",
    -64,
    -28,
    [
      ["learning","产品资料学习",-56,37,"首次学习","图页复核","增量更新","夜间复核"],
      ["principles","传感器原理学习",-3,38,"原理与适用条件","关联已学系列"],
      [
        "raw",
        "原始文件",
        -107,
        -53,
        "批量收录原件",
        "识别适用型号"
      ],
      [
        "ev",
        "资料与页码索引",
        -30,
        -65,
        "定位参数表和图纸",
        "记录文件版本"
      ],
      [
        "card",
        "型号卡片",
        -43,
        8,
        "拆分订货后缀",
        "绑定参数出处"
      ]
    ]
  ],
  [
    "selection",
    "选型与替换",
    27,
    -31,
    [
      [
        "req",
        "客户需求",
        103,
        -48,
        "识别替换目标",
        "确认现场条件"
      ],
      [
        "select",
        "候选选型",
        14,
        4,
        "过滤硬约束",
        "比较候选差异"
      ],
      [
        "result",
        "替换结论",
        79,
        18,
        "标注证据等级",
        "列出待核项"
      ]
    ]
  ],
  [
    "feedback",
    "交付与验证",
    -148,
    22,
    [
      [
        "pack",
        "资料交付",
        136,
        8,
        "匹配专用与共用资料",
        "回报缺项和发送结果"
      ],
      [
        "field",
        "现场验证",
        48,
        64,
        "记录试用结果",
        "复核安装差异"
      ],
      [
        "history",
        "历史案例",
        -84,
        48,
        "检索相似工况",
        "登记已核结果"
      ]
    ]
  ]
];
const links = [
  ["history","learning","已确认的第三方原型号进入闲时学习，按原厂资料核对替换差异"],
  ["req","result","按客户指定范围逐项判断并保留原行"],
  ["dialog","pack","按意图回传原表副本或图片重建表"],
  ["dialog","capabilities","本轮确有业务需要时调用"],
  ["capabilities","req","按工况选型或按原型号替换"],
  ["capabilities","principles","解释原理和现场现象"],
  ["capabilities","pack","泛称资料发样册；点名文种、图纸或参数则按项交付"],
  ["learning","pack","学习时核对并备好常用图，索图时按型号取图"],
  ["raw","principles","从讲义与应用资料提取原理及边界"],
  ["principles","card","按原理编号关联已有系列与具体型号"],
  ["learning","principles","新系列回查已学原理，换版重核关联"],
  ["principles","select","结合产品证据解释检测现象与适用条件"],
  ["principles","pack","解释检测现象时附适用型号的检测特性图"],
  ["raw","learning","从品牌样册及配套说明书学习"],
  ["learning","ev","记录版本、页码和图号"],
  ["learning","card","将核实的字段写入型号卡片"],
  ["field","learning","把现场错答送回夜间复核"],
  ["learning","result","资料换版后重测受影响的替换结论"],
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
    "多条一致确认对应；有分歧比较候选；未命中独立选型"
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
const rad = Math.PI / 180;
function surface(lon,lat){
  return {x:Math.sin(lon*rad)*Math.cos(lat*rad),y:Math.sin(lat*rad),z:Math.cos(lon*rad)*Math.cos(lat*rad)};
}
function add(id,label,level,lon,lat,parent=null){
  nodes.set(id,{id,label,level,parent,...surface(lon,lat)});
}
for(const [group,title,lon,lat,features] of modules){
  add(group,title,1,lon,lat);
  for(const [id,name,longitude,latitude,...tasks] of features){
    add(id,name,2,longitude,latitude,group);
    tasks.forEach((task,j)=>add(id+"-"+j,task,3,longitude+(j%2?18:-18),latitude+(tasks.length>2?(j<2?-14:14):(j?8:-9)),id));
  }
}
// These faint points describe the sphere's surface, not additional business nodes.
const shell=Array.from({length:260},(_,i)=>{
  const y=1-2*(i+.5)/260, a=i*Math.PI*(3-Math.sqrt(5)),r=Math.sqrt(1-y*y);
  return {x:r*Math.cos(a),y,z:r*Math.sin(a)};
});
const el=id=>document.getElementById(id);
const canvas=document.querySelector("canvas"),ctx=canvas.getContext("2d");
const select=el("node"),depthSelect=el("depth");
let yaw=0,pitch=0,zoom=1,depth=2,selected="learning",hits=[],drag=null,frame=0;
for(const n of nodes.values()) select.add(new Option(names[n.level]+" · "+n.label,n.id));
let treeMode=true;
function setMode(tree){
  treeMode=tree;
  el("sphere").hidden=tree;
  el("map-tree").hidden=!tree;
  el("tree-mode").setAttribute("aria-pressed",String(tree));
  el("sphere-mode").setAttribute("aria-pressed",String(!tree));
  choose(selected);
}
el("tree-mode").onclick=()=>setMode(true);
el("sphere-mode").onclick=()=>setMode(false);
el("all-links").onchange=()=>invalidate();
function renderTree(n){
  const path=[];
  for(let p=n;p;p=nodes.get(p.parent))path.unshift(p);
  const root=el("map-tree");
  root.replaceChildren();
  for(let i=0;i<3;i++){
    const parent=i ? path[i-1] : null;
    if(i && !parent)break;
    const children=[...nodes.values()].filter(x=>x.parent===(parent?.id??null));
    if(!children.length)break;
    const section=document.createElement("section");
    section.className="branch";
    const heading=document.createElement("h3");
    heading.textContent=names[i+1];
    const owner=document.createElement("small");
    owner.textContent=parent?.label??"BitpassBotV2";
    heading.append(owner);section.append(heading);
    const list=document.createElement("ul");
    for(const child of children){
      const li=document.createElement("li"),button=document.createElement("button");
      button.textContent=child.label;button.dataset.id=child.id;
      if(path[i]?.id===child.id)button.setAttribute("aria-current","true");
      button.onclick=()=>{choose(child.id);root.querySelector('[data-id="'+child.id+'"]')?.focus()};
      li.append(button);list.append(li);
    }
    section.append(list);root.append(section);
  }
}
function choose(id){
  const n=nodes.get(id);selected=id;select.value=id;
  if(n.level>depth){depth=n.level;depthSelect.value=String(depth)}
  if(treeMode)renderTree(n);
  const crumb=el("crumb");crumb.replaceChildren();
  const ancestors=[];for(let p=nodes.get(n.parent);p;p=nodes.get(p.parent))ancestors.unshift(p);
  for(const ancestor of ancestors){const b=document.createElement("button");b.textContent=ancestor.label;b.onclick=()=>choose(ancestor.id);crumb.append(b," › ")}
  crumb.append(names[n.level]);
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
  if(treeMode)return;
  const W=canvas.clientWidth,H=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(W*ratio)||canvas.height!==Math.round(H*ratio)){canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);
  for(let i=1;i<=120;i++){ctx.fillStyle=i%7?"#364857":"#67849b";ctx.fillRect((i*.618034%1)*W,(i*i*.03981%1)*H,1,1)}
  const R=Math.min(W*.411,H*.456)*zoom;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  function project(v){
    const x=v.x*cy+v.z*sy,z=v.z*cy-v.x*sy;
    return {x:W/2+R*x,y:H/2+R*(v.y*cp-z*sp),z:v.y*sp+z*cp};
  }
  ctx.beginPath();ctx.arc(W/2,H/2,R,0,2*Math.PI);ctx.strokeStyle="rgba(128,206,228,.31)";ctx.lineWidth=1;ctx.stroke();
  for(const v of shell){
    const p=project(v),front=p.z>=0;
    ctx.fillStyle=front?"rgba(154,217,235,.47)":"rgba(113,169,198,.14)";
    const side=front?1.65:1;ctx.fillRect(p.x,p.y,side,side);
  }
  const pos=new Map([...nodes].map(([id,n])=>[id,project(n)]));
  function line(a,b,color,width,arrow,dashed){
    const u=nodes.get(a),v=nodes.get(b);
    const angle=Math.acos(Math.max(-1,Math.min(1,u.x*v.x+u.y*v.y+u.z*v.z)));
    const count=Math.max(5,Math.ceil(angle*22)),den=Math.sin(angle);
    let prev=pos.get(a),lastSide=null;
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dashed?[4,5]:[]);
    let head;
    for(let i=1;i<=count;i++){
      const t=i/count,f=Math.sin((1-t)*angle)/den,g=Math.sin(t*angle)/den;
      const next=project({x:f*u.x+g*v.x,y:f*u.y+g*v.y,z:f*u.z+g*v.z});
      const front=prev.z+next.z>=0;
      if(front!==lastSide){
        if(lastSide!==null)ctx.stroke();
        ctx.globalAlpha=front?1:.36;ctx.beginPath();ctx.moveTo(prev.x,prev.y);lastSide=front;
      }
      ctx.lineTo(next.x,next.y);
      if(arrow&&i===Math.ceil(count*.62))head=[prev,next];
      prev=next;
    }
    ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
    if(head){const [p,q]=head;ctx.save();ctx.globalAlpha=q.z>=0?1:.48;ctx.translate(q.x,q.y);ctx.rotate(Math.atan2(q.y-p.y,q.x-p.x));ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-4,-3);ctx.lineTo(-4,3);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.restore()}
  }
  const visible=[...nodes.values()].filter(n=>n.level<=depth).sort((a,b)=>pos.get(a.id).z-pos.get(b.id).z);
  const focus=nodes.get(selected);
  const active=new Set([selected]);if(focus.parent)active.add(focus.parent);
  for(const n of visible){if(!n.parent)continue;const on=n.id===selected||n.parent===selected;if(on)active.add(n.id);line(n.parent,n.id,on?"#96a0c0":"#455369",on?1.5:1,false,false)}
  if(depth>=2)for(const [a,b] of links){const on=a===selected||b===selected;if(!on&&!el("all-links").checked)continue;if(on){active.add(a);active.add(b)}line(a,b,on?(a==="field"?"#f7b582":"#7fdfdd"):"rgba(103,166,173,.35)",on?1.9:.8,true,a==="field")}
  hits=[];const labels=[];
  for(const n of visible){const p=pos.get(n.id),r=[0,8,5.6,3.8][n.level]*(.88+.16*p.z);ctx.globalAlpha=p.z<0?.6:1;ctx.fillStyle=colors[n.level];ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=n.level===1?11:4;
    ctx.beginPath();if(n.level===1){ctx.moveTo(p.x,p.y-r);ctx.lineTo(p.x+r,p.y);ctx.lineTo(p.x,p.y+r);ctx.lineTo(p.x-r,p.y);ctx.closePath()}else if(n.level===2){ctx.arc(p.x,p.y,r,0,Math.PI*2)}else{ctx.rect(p.x-r,p.y-r,r*2,r*2)}ctx.fill();ctx.shadowBlur=0;
    if(n.id===selected){ctx.beginPath();ctx.arc(p.x,p.y,r+5,0,Math.PI*2);ctx.strokeStyle="#fff";ctx.lineWidth=1;ctx.stroke()}hits.push({...p,id:n.id});
  }
  ctx.globalAlpha=1;hits.reverse();
  // Prefer the selected branch when space is tight. All nodes remain in the selector.
  visible.sort((a,b)=>Number(b.id===selected)-Number(a.id===selected)||a.level-b.level||Number(active.has(b.id))-Number(active.has(a.id)));
  for(const n of visible){if(n.level===3&&!active.has(n.id)&&!el("all-links").checked)continue;const p=pos.get(n.id),font=n.level===1?16:n.level===2?14:12;ctx.font=(n.level===1?"600 ":"")+font+"px system-ui";const w=ctx.measureText(n.label).width+8,h=font+6;
    const opts=[[12,-h/2],[-w-12,-h/2],[-w/2,10],[-w/2,-h-10]];
    for(const [dx,dy] of opts){const x=p.x+dx,y=p.y+dy;if(x<0||x+w>W||y<0||y+h>H||labels.some(b=>x<b.x+b.w&&x+w>b.x&&y<b.y+b.h&&y+h>b.y)||hits.some(b=>b.id!==n.id&&b.x>=x-3&&b.x<=x+w+3&&b.y>=y-3&&b.y<=y+h+3))continue;
      labels.push({x,y,w,h});Object.assign(hits.find(v=>v.id===n.id),{label:{x,y,w,h}});ctx.fillStyle="rgba(11,23,38,.92)";ctx.fillRect(x,y,w,h);ctx.fillStyle=p.z>=0||n.id===selected?colors[n.level]:"#a8bac8";ctx.fillText(n.label,x+4,y+font);break}
  }
}
select.onchange=()=>choose(select.value);
depthSelect.onchange=()=>{depth=Number(depthSelect.value);let n=nodes.get(selected);while(n.level>depth)n=nodes.get(n.parent);choose(n.id)};
function scale(f){zoom=Math.max(.65,Math.min(2,zoom*f));invalidate()}
el("plus").onclick=()=>scale(1.15);el("minus").onclick=()=>scale(1/1.15);
el("home").onclick=()=>{yaw=pitch=0;zoom=1;depth=2;depthSelect.value="2";choose("learning")};
canvas.onpointerdown=e=>{if(drag)return;canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false}};
canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;if(Math.hypot(x,y)>4)drag.moved=true;if(drag.moved){yaw=drag.yaw+x*.008;pitch=drag.pitch+y*.008;invalidate()}};
canvas.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.moved){const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const h=hits.find(h=>Math.hypot(h.x-x,h.y-y)<10)||hits.find(h=>h.label&&x>=h.label.x&&x<=h.label.x+h.label.w&&y>=h.label.y&&y<=h.label.y+h.label.h);if(h)choose(h.id)}drag=null};
canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
canvas.addEventListener("wheel",e=>{e.preventDefault();scale(e.deltaY<0?1.08:1/1.08)},{passive:false});
canvas.onkeydown=e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();yaw+=(e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0)*.12;pitch+=(e.key==="ArrowUp"?1:e.key==="ArrowDown"?-1:0)*.12;invalidate()};
new ResizeObserver(invalidate).observe(canvas);choose("learning");
