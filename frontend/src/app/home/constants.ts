import { 
  FileText, 
  MessageSquare, 
  Search,
  Shield,
  Users,
  Clock,
  CheckCircle
} from "lucide-react";

export const LANDING_FEATURES = [
  {
    tag: "chat",
    icon: MessageSquare,
    title: "Answers, not links",
    description: "Ask a question in plain language and get a direct answer, pulled straight from your team's documents."
  },
  {
    tag: "sources",
    icon: FileText,
    title: "Every claim, sourced",
    description: "Each answer carries a citation back to the exact page it came from, so you can check it yourself."
  },
  {
    tag: "search",
    icon: Search,
    title: "Finds what you meant",
    description: "Semantic search understands intent, not just keywords, so the right document surfaces even if the wording differs."
  },
  {
    tag: "access",
    icon: Shield,
    title: "Only your team sees it",
    description: "Role-based access and data isolation keep every workspace's knowledge private to that workspace."
  }
];

export const LANDING_STATS = [
  { icon: Users, value: "1,000+", label: "People asking questions" },
  { icon: FileText, value: "100k+", label: "Pages indexed" },
  { icon: Clock, value: "40%", label: "Less time searching" },
  { icon: CheckCircle, value: "92%", label: "Answers with a citation" }
];

export const LANDING_BENEFITS = [
  "Instant answers with verifiable citations from your documents",
  "Reduce internal support tickets by 30%",
  "Save 4-6 hours per week per employee",
  "Intuitive chat interface with action triggers",
  "Connect multiple knowledge sources seamlessly",
  "Enterprise-grade security and data privacy"
];