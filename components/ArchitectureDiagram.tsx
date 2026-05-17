"use client";

import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import { GitBranch, ZoomIn, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ArchitectureDiagramProps {
  diagram?: string;
}

export default function ArchitectureDiagram({ diagram }: ArchitectureDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isZoomEnabled, setIsZoomEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRendered, setIsRendered] = useState(false);
  const diagramId = useRef(`mermaid-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    // Initialize mermaid with dark theme
    mermaid.initialize({
      startOnLoad: false,
      theme: "dark",
      themeVariables: {
        primaryColor: "#7c3aed",
        primaryTextColor: "#fff",
        primaryBorderColor: "#6d28d9",
        lineColor: "#a78bfa",
        secondaryColor: "#1e1b4b",
        tertiaryColor: "#0f172a",
        background: "#0f172a",
        mainBkg: "#1e1b4b",
        nodeBorder: "#7c3aed",
        clusterBkg: "#1e1b4b",
        titleColor: "#fff",
        edgeLabelBackground: "#1e1b4b",
      },
    });
  }, []);

  useEffect(() => {
    if (!diagram || !containerRef.current) {
      setIsRendered(false);
      return;
    }

    const renderDiagram = async () => {
      try {
        setError(null);
        setIsRendered(false);

        // Clear previous diagram
        if (containerRef.current) {
          containerRef.current.innerHTML = "";
        }

        // Render the diagram
        const { svg } = await mermaid.render(diagramId.current, diagram);
        
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
          setIsRendered(true);
        }
      } catch (err) {
        console.error("Mermaid rendering error:", err);
        setError("Failed to render architecture diagram. The diagram syntax may be invalid.");
        setIsRendered(false);
      }
    };

    renderDiagram();
  }, [diagram]);

  const handleExportDiagram = async () => {
    if (!containerRef.current) return;

    try {
      const svgElement = containerRef.current.querySelector("svg");
      if (!svgElement) return;

      // Create a canvas to convert SVG to PNG
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const svgData = new XMLSerializer().serializeToString(svgElement);
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);

        // Download as PNG
        canvas.toBlob((blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = "architecture-diagram.png";
          link.click();
          URL.revokeObjectURL(url);
        });
      };

      img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
    } catch (err) {
      console.error("Export error:", err);
    }
  };

  const toggleZoom = () => {
    setIsZoomEnabled(!isZoomEnabled);
  };

  // Show placeholder if no diagram
  if (!diagram || diagram.trim().length === 0) {
    return (
      <Card className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <GitBranch className="w-5 h-5 text-violet-400" />
          <h2 className="text-xl font-semibold text-white">Architecture Overview</h2>
        </div>
        <div className="flex items-center justify-center h-64 text-slate-400">
          <p>Architecture diagram not available for this repository</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <GitBranch className="w-5 h-5 text-violet-400" />
          <h2 className="text-xl font-semibold text-white">Architecture Overview</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={toggleZoom}
            variant="outline"
            size="sm"
            className="bg-slate-800/50 border-slate-700 hover:bg-slate-700 text-slate-300"
          >
            <ZoomIn className="w-4 h-4 mr-2" />
            {isZoomEnabled ? "Disable Zoom" : "Enable Zoom"}
          </Button>
          <Button
            onClick={handleExportDiagram}
            variant="outline"
            size="sm"
            className="bg-slate-800/50 border-slate-700 hover:bg-slate-700 text-slate-300"
            disabled={!isRendered}
          >
            <Download className="w-4 h-4 mr-2" />
            Export Diagram
          </Button>
        </div>
      </div>

      {error ? (
        <div className="flex items-center justify-center h-64 text-red-400 bg-red-950/20 rounded-lg border border-red-900/50 p-4">
          <p>{error}</p>
        </div>
      ) : (
        <div
          className={`overflow-x-auto overflow-y-hidden rounded-lg bg-slate-950/50 p-4 ${
            isZoomEnabled ? "cursor-zoom-in" : ""
          }`}
          style={{
            transform: isZoomEnabled ? "scale(1.2)" : "scale(1)",
            transformOrigin: "top left",
            transition: "transform 0.3s ease",
          }}
        >
          <div
            ref={containerRef}
            className="mermaid-diagram flex justify-center items-center min-h-[300px]"
          />
        </div>
      )}
    </Card>
  );
}

// Made with Bob
