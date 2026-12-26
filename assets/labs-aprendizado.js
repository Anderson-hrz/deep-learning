(function(){
"use strict";
const P=window.PortalLabs,m=P.math;
const {$,fmt,clamp,sigmoid,relu,activation,derivative,css,canvasDraw,line,circle,txt,redrawOnResize,labFrame,range,select,value,setOutput,stat,stepWidget,plotAxes,curve,drawMLP,lossLogit,data,registerCleanup}=P.helpers;
const grid=s=>'<div class="control-grid">'+s+'</div>', stats=s=>'<div class="stat-grid">'+s+'</div>';
const table=(heads,rows)=>'<div class="table-wrap"><table><thead><tr>'+heads.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr'+(r.active?' class="active-data"':'')+'>'+r.cells.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const rows=(a)=>a.map(cells=>({cells}));
const vec=(a,n=4)=>'('+a.map(v=>fmt(v,n)).join('; ')+')';
const resetValues=(root,vals)=>Object.entries(vals).forEach(([id,v])=>$(root,"#"+id).value=v);
const sync=(root,ids)=>ids.forEach(id=>setOutput(root,id,value(root,id)));
function arrow(ctx,x0,y0,x1,y1,color,width=2.5){const a=Math.atan2(y1-y0,x1-x0);if(Math.hypot(x1-x0,y1-y0)<2)return;line(ctx,x0,y0,x1,y1,color,width);line(ctx,x1,y1,x1-9*Math.cos(a-.45),y1-9*Math.sin(a-.45),color,width);line(ctx,x1,y1,x1-9*Math.cos(a+.45),y1-9*Math.sin(a+.45),color,width)}
// Pure math, also used by automated tests.
function scalarLoss(kind,p,y){if(kind==="abs")return Math.abs(p-y);if(kind==="square")return (p-y)**2;if(p===y)return 0;if(p===0||p===1)return Infinity;return -(y*Math.log(p)+(1-y)*Math.log1p(-p))}
function multiclassLoss(logits,target){const s=m.normalizedExp(logits);return Math.log(s.sum)+(s.m-logits[target])}
function lossRecord(kind,z,y,z2=1,z3=0){if(kind==="multi"){const logits=[z,z2,z3],p=m.normalizedExp(logits).p;return {z,y,p,loss:multiclassLoss(logits,y),classIndex:p.indexOf(Math.max(...p))}}if(kind==="bce"){const p=sigmoid(z);return {z,y,p,loss:lossLogit(z,y),classIndex:Number(p>=.5)}}return {z,y,p:z,loss:scalarLoss(kind,z,y)}}
function lossLab(root){
 const {c,controls,extra}=labFrame(root,"Comparador de perdas","Mude a previsão ou o alvo. A primeira linha do lote é editável; as outras duas servem para calcular a média.",250);
 controls.innerHTML=grid(select("lkind","Perda",[["abs","Absoluta"],["square","Quadrática"],["bce","BCE binária"],["multi","Entropia cruzada multiclasse"]],"bce")+range("lz","Predição / logit z₁",-8,8,.1,1)+range("ly","Alvo real",-5,5,.25,1)+select("lyb","Alvo binário",[["0","0"],["1","1"]],"1")+select("lym","Classe correta",[["0","Classe 1"],["1","Classe 2"],["2","Classe 3"]],"1")+range("lz2","Logit z₂",-8,8,.1,1)+range("lz3","Logit z₃",-8,8,.1,0));
 let stage=0;const summary=document.createElement("div");extra.appendChild(summary);
 const read=()=>{const kind=$(root,"#lkind").value,z=value(root,"lz"),y=value(root,kind==="bce"?"lyb":kind==="multi"?"lym":"ly"),z2=value(root,"lz2"),z3=value(root,"lz3");const first=lossRecord(kind,z,y,z2,z3),other=kind==="multi"?[lossRecord(kind,2,0,1,0),lossRecord(kind,0,2,1,2)]:kind==="bce"?[lossRecord(kind,-1,0),lossRecord(kind,.2,1)]:[lossRecord(kind,2,1),lossRecord(kind,0,2)];return {kind,z,y,z2,z3,recs:[first,...other],first,mean:[first,...other].reduce((a,r)=>a+r.loss,0)/3}};
 function draw(){const s=read(),{kind,z,y,z2,z3,first,recs}=s;sync(root,["lz","ly","lz2","lz3"]);["ly","lyb","lym","lz2","lz3"].forEach(id=>$(root,"#"+id).closest(".control").hidden=!(kind==="bce"?id==="lyb":kind==="multi"?["lym","lz2","lz3"].includes(id):id==="ly"));
 const fun=v=>lossRecord(kind,v,y,z2,z3).loss;const max=Math.max(1,fun(-8),fun(8),first.loss)*1.12;canvasDraw(c,(ctx,w,h)=>{const ax=plotAxes(ctx,w,h,-8,8,0,max,kind==="bce"||kind==="multi"?"Logit z₁":"Predição ŷ","Perda");curve(ctx,ax,fun,-8,8,css("--accent"));line(ctx,ax.X(z),ax.Y(0),ax.X(z),ax.Y(first.loss),css("--blue"),1.8,[4,4]);circle(ctx,ax.X(z),ax.Y(first.loss),6,css("--orange"),css("--paper"),2);});
 const binary=kind==="bce",multi=kind==="multi";summary.innerHTML=stats(stat("Predição",multi?vec(first.p,3):fmt(first.p,4))+stat("Perda individual",stage>=1?fmt(first.loss,5):"—")+stat("Média do lote",stage>=3?fmt(s.mean,5):"—"))+
 table(["Exemplo","Alvo","Predição","Perda"],recs.map((r,i)=>({active:i===0,cells:[i+1,multi?"Classe "+(r.y+1):r.y,multi?vec(r.p,3):fmt(r.p,4),stage>=2||i===0&&stage>=1?fmt(r.loss,5):"—"]})))+
 (binary||multi?'<p class="lab-description">Classe prevista do exemplo 1: '+(multi?first.classIndex+1:first.classIndex)+'; '+(binary?'limiar 0,5.':'argmax; em empate, primeiro índice.')+'</p>':'');
 }
 const steps=stepWidget(extra,4,i=>{stage=i;const s=read(),r=s.first;draw();return [{title:"Leia o alvo e a predição.",formula:"y = "+(s.kind==="multi"?s.y+1:s.y)+"; ŷ = "+(s.kind==="multi"?vec(r.p):fmt(r.p,4))},{title:"Calcule a perda individual.",formula:(s.kind==="abs"?"|ŷ−y|":s.kind==="square"?"(ŷ−y)²":s.kind==="bce"?"BCE(z,y)":"−ln(p da classe correta)")+" = "+fmt(r.loss,6)},{title:"Calcule a perda dos outros dois exemplos.",formula:"ℒ = "+vec(s.recs.map(v=>v.loss),5)},{title:"Calcule a média do lote.",formula:s.recs.map(v=>fmt(v.loss,5)).join(" + ")+"; divida por 3 → "+fmt(s.mean,5)}][i]},()=>resetValues(root,{lkind:"bce",lz:1,ly:1,lyb:1,lym:1,lz2:1,lz3:0}),3);
 controls.oninput=()=>steps.refresh();redrawOnResize(c,draw)
}
function derivativeRecord(f,x,h){const fun=t=>f==="square"?t*t:activation(t,f),at=fun(x),end=fun(x+h);const exact=f==="relu"&&x===0?null:f==="square"?2*x:derivative(x,f);return {at,end,secant:(end-at)/h,exact,central:(fun(x+Math.abs(h))-fun(x-Math.abs(h)))/(2*Math.abs(h)),fun}}
function derivativeLab(root){
 const {c,controls,extra}=labFrame(root,"Microscópio da derivada","Ajuste x, a direção e a distância h. Reproduza a redução progressiva de |h|.",263);
 controls.innerHTML=grid(select("df","Função",[["square","Quadrática x²"],["identity","Identidade"],["relu","ReLU"],["sigmoid","Sigmoide"],["tanh","tanh"]],"square")+range("dx","Ponto x",-3,3,.1,2)+range("dh","Expoente k: |h| = 10⁻ᵏ",0,12,1,1)+select("ddir","Lado da aproximação",[["1","Direita (h>0)"],["-1","Esquerda (h<0)"]],"1"))+'<div class="toolrow"><button class="primary" data-d="play">▶ Aproximar</button><button class="secondary" data-d="reset">↺ Reiniciar</button></div>';
 let timer=null;const play=$(controls,'[data-d="play"]'),stop=()=>{if(timer!==null)clearInterval(timer);timer=null;play.textContent="▶ Aproximar"};
 function draw(){const f=$(root,"#df").value,x=value(root,"dx"),k=value(root,"dh"),h=10**(-k)*value(root,"ddir"),r=derivativeRecord(f,x,h);sync(root,["dx","dh"]);
 canvasDraw(c,(ctx,w,H)=>{let lo=Math.min(-3.5,x+h-.2),hi=Math.max(3.5,x+h+.2),ys=Array.from({length:81},(_,i)=>r.fun(lo+(hi-lo)*i/80)),min=Math.min(...ys),max=Math.max(...ys),pad=Math.max(.3,(max-min)*.14),ax=plotAxes(ctx,w,H,lo,hi,min-pad,max+pad,"x","f(x)");ctx.save();ctx.beginPath();ctx.rect(ax.m.l,ax.m.t,w-ax.m.l-ax.m.r,H-ax.m.t-ax.m.b);ctx.clip();curve(ctx,ax,r.fun,lo,hi,css("--muted"),2.5);const span=.85;line(ctx,ax.X(x-span),ax.Y(r.at-r.secant*span),ax.X(x+span),ax.Y(r.at+r.secant*span),css("--blue"),2.6,[5,3]);if(r.exact!==null)line(ctx,ax.X(x-span),ax.Y(r.at-r.exact*span),ax.X(x+span),ax.Y(r.at+r.exact*span),css("--accent"),1.9);circle(ctx,ax.X(x),ax.Y(r.at),5,css("--orange"),css("--paper"),1.5);circle(ctx,ax.X(x+h),ax.Y(r.end),5,css("--blue"),css("--paper"),1.5);ctx.restore()});
 extra.innerHTML=stats(stat("h",h.toExponential(0))+stat("Δf",Math.abs(r.end-r.at)<.001?(r.end-r.at).toExponential(4):fmt(r.end-r.at,6))+stat("Secante",fmt(r.secant,7))+stat("Derivada",r.exact===null?"Não existe":fmt(r.exact,7)))+'<p class="lab-description">Estimativa simétrica: '+fmt(r.central,7)+'. '+(r.exact===null?'Canto da ReLU: examine as duas direções.':k>=8?'Passos muito pequenos podem gerar erro de arredondamento.':'Reduzir |h| aproxima a derivada local nas regiões suaves.')+'</p><p class="lab-description"><span class="curve-key" style="background:var(--blue)"></span> Secante &nbsp; <span class="curve-key" style="background:var(--accent)"></span> Tangente</p>';
 }
 play.onclick=()=>{if(timer!==null)return stop();if(value(root,"dh")>=12)$(root,"#dh").value=0;play.textContent="Ⅱ Pausar";timer=setInterval(()=>{let k=value(root,"dh");if(k>=12)return stop();$(root,"#dh").value=k+1;draw()},480)};
 $(controls,'[data-d="reset"]').onclick=()=>{stop();resetValues(root,{df:"square",dx:2,dh:1,ddir:1});draw()};controls.oninput=()=>{stop();draw()};draw();redrawOnResize(c,draw);registerCleanup(stop)
}
function bowl(x,y){return (x-2)**2+(y+1)**2}
function bowlGrad(x,y){return [2*(x-2),2*(y+1)]}
function contour(ctx,w,h,extent=6){
 const size=Math.min(w-75,h-48),left=(w-size)/2,top=12,xmin=2-extent,ymin=-1-extent,X=x=>left+(x-xmin)/(2*extent)*size,Y=y=>top+(ymin+2*extent-y)/(2*extent)*size;
 ctx.save();ctx.beginPath();ctx.rect(left,top,size,size);ctx.clip();
 for(let n=10;n>=1;n--){const r=n/10*Math.SQRT2*extent;ctx.globalAlpha=.045;circle(ctx,X(2),Y(-1),r*size/(2*extent),css("--blue"),null);ctx.globalAlpha=1}
 for(let n=1;n<=5;n++){const r=extent*n/5;circle(ctx,X(2),Y(-1),r*size/(2*extent),"transparent",css("--line"),1.5)}
 line(ctx,X(xmin),Y(-1),X(xmin+2*extent),Y(-1),css("--muted"),1,[3,4]);line(ctx,X(2),Y(ymin),X(2),Y(ymin+2*extent),css("--muted"),1,[3,4]);ctx.restore();
 [0,.5,1].forEach(t=>{txt(ctx,fmt(xmin+2*extent*t,0),left+size*t,top+size+13,css("--muted"),10);txt(ctx,fmt(ymin+2*extent*t,0),left-8,top+size*(1-t),css("--muted"),10,"right")});txt(ctx,"w₁",left+size,h-5,css("--muted"),11,"right");txt(ctx,"w₂",left-11,top-5,css("--muted"),11);
 circle(ctx,X(2),Y(-1),4,css("--accent"),css("--paper"));return {X,Y,left,top,size,xmin,ymin,extent}
}
function gradientMap(root){
 const {c,controls,extra}=labFrame(root,"Superfície de perda e curvas de nível","Clique no mapa ou use os controles para mover o ponto.",320);
 controls.innerHTML=grid(range("gw1","Peso w₁",-4,8,.25,0)+range("gw2","Peso w₂",-7,5,.25,1));
 const sliceView=document.createElement("div");
 sliceView.innerHTML='<canvas data-height="200" role="img" aria-label="Corte da superfície"></canvas>';
 extra.appendChild(sliceView);
 const sliceCanvas=$(sliceView,"canvas");
 const info=document.createElement("div");extra.appendChild(info);let stage=0,axes;
 const read=()=>{const x=value(root,"gw1"),y=value(root,"gw2"),g=bowlGrad(x,y),d=.01;return {x,y,g,j:bowl(x,y),fd:[(bowl(x+d,y)-bowl(x-d,y))/(2*d),(bowl(x,y+d)-bowl(x,y-d))/(2*d)]}};
 function drawSlice(s){
  sliceView.hidden=stage!==1 && stage!==2;
  if(sliceView.hidden)return;
  const first=stage===1, weight=first?"w₁":"w₂", fixed=first?"w₂":"w₁";
  const position=first?s.x:s.y, slope=s.g[stage-1], center=first?2:-1;
  const heightAt=first?t=>bowl(t,s.y):t=>bowl(s.x,t);
  const description="Corte em "+weight+" com "+fixed+" = "+fmt(first?s.y:s.x,2);
  sliceCanvas.setAttribute("aria-label",description+". A inclinação da tangente é "+fmt(slope,2)+".");
  canvasDraw(sliceCanvas,(ctx,w,h)=>{
   const lo=position-2, hi=position+2, low=heightAt(clamp(center,lo,hi));
   const high=Math.max(heightAt(lo),heightAt(hi)), pad=(high-low)*.12;
   const ax=plotAxes(ctx,w,h,lo,hi,low-pad,high+pad,weight,"J");
   curve(ctx,ax,heightAt,lo,hi,css(first?"--blue":"--orange"));
   line(ctx,ax.X(position-1),ax.Y(s.j-slope),ax.X(position+1),ax.Y(s.j+slope),css("--accent"),2,[5,3]);
   circle(ctx,ax.X(position),ax.Y(s.j),5,css("--ink"),css("--paper"),2);
  });
 }
 const draw=()=>{const s=read();sync(root,["gw1","gw2"]);canvasDraw(c,(ctx,w,h)=>{axes=contour(ctx,w,h);const {X,Y,left,top,size}=axes;ctx.save();ctx.beginPath();ctx.rect(left,top,size,size);ctx.clip();if(stage===1)line(ctx,left,Y(s.y),left+size,Y(s.y),css("--blue"),2,[5,4]);if(stage===2)line(ctx,X(s.x),top,X(s.x),top+size,css("--orange"),2,[5,4]);const norm=Math.hypot(...s.g),scale=norm?Math.min(.34,2.8/norm):0;
 if(stage>=3)arrow(ctx,X(s.x),Y(s.y),X(s.x+scale*s.g[0]),Y(s.y+scale*s.g[1]),css("--orange"));
 if(stage>=4)arrow(ctx,X(s.x),Y(s.y),X(s.x-scale*s.g[0]),Y(s.y-scale*s.g[1]),css("--accent"));
 circle(ctx,X(s.x),Y(s.y),6,css("--blue"),css("--paper"),2);ctx.restore();});
 drawSlice(s);
 const guide=[
  "Cada círculo reúne pares de pesos com o mesmo valor de J.",
  "O traço horizontal no mapa mantém w₂ fixo. No gráfico do corte, a reta tracejada é tangente à parábola no ponto escolhido.",
  "O traço vertical no mapa mantém w₁ fixo. No gráfico do corte, o eixo horizontal agora representa w₂.",
  "Cada componente também pode ser estimada variando um só peso de −0,01 a +0,01 em torno do valor atual. A diferença entre as alturas, dividida por 0,02, dá "+vec(s.fd,4)+", na ordem w₁, w₂.",
  s.j===0?"No centro, as duas inclinações valem zero. O gradiente tem comprimento zero.":"A seta laranja aponta para valores maiores de J. A verde mostra a direção de maior queda local. Os comprimentos foram ajustados para caber no mapa."
 ];
 info.innerHTML=stats(stat("J(w₁,w₂)",fmt(s.j,3))+stat("∂J/∂w₁",stage>=1?fmt(s.g[0],3):"—")+stat("∂J/∂w₂",stage>=2?fmt(s.g[1],3):"—")+stat("∇J",stage>=3?vec(s.g,2):"—"))+'<p class="lab-description">'+guide[stage]+'</p>';
 };
 const steps=stepWidget(extra,5,i=>{
  stage=i;
  const s=read();
  draw();
  return [
   {title:"Escolha o ponto da superfície.",formula:"J"+vec([s.x,s.y],2)+" = "+fmt(s.j,3)},
   {title:"Mantenha w₂ fixo e varie w₁.",formula:"∂J/∂w₁ = 2 × ("+fmt(s.x,2)+" − 2) = "+fmt(s.g[0],3)},
   {title:"Mantenha w₁ fixo e varie w₂.",formula:"∂J/∂w₂ = 2 × ("+fmt(s.y,2)+" + 1) = "+fmt(s.g[1],3)},
   {title:"Reúna as duas derivadas.",formula:"∇J = "+vec(s.g,3)+"ᵀ"},
   {title:"Leia a direção de descida.",formula:"−∇J = "+vec(s.g.map(v=>-v),3)+"ᵀ"}
  ][i]
 },()=>resetValues(root,{gw1:0,gw2:1}));
 c.addEventListener("click",e=>{if(!axes)return;const r=c.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,{left,top,size,xmin,ymin}=axes;if(px<left||px>left+size||py<top||py>top+size)return;resetValues(root,{gw1:Math.round((xmin+(px-left)/size*12)*4)/4,gw2:Math.round((ymin+(1-(py-top)/size)*12)*4)/4});steps.refresh()});
 controls.oninput=()=>steps.refresh();redrawOnResize(c,draw)
}
function chainRecord(kind,x){
 const branch=kind==="branch";
 const u=branch?x*x:2*x, v=branch?3*x:u+1, s=branch?u+v:v*v;
 const du=branch?2*x:2, dv=branch?3:1;
 const d=branch?du+dv:2*v*dv*du;
 const outputAt=branch?t=>t*t+3*t:t=>(2*t+1)**2;
 const h=.01, lower=outputAt(x-h), upper=outputAt(x+h);
 return {x,u,v,s,d,du,dv,h,lower,upper,fd:(upper-lower)/(2*h)}
}
function chainLab(root){
 const {c,controls,extra}=labFrame(root,"Grafo computacional","Avance para preencher os nós. Na volta, as setas mostram os fatores locais e os rótulos sob os nós mostram a sensibilidade da saída.",260);
 controls.innerHTML=grid(select("ckind","Grafo",[["chain","Cadeia (2x + 1)²"],["branch","Ramos x² + 3x"]],"chain")+range("cx","Entrada x",-3,3,.1,1));
 let stage=0;
 const summary=document.createElement("div");
 extra.appendChild(summary);
 const read=()=>chainRecord($(root,"#ckind").value,value(root,"cx"));
 function draw(s=read()){
  const branch=$(root,"#ckind").value==="branch";
  sync(root,["cx"]);
  canvasDraw(c,(ctx,w,h)=>{
   const nodes=branch?[[w*.13,h*.48],[w*.50,h*.24],[w*.50,h*.72],[w*.87,h*.48]]:[[w*.12,h*.48],[w*.37,h*.48],[w*.63,h*.48],[w*.88,h*.48]];
   const edges=branch?[[0,1,5,s.du],[0,2,5,s.dv],[1,3,4,1],[2,3,4,1]]:[[0,1,6,s.du],[1,2,5,s.dv],[2,3,4,2*s.v]];
   const radius=Math.min(27,w*.085),blue=css("--blue"),orange=css("--orange");
   edges.forEach(([i,j,backAt,factor])=>{
    const [x,y]=nodes[i],[X,Y]=nodes[j],len=Math.hypot(X-x,Y-y),dx=(X-x)/len,dy=(Y-y)/len;
    const startX=x+dx*radius,startY=y+dy*radius,endX=X-dx*radius,endY=Y-dy*radius;
    if(stage>=backAt){
     arrow(ctx,endX,endY,startX,startY,orange);
     txt(ctx,"× "+fmt(factor,Number.isInteger(factor)?0:1),(x+X)/2,(y+Y)/2-13,orange,11);
    }else{
     arrow(ctx,startX,startY,endX,endY,stage>=j?blue:css("--line"),1.8);
    }
   });
   const vals=[s.x,s.u,s.v,s.s], names=["x","u","v","s"];
   const formulas=branch?["x","u = x²","v = 3x","s = u + v"]:["x","u = 2x","v = u + 1","s = v²"];
   const sensitivities=branch?[s.d,1,1,1]:[s.d,2*s.v,2*s.v,1];
   const reverseAt=branch?[6,4,4,4]:[6,5,4,4];
   nodes.forEach(([x,y],i)=>{
    const received=stage>=reverseAt[i];
    circle(ctx,x,y,radius,css("--paper"),received?orange:stage>=i?blue:css("--line"),2);
    txt(ctx,formulas[i],x,y-radius-12,css("--ink"),11);
    txt(ctx,stage>=i?fmt(vals[i],2):"?",x,y,css("--ink"),12,"center",650);
    if(received)txt(ctx,"∂s/∂"+names[i]+"="+fmt(sensitivities[i],1),x,y+radius+14,orange,10);
   });
   txt(ctx,stage<4?"Passagem direta →":"← Passagem reversa",w/2,h-13,stage<4?blue:orange,12,"center",650);
  });
  summary.innerHTML=stats(stat("Saída s",stage>=3?fmt(s.s,4):"—")+stat("ds/dx",stage>=6?fmt(s.d,4):"—")+stat("Diferença central",stage>=6?fmt(s.fd,4):"—"));
  if(stage===6){
   summary.innerHTML+='<p class="lab-description">Conferência com h = '+fmt(s.h,2)+'. Avalie a saída em x + h e em x − h. A inclinação entre esses pontos é [s(x + h) − s(x − h)] / (2h) = ['+fmt(s.upper,4)+' − ('+fmt(s.lower,4)+')] / '+fmt(2*s.h,2)+' = '+fmt(s.fd,4)+'.</p>';
  }
 }
 const steps=stepWidget(extra,7,i=>{
  stage=i;
  const s=read(),branch=$(root,"#ckind").value==="branch";
  draw(s);
  const x=fmt(s.x,1),u=fmt(s.u,2),v=fmt(s.v,2);
  return [
   {title:"Leia a entrada.",formula:"x = "+x},
   {title:"Calcule u.",formula:(branch?"("+x+")²":"2 × ("+x+")")+" = "+u},
   {title:"Calcule v.",formula:(branch?"3 × ("+x+")":u+" + 1")+" = "+v},
   {title:"Guarde o valor da saída.",formula:(branch?u+" + ("+v+")":"("+v+")²")+" = "+fmt(s.s,4)},
   {title:"Comece a volta com ds/ds = 1.",formula:branch?"s = u + v. A soma envia 1 a cada ramo.":"ds/dv = 1 × 2 × ("+v+") = "+fmt(2*s.v,2)},
   {title:branch?"Siga os dois caminhos até x.":"Atravesse a soma com a constante.",formula:branch?"Via u: 1 × 2 × ("+x+") = "+fmt(s.du,2)+"    Via v: 1 × 3 = 3":"ds/du = (ds/dv) × (dv/du) = "+fmt(2*s.v,2)+" × 1 = "+fmt(2*s.v,2)},
   {title:branch?"Some as contribuições que chegam a x.":"Atravesse a multiplicação por 2.",formula:"ds/dx = "+(branch?fmt(s.du,2)+" + 3":fmt(2*s.v,2)+" × 2")+" = "+fmt(s.d,4)}
  ][i]
 },()=>resetValues(root,{ckind:"chain",cx:1}));
 $(root,"#cx").oninput=()=>steps.refresh();
 $(root,"#ckind").onchange=()=>steps.restart();
 redrawOnResize(c,()=>draw())
}
function descentNext(point,eta){return point.length===1?[point[0]-eta*2*(point[0]-2)]:point.map((v,i)=>v-eta*bowlGrad(...point)[i])}
function descentCompare(root){
 const {c,controls,extra}=labFrame(root,"Compare duas trajetórias de descida","Azul: trajetória A. Laranja: B. Ambas começam no mesmo ponto.",298);
 controls.innerHTML=grid(select("gdm","Dimensão",[["1","1D: parábola"],["2","2D: contornos"]],"1")+range("gd1","Taxa η A",.05,1.2,.05,.1)+range("gd2","Taxa η B",.05,1.2,.05,1)+range("gdx","Posição inicial w₁",-3,5,.25,-1)+range("gdy","Posição inicial w₂",-4,2,.25,1))+'<div class="toolrow"><button class="primary" data-g="play">▶ Reproduzir</button><button class="secondary" data-g="step">+1 passo</button><button class="secondary" data-g="reset">↺ Reiniciar</button></div>';
 let hist=[],timer=null;const play=$(controls,'[data-g="play"]'),stop=()=>{if(timer!==null)clearInterval(timer);timer=null;play.textContent="▶ Reproduzir"};
 const dims=()=>value(root,"gdm"),loss=a=>a.length===1?(a[0]-2)**2:bowl(...a),grad=a=>a.length===1?[2*(a[0]-2)]:bowlGrad(...a),etas=()=>[value(root,"gd1"),value(root,"gd2")];
 function draw(){sync(root,["gd1","gd2","gdx","gdy"]);$(root,"#gdy").closest(".control").hidden=dims()===1;const colors=[css("--blue"),css("--orange")];
 canvasDraw(c,(ctx,w,h)=>{if(dims()===1){const extent=Math.max(3.5,...hist.flatMap(a=>a.map(v=>Math.abs(v[0]-2))))*1.08,ax=plotAxes(ctx,w,h,2-extent,2+extent,0,extent**2*1.1,"w","J");curve(ctx,ax,v=>(v-2)**2,2-extent,2+extent,css("--muted"));hist.forEach((a,i)=>{a.slice(-80).forEach((v,k,arr)=>{if(k)line(ctx,ax.X(arr[k-1][0]),ax.Y(loss(arr[k-1])),ax.X(v[0]),ax.Y(loss(v)),colors[i],1.8);circle(ctx,ax.X(v[0]),ax.Y(loss(v)),k===arr.length-1?6:2.5,colors[i],css("--paper"),1)})})}else{const extent=Math.max(4,...hist.flatMap(a=>a.map(v=>Math.max(Math.abs(v[0]-2),Math.abs(v[1]+1)))))*1.1,ax=contour(ctx,w,h,extent);hist.forEach((a,i)=>a.slice(-80).forEach((v,k,arr)=>{if(k)arrow(ctx,ax.X(arr[k-1][0]),ax.Y(arr[k-1][1]),ax.X(v[0]),ax.Y(v[1]),colors[i],1.6);circle(ctx,ax.X(v[0]),ax.Y(v[1]),k===arr.length-1?6:2.5,colors[i],css("--paper"))}))}});
 const e=etas();extra.innerHTML=stats(stat("Passos",hist[0].length-1)+stat("Perda A",fmt(loss(hist[0].at(-1)),5))+stat("Perda B",fmt(loss(hist[1].at(-1)),5)))+table(["Trajeto","Posição","Gradiente","Próxima posição"],rows(hist.map((a,i)=>{const v=a.at(-1);return [i?"B":"A",vec(v,3),vec(grad(v),3),vec(descentNext(v,e[i]),3)]})))+'<p class="lab-description">Taxas constantes ao longo de cada trajetória; alterar os controles reinicia a comparação. Demonstração limitada a 100 passos ou magnitude superior a 10⁵.</p>';
 }
 const restart=()=>{stop();const a=dims()===1?[value(root,"gdx")]:[value(root,"gdx"),value(root,"gdy")];hist=[[a.slice()],[a.slice()]];draw()};
 const step=()=>{if(hist[0].length>=101||hist.some(a=>a.at(-1).some(v=>Math.abs(v)>1e5)))return stop();hist.forEach((a,i)=>a.push(descentNext(a.at(-1),etas()[i])));draw()};
 $(controls,'[data-g="reset"]').onclick=()=>{resetValues(root,{gdm:1,gd1:.1,gd2:1,gdx:-1,gdy:1});restart()};$(controls,'[data-g="step"]').onclick=()=>{stop();step()};play.onclick=()=>{if(timer!==null)return stop();play.textContent="Ⅱ Pausar";timer=setInterval(step,380)};controls.oninput=restart;restart();redrawOnResize(c,draw);registerCleanup(stop)
}
// Parameter inspector: names, locations, and local multiplicative factors.
const params=[["W¹₁₁","W",0,0],["W¹₁₂","W",0,1],["W¹₂₁","W",1,0],["W¹₂₂","W",1,1],["b¹₁","b",0],["b¹₂","b",1],["W²₁₁","v",0],["W²₁₂","v",1],["b²","c"]];
function getParam(obj,i){const [,group,j,k]=params[i];return group==="W"?obj.W[j][k]:group==="c"?obj.c:obj[group][j]}
function setParam(obj,i,val){const [,group,j,k]=params[i];if(group==="W")obj.W[j][k]=val;else if(group==="c")obj.c=val;else obj[group][j]=val}
function clone(p){return {W:p.W.map(a=>a.slice()),b:p.b.slice(),v:p.v.slice(),c:p.c}}
function numericGradient(p,x,y,i,eps=1e-5){const a=clone(p),b=clone(p),v=getParam(p,i);setParam(a,i,v+eps);setParam(b,i,v-eps);const ra=m.forward(a,x),rb=m.forward(b,x),crosses=ra.z.some((z,j)=>(z>0)!==(rb.z[j]>0)||z===0||rb.z[j]===0);return {value:(lossLogit(ra.q,y)-lossLogit(rb.q,y))/(2*eps),crosses}}
function localFactors(s,i){const [,group,j,k]=params[i],r=s.r;if(group==="W")return [s.d1[j],r.x[k]];if(group==="b")return [s.d1[j],1];if(group==="v")return [s.d2,r.a[j]];return [s.d2,1]}
function backpropTable(root){
 const {c,controls,extra}=labFrame(root,"Mesa de retropropagação","Acompanhe a passagem direta, a reversa e a atualização de todos os parâmetros. Escolha uma linha para conferir o cálculo.",250);
 controls.innerHTML=grid(range("bx1","Entrada x₁",-3,3,.25,1)+range("bx2","Entrada x₂",-3,3,.25,2)+select("btarget","Alvo",[["1","y = 1"],["0","y = 0"]],"1")+range("beta","Taxa η",.01,1,.01,.1)+select("bparam","Parâmetro em foco",params.map((p,i)=>[String(i),p[0]]),"6"));
 const p=m.base(),summary=document.createElement("div");extra.appendChild(summary);let stage=0;
 const read=()=>{const x=[value(root,"bx1"),value(root,"bx2")],y=value(root,"btarget"),eta=value(root,"beta"),idx=value(root,"bparam"),s=m.gradients(p,x,y),next=m.update(p,s.g,eta),after=m.forward(next,x),n=numericGradient(p,x,y,idx);return {x,y,eta,idx,s,next,after,n,afterLoss:lossLogit(after.q,y)}};
 const draw=()=>{const s=read(),r=stage===7?s.after:s.s.r;sync(root,["bx1","bx2","beta"]);
 canvasDraw(c,(ctx,w,h)=>{const X=[w*.13,w*.5,w*.87],Y=[h*.27,h*.70],mid=h*.48,R=Math.min(27,w*.067),green=css("--accent"),blue=css("--blue"),orange=css("--orange"),muted=css("--muted"),paper=css("--paper");const back=stage>=2&&stage<=5,changed=stage>=6,focused=params[s.idx];
 for(let k=0;k<2;k++)for(let i=0;i<2;i++){const active=stage>=4&&back,focus=focused[1]==="W"&&focused[2]===k&&focused[3]===i,col=changed?green:active?orange:blue;if(active)arrow(ctx,X[1]-R,Y[k],X[0]+R,Y[i],focus?muted:col,focus?3.4:1.8);else line(ctx,X[0]+R,Y[i],X[1]-R,Y[k],focus?muted:col,focus?3.4:1.4)}
 for(let k=0;k<2;k++){const col=changed?green:back?orange:blue,focus=focused[1]==="v"&&focused[2]===k;if(back)arrow(ctx,X[2]-R,mid,X[1]+R,Y[k],focus?muted:col,focus?3.5:1.8);else line(ctx,X[1]+R,Y[k],X[2]-R,mid,focus?muted:col,focus?3.5:1.4)}
 ["Entradas","Camada oculta","Saída"].forEach((v,i)=>txt(ctx,v,X[i],12,muted,11,"center",650));
 for(let k=0;k<2;k++){circle(ctx,X[0],Y[k],R,paper,blue);txt(ctx,"x"+(k+1),X[0],Y[k]-8,blue,11);txt(ctx,fmt(r.x[k],2),X[0],Y[k]+8,blue,12);circle(ctx,X[1],Y[k],R,paper,stage>=4&&back?orange:changed?green:blue,2);txt(ctx,stage>=4&&back?"δ"+(k+1):"a"+(k+1),X[1],Y[k]-8,muted,11);txt(ctx,stage>=4&&back?fmt(s.s.d1[k],3):fmt(r.a[k],2),X[1],Y[k]+8,css("--ink"),11);if(stage>=4&&back&&r.z[k]<=0)txt(ctx,"ReLU inativa",X[1],Y[k]+R+12,orange,10)}
 circle(ctx,X[2],mid,R,paper,back?orange:changed?green:blue,2);txt(ctx,back?"δ²":"ŷ",X[2],mid-8,muted,11);txt(ctx,back?fmt(s.s.d2,3):fmt(r.pred,3),X[2],mid+8,css("--ink"),11);txt(ctx,changed?"Parâmetros atualizados":back?"Gradientes ←":"Valores →",w/2,h-15,changed?green:back?orange:blue,12,"center",650);
 });
 const f=localFactors(s.s,s.idx),old=getParam(p,s.idx),g=getParam(s.s.g,s.idx),newVal=getParam(s.next,s.idx),group=params[s.idx][1],dim=group==="W"?"2 × 2":group==="b"?"2 × 1":group==="v"?"1 × 2":"1 × 1";
 const trs=params.map((v,i)=>({active:i===s.idx,cells:['<button type="button" class="param-pick" data-param="'+i+'">'+v[0]+'</button>',fmt(getParam(p,i),5),stage>=(v[1]==="v"||v[1]==="c"?3:5)?fmt(getParam(s.s.g,i),6):"—",stage>=6?fmt(getParam(s.next,i),6):"—"]}));
 summary.innerHTML=stats(stat("Perda inicial",fmt(s.s.loss,6))+stat("Perda após o passo",stage>=7?fmt(s.afterLoss,6):"—")+stat("Predição após o passo",stage>=7?fmt(s.after.pred,6):"—"))+table(["Parâmetro","Inicial","Gradiente","Atualizado"],trs)+'<details class="parameter-inspector" open><summary>Conferência completa: '+params[s.idx][0]+' (grupo '+dim+')</summary><div class="step-info"><p>Gradiente = '+(group==="W"||group==="b"?"δ oculto":"δ de saída")+' × '+(group==="b"||group==="c"?"1 (viés)":group==="W"?"entrada":"ativação")+'</p><p class="step-formula">'+fmt(f[0],6)+' × '+fmt(f[1],6)+' = '+fmt(g,7)+'</p><p>Diferença finita central: '+fmt(s.n.value,7)+'; '+(s.n.crosses?'a perturbação toca ou cruza o canto da ReLU; a estimativa pode divergir da convenção.':'diferença absoluta = '+Math.abs(s.n.value-g).toExponential(3))+'</p><p class="step-formula">Novo valor = '+fmt(old,6)+' − '+fmt(s.eta,2)+' × ('+fmt(g,6)+') = '+fmt(newVal,6)+'</p></div></details>';
 summary.querySelectorAll("[data-param]").forEach(b=>b.onclick=()=>{$(root,"#bparam").value=b.dataset.param;draw()});
 };
 const steps=stepWidget(extra,8,i=>{stage=i;const s=read(),r=s.s.r,g=s.s.g;draw();return [{title:"Forward com parâmetros fixos.",formula:"z¹ = "+vec(r.z)+"; a¹ = "+vec(r.a)+"; z² = "+fmt(r.q,5)+"; ŷ = "+fmt(r.pred,6)},{title:"Calcule a BCE.",formula:"ℒ = "+fmt(s.s.loss,7)},{title:"Calcule o delta de saída.",formula:"δ² = ŷ−y = "+fmt(s.s.d2,7)},{title:"Calcule gradientes dos três parâmetros de saída.",formula:"∂ℒ/∂W² = "+vec(g.v,6)+"; ∂ℒ/∂b² = "+fmt(g.c,6)},{title:"Retropropague e aplique a derivada da ReLU.",formula:"δ¹ = "+vec(s.s.d1,6)+"; derivadas ReLU = "+vec(r.z.map(z=>Number(z>0)),0)},{title:"Calcule os seis gradientes ocultos.",formula:"∂ℒ/∂W¹ = ["+g.W.map(v=>vec(v,6)).join("; ")+"]; ∂ℒ/∂b¹ = "+vec(g.b,6)},{title:"Atualize os nove parâmetros simultaneamente.",formula:"θ ← θ − "+fmt(s.eta,2)+"∇ℒ; confira a coluna Atualizado."},{title:"Refaça o forward e avalie a perda.",formula:"ℒ anterior = "+fmt(s.s.loss,7)+" → ℒ nova = "+fmt(s.afterLoss,7)}][i]},()=>resetValues(root,{bx1:1,bx2:2,btarget:1,beta:.1,bparam:6}),0);
 controls.oninput=e=>{if(e.target.id==="bparam")steps.refresh();else steps.restart()};redrawOnResize(c,draw)
}
function batchGradient(p,batch){if(!batch.length)throw Error("Lote vazio");const gs=batch.map(d=>m.gradients(p,d.x,d.y)),avg=gs.reduce((a,s)=>a+s.loss,0)/batch.length,g={W:[[0,0],[0,0]],b:[0,0],v:[0,0],c:0};params.forEach((v,i)=>setParam(g,i,gs.reduce((a,s)=>a+getParam(s.g,i),0)/batch.length));return {gs,avg,g}}
function trainingCycle(root){
 const {c,controls,extra}=labFrame(root,"Treine a MLP: ciclo por lote","Quatro exemplos do OR, pesos iniciais fixos e ordem A, B, C, D. O gráfico registra avaliações após cada atualização.",245);
 controls.innerHTML=grid(range("teta","Taxa η",.01,1,.01,.3)+select("tb","Tamanho do lote",[["4","4 · lote completo"],["2","2 · mini-batch"],["1","1 · exemplo único"]],"4")+select("tparam","Gradiente a inspecionar",params.map((v,i)=>[String(i),v[0]]),"6")+select("tspeed","Velocidade de treino",[["1","1 atualização por quadro"],["5","5 atualizações por quadro"],["20","20 atualizações por quadro"]],"5"))+'<div class="toolrow"><button class="primary" data-t="phase">Próxima fase →</button><button class="secondary" data-t="epoch">+1 época</button><button class="secondary" data-t="play">▶ Treinar</button><button class="secondary" data-t="reset">↺ Reiniciar</button></div>';
 let p=m.base(),epoch=0,it=0,cursor=0,phase=0,history=[m.metrics(p).loss],timer=null,last=null;const limit=1000,play=$(controls,'[data-t="play"]');
 const stop=()=>{if(timer!==null)clearInterval(timer);timer=null;play.textContent="▶ Treinar"};
 const read=()=>{const n=value(root,"tb"),eta=value(root,"teta"),idx=value(root,"tparam"),batch=data.slice(cursor,cursor+n),s=batchGradient(p,batch);return {n,eta,idx,batch,s,start:cursor}};
 function draw(){sync(root,["teta"]);const q=m.metrics(p),r=read();canvasDraw(c,(ctx,w,h)=>{const ax=plotAxes(ctx,w,h,0,Math.max(10,it),0,Math.max(.75,...history)*1.1,"Atualizações","BCE média");ctx.beginPath();ctx.strokeStyle=css("--accent");ctx.lineWidth=2.3;history.forEach((v,i)=>i?ctx.lineTo(ax.X(i),ax.Y(v)):ctx.moveTo(ax.X(i),ax.Y(v)));ctx.stroke();circle(ctx,ax.X(it),ax.Y(q.loss),5,css("--accent"),css("--paper"),1.5)});
 const cur=phase===3&&last?last:r,shown=phase===3?"Atualização aplicada":phase===2?"Gradiente médio calculado":phase===1?"Perda média calculada":"Forward do próximo lote",g=cur.s.g,gval=getParam(g,cur.idx);
 extra.innerHTML=stats(stat("Épocas completas",epoch)+stat("Atualizações",it)+stat("BCE média (todos)",fmt(q.loss,6))+stat("Acurácia de treino",Math.round(q.acc*100)+"%"))+'<div class="step-info"><b>'+shown+'</b><p>Exemplos do lote: '+cur.batch.map((_,i)=>"ABCD"[cur.start+i]).join(", ")+'</p><p class="step-formula">'+(phase===0?"Predições calculadas no mesmo estado anterior.":phase===1?"Jᴮ = "+fmt(cur.s.avg,6):"∂Jᴮ/∂"+params[cur.idx][0]+" = "+fmt(gval,7)+(phase===3?"; atualização concluída.":"; média dos gradientes: "+vec(cur.s.gs.map(s=>getParam(s.g,cur.idx)),6)))+'</p></div>'+
 table(["Exemplo","Alvo","Predição do lote","BCE","Gradiente em foco"],cur.s.gs.map((s,i)=>({active:true,cells:["ABCD"[cur.start+i],cur.batch[i].y,fmt(s.r.pred,5),phase>=1?fmt(s.loss,5):"—",phase>=2?fmt(getParam(s.g,cur.idx),6):"—"]})))+
 '<h4>Predições nos parâmetros atuais</h4>'+table(["Exemplo","Alvo","Predição","Classe"],q.rs.map((s,i)=>({active:i>=cursor&&i<cursor+r.n,cells:["ABCD"[i],s.y,fmt(s.pred,5),Number(s.pred>=.5)]})))+'<p class="lab-description">Limite de '+limit+' épocas completas. Alterar o tamanho do lote reinicia o experimento. A taxa pode mudar entre atualizações. A ordem fixa facilita a comparação dos passos.</p>';
 }
 function apply(){if(epoch>=limit)return false;const r=read();last=r;p=m.update(p,r.s.g,r.eta);it++;cursor+=r.n;if(cursor>=4){cursor=0;epoch++}history.push(m.metrics(p).loss);return true}
 function doPhase(){if(epoch>=limit&&phase!==2)return;stop();if(phase===0)phase=1;else if(phase===1)phase=2;else if(phase===2){if(apply())phase=3}else phase=0;draw()}
 const reset=()=>{stop();p=m.base();epoch=it=cursor=phase=0;history=[m.metrics(p).loss];last=null;draw()};
 $(controls,'[data-t="phase"]').onclick=doPhase;
 $(controls,'[data-t="epoch"]').onclick=()=>{stop();const goal=epoch+1;while(epoch<goal&&epoch<limit)apply();phase=3;draw()};
 play.onclick=()=>{if(timer!==null)return stop();if(epoch>=limit)return;play.textContent="Ⅱ Pausar";timer=setInterval(()=>{for(let k=0;k<value(root,"tspeed")&&epoch<limit;k++)apply();phase=3;draw();if(epoch>=limit)stop()},125)};
 $(controls,'[data-t="reset"]').onclick=()=>{resetValues(root,{teta:.3,tb:4,tparam:6,tspeed:5});reset()};
 controls.oninput=e=>{if(e.target.id==="tb")reset();else{if(e.target.id==="teta"&&phase!==3)phase=0;if(phase===3&&last)last.idx=value(root,"tparam");draw()}};
 draw();redrawOnResize(c,draw);registerCleanup(stop)
}
P.extend({"loss-compare":lossLab,"derivative-scope":derivativeLab,"gradient-map":gradientMap,"chain-graph":chainLab,"descent-compare":descentCompare,"backprop-table":backpropTable,"training-cycle":trainingCycle},{scalarLoss,multiclassLoss,lossRecord,derivativeRecord,bowl,bowlGrad,chainRecord,descentNext,params,getParam,numericGradient,batchGradient});
})();
