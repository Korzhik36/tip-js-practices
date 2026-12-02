const url=process.env.SMOKE_URL??'http://127.0.0.1:5505';
for(const [path,expected] of [['/health/live',200],['/health/ready',200],['/api/tasks',200]]){
 const res=await fetch(url+path);if(res.status!==expected)throw Error(`${path}: HTTP ${res.status}`);
 console.log(`${path}: HTTP ${res.status}`);
}
