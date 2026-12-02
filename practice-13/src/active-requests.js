export function createActiveRequestTracker() {
  let count=0,draining=false;
  const waiters=new Set();
  return {
    enter() {if(draining) return false; count+=1;return true;},
    leave() { if(count > 0) count-=1; if(count===0){for(const done of waiters)done();waiters.clear();} },
    get count(){return count;},
    startDraining(){draining=true; if(count===0){for(const done of waiters)done();waiters.clear();}},
    get draining(){return draining;},
    waitForZero(){if(count===0)return Promise.resolve();return new Promise(resolve=>waiters.add(resolve));}
  };
}
