import { Route, BrowserRouter, Routes } from "react-router-dom";
import { HomePage } from "./app/HomePage";
import { UrlLifecyclePage } from "./tools/url-lifecycle/UrlLifecyclePage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tools/url-lifecycle" element={<UrlLifecyclePage />} />
      </Routes>
    </BrowserRouter>
  );
}
