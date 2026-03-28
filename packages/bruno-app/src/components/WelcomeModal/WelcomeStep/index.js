import React from 'react';
import {
  IconFolder as IconFolderTabler,
  IconGitFork,
  IconLock,
  IconRocket
} from '@tabler/icons';
import StyledWrapper from './StyledWrapper';

const highlights = [
  {
    icon: IconFolderTabler,
    title: '仅存储在本地文件系统',
    desc: '集合以普通文件形式保存在你的磁盘上。没有云同步，也没有平台锁定。'
  },
  {
    icon: IconGitFork,
    title: 'Git 友好',
    desc: '每个请求都是可读文件。你可以用熟悉的工具提交、分支、评审和协作。'
  },
  {
    icon: IconLock,
    title: '隐私优先',
    desc: '无需账号，无需登录。Bruno 可完全离线运行，API 密钥不会离开你的设备。'
  },
  {
    icon: IconRocket,
    title: '快速轻量',
    desc: '启动和使用都很流畅。没有臃肿运行时，专注于 API 探索与测试。'
  }
];

const WelcomeStep = () => (
  <StyledWrapper className="step-body">
    <div className="highlights">
      {highlights.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.title} className="highlight-item">
            <div className="highlight-icon">
              <Icon size={18} stroke={1.5} />
            </div>
            <div>
              <div className="highlight-title">{item.title}</div>
              <div className="highlight-desc">{item.desc}</div>
            </div>
          </div>
        );
      })}
    </div>
  </StyledWrapper>
);

export default WelcomeStep;
