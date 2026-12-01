"use client";

import { useMemo, useRef, useState } from "react";
import { FileText, Folder as FolderIcon, FolderOpen, X } from "lucide-react";
import type { BrainFile } from "@/lib/shell/brain";

type Node = { name: string; path: string; children?: Node[] };

/** Flat paths → a sorted tree: folders first, then files, each alphabetical. */
export function toTree(paths: string[]): Node[] {
  const root: Node = { name: "", path: "", children: [] };
  for (const p of paths) {
    let at = root;
    p.split("/").forEach((part, i, all) => {
      const path = all.slice(0, i + 1).join("/");
      let next = at.children!.find((c) => c.name === part);
      if (!next) {
        next = i === all.length - 1 ? { name: part, path } : { name: part, path, children: [] };
        at.children!.push(next);
      }
      at = next;
    });
  }
  const sort = (n: Node) => {
    n.children?.sort((a, b) => Number(!a.children) - Number(!b.children) || a.name.localeCompare(b.name));
    n.children?.forEach(sort);
  };
  sort(root);
  return root.children!;
}

const size = (b: number) => (b < 1024 ? `${b} B` : `${(b / 1024).toFixed(1)} KB`);

/**
 * A row that opens a file browser in a modal <dialog>: the tree on the left, the
 * chosen file on the right. Native dialog, so Escape, focus trapping and the backdrop
 * are the browser's job.
 */
/** `action`: the row's button label ("Browse" for a folder, "View file" for a single file). */
export function Folder({ title, sub, files, action = "Browse" }: { title: string; sub: string; files: BrainFile[]; action?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const tree = useMemo(() => toTree(files.map((f) => f.path)), [files]);
  const [current, setCurrent] = useState(files[0]?.path);
  const file = files.find((f) => f.path === current);

  const render = (nodes: Node[]) => (
    <ul>
      {nodes.map((n) =>
        n.children ? (
          <li key={n.path}>
            <span className="folder-node">
              <FolderOpen size={15} aria-hidden="true" />
              <span>{n.name}</span>
            </span>
            {render(n.children)}
          </li>
        ) : (
          <li key={n.path}>
            <button
              type="button"
              className="folder-node"
              aria-current={n.path === current}
              onClick={() => setCurrent(n.path)}
            >
              <FileText size={15} aria-hidden="true" />
              <span>{n.name}</span>
            </button>
          </li>
        ),
      )}
    </ul>
  );

  return (
    <>
      <button type="button" className="row" onClick={() => dialog.current?.showModal()}>
        <span className="link-tile" aria-hidden="true">
          <FolderIcon size={18} />
        </span>
        <span className="row-body">
          <span className="row-title">{title}</span>
          <span className="row-sub">{sub}</span>
        </span>
        <span className="row-tag">{action}</span>
      </button>
      <dialog
        ref={dialog}
        className="folder"
        aria-label={title}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className="folder-panel">
          <div className="folder-head">
            <span className="stack-v" style={{ flex: 1, minWidth: 0 }}>
              <span className="pop-title">{title}</span>
              <span className="row-sub">{files.length} files · read-only</span>
            </span>
            <button type="button" className="icon-btn" aria-label="Close" onClick={() => dialog.current?.close()}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="folder-tree-body">
            <nav className="folder-tree" aria-label="Files">
              {render(tree)}
            </nav>
            <div className="folder-file">
              <div className="folder-path">
                <span>{file?.path}</span>
                <span>{file && size(file.bytes)}</span>
              </div>
              <pre tabIndex={0}>{file?.content}</pre>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
