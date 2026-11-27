import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const App = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const LIMIT = 10;

  // 1. Debounced Search
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = search.trim();
      if (trimmed !== query) {
        setQuery(trimmed);
        setPage(1);
        setHasMore(true);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // 2. Fetch Data on page or query change
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `https://jsonplaceholder.typicode.com/posts?q=${query}&_page=${page}&_limit=${LIMIT}`,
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
        console.error('Error fetching posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page, query]);

  // 3. Load Next Page
  const handleMore = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search posts..."
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={data}
        keyExtractor={item => item.id.toString()}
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
            <ActivityIndicator size="large" style={styles.loader} />
          ) : !hasMore && data.length > 0 ? (
            <Text style={styles.endText}>No more posts</Text>
          ) : null
        }
        ListEmptyComponent={
          !loading ? <Text style={styles.empty}>No posts found</Text> : null
        }
      />
    </View>
  );
};

export default App;

const styles = StyleSheet.create({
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
