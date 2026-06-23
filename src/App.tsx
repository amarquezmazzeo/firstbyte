import { Route, BrowserRouter, Routes } from "react-router-dom";
import { HomePage } from "./app/HomePage";
import { GitExplorerPage } from "./tools/git-explorer/GitExplorerPage";
import { UrlLifecyclePage } from "./tools/url-lifecycle/UrlLifecyclePage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tools/url-lifecycle" element={<UrlLifecyclePage />} />
        <Route path="/tools/git-explorer" element={<GitExplorerPage />} />
      </Routes>
    </BrowserRouter>
  );
}
