export interface CommitNode {
  sha: string;
  parents: string[];
  message: string;
  author: string;
  date: string;
}

export interface BranchRef {
  name: string;
  headSha: string;
}

export interface GraphState {
  /** Commits visible up to and including the current step, oldest first. */
  nodes: CommitNode[];
  /** Branch pointers as of the current step. */
  branches: BranchRef[];
}

export interface RepoResult {
  source: "live" | "fallback";
  owner: string;
  repo: string;
  commits: CommitNode[];
  branches: BranchRef[];
  error?: string;
}
