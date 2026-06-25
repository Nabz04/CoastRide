CoastRide website with MySQL

Files:

  index.html
  styles.css
  script.js
  server.js
  database.sql
  package.json

MySQL setup:

  1. Start MySQL.
  2. Open MySQL Workbench, phpMyAdmin, or the MySQL command line.
  3. Run the SQL inside database.sql.

Install the server package:

  npm install

Run the website:

  npm start

Then open:

  http://localhost:3000

Default database settings in server.js:

  DB_HOST=localhost
  DB_USER=root
  DB_PASSWORD=
  DB_NAME=coastride

If your MySQL root user has a password, run the server like this in PowerShell:

  $env:DB_PASSWORD="your_password"; npm start

Do not double-click index.html when using MySQL. Open http://localhost:3000 so the page can talk to the database server.
