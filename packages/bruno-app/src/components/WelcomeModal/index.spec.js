import '@testing-library/jest-dom';
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import WelcomeModal from './index';

const mockDispatch = jest.fn(() => Promise.resolve());
const mockUseSelector = jest.fn();
const mockSetStoredTheme = jest.fn();
const mockSetThemeVariantLight = jest.fn();
const mockSetThemeVariantDark = jest.fn();

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector) => mockUseSelector(selector)
}));

jest.mock('providers/Theme', () => ({
  useTheme: () => ({
    storedTheme: 'system',
    setStoredTheme: mockSetStoredTheme,
    themeVariantLight: 'light',
    setThemeVariantLight: mockSetThemeVariantLight,
    themeVariantDark: 'dark',
    setThemeVariantDark: mockSetThemeVariantDark
  })
}));

jest.mock('providers/ReduxStore/slices/collections/actions', () => ({
  browseDirectory: () => ({ type: 'collections/browseDirectory' })
}));

jest.mock('providers/ReduxStore/slices/app', () => ({
  savePreferences: (payload) => ({ type: 'app/savePreferences', payload })
}));

describe('WelcomeModal', () => {
  const renderModal = () => {
    const onDismiss = jest.fn();
    const onImportCollection = jest.fn();
    const onCreateCollection = jest.fn();
    const onOpenCollection = jest.fn();
    const onStartRequest = jest.fn();

    render(
      <WelcomeModal
        onDismiss={onDismiss}
        onImportCollection={onImportCollection}
        onCreateCollection={onCreateCollection}
        onOpenCollection={onOpenCollection}
        onStartRequest={onStartRequest}
      />
    );

    return {
      onDismiss,
      onImportCollection,
      onCreateCollection,
      onOpenCollection,
      onStartRequest
    };
  };

  const goToGetStartedStep = () => {
    fireEvent.click(screen.getByRole('button', { name: '开始使用' }));
    fireEvent.click(screen.getByRole('button', { name: '下一步' }));
    fireEvent.click(screen.getByRole('button', { name: '下一步' }));
  };

  beforeEach(() => {
    mockDispatch.mockClear();
    mockSetStoredTheme.mockClear();
    mockSetThemeVariantLight.mockClear();
    mockSetThemeVariantDark.mockClear();
    mockUseSelector.mockImplementation((selector) => selector({
      app: {
        preferences: {
          general: {
            defaultLocation: ''
          }
        }
      }
    }));
  });

  it('renders chinese welcome highlights and first-step CTA', () => {
    renderModal();

    expect(screen.getByText('欢迎使用 Bruno')).toBeInTheDocument();
    expect(screen.getByText(/快速、Git 友好、开源/)).toBeInTheDocument();
    expect(screen.getByText('仅存储在本地文件系统')).toBeInTheDocument();
    expect(screen.getByText('Git 友好')).toBeInTheDocument();
    expect(screen.getByText(/隐私优先/)).toBeInTheDocument();
    expect(screen.getByText(/快速轻量/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '开始使用' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '跳过' })).toBeInTheDocument();
  });

  it('shows chinese theme and storage copy while navigating onboarding steps', () => {
    renderModal();

    fireEvent.click(screen.getByRole('button', { name: '开始使用' }));

    expect(screen.getByText('外观')).toBeInTheDocument();
    expect(screen.getByText('选择你的主题')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '浅色' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '深色' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '跟随系统' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '下一步' }));

    expect(screen.getByText('存储位置')).toBeInTheDocument();
    expect(screen.getByText('你的集合要存储在哪里？')).toBeInTheDocument();
    expect(screen.getByText('点击选择文件夹...')).toBeInTheDocument();
    expect(screen.getByText('浏览')).toBeInTheDocument();
  });

  it.each([
    ['创建集合', 'onCreateCollection'],
    ['导入集合', 'onImportCollection'],
    ['打开已有集合', 'onOpenCollection'],
    ['从请求开始', 'onStartRequest']
  ])('triggers onboarding action "%s" independently', async (buttonName, callbackKey) => {
    const callbacks = renderModal();

    goToGetStartedStep();

    fireEvent.click(screen.getByRole('button', { name: new RegExp(buttonName) }));

    await waitFor(() => {
      expect(callbacks.onDismiss).toHaveBeenCalledTimes(1);
      expect(callbacks[callbackKey]).toHaveBeenCalledTimes(1);
    });
  });
});
