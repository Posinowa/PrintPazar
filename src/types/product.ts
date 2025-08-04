export interface Product {
    id: string
    title: string
    description: string
    price: number
    category: string
    sellerId: string
    sellerName: string
    images: string[]
    modelFile?: string
    status: "active" | "sold" | "inactive"
    createdAt: Date
    updatedAt: Date
}

export interface ProductFilters {
    category?: string
    minPrice?: number
    maxPrice?: number
    search?: string
}
