import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

/** Loads when the screen is shown, and again each time the user comes back to it. */
export function useLoad<T>(load: () => Promise<T>, key = '') {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const latest = useRef(load);
  const request = useRef(0);

  const reload = useCallback(async () => {
    const mine = ++request.current;
    setLoading(true);
    try {
      const result = await latest.current();
      if (mine !== request.current) return;
      setData(result);
      setError('');
    } catch (e) {
      if (mine === request.current) setError(e instanceof Error ? e.message : 'Could not load.');
    } finally {
      if (mine === request.current) setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      latest.current = load;
      reload();
      // `key` says when the request itself has changed
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, reload]),
  );

  return { data, error, loading, reload };
}
