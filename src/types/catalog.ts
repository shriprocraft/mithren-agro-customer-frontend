// Shared catalogue models. Fields are snake_case so they can map to an API response later (guide, Section C).

export interface ImageAsset {
  src: string;
  alt: string;
  /** Isolated product on a white studio backdrop: shown whole (contained) on white, never cropped. */
  studio?: boolean;
}

/** A category's URL name, as the backend defines it (lowercase words joined by hyphens, e.g. "fertilizers"). */
export type CategorySlug = string;

/** Whether a value is shaped like a category slug (the backend's own rule). Says nothing about whether it exists. */
export function isCategorySlug(value: string): value is CategorySlug {
  return value.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);
}

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  short_description: string;
  /** Only a picture added in the Super Admin Portal; without one the name is shown alone. */
  image?: ImageAsset;
  /** Made from a name a seller typed, not one of the store's own categories: left out of the homepage row. */
  seller_made?: boolean;
}

/** An aisle inside a category (Organic Groceries > Rice). Only the active ones come from the API. */
export interface Subcategory {
  id: string;
  slug: string;
  name: string;
  /** The Tamil name, when the product master has one. */
  name_ta?: string;
  category_slug: CategorySlug;
  /** As for Category. */
  image?: ImageAsset;
  /** Products on sale in it now. */
  product_count: number;
}

export interface Vendor {
  id: string;
  name: string;
}

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

/** What a product's options differ by: weight (g/kg), pack (pieces, bunches), volume (ml/L) or apparel size. */
export type VariantType = "weight" | "pack" | "volume" | "size";

/**
 * One purchasable option of a product (e.g. 500 g, 2 kg, size M). Each has its own price and
 * availability; in production these come from the seller portal / catalogue API, not this file.
 */
export interface ProductVariant {
  /** Stable within the product, e.g. "500g", "m". */
  id: string;
  /** Shown on the option chip: "500 g", "M". */
  label: string;
  /** Pack size as sold when it differs from the product's own `unit` (weight, pack and volume options). */
  unit?: string;
  /** Paise. */
  price: number;
  /** Paise. */
  discounted_price?: number;
  stock_status: StockStatus;
  /** How many new orders can still take (stock minus open-order reservations). */
  available_stock?: number;
  /** At or below the seller's low-stock threshold (and above 0). */
  is_low_stock?: boolean;
}

/** One catalogue item inside a combo box: which product, which option and how many. */
export interface BundleItem {
  product_id: string;
  variant_id?: string;
  quantity: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  category_id: string;
  /** The aisle it is in, for categories that have them (Organic Groceries). */
  subcategory?: { slug: string; name: string };
  /** Tamil name, for products from the product master. */
  name_ta?: string;
  vendor_id: string;
  images: ImageAsset[];
  /** Pack size or unit as sold, e.g. "1 kg", "1 bunch", "2-piece set". */
  unit: string;
  /** Price in paise. */
  price: number;
  /** Sale price in paise, when the listing has one. */
  discounted_price?: number;
  stock_status: StockStatus;
  /**
   * How many new orders can still take (stock minus open-order reservations): for a product with
   * options, the default option's; for a combo box, how many boxes its items can still make.
   */
  available_stock?: number;
  is_low_stock?: boolean;
  /** How many one cart line may hold (the seller's limits, at most 20). */
  min_quantity?: number;
  max_quantity?: number;
  is_seasonal?: boolean;
  /** Present on combo boxes and bundles: what the box holds, as shown to customers. */
  bundle_contents?: string[];
  /**
   * Combo boxes built from catalogue items. The box's price and stock are derived from these
   * (lib/bundles.ts), so the advertised price, the cart line and checkout always agree.
   */
  bundle_items?: BundleItem[];
  /** Fruits, vegetables (and combo boxes of them): delivered locally, only where the seller delivers. */
  local_delivery?: boolean;
  /** Short merchandising label on combo cards, e.g. "Family size". Never a discount claim. */
  badge?: string;
  /**
   * Purchasable options. When present, `unit`, `price`, `discounted_price` and `stock_status` above
   * describe the default option (`default_variant_id`), so listings, sorting and filters use it.
   */
  variants?: ProductVariant[];
  variant_type?: VariantType;
  default_variant_id?: string;
}
