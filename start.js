const { spawn } = require('child_process');

console.log('Starting server with nodemon...');
const nodemon = spawn('npx', ['nodemon', 'server.js'], { stdio: 'inherit' });

nodemon.on('close', (code) => {
  console.log(`Server process exited with code ${code}`);
});