import { RouteErrorFallbackPage } from '@/features/errors/pages/RouteErrorFallbackPage';
import type { RouteObject } from 'react-router';

// The Overview index route ('/') is registered directly in `app/router/index.ts`.
// Add further feature routes here. Other portal apps are not routes: each is its own
// app under its own path (e.g. `/curation/`), linked from the Overview's app cards.
const registeredRoutes: { route: RouteObject; featureName: string }[] = [];

const routeRegistry: RouteObject[] = registeredRoutes.map(({ route, featureName }) => ({
  ...route,
  errorElement: <RouteErrorFallbackPage featureName={featureName} />,
}));

export default routeRegistry;
