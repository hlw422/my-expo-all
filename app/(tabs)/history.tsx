import { useDiary } from '@/http/useDiary';
import { DiaryDto } from '@/types/diary';
import { useCallback } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function History() {
  // TODO: 替换为真实登录用户 ID
  const userId = 1;

  const {
    list,
    refreshing,
    loadingMore,
    hasMore,
    refresh,
    loadMore,
  } = useDiary({
    userId,
    pageSize: 10,
  });

  /** 单条日记渲染 */
  const renderItem = useCallback(
    ({ item }: { item: DiaryDto }) => (
      <View style={styles.card}>
        <Text style={styles.title}>{item.title}</Text>

        <Text style={styles.content} numberOfLines={3}>
          {item.content}
        </Text>

        <View style={styles.meta}>
          <Text style={styles.metaText}>
            {item.weather ?? '未知天气'}
          </Text>
          <Text style={styles.metaText}>
            {item.create_time}
          </Text>
        </View>
      </View>
    ),
    []
  );

  /** 列表底部 */
  const renderFooter = () => {
    if (loadingMore) {
      return <Text style={styles.footer}>加载中...</Text>;
    }
    if (!hasMore) {
      return <Text style={styles.footer}>没有更多了</Text>;
    }
    return null;
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={list}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
          />
        }
        ListFooterComponent={renderFooter}
        contentContainerStyle={
          list.length === 0 && styles.emptyContainer
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            暂无日记
          </Text>
        }
      />
    </View>
  );
}


// 样式定义
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  card: {
    backgroundColor: '#FFF',
    marginHorizontal: 12,
    marginTop: 12,
    padding: 14,
    borderRadius: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  content: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  meta: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaText: {
    fontSize: 12,
    color: '#999',
  },
  footer: {
    textAlign: 'center',
    paddingVertical: 16,
    color: '#999',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
  },
});
