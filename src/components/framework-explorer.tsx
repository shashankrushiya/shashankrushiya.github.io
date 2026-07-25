"use client";

import { ChevronRight, ExternalLink, FileCode2, Folder, FolderOpen } from "lucide-react";
import { useMemo, useState } from "react";
import type { BuiltFramework, FrameworkNode } from "@/data/portfolio";

type TreeNode = {
  name: string;
  key: string;
  entry?: FrameworkNode;
  children: TreeNode[];
};

function buildTree(structure: FrameworkNode[]) {
  const root: TreeNode = { name: "", key: "", children: [] };

  for (const entry of structure) {
    const cleanPath = entry.path.replace(/\/$/, "");
    const parts = cleanPath.split("/");
    let branch = root;
    let accumulated = "";

    parts.forEach((part, index) => {
      accumulated = accumulated ? `${accumulated}/${part}` : part;
      let child = branch.children.find((item) => item.name === part);
      if (!child) {
        child = { name: part, key: accumulated, children: [] };
        branch.children.push(child);
      }
      if (index === parts.length - 1) child.entry = entry;
      branch = child;
    });
  }

  return root.children;
}

function TreeBranch({ framework, nodes, depth, expandedFolders, setExpandedFolders, expandedDetail, setExpandedDetail }: {
  framework: BuiltFramework;
  nodes: TreeNode[];
  depth: number;
  expandedFolders: Record<string, boolean | undefined>;
  setExpandedFolders: (key: string) => void;
  expandedDetail: string | undefined;
  setExpandedDetail: (path: string | undefined) => void;
}) {
  return <ul className={depth ? "border-l border-dark-line" : ""}>
    {nodes.map((node) => {
      const isFolder = node.children.length > 0;
      const isFolderOpen = Boolean(expandedFolders[node.key]);
      const canExpandDetail = Boolean(node.entry?.detail);
      const isDetailOpen = expandedDetail === node.entry?.path;
      const detailId = `${framework.slug}-${node.key.replace(/[^a-z0-9]/gi, "-")}-detail`;
      const padding = depth ? "pl-4" : "";

      return <li key={node.key} className="relative">
        {isFolder ? (
          <>
            <button type="button" aria-expanded={isFolderOpen} onClick={() => setExpandedFolders(node.key)} className={`group flex w-full items-center gap-2 py-2 text-left font-mono text-xs text-paper/85 transition-colors hover:text-verified focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verified ${padding}`}>
              <ChevronRight size={14} className={`shrink-0 transition-transform ${isFolderOpen ? "rotate-90 text-verified" : "text-muted-light"}`} aria-hidden="true" />
              {isFolderOpen ? <FolderOpen size={15} className="shrink-0 text-amber" aria-hidden="true" /> : <Folder size={15} className="shrink-0 text-amber" aria-hidden="true" />}
              <span>{node.name}/</span>
              {node.entry && <span className="ml-1 truncate text-[10px] text-muted-light">- {node.entry.purpose}</span>}
            </button>
            {isFolderOpen && <TreeBranch framework={framework} nodes={node.children} depth={depth + 1} expandedFolders={expandedFolders} setExpandedFolders={setExpandedFolders} expandedDetail={expandedDetail} setExpandedDetail={setExpandedDetail} />}
          </>
        ) : (
          <>
            {canExpandDetail ? <button type="button" aria-expanded={isDetailOpen} aria-controls={detailId} onClick={() => setExpandedDetail(isDetailOpen ? undefined : node.entry?.path)} className={`flex w-full items-start gap-2 py-2 text-left transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verified ${padding}`}>
              <ChevronRight size={14} className={`mt-0.5 shrink-0 text-verified transition-transform ${isDetailOpen ? "rotate-90" : ""}`} aria-hidden="true" />
              <FileCode2 size={15} className="mt-0.5 shrink-0 text-muted-light" aria-hidden="true" />
              <span><span className="font-mono text-xs font-medium text-paper">{node.name}</span><span className="mt-0.5 block text-xs leading-5 text-muted-light">{node.entry?.purpose}</span></span>
            </button> : <div className={`flex items-start gap-2 py-2 ${padding}`}><span className="w-3.5 shrink-0" /><FileCode2 size={15} className="mt-0.5 shrink-0 text-muted-light" aria-hidden="true" /><span><span className="font-mono text-xs text-paper/90">{node.name}</span><span className="mt-0.5 block text-xs leading-5 text-muted-light">{node.entry?.purpose}</span></span></div>}
            {canExpandDetail && isDetailOpen && <div id={detailId} role="region" aria-label={`${node.entry?.path} annotation`} className="my-2 ml-5 border-l-2 border-verified bg-white/5 px-4 py-4"><p className="text-sm leading-6 text-paper/80">{node.entry?.detail}</p>{node.entry?.snippet && <pre className="mt-4 overflow-x-auto border border-dark-line bg-dark p-3 font-mono text-xs leading-6 text-paper/80"><code>{node.entry.snippet}</code></pre>}<div className="mt-4 flex flex-wrap items-center gap-3">{node.entry?.pattern && <span className="border border-verified/50 bg-verified/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-verified">{node.entry.pattern}</span>}{node.entry?.githubPath && framework.githubRepo && <a href={node.entry.githubPath.startsWith("http") ? node.entry.githubPath : `${framework.githubRepo}/${node.entry.githubPath}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-xs text-paper underline decoration-verified decoration-2 underline-offset-4">View on GitHub <ExternalLink size={13} /></a>}</div></div>}
          </>
        )}
      </li>;
    })}
  </ul>;
}

export default function FrameworkExplorer({ frameworks }: { frameworks: BuiltFramework[] }) {
  const trees = useMemo(() => Object.fromEntries(frameworks.map((framework) => [framework.slug, buildTree(framework.structure)])), [frameworks]);
  const [folderState, setFolderState] = useState<Record<string, Record<string, boolean | undefined>>>({});
  const [detailState, setDetailState] = useState<Record<string, string | undefined>>({});

  return <section id="frameworks" className="border-y border-line bg-paper-panel py-24"><div className="mx-auto max-w-7xl px-5 sm:px-8"><p className="font-mono text-xs font-medium tracking-[0.18em] text-muted"><span className="mr-3 text-verified">03</span>FRAMEWORKS I&apos;VE BUILT</p><div className="mt-8 max-w-3xl"><h2 className="font-display text-4xl font-bold tracking-[-0.045em] sm:text-5xl">Two independent automation architectures.</h2><p className="mt-5 text-lg leading-8 text-ink-soft">Open folders to trace each framework from specifications through CI. Annotated files reveal a short terminal note about their role.</p></div><div className="mt-12 grid gap-8 xl:grid-cols-2">{frameworks.map((framework) => <article key={framework.slug} className="border border-dark-line bg-dark"><div className="border-b border-dark-line px-6 py-5 sm:px-7"><h3 className="font-display text-2xl font-bold tracking-tight text-paper">{framework.name}</h3><p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-light">Project tree / select folders to inspect</p></div><div className="p-5 sm:p-6"><TreeBranch framework={framework} nodes={trees[framework.slug]} depth={0} expandedFolders={folderState[framework.slug] ?? {}} setExpandedFolders={(key) => setFolderState((current) => ({ ...current, [framework.slug]: { ...current[framework.slug], [key]: !current[framework.slug]?.[key] } }))} expandedDetail={detailState[framework.slug]} setExpandedDetail={(path) => setDetailState((current) => ({ ...current, [framework.slug]: path }))} /></div><div className="border-t border-dark-line px-6 py-6 sm:px-7"><p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-light">Built to scale</p><ul className="mt-4 space-y-3">{framework.scalabilityNotes.map((note) => <li key={note} className="flex gap-3 text-sm leading-6 text-paper/75"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-verified" aria-hidden="true" />{note}</li>)}</ul></div></article>)}</div></div></section>;
}
