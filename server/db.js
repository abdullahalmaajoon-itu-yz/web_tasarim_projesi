const sql = require("mssql");

module.exports = {
  user: "sa",
  password: "sa",
  database: "SaglikliYasamDB",
  server: "localhost",
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};
