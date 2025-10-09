import { ApolloClient, InMemoryCache, createHttpLink, from, ApolloLink, Observable } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Determine an appropriate host for the GraphQL endpoint depending on runtime.
// - Android emulator (AVD) should use 10.0.2.2
// - Genymotion uses 10.0.3.2
// - Physical devices should use the machine LAN IP (replace with your LAN IP)
// Fallback to localhost for web / simulator.
let GRAPHQL_HOST = 'localhost';

// Prefer your machine LAN IP so physical devices and Expo Go can reach the backend.
// If you need to override, set process.env.GRAPHQL_HOST.
const PREFERRED_LAN = '10.0.0.135';

// Heuristic for Android:
// - Android AVD/emulator -> 10.0.2.2
// - Genymotion -> 10.0.3.2 (not handled automatically)
// - Physical devices / Expo Go -> use machine LAN (PREFERRED_LAN)
if (process.env.GRAPHQL_HOST) {
  GRAPHQL_HOST = process.env.GRAPHQL_HOST as string;
} else if (Platform.OS === 'android') {
  // Default to AVD loopback which is the most common emulator setup.
  GRAPHQL_HOST = '10.0.2.2';
} else {
  // iOS simulator and web: prefer LAN for consistency with physical devices.
  GRAPHQL_HOST = PREFERRED_LAN;
}
export const GRAPHQL_ENDPOINT = `http://${GRAPHQL_HOST}:4000/`;

// Log the resolved GraphQL endpoint so we can confirm on-device which host is used
try {
  // eslint-disable-next-line no-console
  console.log('[Apollo] Resolved GRAPHQL_ENDPOINT:', GRAPHQL_ENDPOINT);
} catch (e) {}

// Debug logging to make it obvious on the client which endpoint is used.
try {
  // eslint-disable-next-line no-console
  console.log('[Apollo] GRAPHQL_ENDPOINT ->', GRAPHQL_ENDPOINT);
} catch (e) {
  // ignore
}

// A resilient fetch implementation that will try multiple base endpoints
// when a network-level failure occurs. This helps when running on different
// emulator/device setups where the resolved host may not be reachable.
const endpointCandidates = [
  GRAPHQL_ENDPOINT,
  `http://${PREFERRED_LAN}:4000/`,
  'http://localhost:4000/',
];

const customFetch = async (input: RequestInfo | URL | string, init?: RequestInit): Promise<Response> => {
  // Determine the path portion from the original request (so we can swap hosts)
  let originalUrl: string;
  try {
    originalUrl = typeof input === 'string' ? input : (input as Request).url || String(input);
  } catch (e) {
    originalUrl = GRAPHQL_ENDPOINT;
  }

  // Extract pathname + search so we can append it to alternative bases
  let path = '/';
  try {
    const u = new URL(originalUrl);
    path = u.pathname + u.search;
  } catch (e) {
    // If parsing fails, fall back to root
    path = '/';
  }

  let lastError: any = null;
  for (let i = 0; i < endpointCandidates.length; i++) {
    const base = endpointCandidates[i];
    const attemptUrl = new URL(path, base).toString();
    try {
      // eslint-disable-next-line no-console
      console.log('[Apollo][fetch] trying', attemptUrl);
      const res = await fetch(attemptUrl, init as RequestInit);
      return res;
    } catch (err) {
      // Network-level failure (e.g., ECONNREFUSED / TypeError: Network request failed)
      // Log and try next candidate.
      // eslint-disable-next-line no-console
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[Apollo][fetch] network error for', attemptUrl, msg);
      lastError = err as any;
      // continue to next candidate
    }
  }

  // If we get here, all attempts failed — rethrow the last error so callers see it
  throw lastError || new TypeError('Network request failed');
};

const httpLink = createHttpLink({
  uri: GRAPHQL_ENDPOINT,
  fetch: customFetch,
});

// Simple logging link to print outgoing operations and responses/errors
const loggingLink = new ApolloLink((operation, forward) => {
  // eslint-disable-next-line no-console
  console.log('[Apollo][op] ->', operation.operationName || operation.query.definitions[0]?.kind || '(unnamed)');

  if (!forward) {
    return null as unknown as Observable<any>;
  }

  return new Observable((observer) => {
    const sub = forward(operation).subscribe({
      next: (result) => {
        try {
          // eslint-disable-next-line no-console
          console.log('[Apollo][res] <-', operation.operationName, result);
        } catch (e) {}
        observer.next(result);
      },
      error: (err) => {
        // eslint-disable-next-line no-console
        console.error('[Apollo][err] <-', operation.operationName, err);
        observer.error(err);
      },
      complete: () => observer.complete(),
    });

    return () => {
      if (sub) sub.unsubscribe();
    };
  });
});

const authLink = setContext(async (_, { headers }) => {
  try {
    const token = await AsyncStorage.getItem('authToken');
    try {
      // eslint-disable-next-line no-console
      console.log('[Apollo] auth token present:', !!token);
    } catch (e) {}

    return {
      headers: {
        ...headers,
        authorization: token ? `Bearer ${token}` : "",
      }
    };
  } catch (error) {
    console.error('Error getting auth token:', error);
    return {
      headers: {
        ...headers,
      }
    };
  }
});

const client = new ApolloClient({
  link: from([loggingLink, authLink, httpLink]),
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          tasks: {
            merge: false, // Replace the array instead of merging
          },
        },
      },
    },
  }),
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all',
    },
    query: {
      errorPolicy: 'all',
    },
  },
});

export { client as apolloClient };
export default client;
