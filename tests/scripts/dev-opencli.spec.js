const path = require('path');

describe('buildElectronEnv', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
    delete process.env.BRUNO_DEV_OPENCLI;
    delete process.env.BRUNO_CDP_PORT;
    delete process.env.ELECTRON_USER_DATA_PATH;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  test('uses isolated user-data and a default OpenCLI CDP port in OpenCLI mode', () => {
    process.env.BRUNO_DEV_OPENCLI = 'true';

    const { buildElectronEnv } = require('../../scripts/dev');
    const env = buildElectronEnv({
      rootDir: 'E:/temp/bruno',
      detectedPort: '3000',
      baseEnv: {}
    });

    expect(env.BRUNO_DEV_PORT).toBe('3000');
    expect(env.BRUNO_CDP_PORT).toBe('9222');
    expect(env.ELECTRON_USER_DATA_PATH).toBe(
      path.join('E:/temp/bruno', '.codex-user-data', 'bruno-opencli')
    );
  });

  test('preserves a caller-provided BRUNO_CDP_PORT override', () => {
    process.env.BRUNO_DEV_OPENCLI = 'true';
    process.env.BRUNO_CDP_PORT = '9333';

    const { buildElectronEnv } = require('../../scripts/dev');
    const env = buildElectronEnv({
      rootDir: 'E:/temp/bruno',
      detectedPort: '3001',
      baseEnv: {}
    });

    expect(env.BRUNO_CDP_PORT).toBe('9333');
  });

  test('buildElectronCommand adds a remote debugging port argument in OpenCLI mode', () => {
    process.env.BRUNO_DEV_OPENCLI = 'true';

    const { buildElectronCommand } = require('../../scripts/dev');
    const command = buildElectronCommand({
      electronDir: 'E:/temp/bruno/packages/bruno-electron',
      env: {
        BRUNO_CDP_PORT: '9222'
      }
    });

    expect(command.command).toBe('npx');
    expect(command.args).toEqual(['electron', '.', '--remote-debugging-port=9222']);
    expect(command.cwd).toBe('E:/temp/bruno/packages/bruno-electron');
  });

  test('extractDevServerPort ignores ANSI escape sequences in rsbuild output', () => {
    const { extractDevServerPort } = require('../../scripts/dev');
    const output = '  ➜ \u001b[2mLocal:    \u001b[22m\u001b[36mhttp://localhost:3001/\u001b[39m';

    expect(extractDevServerPort(output)).toBe('3001');
  });
});
