export type ColorTheme = 'hijau' | 'merah' | 'kuning';

export type PageId =
  | 'home'
  | 'shop'
  | 'product-detail'
  | 'apps'
  | 'academy'
  | 'corporate'
  | 'studio'
  | 'membership'
  | 'about'
  | 'contact'
  | 'customer-dashboard'
  | 'admin-dashboard';

export type ProductCategorySlug =
  | 'ai-learning-products'
  | 'teaching-resources'
  | 'ai-prompts-templates'
  | 'business-digital-kits'
  | 'ai-creator-bundles';

export interface ProductCategory {
  id: string;
  slug: ProductCategorySlug;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductFileItem {
  id: string;
  fileName: string;
  fileFormat: string;
  sizeLabel: string;
  versionLabel: string;
}

export interface Product {
  id: string;
  slug: string;
  categorySlug: ProductCategorySlug;
  categoryName: string;
  title: string;
  shortDescription: string;
  description: string;
  priceMyr: number;
  compareAtPriceMyr?: number;
  tags: string[];
  previewImageUrl: string;
  isFeatured: boolean;
  isBestseller: boolean;
  isActive: boolean;
  deliveryFormat: string;
  licenseType: string;
  files: ProductFileItem[];
  highlights: string[];
  isDemoData: true;
}

export interface AiApplication {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  features: string[];
  previewImageUrl: string;
  monthlyPriceMyr: number;
  annualPriceMyr: number;
  hasFreeTrial: boolean;
  trialNote: string;
  accessArchitecture: string;
  isActive: boolean;
  isDemoData: true;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  track: string;
  level: 'Beginner' | 'Intermediate' | 'Executive';
  durationLabel: string;
  formatLabel: string;
  shortDescription: string;
  description: string;
  syllabus: string[];
  learningMaterials: string[];
  priceMyr: number;
  isFeatured: boolean;
  isActive: boolean;
  isDemoData: true;
}

export interface CorporatePackage {
  id: string;
  title: string;
  audience: string;
  startingPriceMyr: number;
  timelineLabel: string;
  deliverables: string[];
  isDemoData: true;
}

export interface PortfolioProject {
  id: string;
  title: string;
  sector: string;
  scope: string;
  outcome: string;
  isDemoData: true;
}

export interface StudioWork {
  id: string;
  title: string;
  discipline: 'AI Video Production' | 'AI Promotional Content' | 'Graphic Design' | 'Digital Posters' | 'AI Animation' | 'Social Media';
  clientContext: string;
  deliverableFormat: string;
  previewImageUrl: string;
  isDemoData: true;
}

export interface MembershipTier {
  id: string;
  slug: string;
  name: string;
  targetAudience: string;
  description: string;
  monthlyPriceMyr: number;
  annualPriceMyr: number;
  benefits: string[];
  resourceQuotaLabel: string;
  isActive: boolean;
  isDemoData: true;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed_myr';
  discountValue: number;
  minOrderMyr: number;
  usedCount: number;
  maxUses: number;
  isActive: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DemoOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  itemsSummary: string;
  subtotalMyr: number;
  discountMyr: number;
  totalMyr: number;
  gateway: 'duitnow_qr';
  paymentReference?: string;
  status: 'awaiting_qr_payment' | 'pending_verification' | 'paid' | 'rejected';
  createdAt: string;
}

export interface ServiceInquiry {
  id: string;
  inquiryType: 'corporate' | 'creative_studio' | 'training' | 'general';
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  servicePackage: string;
  budgetRange: string;
  message: string;
  status: 'new' | 'reviewed' | 'quoted' | 'closed';
  createdAt: string;
}

export interface SiteSettings {
  businessName: string;
  founderName: string;
  tagline: string;
  whatsappNumber: string;
  contactEmail: string;
  locationLabel: string;
  announcementText: string;
  qrAccountName: string;
  qrBankLabel: string;
  qrImageUrl: string;
}
