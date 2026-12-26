const vm=require('node:vm'),assert=require('node:assert'),fs=require('node:fs')
const src=fs.readFileSync('dist/auth.js','utf8')
const ctx={syncChain:Promise.resolve(),pendingState:null,syncTimer:null,clearTimeout,currentUser:{id:1},accessAllowed:true,syncRevision:null,syncConflict:false,sessionStorage:{removeItem(){}},syncStatus(){},window:{dispatchEvent(){}},Event,sessionGeneration:1}
let sent=[]
ctx.supabase={rpc:async(_,v)=>{sent.push(v.next_data);return sent.length===1?{error:'offline'}:{data:{saved:true}}}}
vm.runInNewContext(src.slice(src.indexOf('let saveSequence'),src.indexOf('function workspaceIsBusy')),ctx)
;(async()=>{for(const x of [1,2]){ctx.pendingState=x;ctx.flushCloudState()}await ctx.syncChain;await ctx.flushCloudState();assert.deepEqual(sent,[1,2]);assert.equal(ctx.pendingState,null)})()
