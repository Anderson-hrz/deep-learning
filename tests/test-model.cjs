"use strict";
const assert=require("node:assert/strict");
global.window=global;
require("../assets/catalog.js");
require("../courses/redes-neurais/content.js");
require("../courses/redes-neurais/chapters/fundamentos.js");
require("../courses/redes-neurais/chapters/arquitetura.js");
require("../courses/redes-neurais/chapters/aprendizado.js");
require("../courses/redes-neurais/chapters/consolidacao.js");
require("../assets/labs.js");
require("../assets/labs-aprendizado.js");
require("../assets/labs-consolidacao.js");
const m=PortalLabs.math,p=m.base(),x=[1,2],y=1,e=1e-5;
const r=m.forward(p,x), old=m.gradients(p,x,y),g=old.g;
assert.equal(r.z[0],1.5);assert.equal(r.z[1],-.5);assert.equal(r.a[1],0);
assert.ok(Math.abs(r.pred-0.73105857863)<1e-10);
assert.ok(Math.abs(old.loss-0.313261687518)<1e-10);
let worst=0;
function check(arr,idx,exact){let saved=arr[idx];arr[idx]=saved+e;let a=m.gradients(p,x,y).loss;arr[idx]=saved-e;let b=m.gradients(p,x,y).loss;arr[idx]=saved;worst=Math.max(worst,Math.abs((a-b)/(2*e)-exact))}
for(let i=0;i<2;i++){check(p.b,i,g.b[i]);check(p.v,i,g.v[i]);for(let j=0;j<2;j++)check(p.W[i],j,g.W[i][j])}
check(p,"c",g.c);
assert.ok(worst<1e-7,"Erro de gradiente numérico: "+worst);
let q=p;const initial=m.metrics(q);
for(let i=0;i<300;i++)q=m.trainStep(q,.3);
const trained=m.metrics(q);
assert.ok(trained.loss<initial.loss);assert.equal(trained.acc,1);
assert.equal(COURSE_CATALOG.length,1);assert.equal(COURSE_CONTENT["redes-neurais"].lessons.length,20);
assert.equal(new Set(COURSE_CONTENT["redes-neurais"].lessons.map(l=>l.id)).size,20);
const labIds=COURSE_CONTENT["redes-neurais"].lessons.flatMap(l=>[...l.body.matchAll(/data-lab="([^"]+)"/g)].map(m=>m[1]));
assert.deepEqual(labIds,["learn-rule","linear-algebra","function-composition","neuron","activation","xor","architecture","forward","output-interpretation","loss-compare","derivative-scope","gradient-map","chain-graph","descent-compare","backprop-table","training-cycle","split-organizer","generalization-view","configuration-compare","final-playground"]);
console.log(JSON.stringify({forward:r.pred,loss:old.loss,maxGradientError:worst,initialTrainingLoss:initial.loss,trainedLoss:trained.loss,trainingAccuracy:trained.acc,labs:labIds},null,2));

// Regression checks for the new Módulo I.
assert.deepEqual(m.bestThreshold(),{t:4.5,correct:6});
assert.equal(m.rulePrediction([2,3],5),1);
assert.equal(m.ruleMetrics(3).filter(r=>r.p===r.y).length,4);
assert.deepEqual(m.algebra("mat",[1,2],[],[[.5,.5],[-1,.5]]).result,[1.5,0]);
assert.deepEqual(m.algebra("mat",[1,2],[],[[.5,.5],[-1,.5],[1,0]]).result,[1.5,0,1]);
assert.deepEqual(m.algebra("add",[1,2],[3,4],[]).result,[4,6]);
assert.deepEqual(m.algebra("hadamard",[1,2],[3,4],[]).result,[3,8]);
assert.equal(m.algebra("dot",[2,-1],[3,4],[]).result,2);
assert.ok(m.algebra("mat",[1,2,3],[],[[1,2],[3,4]]).error);
assert.ok(m.algebra("dot",[1,2],[1,2,3],[]).error);
assert.ok(m.algebra("dot",[NaN,2],[1,2],[]).error);
const fn=m.functionValues(2,2,1,"square");
assert.deepEqual([fn.fx,fn.gfx,fn.fgx],[5,25,9]);
assert.equal(m.functionValues(-2,1,0,"relu").gfx,0);
assert.equal(m.functionValues(2,2,1,"shift").gfx,6);
const co=COURSE_CONTENT["redes-neurais"];
assert.equal(co.modules.length,4);
assert.equal(co.modules[0].ids.length,3);
assert.equal(co.modules[3].ids.length,4);
assert.deepEqual(co.modules.flatMap(m=>m.ids),co.lessons.map(l=>l.id));
for(const l of co.lessons.slice(0,9)){assert.equal([...l.body.matchAll(/<form class="quiz"/g)].length,3);assert.equal(l.status,"complete")}
assert.deepEqual(co.lessons.slice(3).map(l=>l.id),["neuronio","ativacoes","nao-linearidade","camadas","propagacao","saidas","perdas","derivadas","gradiente","regra-cadeia","descida-gradiente","retropropagacao","treinamento","avaliacao","generalizacao","hiperparametros","projeto-final"]);
console.log("Módulo I: regra, álgebra, funções e mapa do curso passaram nos testes.");

assert.equal(co.modules[1].ids.length,6);
assert.equal(co.modules[1].state,"Completo");
assert.equal(co.modules[2].ids.length,7);
assert.equal(co.lessons[9].status,"complete");
const neg=m.activationValues(-2),zero=m.activationValues(0),pos=m.activationValues(2);
assert.deepEqual(zero.map(v=>v.a),[0,0,.5,0]);
assert.equal(neg[0].a,-2);assert.equal(neg[1].a,0);
assert.ok(Math.abs(neg[2].a-.119202922)<1e-9);
assert.ok(Math.abs(pos[3].a-.96402758)<1e-8);
for(const task of ["and","or","xor"])for(const x of [0,1])for(const y of [0,1])
 assert.equal(Number(m.logicScore(task,"built",x,y)>=0),m.logicTarget(task,x,y));
assert.deepEqual(m.architecture([2,2,1]).layers.map(l=>l.total),[6,3]);
assert.deepEqual([m.architecture([2,2,1]).weights,m.architecture([2,2,1]).biases,m.architecture([2,2,1]).total],[6,3,9]);
assert.equal(m.architecture([3,4,2]).total,26);
assert.throws(()=>m.architecture([2,0]));
const sm=m.normalizedExp([2,1,0]);
assert.ok(Math.abs(sm.p[0]-.6652409558)<1e-9);
assert.ok(Math.abs(sm.p.reduce((s,v)=>s+v,0)-1)<1e-12);
for(const offset of [-1000,1000])assert.deepEqual(m.normalizedExp([2,1,0].map(v=>v+offset)).p,sm.p);
assert.equal(m.normalizedExp([1,1,1]).classIndex,0);
assert.equal(m.forward(m.base(),[0,0]).q,-.2);
console.log("Módulo II: ativações, solução AND/OR/XOR, dimensões, parâmetros, propagação e softmax passaram nos testes.");

// Module III: formulas, finite differences, gradient aggregation and course registry.
assert.equal(co.modules[2].state,"Completo");
assert.equal(co.lessons.reduce((a,l)=>a+[...l.body.matchAll(/<form class="quiz"/g)].length,0),61);
assert.ok(co.lessons.every(l=>l.status==="complete"));
assert.equal(m.scalarLoss("abs",6,4),2);
assert.equal(m.scalarLoss("square",6,4),4);
assert.equal(m.scalarLoss("bce",1,1),0);
assert.equal(m.scalarLoss("bce",0,1),Infinity);
assert.ok(Math.abs(m.lossRecord("bce",1,1).loss-.313261687518)<1e-10);
assert.ok(Math.abs(m.lossRecord("bce",1,0).loss-1.313261687518)<1e-10);
assert.ok(Number.isFinite(m.lossRecord("bce",-1000,1).loss));
assert.ok(Math.abs(m.multiclassLoss([2,1,0],1)-1.4076059644)<1e-10);
assert.equal(m.multiclassLoss([1002,1001,1000],1),m.multiclassLoss([2,1,0],1));
const d=m.derivativeRecord("square",2,.1);
assert.ok(Math.abs(d.secant-4.1)<1e-10);assert.equal(d.exact,4);
assert.equal(m.derivativeRecord("relu",0,.1).exact,null);
assert.equal(m.derivativeRecord("relu",0,.1).secant,1);
assert.equal(m.derivativeRecord("relu",0,-.1).secant,-0);
assert.equal(m.bowl(0,1),8);assert.deepEqual(m.bowlGrad(0,1),[-4,4]);
assert.equal(m.chainRecord("chain",1).d,12);assert.equal(m.chainRecord("branch",1).d,5);
for(const kind of ["chain","branch"]) for(const x of [-2,0,1,2.5]) {const r=m.chainRecord(kind,x);assert.ok(Math.abs(r.d-r.fd)<1e-7)}
assert.ok(Math.abs(m.descentNext([-1],.1)[0]+.4)<1e-10);
assert.deepEqual(m.descentNext([0,1],.5),[2,-1]);
assert.equal(m.descentNext(m.descentNext([-1],1),1)[0],-1);
for(let i=0;i<m.params.length;i++){const ng=m.numericGradient(p,x,1,i);assert.equal(ng.crosses,false);assert.ok(Math.abs(ng.value-m.getParam(g,i))<1e-7)}
const updated=m.update(p,g,.1);
assert.ok(Math.abs(m.gradients(updated,x,1).loss-.2642359864)<1e-9);
const sample=[{x:[0,0],y:0},{x:[0,1],y:1},{x:[1,0],y:1},{x:[1,1],y:1}];
const b=m.batchGradient(p,sample);
assert.ok(Math.abs(b.avg-m.metrics(p).loss)<1e-12);
const u=m.update(p,b.g,.3),u0=m.trainStep(p,.3);
for(let i=0;i<m.params.length;i++)assert.ok(Math.abs(m.getParam(u,i)-m.getParam(u0,i))<1e-12);
for(const n of [1,2,4]){let model=m.base(),it=0;for(let ep=0;ep<300;ep++)for(let start=0;start<4;start+=n){model=m.update(model,m.batchGradient(model,sample.slice(start,start+n)).g,.3);it++}assert.equal(it,300*4/n);assert.ok(m.metrics(model).loss<m.metrics(p).loss);assert.equal(m.metrics(model).acc,1)}
console.log("Módulo III: perdas, diferenças finitas, derivadas, cadeia, descida, nove gradientes e treinamento 1/2/4 passaram nos testes.");

// Module IV: synthetic data, arbitrary dense MLP, regularization and evaluation selection.
assert.equal(co.modules[3].state,"Completo");
for(const task of ["linear","xor","circles"]){
 const data=m.syntheticData(task,42,90,0),sub=m.syntheticData(task,42,12,.25);
 assert.deepEqual([data.train.length,data.val.length,data.test.length],[90,30,30]);
 assert.equal(new Set([...data.train,...data.val,...data.test].map(v=>v.id)).size,150);
 for(const a of [data.train,data.val,data.test]){assert.equal(a.filter(v=>v.y===0).length,a.length/2);assert.ok(a.every(v=>m.cleanLabel(task,v.x)===v.y))}
 assert.deepEqual(sub.val,data.val);assert.deepEqual(sub.test,data.test);
 assert.equal(sub.train.filter(v=>v.y!==v.clean).length,3);assert.equal(sub.flipped,3);
 assert.ok(sub.train.every(v=>data.train.some(w=>w.id===v.id)));
 assert.deepEqual(m.syntheticData(task,42,90,0),data);
}
const cfg={depth:2,width:4,width2:3,act:"tanh",seed:7,init:"auto",eta:.15,batch:15,lambda:.02,dataSeed:42};
const ds=m.syntheticData("xor",42,90,0),net=m.initDense([2,4,3,1],"tanh",7);
assert.deepEqual(net,m.initDense([2,4,3,1],"tanh",7));
assert.equal(m.paramCount(net),31);
const ex=ds.train[0],xv=ex.x,yv=ex.y;
const gg=m.denseGrad(net,xv,yv);let maxDenseError=0,maxRegError=0;
const batch=ds.train.slice(0,4),rg=m.denseBatch(net,batch,.02);
for(let l=0;l<net.layers.length;l++){
 const p=net.layers[l],gp=gg.g[l],reg=rg.g[l];
 const check=(arr,garr,regarr,k)=>{const t=arr[k],h=1e-5;arr[k]=t+h;const a=m.denseGrad(net,xv,yv).loss,ra=m.denseBatch(net,batch,.02).objective;arr[k]=t-h;const b=m.denseGrad(net,xv,yv).loss,rb=m.denseBatch(net,batch,.02).objective;arr[k]=t;maxDenseError=Math.max(maxDenseError,Math.abs((a-b)/(2*h)-garr[k]));maxRegError=Math.max(maxRegError,Math.abs((ra-rb)/(2*h)-regarr[k]))};
 for(let j=0;j<p.W.length;j++){for(let i=0;i<p.W[j].length;i++)check(p.W[j],gp.W[j],reg.W[j],i);check(p.b,gp.b,reg.b,j)}
}
assert.ok(maxDenseError<1e-7);assert.ok(maxRegError<1e-7);
for(const act of ["relu","tanh"]){const n=m.initDense([2,2,1],act,8,"symmetric");const g=m.denseGrad(n,[.2,.3],1);assert.equal(g.r.a[1][0],g.r.a[1][1]);assert.equal(g.delta[0][0],g.delta[0][1]);const up=m.denseUpdate(n,g.g,.1);assert.deepEqual(up.layers[0].W[0],up.layers[0].W[1]);assert.equal(up.layers[1].W[0][0],up.layers[1].W[0][1])}
for(const widths of [[2,1],[2,4,1],[2,4,3,1]]){const n=m.initDense(widths,"relu",7);const rr=m.denseForward(n,[1,2]);assert.ok(rr.pred>=0&&rr.pred<=1);assert.equal(rr.a.length,widths.length);assert.equal(m.paramCount(n),m.architecture(widths).total)}
const runCfg={...cfg,depth:1,width:8,lambda:0},rA=m.newRun(runCfg,ds),rB=m.newRun(runCfg,ds),start=rA.val.loss;
for(let ep=0;ep<100;ep++){assert.ok(m.runEpoch(rA,ds));assert.ok(m.runEpoch(rB,{...ds,test:[]}))}
assert.deepEqual(rA.net,rB.net);assert.deepEqual(rA.best,rB.best);assert.equal(rA.iter,600);assert.ok(rA.val.loss<start);
assert.ok(rA.best.val.loss<=rA.val.loss+1e-12);
assert.equal(rA.best.val.loss,Math.min(...rA.history.map(v=>v.val)));
assert.deepEqual(m.chooseCheckpoint([rA,rB]),{index:0,checkpoint:rA.best});
const hold=m.denseMetrics(rA.best.net,ds.test),acc=(hold.confusion[0][0]+hold.confusion[1][1])/30;
assert.ok(Math.abs(hold.acc-acc)<1e-12);
assert.ok(Math.abs(m.summaryStats([.4,.44,.48]).sd-.04)<1e-12);
console.log("Módulo IV: dados disjuntos e reproduzíveis, MLP densa e L2, simetria, seleção por validação e teste isolado passaram.",{maxDenseError,maxRegError,initialVal:start,finalVal:rA.val.loss,holdoutAccuracy:hold.acc});
