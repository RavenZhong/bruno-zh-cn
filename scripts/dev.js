const { spawn } = require('child_process');
const path = require('path');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  red: '\x1b[31m'
};

const log = {
  info: (msg) => console.log(`${colors.cyan}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  label: (label, msg) => console.log(`${colors.bright}${colors.magenta}[${label}]${colors.reset} ${msg}`)
};

const rootDir = path.join(__dirname, '..');
const webDir = path.join(rootDir, 'packages/bruno-app');
const electronDir = path.join(rootDir, 'packages/bruno-electron');

let electronProcess = null;
let detectedPort = null;

// Regex to match rsbuild's local URL output (e.g., "➜ Local:    http://localhost:3000/")
const portRegex = /Local:\s+http:\/\/localhost:(\d+)/;
const ansiRegex = /\u001b\[[0-9;]*m/g;

let webProcess = null;

function buildElectronEnv({ rootDir, detectedPort, baseEnv }) {
  const openCliMode = process.env.BRUNO_DEV_OPENCLI === 'true';

  if (!openCliMode) {
    return {
      ...baseEnv,
      BRUNO_DEV_PORT: detectedPort
    };
  }

  return {
    ...baseEnv,
    BRUNO_DEV_PORT: detectedPort,
    BRUNO_CDP_PORT: process.env.BRUNO_CDP_PORT || '9222',
    ELECTRON_USER_DATA_PATH:
      process.env.ELECTRON_USER_DATA_PATH ||
      path.join(rootDir, '.codex-user-data', 'bruno-opencli')
  };
}

function buildElectronCommand({ electronDir, env }) {
  const openCliMode = process.env.BRUNO_DEV_OPENCLI === 'true';

  if (!openCliMode) {
    return {
      command: 'npm',
      args: ['run', 'dev'],
      cwd: electronDir
    };
  }

  return {
    command: 'npx',
    args: ['electron', '.', `--remote-debugging-port=${env.BRUNO_CDP_PORT}`],
    cwd: electronDir
  };
}

function extractDevServerPort(output) {
  const sanitizedOutput = output.replace(ansiRegex, '');
  const match = sanitizedOutput.match(portRegex);
  return match ? match[1] : null;
}

function startElectron(port) {
  log.info(`Starting Electron with ${colors.cyan}BRUNO_DEV_PORT=${port}${colors.reset}`);

  const electronEnv = buildElectronEnv({
    rootDir,
    detectedPort: port,
    baseEnv: process.env
  });

  const electronCommand = buildElectronCommand({
    electronDir,
    env: electronEnv
  });

  electronProcess = spawn(electronCommand.command, electronCommand.args, {
    cwd: electronCommand.cwd,
    stdio: 'inherit',
    shell: true,
    env: electronEnv
  });

  electronProcess.on('close', (code) => {
    log.info(`Electron process exited with code ${code}`);
    cleanup();
  });
}

function cleanup() {
  if (webProcess && !webProcess.killed) {
    webProcess.kill();
  }
  if (electronProcess && !electronProcess.killed) {
    electronProcess.kill();
  }
  process.exit(0);
}

// Handle termination signals
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

function start() {
  console.log(`\n${colors.bright}${colors.yellow}🚀 Starting Bruno development environment...${colors.reset}\n`);

  // Start the rsbuild dev server
  webProcess = spawn('npm', ['run', 'dev'], {
    cwd: webDir,
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: true
  });

  webProcess.stdout.on('data', (data) => {
    const output = data.toString();
    process.stdout.write(output);

    // Try to detect the port from rsbuild output
    if (!detectedPort) {
      const port = extractDevServerPort(output);
      if (port) {
        detectedPort = port;
        log.success(`Detected dev server on port ${colors.bright}${detectedPort}${colors.reset}`);
        startElectron(detectedPort);
      }
    }
  });

  webProcess.stderr.on('data', (data) => {
    process.stderr.write(data.toString());
  });

  webProcess.on('close', (code) => {
    log.info(`Web process exited with code ${code}`);
    cleanup();
  });
}

module.exports = {
  buildElectronCommand,
  buildElectronEnv,
  extractDevServerPort
};

if (require.main === module) {
  start();
}
