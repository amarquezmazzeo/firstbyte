import type { BranchRef, CommitNode, RepoResult } from "../types";
import { FALLBACK_BRANCHES, FALLBACK_COMMITS } from "./fixtures";

const API_BASE = "https://api.github.com";
const MAX_COMMITS = 200;
const PER_PAGE = 100;

interface GhCommit {
  sha: string;
  parents: { sha: string }[];
  commit: {
    message: string;
    author: { name: string; date: string };
  };
}

interface GhBranch {
  name: string;
  commit: { sha: string };
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!res.ok) {
    throw new Error(`GitHub API HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

async function fetchCommits(owner: string, repo: string): Promise<CommitNode[]> {
  const all: CommitNode[] = [];
  for (let page = 1; all.length < MAX_COMMITS; page++) {
    const url = `${API_BASE}/repos/${owner}/${repo}/commits?per_page=${PER_PAGE}&page=${page}`;
    const batch = await fetchJson<GhCommit[]>(url);
    if (batch.length === 0) break;

    all.push(
      ...batch.map((c) => ({
        sha: c.sha,
        parents: c.parents.map((p) => p.sha),
        message: c.commit.message.split("\n")[0],
        author: c.commit.author.name,
        date: c.commit.author.date,
      }))
    );

    if (batch.length < PER_PAGE) break;
  }

  // GitHub returns newest-first; the replay wants oldest-first.
  return all.slice(0, MAX_COMMITS).reverse();
}

async function fetchBranches(owner: string, repo: string): Promise<BranchRef[]> {
  const url = `${API_BASE}/repos/${owner}/${repo}/branches?per_page=${PER_PAGE}`;
  const branches = await fetchJson<GhBranch[]>(url);
  return branches.map((b) => ({ name: b.name, headSha: b.commit.sha }));
}

export async function fetchRepo(owner: string, repo: string): Promise<RepoResult> {
  try {
    const [commits, branches] = await Promise.all([
      fetchCommits(owner, repo),
      fetchBranches(owner, repo),
    ]);

    if (commits.length === 0) {
      return {
        source: "fallback",
        owner,
        repo,
        commits: FALLBACK_COMMITS,
        branches: FALLBACK_BRANCHES,
        error: "Repo has no commits, or could not be read",
      };
    }

    return { source: "live", owner, repo, commits, branches };
  } catch (err) {
    return {
      source: "fallback",
      owner,
      repo,
      commits: FALLBACK_COMMITS,
      branches: FALLBACK_BRANCHES,
      error: err instanceof Error ? err.message : "GitHub fetch failed",
    };
  }
}
