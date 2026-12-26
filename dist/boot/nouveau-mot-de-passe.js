const params=new URLSearchParams(location.search);params.set('recovery','1');location.replace('/?'+params.toString()+location.hash);
