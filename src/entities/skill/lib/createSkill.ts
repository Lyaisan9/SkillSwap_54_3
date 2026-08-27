import { generateId } from '@/shared/lib/helpers'
import type { SkillType } from '@/shared/types'

export interface CreatedSkill {
  id: string
  title: string
  description: string
  categoryId: number
  subcategory: string
  tags: string[]
  imageUrl: string[]
  authorId: string
  createdAt: string
  likesCount: number
  learningType: SkillType
}

export interface CreateSkillInput {
  title: string
  description: string
  type: SkillType
  categoryId: number
  tags: string[]
  imageUrl: string | null
  authorId: string
}

export function buildCreatedSkill(input: CreateSkillInput): CreatedSkill {
  return {
    id: generateId(),
    title: input.title.trim(),
    description: input.description.trim(),
    categoryId: input.categoryId,
    subcategory: '',
    tags: input.tags,
    imageUrl: input.imageUrl ? [input.imageUrl] : [],
    authorId: input.authorId,
    createdAt: new Date().toISOString(),
    likesCount: 0,
    learningType: input.type,
  }
}