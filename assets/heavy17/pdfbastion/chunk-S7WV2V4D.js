function s(i,t=new Set){for(let e of i)if(e.type==="image")t.add(e.address);else if(e.type==="quote")s(e.blocks,t);else if(e.type==="list")for(let o of e.items)s(o.blocks,t);return t}export{s as a};
