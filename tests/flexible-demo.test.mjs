import assert from 'node:assert/strict';
import test from 'node:test';
import {replay,countWriters,target,point} from '../site/flexible-demo-model.mjs';
test('six stable places, at most five writers, explicitly requested models',()=>{
 for(const s of replay){assert.deepEqual(s.agents.map(a=>a.place),[1,2,3,4,5,6]);assert.ok(countWriters(s)<=5);for(const a of s.agents)assert.equal(a.requested,true)}
 assert.equal(countWriters(replay[0]),5);
});
test('fictional dossier goes through parallel review, correction, second review, gate and only then merge',()=>{
 assert.deepEqual(replay[1].moves,[{from:2,to:4},{from:2,to:5}]);
 assert.deepEqual(replay[1].agents.filter(a=>a.ticket===target).map(a=>a.role),['Spec review','Rules review']);
 assert.deepEqual(replay[2].moves,[{from:4,to:2}]);assert.equal(replay[2].agents[1].role,'Fixing');
 assert.deepEqual(replay[3].moves,[{from:2,to:1},{from:2,to:6}]);
 assert.deepEqual(replay[4].moves,[{from:1,to:'gate'},{from:6,to:'gate'}]);
 assert.equal(replay[4].gate,'Testing DEMO-07');assert.equal(replay.filter(s=>s.merged).length,1);assert.equal(replay.at(-1).gate,'Passed DEMO-07');
 for(const s of replay){for(const m of s.moves){assert.ok(point(m.from));assert.ok(point(m.to));}}
});
