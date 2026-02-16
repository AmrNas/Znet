module.exports = {
  apps: [{
    name: 'z-net-server',
    script: './src/app.js', // Replace with your main server file
    instances: '1',      // Run 1 instance. Use 'max' for all CPU cores
    autorestart: true,
    watch: false,        // Set to true for development (auto-restart on file change)
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production'
    }
  }]
};
