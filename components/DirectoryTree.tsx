"use client";

import { useState, useMemo } from "react";
import { FolderOpen, FileCode, FolderTree, ChevronRight, ChevronDown, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { DirectoryTreeNode } from "@/lib/types";

interface DirectoryTreeProps {
  tree?: DirectoryTreeNode[];
}

interface TreeNodeProps {
  node: DirectoryTreeNode;
  level: number;
  searchTerm: string;
}

function TreeNode({ node, level, searchTerm }: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(level === 0);
  const [showDescription, setShowDescription] = useState(false);

  const isFolder = node.type === "folder";
  const hasChildren = isFolder && node.children && node.children.length > 0;

  // Filter children based on search term
  const filteredChildren = useMemo(() => {
    if (!hasChildren || !searchTerm) return node.children || [];
    
    const filterNodes = (nodes: DirectoryTreeNode[]): DirectoryTreeNode[] => {
      return nodes.filter((child) => {
        const matchesSearch = child.name.toLowerCase().includes(searchTerm.toLowerCase());
        const hasMatchingChildren = child.children && filterNodes(child.children).length > 0;
        return matchesSearch || hasMatchingChildren;
      });
    };

    return filterNodes(node.children || []);
  }, [node.children, hasChildren, searchTerm]);

  // Auto-expand if search matches
  const shouldShow = useMemo(() => {
    if (!searchTerm) return true;
    const matchesSearch = node.name.toLowerCase().includes(searchTerm.toLowerCase());
    const hasMatchingChildren = filteredChildren.length > 0;
    return matchesSearch || hasMatchingChildren;
  }, [node.name, searchTerm, filteredChildren]);

  if (!shouldShow) return null;

  const handleClick = () => {
    if (isFolder) {
      setIsExpanded(!isExpanded);
    } else {
      setShowDescription(!showDescription);
    }
  };

  return (
    <div className="relative">
      {/* Tree line indicator */}
      {level > 0 && (
        <div
          className="absolute left-0 top-0 bottom-0 border-l border-slate-700"
          style={{ left: `${(level - 1) * 16}px` }}
        />
      )}

      {/* Node row */}
      <div
        className="flex items-center gap-2 py-1 px-2 rounded-lg hover:bg-slate-800/50 cursor-pointer transition-colors"
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={handleClick}
      >
        {/* Expand/collapse icon for folders */}
        {isFolder && hasChildren && (
          <div className="flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </div>
        )}

        {/* Spacer for files without expand icon */}
        {!isFolder && <div className="w-4" />}

        {/* Icon */}
        {isFolder ? (
          <FolderOpen className="w-4 h-4 text-amber-400 flex-shrink-0" />
        ) : (
          <FileCode className="w-4 h-4 text-blue-400 flex-shrink-0" />
        )}

        {/* Name */}
        <span
          className={`text-sm font-mono ${
            isFolder ? "text-white font-semibold" : "text-slate-300"
          } truncate`}
        >
          {node.name}
        </span>

        {/* File count for folders */}
        {isFolder && hasChildren && (
          <span className="text-xs text-slate-500 ml-auto flex-shrink-0">
            {node.children?.length} items
          </span>
        )}
      </div>

      {/* Description for files */}
      {!isFolder && node.description && showDescription && (
        <div
          className="ml-6 mt-1 mb-2 p-2 bg-slate-800/50 rounded-lg border border-slate-700"
          style={{ marginLeft: `${level * 16 + 32}px` }}
        >
          <p className="text-xs text-slate-400">{node.description}</p>
        </div>
      )}

      {/* Render children */}
      {isFolder && hasChildren && isExpanded && (
        <div className="mt-1">
          {filteredChildren.map((child, index) => (
            <TreeNode
              key={`${child.name}-${index}`}
              node={child}
              level={level + 1}
              searchTerm={searchTerm}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function countFiles(nodes: DirectoryTreeNode[]): number {
  let count = 0;
  for (const node of nodes) {
    if (node.type === "file") {
      count++;
    }
    if (node.children) {
      count += countFiles(node.children);
    }
  }
  return count;
}

export default function DirectoryTree({ tree }: DirectoryTreeProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const totalFiles = useMemo(() => {
    if (!tree || tree.length === 0) return 0;
    return countFiles(tree);
  }, [tree]);

  // Show placeholder if no tree
  if (!tree || tree.length === 0) {
    return (
      <Card className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <FolderTree className="w-5 h-5 text-violet-400" />
          <h2 className="text-xl font-semibold text-white">Directory Structure</h2>
        </div>
        <div className="flex items-center justify-center h-64 text-slate-400">
          <p>Directory tree not available</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <FolderTree className="w-5 h-5 text-violet-400" />
          <h2 className="text-xl font-semibold text-white">Directory Structure</h2>
        </div>
        <span className="text-sm text-slate-400">
          Showing {totalFiles} file{totalFiles !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Search input */}
      <div className="mb-4 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          type="text"
          placeholder="Search files and folders..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 bg-slate-800/50 border-slate-700 text-slate-300 placeholder:text-slate-500 focus:border-violet-500 focus:ring-violet-500/20"
        />
      </div>

      {/* Tree */}
      <div className="max-h-[600px] overflow-y-auto overflow-x-hidden pr-2 space-y-1">
        {tree.map((node, index) => (
          <TreeNode
            key={`${node.name}-${index}`}
            node={node}
            level={0}
            searchTerm={searchTerm}
          />
        ))}
      </div>

      {/* Helper text */}
      <div className="mt-4 pt-4 border-t border-slate-800">
        <p className="text-xs text-slate-500">
          💡 Click folders to expand/collapse • Click files to view descriptions
        </p>
      </div>
    </Card>
  );
}

// Made with Bob
