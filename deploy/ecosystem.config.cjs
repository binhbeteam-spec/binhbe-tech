module.exports = {
  apps: [
    {
      name: "binhbe-tech",
      cwd: "/var/www/binhbe-tech/current",
      script: "node_modules/next/dist/bin/next",
      args: "start -H 0.0.0.0 -p 3005",
      exec_mode: "fork",
      instances: 1,
      max_memory_restart: "900M",
      kill_timeout: 8000,
      env: {
        NODE_ENV: "production",
        PORT: "3005",
        BINHBE_DATA_DIR: "/var/www/binhbe-tech/shared/data",
      },
    },
  ],
};
