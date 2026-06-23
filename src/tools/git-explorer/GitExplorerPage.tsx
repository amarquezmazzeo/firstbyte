import { useState } from "react";
import { Scrubber } from "../../shared/timeline/Scrubber";
import { useTimeline } from "../../shared/timeline/useTimeline";
import { CommitGraph } from "./components/CommitGraph";
import { StepDetailPanel } from "./components/StepDetailPanel";
import { fetchRepo } from "./data/github";
import { buildPhases, FALLBACK_BRANCHES, FALLBACK_COMMITS } from "./data/fixtures";
import type { GraphState, RepoResult } from "./types";
import "./GitExplorerPage.css";

const DEFAULT_REPO = "octocat/Hello-World";

export function GitExplorerPage() {
  const [repoInput, setRepoInput] = useState(DEFAULT_REPO);
  const [repo, setRepo] = useState<RepoResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadRepo(ownerSlashRepo: string) {
    const [owner, name] = ownerSlashRepo.split("/").map((s) => s.trim());
    if (!owner || !name) return;

    setLoading(true);
    const result = await fetchRepo(owner, name);
    setRepo(result);
    setLoading(false);
  }

  const commits = repo?.commits ?? FALLBACK_COMMITS;
  const branches = repo?.branches ?? FALLBACK_BRANCHES;
  const phases = buildPhases(commits, branches);

  const { state, steps, currentStep, dispatch } = useTimeline<GraphState>(phases);

  return (
    <div className="git-explorer-page">
      <header className="git-explorer-header">
        <h1>Git Explorer</h1>
        <p>Watch a real repository's commit graph build up, one commit at a time.</p>
      </header>

      <form
        className="repo-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (repoInput.trim()) loadRepo(repoInput.trim());
        }}
      >
        <input
          value={repoInput}
          onChange={(e) => setRepoInput(e.target.value)}
          placeholder="owner/repo"
          spellCheck={false}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Loading…" : "Explore"}
        </button>
      </form>

      {repo && (
        <p className="repo-source-note">
          {repo.source === "live"
            ? `Live commit history for "${repo.owner}/${repo.repo}".`
            : `Fallback data used for "${repo.owner}/${repo.repo}" — ${repo.error}`}
        </p>
      )}

      {currentStep && (
        <>
          <CommitGraph graphState={currentStep.packetState} />
          <StepDetailPanel step={currentStep} stepIndex={state.currentSeq} totalSteps={steps.length} />
        </>
      )}

      <Scrubber phases={state.phases} currentSeq={state.currentSeq} playing={state.playing} dispatch={dispatch} />
    </div>
  );
}
