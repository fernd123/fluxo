db = db.getSiblingDB("FLUXO");

db.createCollection("users");
db.createCollection("groups");
db.createCollection("dashboard");
db.createCollection("data-source");
db.createCollection("files");
db.createCollection("features");

db.groups.insert({
  _id: ObjectId("135792467811111111111110"),
  role: "FLUXO_ADMIN_ROLE",
  name: "ADMIN",
  users: [ObjectId("135792467811111111111111")]
});

db.users.insert({
  _id: ObjectId("135792467811111111111111"),
  role: [ObjectId("135792467811111111111110")],
  name: "FLUXO",
  email: "root",
  password: "$2a$10$J48xu5KAqobLzvD8FX1LOem7NZUMuXPHID1uSHzbzTbM.wGFPXjb2"
});
