(async ()=>{
  try{
    const r = await fetch('http://host.docker.internal:3001/api/v1/products');
    const j = await r.json();
    console.log('status', r.status, 'total', j.total || (j.data && j.data.length));
  }catch(e){
    console.error('fetch error', e);
    process.exit(1);
  }
})();