import React, { useEffect, useCallback, useRef } from 'react';
import { useFormik } from 'formik';
import { useSelector, useDispatch } from 'react-redux';
import {
  savePreferences,
  clearHttpHttpsAgentCache
} from 'providers/ReduxStore/slices/app';
import toast from 'react-hot-toast';
import StyledWrapper from './StyledWrapper';
import * as Yup from 'yup';
import debounce from 'lodash/debounce';
import get from 'lodash/get';

const cacheSchema = Yup.object().shape({
  sslSession: Yup.object({
    enabled: Yup.boolean()
  })
});

const Cache = () => {
  const preferences = useSelector((state) => state.app.preferences);
  const dispatch = useDispatch();

  const handleSave = useCallback(
    (newCachePreferences) => {
      dispatch(
        savePreferences({
          ...preferences,
          cache: newCachePreferences
        })
      ).catch(() => toast.error('更新缓存偏好设置失败'));
    },
    [dispatch, preferences]
  );

  const handleSaveRef = useRef(handleSave);
  handleSaveRef.current = handleSave;

  const formik = useFormik({
    initialValues: {
      sslSession: {
        enabled: get(preferences, 'cache.sslSession.enabled', false)
      }
    },
    validationSchema: cacheSchema,
    onSubmit: async (values) => {
      try {
        const newPreferences = await cacheSchema.validate(values, { abortEarly: true });
        handleSave(newPreferences);
      } catch (error) {
        console.error('Cache preferences validation error:', error.message);
      }
    }
  });

  const debouncedSave = useCallback(
    debounce((values) => {
      cacheSchema
        .validate(values, { abortEarly: true })
        .then((validatedValues) => handleSaveRef.current(validatedValues))
        .catch(() => {});
    }, 500),
    []
  );

  useEffect(() => {
    if (formik.dirty && formik.isValid) {
      debouncedSave(formik.values);
    }
    return () => {
      debouncedSave.flush();
    };
  }, [formik.values, formik.dirty, formik.isValid, debouncedSave]);

  const handleAgentCachingChange = (e) => {
    formik.handleChange(e);
    // Immediately evict all cached agents when caching is disabled
    if (!e.target.checked) {
      dispatch(clearHttpHttpsAgentCache()).catch(() => {});
    }
  };

  const handleResetCache = () => {
    dispatch(clearHttpHttpsAgentCache())
      .then(() => toast.success('SSL 会话缓存已清除'))
      .catch(() => toast.error('清除 SSL 会话缓存失败'));
  };

  return (
    <StyledWrapper className="w-full">
      <form className="bruno-form" onSubmit={formik.handleSubmit}>
        <div className="section-title mt-6 mb-3">SSL 会话缓存</div>

        <div className="flex items-center my-2">
          <input
            id="sslSession.enabled"
            type="checkbox"
            name="sslSession.enabled"
            checked={formik.values.sslSession.enabled}
            onChange={handleAgentCachingChange}
            className="mousetrap mr-0"
          />
          <label className="block ml-2 select-none" htmlFor="sslSession.enabled">
            启用 SSL 会话缓存
          </label>
        </div>
        <div className="text-xs mt-1 ml-6 opacity-70">
          在请求之间复用 TLS 会话和连接以加快握手速度。禁用后每个请求都会创建全新连接。
        </div>

        <div className="mt-6">
          <button type="button" className="text-link cursor-pointer hover:underline" onClick={handleResetCache}>
            清除
          </button>
        </div>
      </form>
    </StyledWrapper>
  );
};

export default Cache;
