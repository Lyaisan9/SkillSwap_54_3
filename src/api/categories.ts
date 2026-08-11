type Category = {
    id: number
    name: string
    icon: string
    subcategories: string[]
}

const BASE_URL = '/db'

export async function fetchCategories(): Promise<Category[]> {
    const response = await fetch(`${BASE_URL}/categories.json`)
    if (!response.ok) throw new Error('Ошибка загрузки категорий')
    const data = await response.json()
    return data.categories
}