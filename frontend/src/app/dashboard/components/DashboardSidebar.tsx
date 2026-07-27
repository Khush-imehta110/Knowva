"use client";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { countChatQueries, calculateAverageConfidence } from "./KnowledgeHub/utils/chatUtils";
import { useUser } from "@/contexts/UserContext";
import { 
  Plus,
  MessageSquare,
  Clock,
  Target,
  Database,
  BarChart3,
  LogOut
} from "lucide-react";

interface DashboardSidebarProps {
  className?: string;
  onNewConversation?: () => void;
  onAnalyticsClick?: () => void;
  onKnowledgeHubClick?: () => void;
}

export function DashboardSidebar({ className, onNewConversation, onAnalyticsClick, onKnowledgeHubClick }: DashboardSidebarProps) {
  const router = useRouter();
  const { user, clearUser } = useUser();
  const [queriesCount, setQueriesCount] = useState(0);
  const [avgAccuracy, setAvgAccuracy] = useState<number | null>(null);

  useEffect(() => {
    // Actualizar el conteo inicial
    setQueriesCount(countChatQueries());
    const accuracy = calculateAverageConfidence();
    setAvgAccuracy(accuracy > 0 ? accuracy : null);

    // Actualizar cada vez que cambie el localStorage
    const handleStorageChange = () => {
      setQueriesCount(countChatQueries());
      const accuracy = calculateAverageConfidence();
      setAvgAccuracy(accuracy > 0 ? accuracy : null);
    };

    window.addEventListener("storage", handleStorageChange);
    // También escuchar cambios personalizados (cuando se agrega un mensaje en la misma pestaña)
    window.addEventListener("chat_updated", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("chat_updated", handleStorageChange);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    clearUser();
    router.push("/auth");
  };

  // Get initials from username
  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <div className={`w-75 bg-sidebar border-r border-sidebar-border flex flex-col ${className}`}>
      {/* Section 1: Header with Logo and Tagline */}
      <div className="p-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground text-sm font-semibold">K</span>
          </div>
          <div>
            <h1 className="text-base font-semibold text-sidebar-foreground tracking-tight">Knowva</h1>
            <p className="text-[11px] text-muted-foreground">Your AI-powered assistant</p>
          </div>
        </div>
      </div>

      <Separator className="mx-6 bg-sidebar-border" />
      
      {/* Section 2: New Conversation Button */}
      <div className="px-5 pb-3">
        <Button onClick={onNewConversation} className="w-full h-9 bg-primary hover:bg-primary/90 font-medium text-xs" size="sm">
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          New Conversation
        </Button>
      </div>

      <Separator className="mx-6 bg-sidebar-border" />

      {/* Section 3: Primary Navigation */}
      <div className="px-5 py-3 space-y-1">
        <Button onClick={onKnowledgeHubClick} variant="ghost" className="w-full h-9 justify-start rounded-lg font-medium text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
          <Database className="w-4 h-4 mr-2.5" />
          Knowledge Base
        </Button>
        <Button
          variant="ghost"
          className="w-full h-9 justify-start rounded-lg font-medium text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          onClick={onAnalyticsClick}
        >
          <BarChart3 className="w-4 h-4 mr-2.5" />
          Analytics
        </Button>
      </div>

      <Separator className="mx-5 bg-sidebar-border" />

      {/* Section 4: Session Stats */}
      <div className="px-5 py-2">
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-[10px] text-muted-foreground tracking-wide uppercase">Current Session</p>
          <Button variant="ghost" size="sm" className="h-5 px-1.5 text-[10px] font-medium hover:text-foreground" onClick={onKnowledgeHubClick}>
            View All
          </Button>
        </div>
        
        <div className="space-y-2">
          {/* Time Saved Card - Primary metric */}
          <div className="p-3 bg-primary/5 border border-primary/15 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-medium text-foreground">Est. Time Saved</span>
              <Clock className="w-4 h-4 text-primary" />
            </div>
            <p className="text-xl font-semibold text-foreground leading-tight py-1">{queriesCount * 5} min</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Assumes ~5 min saved per question vs. manual search</p>
          </div>

          {/* Stats Grid - Secondary metrics */}
          <div className="grid grid-cols-2 gap-2">
            {/* Accuracy Card */}
            <div className="p-2.5 bg-muted border border-border rounded-lg">
              <div className="flex items-center gap-1.5 mb-1">
                <Target className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-[10px] font-medium text-muted-foreground">Accuracy</span>
              </div>
              <p className="text-lg font-semibold text-foreground leading-tight py-1">{avgAccuracy !== null ? `${avgAccuracy}%` : '--'}</p>
              <p className="text-[9px] text-muted-foreground/80 mt-0.5">Avg confidence</p>
            </div>

            {/* Questions Asked Card */}
            <div className="p-2.5 bg-muted border border-border rounded-lg">
              <div className="flex items-center gap-1.5 mb-1">
                <MessageSquare className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-[10px] font-medium text-muted-foreground">Queries</span>
              </div>
              <p className="text-lg font-semibold text-foreground leading-tight py-1">{queriesCount}</p>
              <p className="text-[9px] text-muted-foreground/80 mt-0.5">Questions asked</p>
            </div>
          </div>
        </div>
      </div>

      <Separator className="mx-5 bg-sidebar-border" />

      {/* Section 5: Bottom Navigation */}
      <div className="p-5 mt-auto space-y-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 w-full hover:bg-sidebar-accent rounded-lg p-2.5 transition-colors group border border-transparent">
              <div className="relative">
                <Avatar className="w-9 h-9 border border-border">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {user ? getInitials(user.username) : "U"}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-0.5 -right-0.5 block w-3 h-3 bg-emerald-500 border-2 border-sidebar rounded-full" title="Online"></span>
              </div>
              <div className="flex flex-col text-left flex-1 min-w-0">
                <span className="text-sm font-medium text-foreground leading-tight truncate">
                  {user?.username || "Loading..."}
                </span>
                <span className="text-xs text-muted-foreground leading-tight">Admin</span>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="top" className="w-56 p-2" sideOffset={8}>
            <div className="px-3 py-2 mb-2 border-b border-border">
              <p className="text-sm font-medium text-foreground">{user?.username || "Loading..."}</p>
              <p className="text-xs text-muted-foreground">{user?.email || "Loading..."}</p>
            </div>
            <DropdownMenuItem 
              onClick={handleLogout}
              className="cursor-pointer rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2.5" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>


      </div>
    </div>
  );
}