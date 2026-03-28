const fs = require('fs');
const os = require('os');
const path = require('path');
const yaml = require('js-yaml');

let mockPreferences = {};
const mockSavePreferences = jest.fn().mockResolvedValue(undefined);

jest.mock('electron', () => ({
  app: {
    getPath: jest.fn((key) => {
      if (key !== 'userData') {
        throw new Error(`Unexpected app.getPath key: ${key}`);
      }
      return mockPreferences.general?.defaultWorkspacePath
        ? require('path').dirname(mockPreferences.general.defaultWorkspacePath)
        : require('os').tmpdir();
    })
  }
}));

jest.mock('../../src/store/preferences', () => ({
  getPreferences: jest.fn(() => mockPreferences),
  savePreferences: (...args) => mockSavePreferences(...args)
}));

jest.mock('../../src/store/global-environments', () => ({
  globalEnvironmentsStore: {
    getGlobalEnvironments: jest.fn(() => []),
    getActiveGlobalEnvironmentUid: jest.fn(() => null),
    setActiveGlobalEnvironmentUidForWorkspace: jest.fn()
  }
}));

describe('DefaultWorkspaceManager legacy Chinese label migration', () => {
  let tempRoot;
  let workspacePath;
  let legacyCollectionPath;

  beforeEach(() => {
    jest.resetModules();
    mockSavePreferences.mockClear();

    tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bruno-legacy-ws-'));
    workspacePath = path.join(tempRoot, 'default-workspace');
    legacyCollectionPath = path.join(tempRoot, 'Sample API Collection - 4');

    fs.mkdirSync(workspacePath, { recursive: true });
    fs.mkdirSync(legacyCollectionPath, { recursive: true });
    fs.writeFileSync(path.join(legacyCollectionPath, 'bruno.json'), JSON.stringify({ version: '1' }), 'utf8');

    const workspaceConfig = {
      opencollection: '1.0.0',
      info: {
        name: 'My Workspace',
        type: 'workspace'
      },
      collections: [
        {
          name: 'Sample API Collection - 4',
          path: legacyCollectionPath.replace(/\\/g, '/')
        }
      ],
      specs: [],
      docs: ''
    };

    fs.writeFileSync(path.join(workspacePath, 'workspace.yml'), yaml.dump(workspaceConfig), 'utf8');

    mockPreferences = {
      general: {
        defaultWorkspacePath: workspacePath
      }
    };
  });

  afterEach(() => {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  test('migrates legacy default workspace and sample collection English names to Chinese', async () => {
    const { DefaultWorkspaceManager } = require('../../src/store/default-workspace');
    const manager = new DefaultWorkspaceManager();

    await manager.ensureDefaultWorkspaceExists();

    const migratedConfig = yaml.load(fs.readFileSync(path.join(workspacePath, 'workspace.yml'), 'utf8'));
    const migratedCollection = migratedConfig.collections[0];

    expect(migratedConfig.info.name).toBe('我的工作区');
    expect(migratedCollection.name).toBe('示例 API 集合 - 4');
    expect(migratedCollection.path).toBe(legacyCollectionPath.replace(/\\/g, '/'));
    expect(fs.existsSync(legacyCollectionPath)).toBe(true);
  });

  test('migrates legacy API documentation collection display name to Chinese without changing path', async () => {
    const docCollectionPath = path.join(tempRoot, 'Api Documentation - 3');
    fs.mkdirSync(docCollectionPath, { recursive: true });
    fs.writeFileSync(path.join(docCollectionPath, 'bruno.json'), JSON.stringify({ version: '1' }), 'utf8');

    const legacyDocConfig = {
      opencollection: '1.0.0',
      info: {
        name: '我的工作区',
        type: 'workspace'
      },
      collections: [
        {
          name: 'Api Documentation - 3',
          path: docCollectionPath.replace(/\\/g, '/')
        }
      ],
      specs: [],
      docs: ''
    };

    fs.writeFileSync(path.join(workspacePath, 'workspace.yml'), yaml.dump(legacyDocConfig), 'utf8');

    const { DefaultWorkspaceManager } = require('../../src/store/default-workspace');
    const manager = new DefaultWorkspaceManager();

    await manager.ensureDefaultWorkspaceExists();

    const migratedConfig = yaml.load(fs.readFileSync(path.join(workspacePath, 'workspace.yml'), 'utf8'));
    expect(migratedConfig.collections[0].name).toBe('API 文档 - 3');
    expect(migratedConfig.collections[0].path).toBe(docCollectionPath.replace(/\\/g, '/'));
  });

  test('does not change user-defined workspace or collection names', async () => {
    const customConfig = {
      opencollection: '1.0.0',
      info: {
        name: '团队工作区',
        type: 'workspace'
      },
      collections: [
        {
          name: '订单 API 集合',
          path: legacyCollectionPath.replace(/\\/g, '/')
        }
      ],
      specs: [],
      docs: ''
    };

    fs.writeFileSync(path.join(workspacePath, 'workspace.yml'), yaml.dump(customConfig), 'utf8');

    const { DefaultWorkspaceManager } = require('../../src/store/default-workspace');
    const manager = new DefaultWorkspaceManager();

    await manager.ensureDefaultWorkspaceExists();

    const migratedConfig = yaml.load(fs.readFileSync(path.join(workspacePath, 'workspace.yml'), 'utf8'));
    expect(migratedConfig.info.name).toBe('团队工作区');
    expect(migratedConfig.collections[0].name).toBe('订单 API 集合');
  });

  test('does not override custom info.name when legacy top-level name is still present', async () => {
    const mixedLegacyConfig = {
      opencollection: '1.0.0',
      name: 'My Workspace',
      info: {
        name: '团队专用工作区',
        type: 'workspace'
      },
      collections: [
        {
          name: '订单 API 集合',
          path: legacyCollectionPath.replace(/\\/g, '/')
        }
      ],
      specs: [],
      docs: ''
    };

    fs.writeFileSync(path.join(workspacePath, 'workspace.yml'), yaml.dump(mixedLegacyConfig), 'utf8');

    const { DefaultWorkspaceManager } = require('../../src/store/default-workspace');
    const manager = new DefaultWorkspaceManager();

    await manager.ensureDefaultWorkspaceExists();

    const migratedConfig = yaml.load(fs.readFileSync(path.join(workspacePath, 'workspace.yml'), 'utf8'));
    expect(migratedConfig.info.name).toBe('团队专用工作区');
    expect(migratedConfig.collections[0].name).toBe('订单 API 集合');
  });
});
