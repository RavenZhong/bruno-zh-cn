const KeyMapping = {
  save: { mac: 'command+s', windows: 'ctrl+s', name: '保存' },
  sendRequest: { mac: 'command+enter', windows: 'ctrl+enter', name: '发送请求' },
  editEnvironment: { mac: 'command+e', windows: 'ctrl+e', name: '编辑环境' },
  newRequest: { mac: 'command+b', windows: 'ctrl+b', name: '新建请求' },
  globalSearch: { mac: 'command+k', windows: 'ctrl+k', name: '全局搜索' },
  closeTab: { mac: 'command+w', windows: 'ctrl+w', name: '关闭标签页' },
  openPreferences: { mac: 'command+,', windows: 'ctrl+,', name: '打开偏好设置' },
  closeBruno: {
    mac: 'command+Q',
    windows: 'ctrl+shift+q',
    name: '关闭 Bruno'
  },
  switchToPreviousTab: {
    mac: 'command+pageup',
    windows: 'ctrl+pageup',
    name: '切换到上一个标签页'
  },
  switchToNextTab: {
    mac: 'command+pagedown',
    windows: 'ctrl+pagedown',
    name: '切换到下一个标签页'
  },
  moveTabLeft: {
    mac: 'command+shift+pageup',
    windows: 'ctrl+shift+pageup',
    name: '向左移动标签页'
  },
  moveTabRight: {
    mac: 'command+shift+pagedown',
    windows: 'ctrl+shift+pagedown',
    name: '向右移动标签页'
  },
  closeAllTabs: { mac: 'command+shift+w', windows: 'ctrl+shift+w', name: '关闭所有标签页' },
  collapseSidebar: { mac: 'command+\\', windows: 'ctrl+\\', name: '折叠侧边栏' },
  zoomIn: { mac: 'command+=', windows: 'ctrl+=', name: '放大界面' },
  zoomOut: { mac: 'command+-', windows: 'ctrl+-', name: '缩小界面' },
  resetZoom: { mac: 'command+0', windows: 'ctrl+0', name: '重置缩放' },
  renameItem: { mac: 'enter', windows: 'f2', name: '重命名集合项' }
};

/**
 * Retrieves the key bindings for a specific operating system.
 *
 * @param {string} os - The operating system (e.g., 'mac', 'windows').
 * @returns {Object} An object containing the key bindings for the specified OS.
 */
export const getKeyBindingsForOS = (os) => {
  const keyBindings = {};
  for (const [action, { name, ...keys }] of Object.entries(KeyMapping)) {
    if (keys[os]) {
      keyBindings[action] = {
        keys: keys[os],
        name
      };
    }
  }
  return keyBindings;
};

/**
 * Retrieves the key bindings for a specific action across all operating systems.
 *
 * @param {string} action - The action for which to retrieve key bindings.
 * @returns {Object|null} An object containing the key bindings for macOS, Windows, or null if the action is not found.
 */
export const getKeyBindingsForActionAllOS = (action) => {
  const actionBindings = KeyMapping[action];

  if (!actionBindings) {
    console.warn(`Action "${action}" not found in KeyMapping.`);
    return null;
  }

  return [actionBindings.mac, actionBindings.windows];
};
