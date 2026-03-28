import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import AppMenu from './index';

jest.mock('ui/MenuDropdown', () => {
  return ({ items, children }) => (
    <div>
      <div data-testid="menu-trigger">{children}</div>
      <div data-testid="menu-items">
        {items.map((item) => (
          <div key={item.id} data-testid={`menu-item-${item.id}`}>
            <span>{item.label}</span>
            {item.submenu?.map((submenuItem) => (
              <span key={submenuItem.id || submenuItem.type}>{submenuItem.label}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
});

jest.mock('ui/ActionIcon', () => {
  return ({ children, label }) => (
    <button type="button" aria-label={label}>
      {children}
    </button>
  );
});

describe('AppMenu Chinese labels', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'ipcRenderer', {
      configurable: true,
      writable: true,
      value: {
        invoke: jest.fn(),
        send: jest.fn()
      }
    });
  });

  it('renders Chinese top-level menu labels', () => {
    render(<AppMenu />);

    expect(screen.getByText('文件')).toBeInTheDocument();
    expect(screen.getByText('编辑')).toBeInTheDocument();
    expect(screen.getByText('视图')).toBeInTheDocument();
    expect(screen.getByText('帮助')).toBeInTheDocument();
  });

  it('renders Chinese submenu labels', () => {
    render(<AppMenu />);

    expect(screen.getByText('打开集合')).toBeInTheDocument();
    expect(screen.getByText('偏好设置')).toBeInTheDocument();
    expect(screen.getByText('退出')).toBeInTheDocument();
    expect(screen.getByText('撤销')).toBeInTheDocument();
    expect(screen.getByText('重做')).toBeInTheDocument();
    expect(screen.getByText('剪切')).toBeInTheDocument();
    expect(screen.getByText('复制')).toBeInTheDocument();
    expect(screen.getByText('粘贴')).toBeInTheDocument();
    expect(screen.getByText('全选')).toBeInTheDocument();
    expect(screen.getByText('开发者工具')).toBeInTheDocument();
    expect(screen.getByText('重置缩放')).toBeInTheDocument();
    expect(screen.getByText('放大')).toBeInTheDocument();
    expect(screen.getByText('缩小')).toBeInTheDocument();
    expect(screen.getByText('全屏')).toBeInTheDocument();
    expect(screen.getByText('关于 Bruno')).toBeInTheDocument();
    expect(screen.getByText('文档')).toBeInTheDocument();
  });
});
