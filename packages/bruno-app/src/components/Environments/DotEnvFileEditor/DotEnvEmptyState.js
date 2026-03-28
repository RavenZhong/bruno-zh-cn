import React from 'react';
import { IconFileOff } from '@tabler/icons';

const DotEnvEmptyState = () => {
  return (
    <div className="empty-state">
      <IconFileOff size={48} strokeWidth={1.5} />
      <div className="title">没有 .env 文件</div>
      <div className="description">
        在下方添加变量，即可在此位置创建一个 .env 文件。
      </div>
    </div>
  );
};

export default DotEnvEmptyState;
