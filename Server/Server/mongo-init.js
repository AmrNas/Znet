// mongo-init.js
db = db.getSiblingDB('admin');

// Try to initiate replica set
try {
  rs.status();
  print("✅ Replica set already initialized");
} catch (err) {
  print("⚠️ Initializing replica set...");
  rs.initiate({
    _id: "rs0",
    members: [
      { _id: 0, host: "localhost:27017", priority: 1 }
    ]
  });
  print("✅ Replica set initialized");
}

// Wait for replica set to be ready
sleep(1000);
print("✅ MongoDB replica set is ready");