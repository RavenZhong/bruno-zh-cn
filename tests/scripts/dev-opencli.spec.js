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
});
