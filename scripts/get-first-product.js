(async ()=>{
  try{
    const r = await fetch('http://localhost:3001/api/v1/products');
    const j = await r.json();
    console.log(j.data && j.data.length ? j.data[0].id : 'no-products');
  }catch(e){console.error('fetch error', e); process.exit(1);} 
})();