import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';

const App = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const isFirstRender = useRef(true);
  const LIMIT = 10;

  // 1. Debounced Search (skips initial mount so double fetch doesn't happen)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      const trimmed = search.trim();
      setQuery(trimmed);
      setPage(1);
      setHasMore(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // 2. Fetch Data with AbortController (prevents race conditions & duplicate calls)
  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          'https://jsonplaceholder.typicode.com/posts',
          {
            params: {
              q: query,
              _page: page,
              _limit: LIMIT,
            },
            signal: controller.signal,
          },
        );

        const newData = response.data || [];
        setHasMore(newData.length === LIMIT);

        setData(prev => {
          if (page === 1) return newData;
          const combined = [...prev, ...newData];
          return Array.from(
            new Map(combined.map(item => [item.id, item])).values(),
          );
        });
      } catch (error) {
        if (!axios.isCancel(error)) {
          console.error('Error fetching posts:', error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, [page, query]);

  // 3. Load Next Page
  const handleMore = () => {
    if (!loading && hasMore && data.length > 0) {
      setPage(prev => prev + 1);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search posts..."
          placeholderTextColor="#888"
          value={search}
          onChangeText={setSearch}
          clearButtonMode="while-editing"
          autoCorrect={false}
        />

        <FlatList
          data={data}
          keyExtractor={item => item.id.toString()}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.title}>
                {item.id}. {item.title}
              </Text>
              <Text style={styles.body}>{item.body}</Text>
            </View>
          )}
          onEndReached={handleMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loading ? (
              <ActivityIndicator
                size="large"
                color="#2563eb"
                style={styles.loader}
              />
            ) : !hasMore && data.length > 0 ? (
              <Text style={styles.endText}>No more posts</Text>
            ) : null
          }
          ListEmptyComponent={
            !loading ? <Text style={styles.empty}>No posts found</Text> : null
          }
        />
      </View>
    </SafeAreaView>
  );
};

export default App;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    color: '#111',
  },
  card: {
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 4,
    color: '#111',
  },
  body: {
    color: '#555',
    fontSize: 13,
  },
  loader: {
    marginVertical: 16,
  },
  empty: {
    textAlign: 'center',
    marginTop: 20,
    color: '#888',
  },
  endText: {
    textAlign: 'center',
    marginVertical: 16,
    color: '#888',
  },
});
