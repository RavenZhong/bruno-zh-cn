jest.mock('electron', () => {
  const BrowserWindowInstances = [];
  const BrowserWindow = jest.fn().mockImplementation(() => {
    const instance = {
      removeMenu: jest.fn(),
      loadURL: jest.fn()
    };
    BrowserWindowInstances.push(instance);
    return instance;
  });
  const ipcMain = { emit: jest.fn() };

  return {
    BrowserWindow,
    ipcMain,
    __browserWindowInstances: BrowserWindowInstances
  };
});

jest.mock('./about-bruno', () => jest.fn(({ version }) => `<div>关于 Bruno ${version}</div>`));
jest.mock('../../package.json', () => ({ version: 'mock-version' }));

const { BrowserWindow, ipcMain, __browserWindowInstances: browserWindowInstances } = require('electron');
const aboutBruno = require('./about-bruno');
const template = require('./menu-template');

describe('electron menu template localization', () => {
  beforeEach(() => {
    ipcMain.emit.mockClear();
    BrowserWindow.mockClear();
    browserWindowInstances.length = 0;
    aboutBruno.mockClear();
  });

  it('uses Simplified Chinese for the main menu sections', () => {
    const labels = template.map((item) => item.label);
    expect(labels).toEqual(expect.arrayContaining(['集合', '编辑', '视图', '窗口', '帮助']));
  });

  it('keeps translated labels for role-based and recent-document entries', () => {
    const editMenu = template.find((item) => item.label === '编辑');
    expect(editMenu.submenu.find((item) => item.role === 'undo').label).toBe('撤销');
    expect(editMenu.submenu.find((item) => item.role === 'redo').label).toBe('重做');

    const viewMenu = template.find((item) => item.label === '视图');
    expect(viewMenu.submenu.find((item) => item.role === 'toggledevtools').label).toBe('切换开发者工具');
    expect(viewMenu.submenu.find((item) => item.role === 'togglefullscreen').label).toBe('切换全屏');

    const windowMenu = template.find((item) => item.label === '窗口');
    expect(windowMenu.submenu.find((item) => item.role === 'minimize').label).toBe('最小化');
    expect(windowMenu.submenu.find((item) => item.role === 'close').label).toBe('关闭');

    const collectionMenu = template[0];
    const recent = collectionMenu.submenu.find((item) => item.role === 'recentdocuments');
    expect(recent.label).toBe('打开最近');
    const clearRecent = recent.submenu.find((item) => item.role === 'clearrecentdocuments');
    expect(clearRecent.label).toBe('清除最近记录');
  });

  it('keeps click handlers wired for translated commands', () => {
    const collectionMenu = template[0];
    const openCollection = collectionMenu.submenu.find((item) => item.label === '打开集合');
    const preferences = collectionMenu.submenu.find((item) => item.label === '偏好设置');

    openCollection.click();
    preferences.click();

    expect(ipcMain.emit).toHaveBeenCalledTimes(2);
    expect(ipcMain.emit).toHaveBeenNthCalledWith(1, 'main:open-collection');
    expect(ipcMain.emit).toHaveBeenNthCalledWith(2, 'main:open-preferences');
  });

  it('triggers zoom-related ipc events for the translated view items', () => {
    const viewMenu = template.find((item) => item.label === '视图');
    const actualSize = viewMenu.submenu.find((item) => item.label === '实际大小');
    const zoomIn = viewMenu.submenu.find((item) => item.label === '放大');
    const zoomOut = viewMenu.submenu.find((item) => item.label === '缩小');

    actualSize.click();
    zoomIn.click();
    zoomOut.click();

    expect(ipcMain.emit).toHaveBeenCalledTimes(3);
    expect(ipcMain.emit).toHaveBeenNthCalledWith(1, 'menu:reset-zoom');
    expect(ipcMain.emit).toHaveBeenNthCalledWith(2, 'menu:zoom-in');
    expect(ipcMain.emit).toHaveBeenNthCalledWith(3, 'menu:zoom-out');
  });

  it('winds up the help menu actions with translated labels', () => {
    const helpMenu = template.find((item) => item.label === '帮助');
    const docsItem = helpMenu.submenu.find((item) => item.label === '文档');

    docsItem.click();
    expect(ipcMain.emit).toHaveBeenCalledWith('main:open-docs');
  });

  it('opens the about window and loads the localized html via click', () => {
    const aboutMenu = template
      .find((item) => item.label === '帮助')
      .submenu.find((item) => item.label === '关于 Bruno');

    aboutMenu.click();

    expect(BrowserWindow).toHaveBeenCalledWith({
      width: 350,
      height: 250,
      webPreferences: {
        nodeIntegration: true
      }
    });

    const [aboutWindowInstance] = browserWindowInstances;
    expect(aboutWindowInstance.removeMenu).toHaveBeenCalled();
    expect(aboutBruno).toHaveBeenCalledWith({ version: 'mock-version' });

    const encoded = encodeURIComponent(aboutBruno.mock.results[0].value);
    expect(aboutWindowInstance.loadURL).toHaveBeenCalledWith(
      `data:text/html;charset=utf-8,${encoded}`
    );
  });
});
