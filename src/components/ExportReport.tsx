import { useState } from "react";
import { motion } from "framer-motion";
import { X, Download, FileText, Table, FileType } from "lucide-react";
import type { AnalysisRecord } from "@/hooks/useAnalysisHistory";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";

interface ExportReportProps {
  history: AnalysisRecord[];
  onClose: () => void;
}

export const ExportReport = ({ history, onClose }: ExportReportProps) => {
  const { toast } = useToast();
  const [exporting, setExporting] = useState(false);

  const exportAsCSV = () => {
    if (history.length === 0) {
      toast({ variant: "destructive", title: "No data to export" });
      return;
    }

    const headers = [
      "Date",
      "Domain",
      "Scenario",
      "Blind Spot Question",
      "Why It Matters",
      "Risk If Ignored",
      "Reframed Thinking",
      "Second Order Question",
      "Expert Contrast",
      "Category",
      "Criticality Score",
      "Reflection",
    ];

    const rows = history.map((record) => [
      new Date(record.created_at).toLocaleDateString(),
      record.domain,
      `"${(record.scenario || "").replace(/"/g, '""')}"`,
      `"${(record.question || "").replace(/"/g, '""')}"`,
      `"${(record.why_it_matters || "").replace(/"/g, '""')}"`,
      `"${(record.risk_if_ignored || "").replace(/"/g, '""')}"`,
      `"${(record.reframed_thinking || "").replace(/"/g, '""')}"`,
      `"${(record.second_order_question || "").replace(/"/g, '""')}"`,
      `"${(record.expert_contrast || "").replace(/"/g, '""')}"`,
      record.blind_spot_category || "",
      record.criticality_score || "",
      `"${(record.reflection_text || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

    downloadFile(csvContent, "uqe-analysis-report.csv", "text/csv");
    toast({ title: "CSV exported successfully" });
  };

  const exportAsMarkdown = () => {
    if (history.length === 0) {
      toast({ variant: "destructive", title: "No data to export" });
      return;
    }

    setExporting(true);

    const markdown = generateMarkdownReport(history);
    downloadFile(markdown, "uqe-analysis-report.md", "text/markdown");
    
    toast({ title: "Markdown report exported successfully" });
    setExporting(false);
  };

  const exportAsPDF = () => {
    if (history.length === 0) {
      toast({ variant: "destructive", title: "No data to export" });
      return;
    }

    setExporting(true);

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;
      let yPos = 20;

      // Helper to add new page if needed
      const checkPageBreak = (neededHeight: number) => {
        if (yPos + neededHeight > doc.internal.pageSize.getHeight() - 20) {
          doc.addPage();
          yPos = 20;
        }
      };

      // Helper to wrap text
      const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize: number) => {
        doc.setFontSize(fontSize);
        const lines = doc.splitTextToSize(text, maxWidth);
        doc.text(lines, x, y);
        return lines.length * fontSize * 0.4;
      };

      // Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(33, 33, 33);
      doc.text("UQE Blind Spot Analysis Report", margin, yPos);
      yPos += 12;

      // Date and summary
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, yPos);
      yPos += 5;
      doc.text(`Total Analyses: ${history.length}`, margin, yPos);
      yPos += 10;

      // Summary stats
      const categories = history.filter(r => r.blind_spot_category).map(r => r.blind_spot_category);
      const categoryCount: Record<string, number> = {};
      categories.forEach(cat => {
        if (cat) categoryCount[cat] = (categoryCount[cat] || 0) + 1;
      });
      
      const avgCriticality = history
        .filter(r => r.criticality_score)
        .reduce((sum, r) => sum + (r.criticality_score || 0), 0) / 
        (history.filter(r => r.criticality_score).length || 1);

      doc.setFillColor(245, 245, 250);
      doc.roundedRect(margin, yPos, contentWidth, 25, 3, 3, "F");
      yPos += 8;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(60, 60, 60);
      doc.text("SUMMARY", margin + 5, yPos);
      yPos += 6;
      doc.setFont("helvetica", "normal");
      doc.text(`Average Criticality: ${Math.round(avgCriticality)}%`, margin + 5, yPos);
      doc.text(`Most Common Category: ${Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A"}`, margin + 80, yPos);
      yPos += 20;

      // Divider
      doc.setDrawColor(220, 220, 220);
      doc.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 10;

      // Each analysis
      history.forEach((record, index) => {
        checkPageBreak(60);

        // Header
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(33, 33, 33);
        doc.text(`${index + 1}. ${record.domain.charAt(0).toUpperCase() + record.domain.slice(1)} Analysis`, margin, yPos);
        yPos += 6;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`Date: ${new Date(record.created_at).toLocaleDateString()}`, margin, yPos);
        if (record.criticality_score) {
          doc.text(`Criticality: ${record.criticality_score}%`, margin + 50, yPos);
        }
        if (record.blind_spot_category) {
          doc.text(`Category: ${record.blind_spot_category}`, margin + 100, yPos);
        }
        yPos += 8;

        // Scenario
        if (record.scenario) {
          checkPageBreak(15);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.setTextColor(60, 60, 60);
          doc.text("Scenario:", margin, yPos);
          yPos += 4;
          doc.setFont("helvetica", "normal");
          doc.setTextColor(80, 80, 80);
          yPos += addWrappedText(record.scenario, margin, yPos, contentWidth, 9);
          yPos += 4;
        }

        // Blind Spot Question
        checkPageBreak(15);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(139, 92, 246);
        doc.text("Blind Spot Question:", margin, yPos);
        yPos += 4;
        doc.setFont("helvetica", "normal");
        doc.setTextColor(60, 60, 60);
        yPos += addWrappedText(record.question, margin, yPos, contentWidth, 9);
        yPos += 4;

        // Why It Matters
        if (record.why_it_matters) {
          checkPageBreak(15);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.setTextColor(60, 60, 60);
          doc.text("Why It Matters:", margin, yPos);
          yPos += 4;
          doc.setFont("helvetica", "normal");
          doc.setTextColor(80, 80, 80);
          yPos += addWrappedText(record.why_it_matters, margin, yPos, contentWidth, 9);
          yPos += 4;
        }

        // Risk If Ignored
        if (record.risk_if_ignored) {
          checkPageBreak(15);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.setTextColor(239, 68, 68);
          doc.text("Risk If Ignored:", margin, yPos);
          yPos += 4;
          doc.setFont("helvetica", "normal");
          doc.setTextColor(80, 80, 80);
          yPos += addWrappedText(record.risk_if_ignored, margin, yPos, contentWidth, 9);
          yPos += 4;
        }

        // Reframed Thinking
        if (record.reframed_thinking) {
          checkPageBreak(15);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.setTextColor(34, 197, 94);
          doc.text("Reframed Thinking:", margin, yPos);
          yPos += 4;
          doc.setFont("helvetica", "normal");
          doc.setTextColor(80, 80, 80);
          yPos += addWrappedText(record.reframed_thinking, margin, yPos, contentWidth, 9);
          yPos += 4;
        }

        // Reflection
        if (record.reflection_text) {
          checkPageBreak(15);
          doc.setFont("helvetica", "italic");
          doc.setFontSize(9);
          doc.setTextColor(100, 100, 100);
          doc.text("Personal Reflection:", margin, yPos);
          yPos += 4;
          yPos += addWrappedText(record.reflection_text, margin, yPos, contentWidth, 9);
          yPos += 4;
        }

        // Divider between analyses
        yPos += 5;
        doc.setDrawColor(230, 230, 230);
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 10;
      });

      // Footer
      checkPageBreak(20);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text("Report generated by UQE Blind Spot Detection System", margin, doc.internal.pageSize.getHeight() - 15);

      doc.save("uqe-analysis-report.pdf");
      toast({ title: "PDF exported successfully" });
    } catch (error) {
      console.error("PDF export error:", error);
      toast({ variant: "destructive", title: "Failed to export PDF" });
    }

    setExporting(false);
  };

  const generateMarkdownReport = (records: AnalysisRecord[]) => {
    const now = new Date().toLocaleDateString();
    
    let md = `# UQE Blind Spot Analysis Report\n\n`;
    md += `**Generated:** ${now}\n`;
    md += `**Total Analyses:** ${records.length}\n\n`;
    md += `---\n\n`;

    // Summary statistics
    const categories = records.filter(r => r.blind_spot_category).map(r => r.blind_spot_category);
    const categoryCount: Record<string, number> = {};
    categories.forEach(cat => {
      if (cat) categoryCount[cat] = (categoryCount[cat] || 0) + 1;
    });
    
    const avgCriticality = records
      .filter(r => r.criticality_score)
      .reduce((sum, r) => sum + (r.criticality_score || 0), 0) / 
      (records.filter(r => r.criticality_score).length || 1);

    md += `## Summary\n\n`;
    md += `| Metric | Value |\n`;
    md += `|--------|-------|\n`;
    md += `| Total Analyses | ${records.length} |\n`;
    md += `| Avg Criticality | ${Math.round(avgCriticality)}% |\n`;
    md += `| Most Common Category | ${Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A"} |\n\n`;

    md += `---\n\n`;
    md += `## Detailed Analyses\n\n`;

    records.forEach((record, index) => {
      md += `### ${index + 1}. ${record.domain.charAt(0).toUpperCase() + record.domain.slice(1)} Analysis\n\n`;
      md += `**Date:** ${new Date(record.created_at).toLocaleDateString()}\n\n`;
      
      if (record.scenario) {
        md += `**Scenario:**\n> ${record.scenario}\n\n`;
      }
      
      md += `**Blind Spot Question:**\n> ${record.question}\n\n`;
      
      if (record.why_it_matters) {
        md += `**Why It Matters:**\n${record.why_it_matters}\n\n`;
      }
      
      if (record.risk_if_ignored) {
        md += `**Risk If Ignored:**\n${record.risk_if_ignored}\n\n`;
      }
      
      if (record.reframed_thinking) {
        md += `**Reframed Thinking:**\n${record.reframed_thinking}\n\n`;
      }
      
      if (record.second_order_question) {
        md += `**Second Order Question:**\n> ${record.second_order_question}\n\n`;
      }

      if (record.expert_contrast) {
        md += `**Expert Contrast:**\n${record.expert_contrast}\n\n`;
      }

      if (record.blind_spot_category) {
        md += `**Category:** ${record.blind_spot_category}\n\n`;
      }

      if (record.criticality_score) {
        md += `**Criticality Score:** ${record.criticality_score}%\n\n`;
      }

      if (record.reflection_text) {
        md += `**Personal Reflection:**\n> ${record.reflection_text}\n\n`;
      }

      md += `---\n\n`;
    });

    md += `\n*Report generated by UQE Blind Spot Detection System*\n`;

    return md;
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-card rounded-2xl border border-border/50 p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-foreground">Export Report</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-muted-foreground mb-6">
          Export your analysis history ({history.length} records) in your preferred format.
        </p>

        <div className="space-y-3">
          <motion.button
            onClick={exportAsCSV}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center gap-4 p-4 bg-secondary/30 hover:bg-secondary/50 rounded-xl transition-colors"
          >
            <div className="p-3 bg-emerald-500/10 rounded-lg">
              <Table className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="text-left">
              <p className="font-medium text-foreground">Export as CSV</p>
              <p className="text-sm text-muted-foreground">Spreadsheet format for Excel/Sheets</p>
            </div>
            <Download className="w-4 h-4 text-muted-foreground ml-auto" />
          </motion.button>

          <motion.button
            onClick={exportAsMarkdown}
            disabled={exporting}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center gap-4 p-4 bg-secondary/30 hover:bg-secondary/50 rounded-xl transition-colors disabled:opacity-50"
          >
            <div className="p-3 bg-primary/10 rounded-lg">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="font-medium text-foreground">Export as Markdown</p>
              <p className="text-sm text-muted-foreground">Formatted document report</p>
            </div>
            <Download className="w-4 h-4 text-muted-foreground ml-auto" />
          </motion.button>

          <motion.button
            onClick={exportAsPDF}
            disabled={exporting}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center gap-4 p-4 bg-secondary/30 hover:bg-secondary/50 rounded-xl transition-colors disabled:opacity-50"
          >
            <div className="p-3 bg-red-500/10 rounded-lg">
              <FileType className="w-5 h-5 text-red-500" />
            </div>
            <div className="text-left">
              <p className="font-medium text-foreground">Export as PDF</p>
              <p className="text-sm text-muted-foreground">Professional formatted report</p>
            </div>
            <Download className="w-4 h-4 text-muted-foreground ml-auto" />
          </motion.button>
        </div>

        {history.length === 0 && (
          <p className="mt-4 text-sm text-muted-foreground text-center">
            No analyses to export yet. Complete some analyses first.
          </p>
        )}
      </motion.div>
    </motion.div>
  );
};
