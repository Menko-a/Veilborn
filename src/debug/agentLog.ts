import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';

const INGEST_PATH = '/ingest/987dad3c-80b4-4a1e-bcf4-b722bae3c8aa';
const SESSION = '8c6bc2';
/** Cursor ingest and local `npm run debug:ingest` (default 17834). */
const INGEST_PORTS = [7834, 17834];

function collectHosts(): string[] {
  const hosts = new Set<string>(['127.0.0.1', 'localhost']);

  const uri = Constants.expoConfig?.hostUri;
  if (uri && typeof uri === 'string') {
    const h = uri.split(':')[0];
    if (h) hosts.add(h);
  }

  try {
    const scriptURL = NativeModules?.SourceCode?.scriptURL as string | undefined;
    if (scriptURL) {
      const m = scriptURL.match(/https?:\/\/([^/:?]+)/);
      if (m?.[1]) {
        const host = m[1];
        if (host !== 'localhost' && host !== '127.0.0.1') {
          hosts.add(host);
        }
      }
    }
  } catch {
    /* non-RN / web */
  }

  if (Platform.OS === 'android') {
    hosts.add('10.0.2.2');
  }

  return [...hosts];
}

/** POST debug NDJSON to ingest (tries each host × each port). */
export function agentLog(payload: Record<string, unknown>) {
  const body = JSON.stringify({
    ...payload,
    sessionId: SESSION,
    timestamp: Date.now(),
  });
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Debug-Session-Id': SESSION,
  };

  const envUrl = process.env.EXPO_PUBLIC_DEBUG_INGEST_URL?.trim();
  if (envUrl) {
    const base = envUrl.replace(/\/+$/, '');
    fetch(`${base}${INGEST_PATH}`, { method: 'POST', headers, body }).catch(() => {});
  }

  for (const host of collectHosts()) {
    for (const port of INGEST_PORTS) {
      fetch(`http://${host}:${port}${INGEST_PATH}`, { method: 'POST', headers, body }).catch(() => {});
    }
  }
}
