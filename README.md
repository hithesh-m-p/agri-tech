
AgriTech Portal - Node.js/Express version
========================================
Files included:
- server.js         (Express server)
- package.json
- db.js             (MySQL connection using mysql2/promise)
- routes/*.js       (route handlers)
- public/*          (static frontend: HTML, CSS, JS, uploads folder)
- sql/schema.sql    (database schema)

Setup:
1. Install dependencies:
   npm install
2. Create MySQL database and run sql/schema.sql
3. Configure DB credentials in db.js
4. Create writable folder public/uploads
5. Start server: node server.js
6. Open: http://localhost:3000
