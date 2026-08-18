export interface HomeUser {
  id: string
  name: string
  city: string
  gender: string
  dateOfBirth: string
  photo: string
  about: string
  skills: string[]
  wantsToLearn: string[]
}

export interface HomeSkill {
  id: string
  title: string
  categoryId: number
  subcategory: string
}