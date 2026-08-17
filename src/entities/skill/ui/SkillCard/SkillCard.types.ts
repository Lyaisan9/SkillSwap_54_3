import { ReactNode } from "react";
import type { Skill } from "@/shared/types";

export interface SkillCardProps {
  skill: Skill;
  subcategory: string;
  variant: 'page' | 'modal';
  actionSlot: ReactNode;
  images?: string[];
  className?: string;
}
