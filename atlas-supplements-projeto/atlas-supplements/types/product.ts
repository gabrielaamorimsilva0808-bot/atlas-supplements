export type Product = {
  id: string;
  name: string;
  description: string | null;
  brand: string | null;
  category: string | null;
  image_url: string | null;
  price: number | null;
  old_price: number | null;
  affiliate_url: string;
  affiliate_store: string | null;
  is_featured: boolean;
  is_promotion: boolean;
  is_best_seller: boolean;
  is_active: boolean;
  promotion_end_date: string | null;
  created_at: string;
};