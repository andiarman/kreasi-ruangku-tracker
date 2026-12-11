import type {
  DatabasePayload,
  GitHubSyncConfig,
  ProjectDocument,
  ProjectSummary,
  SiteContent,
} from '../types';

const PROJECTS_INDEX_PATH = 'public/projects.json';
const SITE_CONTENT_PATH = 'public/site.json';

function projectFilePath(projectId: string): string {
  return `public/projects/${projectId}.json`;
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function isValidProjectDocument(data: unknown): data is ProjectDocument {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Partial<ProjectDocument>;
  return (
    Boolean(candidate.project) &&
    Array.isArray(candidate.milestones) &&
    Array.isArray(candidate.logs)
  );
}

async function fetchRawJsonFromGitHub<T>(
  config: GitHubSyncConfig,
  repoPath: string,
  staticFallbackUrl?: string
): Promise<T | null> {
  const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${repoPath}?ref=${encodeURIComponent(config.branch)}&t=${Date.now()}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.raw+json',
  };
  if (config.token) {
    headers.Authorization = `Bearer ${config.token}`;
  }

  try {
    const res = await fetch(apiUrl, { headers, cache: 'no-store' });
    if (res.ok) {
      return (await res.json()) as T;
    }
  } catch {
    // Fall through to static fallback
  }

  if (staticFallbackUrl) {
    try {
      const staticRes = await fetch(`${staticFallbackUrl}?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (staticRes.ok) {
        return (await staticRes.json()) as T;
      }
    } catch {
      // Ignore fallback error
    }
  }

  return null;
}

async function putFileToGitHub(
  config: GitHubSyncConfig,
  repoPath: string,
  contentObj: unknown,
  commitMessage: string
): Promise<{ ok: boolean; error?: string }> {
  if (!config.token) {
    return {
      ok: false,
      error: 'GitHub Token belum diatur di Pengaturan Admin.',
    };
  }

  const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${repoPath}`;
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

    const contentBase64 = utf8ToBase64(
      JSON.stringify(contentObj, null, 2) + '\n'
    );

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
      error: err instanceof Error ? err.message : 'Koneksi ke GitHub gagal.',
    };
  }
}

export async function fetchProjectIndexFromGitHub(
  config: GitHubSyncConfig
): Promise<ProjectSummary[] | null> {
  const data = await fetchRawJsonFromGitHub<ProjectSummary[]>(
    config,
    PROJECTS_INDEX_PATH,
    `${import.meta.env.BASE_URL}projects.json`
  );
  return Array.isArray(data) ? data : null;
}

export async function fetchProjectByIdFromGitHub(
  config: GitHubSyncConfig,
  projectId: string
): Promise<ProjectDocument | null> {
  const path = projectFilePath(projectId);
  const data = await fetchRawJsonFromGitHub<ProjectDocument | DatabasePayload>(
    config,
    path,
    `${import.meta.env.BASE_URL}projects/${projectId}.json`
  );

  if (isValidProjectDocument(data)) {
    return {
      id: data.id || projectId,
      code: data.code || `#${projectId.toUpperCase()}`,
      type: data.type || '🔨 Renovasi Total & Interior',
      project: data.project,
      milestones: data.milestones,
      logs: data.logs,
    };
  }

  return null;
}

export async function saveProjectToGitHub(
  config: GitHubSyncConfig,
  doc: ProjectDocument,
  indexList: ProjectSummary[],
  commitMessage: string
): Promise<{ ok: boolean; error?: string }> {
  const fileRes = await putFileToGitHub(
    config,
    projectFilePath(doc.id),
    doc,
    commitMessage
  );
  if (!fileRes.ok) return fileRes;

  return putFileToGitHub(
    config,
    PROJECTS_INDEX_PATH,
    indexList,
    `Update projects index (${doc.project.title})`
  );
}

export async function deleteProjectFromGitHub(
  config: GitHubSyncConfig,
  projectId: string,
  nextIndexList: ProjectSummary[]
): Promise<{ ok: boolean; error?: string }> {
  if (!config.token) {
    return {
      ok: false,
      error: 'GitHub Token belum diatur di Pengaturan Admin.',
    };
  }

  const path = projectFilePath(projectId);
  const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${path}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${config.token}`,
    'Content-Type': 'application/json',
  };

  try {
    const getRes = await fetch(
      `${apiUrl}?ref=${encodeURIComponent(config.branch)}&t=${Date.now()}`,
      { headers, cache: 'no-store' }
    );
    if (getRes.ok) {
      const existing = (await getRes.json()) as { sha?: string };
      if (existing.sha) {
        await fetch(apiUrl, {
          method: 'DELETE',
          headers,
          body: JSON.stringify({
            message: `Delete project ${projectId}`,
            sha: existing.sha,
            branch: config.branch,
          }),
        });
      }
    }
  } catch {
    // Even if file wasn't on GitHub yet, update index
  }

  return putFileToGitHub(
    config,
    PROJECTS_INDEX_PATH,
    nextIndexList,
    `Remove project ${projectId} from index`
  );
}

export async function fetchSiteContentFromGitHub(
  config: GitHubSyncConfig
): Promise<SiteContent | null> {
  const data = await fetchRawJsonFromGitHub<SiteContent>(
    config,
    SITE_CONTENT_PATH,
    `${import.meta.env.BASE_URL}site.json`
  );
  if (
    data &&
    Array.isArray(data.gallery) &&
    data.about &&
    Array.isArray(data.team)
  ) {
    return data;
  }
  return null;
}

export async function saveSiteContentToGitHub(
  config: GitHubSyncConfig,
  siteContent: SiteContent,
  commitMessage = 'Update Petative Atelier Gallery, About & Team'
): Promise<{ ok: boolean; error?: string }> {
  return putFileToGitHub(config, SITE_CONTENT_PATH, siteContent, commitMessage);
}
