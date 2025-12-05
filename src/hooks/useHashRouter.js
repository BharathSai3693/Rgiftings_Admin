import { useCallback, useEffect, useState } from 'react';
import { buildPath, parseAppRoute } from '../utils/routing';

export function useAppRouter() {
  const [route, setRoute] = useState(parseAppRoute);

  const navigate = useCallback((page, id = null, action = null, options = {}) => {
    const path = buildPath(page, id, action, options.area);
    window.history.pushState({ page, id, action, area: options.area }, '', path);
    setRoute(parseAppRoute());
  }, []);

  useEffect(() => {
    const handlePopState = () => setRoute(parseAppRoute());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return { route, navigate };
}
