import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../api/axiosInstance";

// Runs `fetcher` on mount and whenever `deps` change. Previous data stays
// visible while the next request is in flight, so pagination does not flicker.
export default function useFetch(fetcher, deps = []) {
  const [state, setState] = useState({ key: null, data: null, error: "" });
  const [reloadCount, setReloadCount] = useState(0);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const key = `${JSON.stringify(deps)}:${reloadCount}`;

  useEffect(() => {
    let cancelled = false;

    fetcherRef
      .current()
      .then((data) => {
        if (!cancelled) setState({ key, data, error: "" });
      })
      .catch((error) => {
        if (!cancelled) setState((current) => ({ ...current, key, error: getErrorMessage(error) }));
      });

    return () => {
      cancelled = true;
    };
  }, [key]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return {
    data: state.data,
    error: state.key === key ? state.error : "",
    loading: state.key !== key,
    reload,
  };
}
