// hooks/useDiary.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { DiaryDto } from '../types/diary';
import request from './request';

interface PageResult<T> {
  pageIndex: number;
  pageSize: number;
  total: number;
  items: T[];
}

interface UseDiaryOptions {
  userId: number;
  pageSize?: number;
}

export function useDiary({ userId, pageSize = 10 }: UseDiaryOptions) {
  const [list, setList] = useState<DiaryDto[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const hasMore = list.length < total;
  const refreshingLock = useRef(false);
  const loadingMoreLock = useRef(false);

  const fetchPage = async (page: number, isRefresh = false) => {
    if (isRefresh && refreshingLock.current) return;
    if (!isRefresh && loadingMoreLock.current) return;

    if (isRefresh) refreshingLock.current = true;
    else loadingMoreLock.current = true;

    isRefresh ? setRefreshing(true) : setLoadingMore(true);
    setLoading(true);

    try {
      const queryParams = new URLSearchParams({
        userId: String(userId),
        pageIndex: String(page),
        pageSize: String(pageSize),
      });
      const apiUrl = `/api/diary/page?${queryParams.toString()}`;

      const { data } = (await request.post('/api/diary/page',{pageSize:pageSize,pageIndex:page,userId:userId}));


      setTotal(data.total);
      setList(prev => (isRefresh ? data.items : [...prev, ...data.items]));
    } finally {
      if (isRefresh) refreshingLock.current = false;
      else loadingMoreLock.current = false;
      setRefreshing(false);
      setLoadingMore(false);
      setLoading(false);
    }
  };

  // 初始化加载第一页
  useEffect(() => {
    fetchPage(1, true);
  }, [userId]);

  const refresh = useCallback(() => fetchPage(1, true), [userId]);
  const loadMore = useCallback(() => {
    if (!hasMore || loadingMore || refreshing) return;
    const nextPage = Math.floor(list.length / pageSize) + 1;
    fetchPage(nextPage, false);
  }, [hasMore, loadingMore, refreshing, list.length, pageSize]);

  return { list, loading, refreshing, loadingMore, hasMore, refresh, loadMore };
}
