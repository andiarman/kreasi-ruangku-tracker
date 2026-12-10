import type { DatabasePayload, GitHubSyncConfig } from '../types';

const DATA_FILE_PATH = 'public/data.json';

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(base64: string): string {
  const binary = atob(base64.replace(/\s/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function validatePayload(data: unknown): data is DatabasePayload {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Partial<DatabasePayload>;
  return (
    Boolean(candidate.project) &&
    Array.isArray(candidate.milestones) &&
    Array.isArray(candidate.logs)
  );
}

/**
 * Fetch live data from GitHub Contents API (no CDN cache delay),
 * falling back to raw GitHub URL and finally the static bundled ./data.json.
 */
export async function fetchDatabaseFromGitHub(
  config: GitHubSyncConfig
): Promise<DatabasePayload | null> {
  const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${DATA_FILE_PATH}?ref=${encodeURIComponent(config.branch)}&t=${Date.now()}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (config.token) {
    headers.Authorization = `Bearer ${config.token}`;
  }

  try {
    const res = await fetch(apiUrl, { headers, cache: 'no-store' });
    if (res.ok) {
      const json = (await res.json()) as { content?: string };
      if (json.content) {
        const parsed = JSON.parse(base64ToUtf8(json.content));
        if (validatePayload(parsed)) return parsed;
      }
    }
  } catch {
    // Fall through to static data.json
  }

  try {
    const staticRes = await fetch(
      `${import.meta.env.BASE_URL}data.json?t=${Date.now()}`,
      { cache: 'no-store' }
    );
    if (staticRes.ok) {
      const parsed = await staticRes.json();
      if (validatePayload(parsed)) return parsed;
    }
  } catch {
    // Ignore fallback error
  }

  return null;
}

/**
 * Save updated database payload to GitHub repository via Contents API.
 */
export async function saveDatabaseToGitHub(
  config: GitHubSyncConfig,
  payload: DatabasePayload,
  commitMessage = 'Update dashboard data via Admin'
): Promise<{ ok: boolean; error?: string }> {
  if (!config.token) {
    return {
      ok: false,
      error: 'GitHub Token belum diatur di Pengaturan Admin.',
    };
  }

  const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${DATA_FILE_PATH}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${config.token}`,
    'Content-Type': 'application/json',
  };

  try {
    let currentSha: string | undefined;
    const getRes = await fetch(
      `${apiUrl}?ref=${encodeURIComponent(config.branch)}&t=${Date.now()}`,
      { headers, cache: 'no-store' }
    );

    if (getRes.ok) {
      const existing = (await getRes.json()) as { sha?: string };
      currentSha = existing.sha;
    } else if (getRes.status !== 404) {
      const errData = (await getRes.json().catch(() => ({}))) as {
        message?: string;
      };
      return {
        ok: false,
        error: errData.message || `Gagal membaca file GitHub (${getRes.status})`,
      };
    }

    const contentBase64 = utf8ToBase64(JSON.stringify(payload, null, 2) + '\n');

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: commitMessage,
        content: contentBase64,
        branch: config.branch,
        ...(currentSha ? { sha: currentSha } : {}),
      }),
    });

    if (!putRes.ok) {
      const errData = (await putRes.json().catch(() => ({}))) as {
        message?: string;
      };
      return {
        ok: false,
        error:
          errData.message || `Gagal menyimpan ke GitHub (${putRes.status})`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : 'Koneksi ke GitHub gagal.',
    };
  }
}
