import type { Phase, Step } from "../../../shared/timeline/types";
import type { BranchRef, CommitNode, GraphState } from "../types";

type RawStep = Omit<Step<GraphState>, "seq">;

export const FALLBACK_COMMITS: CommitNode[] = [
  {
    sha: "a1",
    parents: [],
    message: "Initial commit",
    author: "Ada",
    date: "2024-01-01T10:00:00Z",
  },
  {
    sha: "a2",
    parents: ["a1"],
    message: "Add README",
    author: "Ada",
    date: "2024-01-02T10:00:00Z",
  },
  {
    sha: "a3",
    parents: ["a2"],
    message: "Set up CI",
    author: "Ada",
    date: "2024-01-03T10:00:00Z",
  },
  {
    sha: "b1",
    parents: ["a2"],
    message: "Start feature branch",
    author: "Grace",
    date: "2024-01-03T11:00:00Z",
  },
  {
    sha: "b2",
    parents: ["b1"],
    message: "Implement feature",
    author: "Grace",
    date: "2024-01-04T10:00:00Z",
  },
  {
    sha: "m1",
    parents: ["a3", "b2"],
    message: "Merge feature branch",
    author: "Ada",
    date: "2024-01-05T10:00:00Z",
  },
];

export const FALLBACK_BRANCHES: BranchRef[] = [
  { name: "main", headSha: "m1" },
  { name: "feature", headSha: "b2" },
];

function shortSha(sha: string): string {
  return sha.slice(0, 7);
}

/**
 * The mainline spine of `headSha`: itself, then its first parent, repeated.
 * Using first-parent only (rather than full ancestor closure) keeps a merge
 * commit from retroactively claiming the other branch's pre-merge commits.
 */
function firstParentChain(headSha: string, commits: CommitNode[]): Set<string> {
  const bySha = new Map(commits.map((c) => [c.sha, c]));
  const seen = new Set<string>();
  let sha: string | undefined = headSha;
  while (sha && !seen.has(sha)) {
    seen.add(sha);
    sha = bySha.get(sha)?.parents[0];
  }
  return seen;
}

/** Where `branch` points once only `visibleShas` (oldest-first prefix) have appeared. */
function branchPositionAt(
  branch: BranchRef,
  allCommits: CommitNode[],
  visibleShas: string[]
): string | null {
  const spine = firstParentChain(branch.headSha, allCommits);
  for (let i = visibleShas.length - 1; i >= 0; i--) {
    if (spine.has(visibleShas[i])) return visibleShas[i];
  }
  return null;
}

export function buildPhases(commits: CommitNode[], branches: BranchRef[]): Phase<GraphState>[] {
  const steps: RawStep[] = commits.map((commit, index) => {
    const visible = commits.slice(0, index + 1);
    const visibleShas = visible.map((c) => c.sha);
    const branchesHere = branches
      .map((b) => ({ ...b, headSha: branchPositionAt(b, commits, visibleShas) }))
      .filter((b): b is BranchRef => b.headSha !== null);

    return {
      id: commit.sha,
      label: commit.message,
      detail: `${commit.author} — ${new Date(commit.date).toLocaleString()}\n\nsha ${shortSha(commit.sha)}${
        commit.parents.length
          ? `, parent${commit.parents.length > 1 ? "s" : ""} ${commit.parents.map(shortSha).join(", ")}`
          : " (root commit)"
      }`,
      layer: shortSha(commit.sha),
      packetState: { nodes: visible, branches: branchesHere },
      durationMs: 500,
    };
  });

  return [
    {
      id: "history",
      name: "History",
      steps: steps.map((step, i) => ({ ...step, seq: i })),
    },
  ];
}
