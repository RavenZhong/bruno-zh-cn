import { useRef, useEffect, useState } from 'react';
import { useTheme } from 'providers/Theme/index';
import { IconLoader2 } from '@tabler/icons';
import Modal from 'components/Modal';
import StatusBadge from 'ui/StatusBadge';

const SpecDiffModal = ({ specDrift, onClose }) => {
  const diffRef = useRef(null);
  const { displayedTheme } = useTheme();
  const [isRendering, setIsRendering] = useState(true);

  const addedCount = specDrift?.added?.length || 0;
  const modifiedCount = specDrift?.modified?.length || 0;
  const removedCount = specDrift?.removed?.length || 0;

  const versionLabel = specDrift?.versionChanged
    ? `v${specDrift.storedVersion || '?'} → v${specDrift.newVersion}`
    : null;

  useEffect(() => {
    const { Diff2Html } = window;
    if (!diffRef?.current || !Diff2Html || !specDrift?.unifiedDiff) {
      setIsRendering(false);
      return;
    }
    setIsRendering(true);
    const diffHtml = Diff2Html.html(specDrift.unifiedDiff, {
      drawFileList: false,
      matching: 'lines',
      outputFormat: 'side-by-side',
      synchronisedScroll: true,
      highlight: true,
      renderNothingWhenEmpty: false,
      colorScheme: displayedTheme
    });
    // Safe: Diff2Html is loaded from a local static bundle (public/static/diff2Html.js)
    diffRef.current.innerHTML = diffHtml;
    setIsRendering(false);
  }, [displayedTheme, specDrift?.unifiedDiff]);

  return (
    <Modal
      size="xl"
      title="规范差异"
      hideFooter
      handleCancel={onClose}
    >
      <div className="spec-diff-modal">
        <div className="spec-diff-badges">
          {modifiedCount > 0 && <StatusBadge status="warning">已更新：{modifiedCount}</StatusBadge>}
          {addedCount > 0 && <StatusBadge status="success">已新增：{addedCount}</StatusBadge>}
          {removedCount > 0 && <StatusBadge status="danger">已移除：{removedCount}</StatusBadge>}
          {versionLabel && <StatusBadge>{versionLabel}</StatusBadge>}
        </div>

        <p className="spec-diff-subtitle">
          {specDrift?.storedSpecMissing
            ? '当前规范文件缺失。下方显示的是完整远程规范。'
            : '这里展示当前规范与来自规范 URL 的更新版规范的并排差异。'}
        </p>

        <div className="spec-diff-body">
          <div className="text-diff-container">
            {specDrift?.unifiedDiff ? (
              <>
                <div className="diff-column-headers">
                  <span className="diff-column-label">{specDrift?.storedSpecMissing ? '当前规范（缺失）' : '当前规范'}</span>
                  <span className="diff-column-label">更新后的规范</span>
                </div>
                {isRendering && (
                  <div className="text-diff-loading">
                    <IconLoader2 className="animate-spin" size={20} strokeWidth={1.5} />
                    <span>正在加载差异...</span>
                  </div>
                )}
                <div ref={diffRef} style={{ display: isRendering ? 'none' : 'block' }}></div>
              </>
            ) : (
              <div className="text-diff-empty">没有可用的文本差异。</div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default SpecDiffModal;
