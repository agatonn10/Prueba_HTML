export type Category = { id: string; name: string; slug: string }
export type Product = {
  id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
  category_id: string | null
  is_featured: boolean
  is_available: boolean
}
export type CartItem = { product: Product; quantity: number }
export type CheckoutData = { customer_name: string; phone: string; address: string; notes: string }