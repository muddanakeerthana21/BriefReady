// Reference MongoDB shell index definitions (mirrored in Mongoose schemas)
db.users.createIndex({ email: 1 }, { unique: true });
db.projects.createIndex({ userId: 1, updatedAt: -1 });
db.analyses.createIndex({ userId: 1, projectId: 1, createdAt: -1 });
db.requirements.createIndex({ analysisId: 1, status: 1 });
db.decisions.createIndex({ projectId: 1, createdAt: -1 });
db.scenarios.createIndex({ projectId: 1, createdAt: -1 });
