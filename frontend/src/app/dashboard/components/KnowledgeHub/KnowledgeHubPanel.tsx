import React, { useState, useMemo } from "react";
import { StatCard, KnowledgeHubHeader, SearchBar, SuccessMessage, DocumentList } from "./components";
import { QuickUploadModal } from "../chat/QuickUploadModal";
import { useDocuments } from "./hooks/useDocuments";
import { calculateAverageConfidence } from "./utils/chatUtils";
import { DELETE_SUCCESS_DURATION } from "./constants";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "processed", label: "Ready" },
  { value: "failed", label: "Failed" },
] as const;

export default function KnowledgeHubPanel({ onBack }: { onBack: () => void }) {
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  
  const { documents, total, totalQueries, isLoading, error, deletingDocId, fetchDocuments, deleteDocument } = useDocuments();
  const calculatedAccuracy = calculateAverageConfidence();
  const avgAccuracy = calculatedAccuracy > 0 ? calculatedAccuracy : null;

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch = doc.filename.toLowerCase().includes(searchQuery.trim().toLowerCase());
      const matchesStatus = statusFilter === "all" || doc.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [documents, searchQuery, statusFilter]);

  const handleDeleteDocument = async (id: number) => {
    const success = await deleteDocument(id);
    
    if (success) {
      setDeleteConfirmId(id);
      setTimeout(() => setDeleteConfirmId(null), DELETE_SUCCESS_DURATION);
    }
  };

  return (
    <div className="w-full h-full min-h-screen bg-background flex flex-col overflow-y-auto">
      <KnowledgeHubHeader 
        onBack={onBack}
        onUploadClick={() => setIsUploadDialogOpen(true)}
      />

      <QuickUploadModal 
        open={isUploadDialogOpen} 
        onOpenChange={setIsUploadDialogOpen}
        onUploadComplete={fetchDocuments}
      />

      <div className="flex-1 w-full max-w-[1600px] mx-auto px-8 py-8 flex flex-col gap-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Total Documents" 
            value={<span>{total}</span>} 
            hint={isLoading ? "Loading..." : `${documents.length} loaded`}
          />
          <StatCard 
            title="Total Chunks" 
            value={<span>{documents.reduce((sum, doc) => sum + doc.chunks_count, 0).toLocaleString()}</span>} 
            hint="Across all sources" 
          />
          <StatCard 
            title="Avg Accuracy" 
            value={<span>{avgAccuracy !== null ? `${avgAccuracy}%` : '--'}</span>} 
            hint="From chat responses" 
          />
          <StatCard 
            title="Total Queries" 
            value={<span>{totalQueries.toLocaleString()}</span>} 
            hint="Questions asked" 
          />
        </div>

        <div className="flex flex-col gap-3">
          <SearchBar
            onSearch={setSearchQuery}
            onFilterClick={() => setShowFilters((prev) => !prev)}
          />
          {showFilters && (
            <div className="flex flex-wrap items-center gap-2">
              {STATUS_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setStatusFilter(filter.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    statusFilter === filter.value
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:bg-muted/40"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {deleteConfirmId && (
          <SuccessMessage message="Document deleted successfully" />
        )}

        <div className="flex flex-col gap-4">
          <div className="text-foreground font-medium text-base">Active Knowledge Sources</div>
          
          <DocumentList
            documents={filteredDocuments}
            isLoading={isLoading}
            error={error}
            onDelete={handleDeleteDocument}
            deletingDocId={deletingDocId}
          />
        </div>
      </div>
    </div>
  );
}
