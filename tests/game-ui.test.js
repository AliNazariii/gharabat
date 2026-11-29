import test from "node:test";
import assert from "node:assert/strict";
import { draw, gameView, mapNodes } from "../public/js/game.js";
const group={id:"g",scope:"meaning",title:"بسته",questionTopic:"qq",answerTopic:"aa"};
const q={id:"q-1",group:"g",number:1,stem:"کدام؟",options:["از تو حرکت از خدا برکت","دو","سه","چهار"],correct:[2,4],analysis:"پاسخ",playable:true};
const ctx=(query, qs=[q])=>({params:new URLSearchParams(query),game:{groups:[group],questions:qs}});
test("random draws visit every question once and preserve the source array",()=>{
  const pool=Array.from({length:420},(_,i)=>i);
  const result=draw(pool,pool.length);
  assert.deepEqual([...result].sort((a,b)=>a-b),pool);
  assert.equal(new Set(draw(pool,10)).size,10);
});
test("every question in a group can be opened; only gradable items are drawn",()=>{
  const disputed={...q,id:"q-2",number:2,playable:false};
  assert.match(gameView(ctx("group=g",[q,disputed])),/href="#\/game\?question=q-2"/);
  assert.match(gameView(ctx("question=q-2",[disputed])), /بررسی در کتاب/);
  assert.doesNotMatch(gameView(ctx("question=q-1")), /class="analysis-text"/);
});
test("map links identify a passage actually appearing in the selected question and source",()=>{
  const nodes=[{id:"p",type:"phrase",label:q.options[0]},{id:"x",type:"phrase",label:"یک عبارت دیگر"}];
  const edges=[{from:"p",to:"qq",topicId:"qq"},{from:"x",to:"qq",topicId:"qq"}];
  assert.deepEqual(mapNodes({nodes,edges},q,group).map(n=>n.id),["p"]);
});
