// Start mongosh from the assignment2 directory. Requires write access only to this database.
{
  const dbFilms = db.getSiblingDB("sg075103_films");
  const rows = JSON.parse(require("fs").readFileSync("films.json","utf8"));
  if (rows.length !== 1007 || new Set(rows.map(r=>r._id)).size!==1007)
    throw Error("Expected 1,007 distinct film records");
  if (dbFilms.getCollectionNames().includes("films"))
    throw Error("Existing films preserved. Check the collection before running analysis.");
  dbFilms.films.insertMany(rows);
  printjson({loaded:dbFilms.films.countDocuments({}), sample:dbFilms.films.findOne()});
}
