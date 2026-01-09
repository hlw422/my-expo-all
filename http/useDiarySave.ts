import { useState } from 'react';
import request from './request';

// 1. 定义日记保存的请求参数（根据你的业务需求补充字段）
// 完全对齐后端 DiarySaveDto，字段名采用 TS 常用小驼峰（后端可通过序列化映射）
export interface DiarySaveParams {
  // 编辑时必填，新增时可选（对应后端 ulong?，TS 用 number | undefined 兼容）
  id?: number; 
  
  // 必填项：用户ID（对应后端 ulong，TS 用 number 兼容，传递非负整数即可）
  userId: number; 
  
  // 新增：必填项，日记标题（对应后端 Title，前后端统一）
  title: string; 
  
  // 必填项：日记内容（对应后端 Content，前后端统一）
  content: string; 
  
  // 可选项：心情（对应后端 int?，TS 用 number | undefined 兼容）
  mood?: number; 
  
  // 可选项：天气（对应后端 string?，TS 用 string | undefined 兼容）
  weather?: string; 
  
  // 剔除：createTime（后端自动生成，无需前端传递，仅作为前端展示字段时可单独定义）
  // createTime?: string; 
}

// 2. 定义保存接口的响应结果类型
export interface DiarySaveResult {
  ok: boolean; // 保存是否成功
  msg: string; // 提示信息
  diaryId?: number; // 新增成功后返回的日记ID（可选）
}

/**
 * 保存日记的 Hook（支持新增/编辑）
 * @returns 保存方法、加载状态、错误信息、保存成功标记
 */
export function useDiarySave() {
  // 保存相关状态（移除分页无关状态）
  const [loading, setLoading] = useState(false); // 保存中加载状态
  const [error, setError] = useState<string | null>(null); // 保存错误信息
  const [saveSuccess, setSaveSuccess] = useState(false); // 保存成功标记

  /**
   * 核心：保存日记方法
   * @param params 日记保存参数
   * @returns 保存结果Promise
   */
  const saveDiary = async (params: DiarySaveParams): Promise<DiarySaveResult> => {
    // 初始化状态
    setLoading(true);
    setError(null);
    setSaveSuccess(false);

    try {
      // 区分请求方式：新增（POST）、编辑（PUT，根据日记ID判断）
      const requestMethod = params.id ? request.put : request.post;
      // 接口地址：新增/编辑可复用同一个接口（后端根据ID判断），也可分开配置
      const apiUrl = params.id ? '/api/diary/update' : '/api/diary/add';

      // 发送保存请求（传递JSON参数，替代原分页的URLSearchParams）
      const res = await request.post('/api/diary/add', params);

      // 响应结果校验（根据你的 request 工具返回格式调整）
      if (!res||res.status!== 200) {
        throw new Error('保存失败：未获取到接口响应数据');
      }

      // 更新保存成功状态
      setSaveSuccess(true);
      // 返回保存结果给调用方
      return res.data;
    } catch (e: any) {
      const errorMsg = e.message || '保存日记失败，请稍后重试';
      setError(errorMsg);
      // 抛出错误，允许调用方后续处理
      throw new Error(errorMsg);
    } finally {
      // 无论成功失败，结束加载状态
      setLoading(false);
    }
  };

  /**
   * 重置保存状态（可选，用于调用方清除成功标记/错误信息）
   */
  const resetSaveState = () => {
    setError(null);
    setSaveSuccess(false);
  };

  // 返回对外暴露的状态和方法
  return {
    saveDiary, // 保存日记核心方法
    loading, // 保存中加载状态
    error, // 保存错误信息
    saveSuccess, // 保存成功标记
    resetSaveState // 重置状态方法
  };
}