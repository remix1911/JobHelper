const { spawn } = require('child_process');

const child = spawn('node', ['app.js'], {
  stdio: ['inherit', 'pipe', 'pipe'],
  cwd: __dirname
});

child.stdout.on('data', (data) => {
  console.log(`STDOUT: ${data.toString()}`);
});

child.stderr.on('data', (data) => {
  console.error(`STDERR: ${data.toString()}`);
});

child.on('close', (code) => {
  console.log(`子进程退出，退出码: ${code}`);
});

child.on('error', (err) => {
  console.error(`子进程启动失败: ${err.message}`);
});