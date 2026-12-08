import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomUUID, randomInt} from 'node:crypto';
import {isCorrect} from './public/content.mjs';
import {arenaQuestions as questions} from './arena-questions.mjs';

const matches = new Map();
const ROUND_MS = 18000;
const REVEAL_MS = 4200;
const POINTS = [100, 75, 50, 25];
const files = {
  '/': ['index.html','text/html'],
  '/style.css': ['style.css','text/css'],
  '/app.mjs': ['app.mjs','text/javascript'],
  '/content.mjs': ['content.mjs','text/javascript']
};
function makeRoom(type) {
  let code;
  do { code = randomInt(0x100000, 0xffffff).toString(16).toUpperCase(); } while (matches.has(code));
  const indices = questions.map((_, index) => index);
  for (let index = indices.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [indices[index], indices[other]] = [indices[other], indices[index]];
  }
  const room = {code,type,players:[],phase:'lobby',round:0,indices:indices.slice(0,5),answers:new Map(),deadline:0};
  matches.set(code, room);
  return room;
}
function openQuestion(room, now) {
  room.phase = 'question';
  room.deadline = now + ROUND_MS;
  room.answers.clear();
}
function advance(room, now) {
  if (room.phase === 'question' && (now >= room.deadline || room.answers.size === room.players.length)) {
    room.phase = 'reveal';
    room.deadline = now + REVEAL_MS;
  } else if (room.phase === 'reveal' && now >= room.deadline) {
    if (++room.round === room.indices.length) room.phase = 'finished';
    else openQuestion(room, now);
  }
}
function state(room, player, now) {
  const question = questions[room.indices[room.round]];
  return {
    code:room.code,type:room.type,phase:room.phase,round:room.round+1,total:room.indices.length,
    players:room.players.map(({id,name,score})=>({name,score,me:id===player.id})),
    canStart:room.type==='private' && room.players[0]===player && room.players.length>=2,
    deadline:room.deadline, now,
    prompt:room.phase==='question'||room.phase==='reveal'?question.prompt:null,
    reveal:room.phase==='reveal'?{answer:question.answer,why:question.why}:null,
    result:room.answers.get(player.id)??null
  };
}
const server = createServer(async (req,res)=>{
  const url = new URL(req.url,'http://localhost');
  const send = (status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
  try {
    if (['GET','HEAD'].includes(req.method) && Object.hasOwn(files,url.pathname)) {
      const [file,type]=files[url.pathname];
      res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});
      return res.end(req.method==='HEAD'?undefined:await readFile(new URL('./public/'+file,import.meta.url)));
    }
    if (req.method!=='POST' || !url.pathname.startsWith('/api/')) return send(404,{error:'Page not found.'});
    let body='';
    for await (const chunk of req){body+=chunk;if(body.length>4096)return send(413,{error:'Request too large.'});}
    const data=JSON.parse(body||'{}');
    const now=Date.now();
    const action=url.pathname.slice(5);
    if(action==='join'){
      const name=typeof data.name==='string'?data.name.trim().slice(0,24):'';
      if(!name)return send(400,{error:'Enter a player name.'});
      let room;
      if(data.mode==='random'){
        room=[...matches.values()].find(match=>match.type==='random'&&match.phase==='lobby'&&match.players.length<3)??makeRoom('random');
      } else if(data.mode==='create') room=makeRoom('private');
      else if(data.mode==='code') room=matches.get(String(data.code).trim().toUpperCase());
      if(!room || room.phase!=='lobby' || room.players.length>=4 || (data.mode==='code'&&room.type!=='private')) return send(409,{error:'That room is unavailable. Check the code or start a new room.'});
      const player={id:randomUUID(),name,score:0,seen:now};
      room.players.push(player);
      room.touched=now;
      if(room.type==='random'&&room.players.length===3)openQuestion(room,now);
      return send(200,{token:player.id,state:state(room,player,now)});
    }
    const room=matches.get(data.code);
    const player=room?.players.find(item=>item.id===data.token);
    if(!player)return send(404,{error:'This room has ended. Join a new game.'});
    player.seen=now;
    room.touched=now;
    advance(room,now);
    if(action==='leave'){
      if(room.phase==='lobby')room.players=room.players.filter(item=>item!==player);
      if(!room.players.length)matches.delete(room.code);
      return send(200,{});
    }
    if(action==='start'){
      if(room.phase!=='lobby'||room.type!=='private'||room.players[0]!==player||room.players.length<2)return send(409,{error:'The host can start once two or more players have joined.'});
      openQuestion(room,now);
    }
    if(action==='answer'){
      if(room.phase!=='question'||data.round!==room.round+1||room.answers.has(player.id))return send(409,{error:'This answer window has closed.'});
      const answer=typeof data.answer==='string'?data.answer.trim().slice(0,160):'';
      if(!answer)return send(400,{error:'Type your answer first.'});
      const correct=isCorrect(questions[room.indices[room.round]],answer);
      const rank=[...room.answers.values()].filter(result=>result.correct).length;
      const coins=correct?POINTS[rank]:0;
      player.score+=coins;
      room.answers.set(player.id,{correct,coins});
      advance(room,now);
    }
    if(!['state','start','answer'].includes(action))return send(404,{error:'Action not found.'});
    return send(200,state(room,player,now));
  } catch {
    if(!res.headersSent)send(400,{error:'Unable to process this request.'});
    else res.end();
  }
});
setInterval(()=>{
  const now=Date.now();
  for(const [code,room] of matches){
    if(room.phase==='lobby')room.players=room.players.filter(player=>now-player.seen<25000);
    advance(room,now);
    if(!room.players.length||now-room.touched>7200000)matches.delete(code);
  }
},1000).unref();
server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Design Arcade is running'));
