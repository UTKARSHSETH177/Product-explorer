(async ()=>{
  try{
    const r = await fetch('http://localhost:3001/api/v1/categories');
    const j = await r.json();
    console.log(j[0] ? j[0].id : 'no-categories');
  }catch(e){console.error('fetch error', e); process.exit(1);} 
})();