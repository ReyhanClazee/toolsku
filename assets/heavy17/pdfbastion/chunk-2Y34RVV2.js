function r(l){let e=l.slice(1);e.length===3&&(e=[...e].map(t=>t+t).join(""));let n=t=>Number.parseInt(e.slice(t,t+2),16);return[n(0),n(2),n(4),e.length===8?n(6):255]}export{r as a};
