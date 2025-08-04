export interface Offer {
    id: string
    productId: string
    buyerId: string
    sellerId: string
    amount: number
    message: string
    status: "pending" | "accepted" | "rejected"
    createdAt: Date
    updatedAt: Date
}
