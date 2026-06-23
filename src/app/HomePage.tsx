import { Link } from "react-router-dom";
import "./HomePage.css";

const TOOLS = [
  {
    path: "/tools/url-lifecycle",
    name: "Type a URL, hit enter",
    description: "DNS → TCP → TLS → HTTP, step by step, with a real DNS lookup.",
  },
  {
    path: "/tools/git-explorer",
    name: "Git Explorer",
    description: "Watch a real repository's commit graph build up, one commit at a time.",
  },
];

export function HomePage() {
  return (
    <div className="home-page">
      <h1>firstbyte</h1>
      <p>Interactive walkthroughs that verify the invisible, live.</p>
      <ul className="tool-list">
        {TOOLS.map((tool) => (
          <li key={tool.path}>
            <Link to={tool.path}>{tool.name}</Link>
            <p>{tool.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
