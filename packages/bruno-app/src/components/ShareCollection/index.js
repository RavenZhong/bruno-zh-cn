import React, { useState, useMemo } from 'react';
import Modal from 'components/Modal';
import Button from 'ui/Button';
import { IconCheck, IconAlertTriangle, IconFileExport } from '@tabler/icons';
import StyledWrapper from './StyledWrapper';
import exportPostmanCollection from 'utils/exporters/postman-collection';
import exportOpenCollection from 'utils/exporters/opencollection';
import { cloneDeep } from 'lodash';
import { transformCollectionToSaveToExportAsFile } from 'utils/collections/index';
import { useSelector } from 'react-redux';
import { findCollectionByUid, areItemsLoading } from 'utils/collections/index';
import toast from 'react-hot-toast';

const EXPORT_FORMATS = {
  ZIP: 'zip',
  YAML: 'yaml',
  POSTMAN: 'postman'
};

const ShareCollection = ({ onClose, collectionUid }) => {
  const collection = useSelector((state) => findCollectionByUid(state.collections.collections, collectionUid));
  const isCollectionLoading = areItemsLoading(collection);
  const [selectedFormat, setSelectedFormat] = useState(EXPORT_FORMATS.ZIP);
  const [isExporting, setIsExporting] = useState(false);

  const hasNonExportableRequestTypes = useMemo(() => {
    let types = new Set();
    const checkItem = (item) => {
      if (item.type === 'grpc-request') {
        types.add('gRPC');
        return true;
      }
      if (item.type === 'ws-request') {
        types.add('WebSocket');
        return true;
      }
      if (item.items) {
        return item.items.some(checkItem);
      }
      return false;
    };
    return {
      has: collection?.items?.filter(checkItem).length || false,
      types: [...types]
    };
  }, [collection]);

  const handleExportZip = async () => {
    try {
      const { ipcRenderer } = window;
      const result = await ipcRenderer.invoke('renderer:export-collection-zip', collection.pathname, collection.name);
      if (result.success) {
        toast.success('集合导出成功');
      }
    } catch (error) {
      toast.error('导出集合失败：' + error.message);
    }
  };

  const handleExportYaml = () => {
    const collectionCopy = cloneDeep(collection);
    exportOpenCollection(transformCollectionToSaveToExportAsFile(collectionCopy));
  };

  const handleExportPostman = () => {
    const collectionCopy = cloneDeep(collection);
    exportPostmanCollection(collectionCopy);
  };

  const handleProceed = async () => {
    if (isCollectionLoading || isExporting) return;

    setIsExporting(true);
    try {
      switch (selectedFormat) {
        case EXPORT_FORMATS.ZIP:
          await handleExportZip();
          break;
        case EXPORT_FORMATS.YAML:
          handleExportYaml();
          break;
        case EXPORT_FORMATS.POSTMAN:
          handleExportPostman();
          break;
      }
      onClose();
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const isDisabled = isCollectionLoading || isExporting;

  return (
    <Modal size="lg" title="分享集合" handleCancel={onClose} hideFooter>
      <StyledWrapper className="flex flex-col">
        <p className="text-sm mb-4">
          Bruno uses{' '}
          <a
            href="https://opencollection.com"
            target="_blank"
            rel="noopener noreferrer"
            className="opencollection-link"
          >
            OpenCollection
          </a>
          {' '}- 面向 API 集合的开放格式
        </p>

        <div className="section-title">Bruno 格式</div>
        <div className="bruno-format-grid mb-6">
          {/* ZIP Option */}
          <div
            className={`format-card ${selectedFormat === EXPORT_FORMATS.ZIP ? 'selected' : ''} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => !isDisabled && setSelectedFormat(EXPORT_FORMATS.ZIP)}
          >
            <div className="card-header">
              <span className="card-title">Bruno 集合（ZIP）</span>
              <span className="recommended-badge">推荐</span>
            </div>
            <p className="card-description">按文件夹和文件组织的 OpenCollection 格式</p>
            <div className="feature-list">
              <div className="feature-item">
                <IconCheck size={14} className="checkmark" />
                <span>使用独立 .yml 文件的文件夹结构</span>
              </div>
              <div className="feature-item">
                <IconCheck size={14} className="checkmark" />
                <span>通过 Pull Request 与团队协作</span>
              </div>
              <div className="feature-item">
                <IconCheck size={14} className="checkmark" />
                <span>解压后可直接在 Bruno 中打开</span>
              </div>
            </div>
            <p className="best-for">适合：团队协作、版本控制、发布分享</p>
          </div>

          {/* Single File YAML Option */}
          <div
            className={`format-card ${selectedFormat === EXPORT_FORMATS.YAML ? 'selected' : ''} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => !isDisabled && setSelectedFormat(EXPORT_FORMATS.YAML)}
          >
            <div className="card-header">
              <span className="card-title">单文件（YAML）</span>
            </div>
            <p className="card-description">打包为单个 .yml 文件的 OpenCollection 格式</p>
            <div className="feature-list">
              <div className="feature-item">
                <IconCheck size={14} className="checkmark" />
                <span>所有内容集中在一个 YAML 文件中</span>
              </div>
              <div className="feature-item">
                <IconCheck size={14} className="checkmark" />
                <span>可粘贴到 gist 或附加到 issue</span>
              </div>
            </div>
            <p className="best-for">适合：以单文件快速分享</p>
          </div>
        </div>

        <div className="section-title">其他格式</div>
        <div className="other-format-grid">
          <div
            className={`other-format-card ${selectedFormat === EXPORT_FORMATS.POSTMAN ? 'selected' : ''} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => !isDisabled && setSelectedFormat(EXPORT_FORMATS.POSTMAN)}
          >
            <div className="format-icon">
              <IconFileExport size={28} strokeWidth={1.5} />
            </div>
            <div className="format-info">
              <div className="format-name">Postman</div>
              <div className="format-description">导出为 Postman 格式</div>
            </div>
          </div>
        </div>

        {selectedFormat === EXPORT_FORMATS.POSTMAN && hasNonExportableRequestTypes.has && (
          <div className="flex items-center mt-4 p-3 rounded" style={{ backgroundColor: 'rgba(251, 191, 36, 0.1)' }}>
            <IconAlertTriangle size={16} className="mr-2 flex-shrink-0" style={{ color: '#f59e0b' }} />
            <span className="text-sm" style={{ color: '#f59e0b' }}>
              注意：此集合中的 {hasNonExportableRequestTypes.types.join(', ')} 请求不会被导出
            </span>
          </div>
        )}

        <div className="modal-footer">
          <Button
            onClick={handleProceed}
            disabled={isDisabled}
            loading={isExporting}
          >
            {isExporting ? '导出中...' : '继续'}
          </Button>
        </div>
      </StyledWrapper>
    </Modal>
  );
};

export default ShareCollection;
