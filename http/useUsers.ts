import { PageResult } from '@/types/common';
import { UserDto } from '@/types/user';
import { useEffect, useState } from 'react';

interface UseUsersOptions {
  initialPage?: number;
  pageSize?: number;
  keyword?: string;
  orderBy?: string;
  desc?: boolean;
}

export function useUsers(options: UseUsersOptions = {}) {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState<number>(options.initialPage || 1);
  const [pageSize, setPageSize] = useState<number>(options.pageSize || 10);
  const [total, setTotal] = useState<number>(0);

  const fetchUsers = async (params?: Partial<UseUsersOptions>) => {
    setLoading(true);
    setError(null);

    const query = new URLSearchParams({
      pageIndex: (params?.initialPage || pageIndex).toString(),
      pageSize: (params?.pageSize || pageSize).toString(),
      keyword: params?.keyword || options.keyword || '',
      orderBy: params?.orderBy || options.orderBy || 'CreateTime',
      desc: (params?.desc ?? options.desc ?? true).toString(),
    });

    try {
      const res = await fetch(`/api/user/page?${query.toString()}`);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data: PageResult<UserDto> = await res.json();
      setUsers(data.items);
      setPageIndex(data.pageIndex);
      setPageSize(data.pageSize);
      setTotal(data.total);
    } catch (err: any) {
      setError(err.message || '请求失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    loading,
    error,
    pageIndex,
    pageSize,
    total,
    setPageIndex,
    setPageSize,
    fetchUsers,
  };
}
