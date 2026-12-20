// mongosh 2.x, MongoDB 6+. Run after loading films.json. No writes.
{
  const films=db.getSiblingDB("sg075103_films").films;
  const source=films.find().toArray();
  const whole=v=>typeof v==="number" && Number.isSafeInteger(v);
  const bad=source.filter(r=>!/^tt[0-9]+$/.test(r._id)||typeof r.title!=="string"||!r.title.trim()||
    !whole(r.year)||r.year<2004||r.year>2013||!whole(r.budget)||r.budget<=0||
    !(r.gross===null || (whole(r.gross)&&r.gross>=0)));
  const missing=films.countDocuments({gross:null});
  printjson({periodRows:source.length,invalid:bad.length,missing});
  if (source.length!==1007 || bad.length || missing!==15) throw Error("Check source and types");
  const usable={gross:{$type:"number",$gte:0},budget:{$gt:0},year:{$gte:2004,$lte:2013}};
  const n=films.countDocuments(usable);
  const pct=(a,b)=>({$round:[{$multiply:[100,{$divide:[a,b]}]},2]});
  // The budget ranges have inclusive lower limits and exclusive upper limits.
  const risk=films.aggregate([
    {$match:usable},
    {$bucket:{groupBy:"$budget",boundaries:[0,25000000,100000000,1000000000],
      default:"outside",output:{films:{$sum:1},below:{$sum:{$cond:[{$lt:["$gross","$budget"]},1,0]}}}}},
    {$set:{belowPct:pct("$below","$films")}},{$sort:{_id:1}}
  ]).toArray();
  print("Q1: _id is the budget band lower limit in 2013 USD");printjson(risk);
  // Ranking before grouping preserves gross order in each pushed array.
  const concentration=films.aggregate([
    {$match:usable},
    {$set:{period:{$cond:[{$lt:["$year",2009]},"2004-08","2009-13"]}}},
    {$sort:{period:1,gross:-1,_id:1}},
    {$group:{_id:"$period",films:{$sum:1},total:{$sum:"$gross"},ranked:{$push:"$gross"}}},
    {$set:{k:{$toInt:{$ceil:{$divide:["$films",10]}}}}},
    {$set:{topGross:{$sum:{$slice:["$ranked","$k"]}}}},
    {$project:{films:1,k:1,total:1,topGross:1,sharePct:pct("$topGross","$total")}},
    {$sort:{_id:1}}
  ]).toArray();
  print("Q2: gross concentration by release period");printjson(concentration);
  const add=(a,key)=>a.reduce((s,r)=>s+Number(r[key]),0);
  const direct=source.filter(r=>r.gross!==null);
  if(n!==992 || direct.length!==n || risk.length!==3 || concentration.length!==2 ||
     add(risk,"films")!==n || add(concentration,"films")!==n ||
     add(risk,"below")!==direct.filter(r=>r.gross<r.budget).length ||
     add(concentration,"total")!==add(direct,"gross")) throw Error("Totals disagree");
  printjson({verifiedFilms:n,below:add(risk,"below"),grossUSD:add(direct,"gross")});
}
