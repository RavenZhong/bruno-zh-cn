import React, { useMemo, useCallback } from 'react';
import get from 'lodash/get';
import { IconCaretDown } from '@tabler/icons';
import MenuDropdown from 'ui/MenuDropdown';
import { useDispatch } from 'react-redux';
import { updateFolderAuthMode } from 'providers/ReduxStore/slices/collections';
import { humanizeRequestAuthMode } from 'utils/collections';
import StyledWrapper from './StyledWrapper';

const AuthMode = ({ collection, folder }) => {
  const dispatch = useDispatch();
  const authMode = folder.draft ? get(folder, 'draft.request.auth.mode') : get(folder, 'root.request.auth.mode');

  const onModeChange = useCallback((value) => {
    dispatch(
      updateFolderAuthMode({
        mode: value,
        collectionUid: collection.uid,
        folderUid: folder.uid
      })
    );
  }, [dispatch, collection.uid, folder.uid]);

  const menuItems = useMemo(() => [
    {
      id: 'awsv4',
      label: 'AWS Sig v4',
      onClick: () => onModeChange('awsv4')
    },
    {
      id: 'basic',
      label: '基础认证',
      onClick: () => onModeChange('basic')
    },
    {
      id: 'bearer',
      label: 'Bearer 令牌',
      onClick: () => onModeChange('bearer')
    },
    {
      id: 'digest',
      label: 'Digest 认证',
      onClick: () => onModeChange('digest')
    },
    {
      id: 'ntlm',
      label: 'NTLM 认证',
      onClick: () => onModeChange('ntlm')
    },
    {
      id: 'oauth1',
      label: 'OAuth 1.0',
      onClick: () => onModeChange('oauth1')
    },
    {
      id: 'oauth2',
      label: 'OAuth 2.0',
      onClick: () => onModeChange('oauth2')
    },
    {
      id: 'wsse',
      label: 'WSSE 认证',
      onClick: () => onModeChange('wsse')
    },
    {
      id: 'apikey',
      label: 'API Key',
      onClick: () => onModeChange('apikey')
    },
    {
      id: 'inherit',
      label: '继承',
      onClick: () => onModeChange('inherit')
    },
    {
      id: 'none',
      label: '无认证',
      onClick: () => onModeChange('none')
    }
  ], [onModeChange]);

  return (
    <StyledWrapper>
      <div className="inline-flex items-center cursor-pointer auth-mode-selector">
        <MenuDropdown
          items={menuItems}
          placement="bottom-end"
          selectedItemId={authMode}
          showTickMark={true}
        >
          <div className="flex items-center justify-center auth-mode-label select-none">
            {humanizeRequestAuthMode(authMode)} <IconCaretDown className="caret ml-1 mr-1" size={14} strokeWidth={2} />
          </div>
        </MenuDropdown>
      </div>
    </StyledWrapper>
  );
};

export default AuthMode;
