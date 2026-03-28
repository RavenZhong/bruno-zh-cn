import React from 'react';
import StyledWrapper from './StyledWrapper';

const StorageStep = ({ collectionLocation, onBrowse }) => (
  <StyledWrapper className="step-body">
    <div className="step-label">存储位置</div>
    <div className="step-title">你的集合要存储在哪里？</div>
    <div className="step-description">
      Bruno 会将集合以普通文件保存在你的文件系统中，方便使用 Git 做版本管理。
    </div>

    <div className="location-input-group">
      <div
        className="location-path-display"
        onClick={onBrowse}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onBrowse();
          }
        }}
        role="button"
        tabIndex={0}
      >
        {collectionLocation ? (
          <span className="path-text">{collectionLocation}</span>
        ) : (
          <span className="path-text path-placeholder">点击选择文件夹...</span>
        )}
        <span className="browse-label">浏览</span>
      </div>
    </div>
    <div className="location-hint">
      每个集合和工作区都会在该目录下拥有各自的文件夹。你之后可以再修改。
    </div>
  </StyledWrapper>
);

export default StorageStep;
