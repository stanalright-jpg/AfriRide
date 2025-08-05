import { pgTable, text, serial, integer, boolean, timestamp, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull().unique(),
  password: text("password").notNull(),
  userType: text("user_type").notNull(), // 'passenger' | 'driver' | 'admin' | 'superadmin'
  gender: text("gender"), // 'male' | 'female' | 'other' | 'prefer_not_to_say'
  dateOfBirth: timestamp("date_of_birth"),
  isVerifiedFemale: boolean("is_verified_female").default(false), // For ladies-only rides
  femaleVerificationDate: timestamp("female_verification_date"),
  isOnline: boolean("is_online").default(false),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalRatings: integer("total_ratings").default(0),
  isSuperAdmin: boolean("is_super_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const drivers = pgTable("drivers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  vehicleRegistration: text("vehicle_registration").notNull(),
  vehicleModel: text("vehicle_model").notNull(),
  vehicleColor: text("vehicle_color"),
  licenseNumber: text("license_number"),
  isVerified: boolean("is_verified").default(false),
  currentLocation: jsonb("current_location"), // {lat: number, lng: number}
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).default("0.00"),
  totalTrips: integer("total_trips").default(0),
  // Verification fields
  verificationStatus: text("verification_status").default("pending"), // pending, in_review, approved, rejected, suspended
  verificationSubmittedAt: timestamp("verification_submitted_at"),
  verificationCompletedAt: timestamp("verification_completed_at"),
  verificationNotes: text("verification_notes"),
  backgroundCheckStatus: text("background_check_status").default("pending"), // pending, clear, flagged, failed
  backgroundCheckProvider: text("background_check_provider"),
  backgroundCheckId: text("background_check_id"),
  backgroundCheckCompletedAt: timestamp("background_check_completed_at"),
  verificationScore: integer("verification_score").default(0), // 0-100 score
  riskLevel: text("risk_level").default("unknown"), // low, medium, high, unknown
});

// Driver verification documents table
export const driverDocuments = pgTable("driver_documents", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").references(() => drivers.id).notNull(),
  documentType: text("document_type").notNull(), // id_document, drivers_license, vehicle_registration, etc.
  documentUrl: text("document_url").notNull(),
  documentNumber: text("document_number"),
  expiryDate: timestamp("expiry_date"),
  verificationStatus: text("verification_status").default("pending"), // pending, approved, rejected, expired
  verificationNotes: text("verification_notes"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: integer("verified_by").references(() => users.id),
});

// Driver verification steps table
export const driverVerificationSteps = pgTable("driver_verification_steps", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").references(() => drivers.id).notNull(),
  stepName: text("step_name").notNull(), // document_upload, identity_check, background_check, driving_record, vehicle_inspection
  stepStatus: text("step_status").default("pending"), // pending, in_progress, completed, failed
  stepOrder: integer("step_order").notNull(),
  requirements: text("requirements").notNull(),
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Background check results table
export const backgroundCheckResults = pgTable("background_check_results", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").references(() => drivers.id).notNull(),
  checkType: text("check_type").notNull(), // criminal, driving_record, identity, employment
  provider: text("provider").notNull(), // internal, third_party_service
  externalId: text("external_id"),
  status: text("status").default("pending"), // pending, completed, failed, expired
  result: text("result"), // clear, flagged, fail
  score: integer("score"), // 0-100
  details: jsonb("details"), // Detailed results from background check
  requestedAt: timestamp("requested_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  expiresAt: timestamp("expires_at"),
});

export const rides = pgTable("rides", {
  id: serial("id").primaryKey(),
  passengerId: integer("passenger_id").references(() => users.id).notNull(),
  driverId: integer("driver_id").references(() => users.id),
  pickupLocation: jsonb("pickup_location").notNull(), // {lat: number, lng: number, address: string}
  dropoffLocation: jsonb("dropoff_location").notNull(), // {lat: number, lng: number, address: string}
  fare: decimal("fare", { precision: 8, scale: 2 }).notNull(),
  distance: decimal("distance", { precision: 6, scale: 2 }), // in kilometers
  duration: integer("duration"), // in minutes
  status: text("status").notNull().default("requested"), // 'requested' | 'accepted' | 'picked_up' | 'in_progress' | 'completed' | 'cancelled'
  paymentMethod: text("payment_method").notNull(), // 'cash' | 'mpesa'
  paymentStatus: text("payment_status").default("pending"), // 'pending' | 'completed'
  rideType: text("ride_type").notNull().default("standard"), // 'standard' | 'share' | 'premium' | 'ladies_only' | 'scholar' | 'food_delivery' | 'parcel_delivery' | 'large_delivery' | 'grocery_delivery'
  schoolId: integer("school_id").references(() => schools.id),
  packageId: integer("package_id").references(() => subscriptionPackages.id),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const ratings = pgTable("ratings", {
  id: serial("id").primaryKey(),
  rideId: integer("ride_id").references(() => rides.id).notNull(),
  raterId: integer("rater_id").references(() => users.id).notNull(),
  ratedId: integer("rated_id").references(() => users.id).notNull(),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schools table for scholar rides
export const schools = pgTable("schools", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  location: jsonb("location").notNull(), // {lat: number, lng: number}
  area: text("area").notNull(), // Area/district for grouping nearby schools
  type: text("type").notNull(), // 'primary', 'secondary', 'university', 'college'
  startTime: text("start_time").notNull(), // School start time
  endTime: text("end_time").notNull(), // School end time
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subscription packages for weekly/monthly rides
export const subscriptionPackages = pgTable("subscription_packages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  packageType: text("package_type").notNull(), // 'weekly', 'monthly', 'scholar_weekly', 'scholar_monthly'
  rideType: text("ride_type").notNull(), // Ride type this package applies to
  rideCount: integer("ride_count"), // Number of rides included (null for unlimited)
  price: decimal("price", { precision: 8, scale: 2 }).notNull(),
  discountPercentage: decimal("discount_percentage", { precision: 5, scale: 2 }), // Discount compared to individual rides
  validityDays: integer("validity_days").notNull(), // How many days the package is valid
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User subscriptions
export const userSubscriptions = pgTable("user_subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  packageId: integer("package_id").references(() => subscriptionPackages.id).notNull(),
  schoolId: integer("school_id").references(() => schools.id), // For scholar packages
  status: text("status").notNull().default("active"), // 'active', 'expired', 'cancelled'
  ridesUsed: integer("rides_used").default(0),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date").notNull(),
  autoRenew: boolean("auto_renew").default(false),
  purchasePrice: decimal("purchase_price", { precision: 8, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Scholar ride groups for shared transportation
export const scholarRideGroups = pgTable("scholar_ride_groups", {
  id: serial("id").primaryKey(),
  schoolId: integer("school_id").references(() => schools.id).notNull(),
  driverId: integer("driver_id").references(() => users.id),
  route: text("route").notNull(), // Description of the route
  pickupPoints: jsonb("pickup_points").notNull(), // Array of pickup locations with times
  capacity: integer("capacity").notNull().default(4), // Maximum students per group
  currentOccupancy: integer("current_occupancy").default(0),
  scheduleType: text("schedule_type").notNull(), // 'morning', 'afternoon', 'both'
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Scholar ride group members
export const scholarRideGroupMembers = pgTable("scholar_ride_group_members", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").references(() => scholarRideGroups.id).notNull(),
  studentId: integer("student_id").references(() => users.id).notNull(),
  pickupPointIndex: integer("pickup_point_index").notNull(), // Index in the pickup_points array
  status: text("status").notNull().default("active"), // 'active', 'inactive', 'suspended'
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Package usage tracking
export const packageUsageLog = pgTable("package_usage_log", {
  id: serial("id").primaryKey(),
  subscriptionId: integer("subscription_id").references(() => userSubscriptions.id).notNull(),
  rideId: integer("ride_id").references(() => rides.id).notNull(),
  usedAt: timestamp("used_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  isOnline: true,
  rating: true,
  totalRatings: true,
  createdAt: true,
});

export const insertDriverSchema = createInsertSchema(drivers).omit({
  id: true,
  isVerified: true,
  currentLocation: true,
  totalEarnings: true,
  totalTrips: true,
});

export const insertRideSchema = createInsertSchema(rides).omit({
  id: true,
  driverId: true,
  distance: true,
  duration: true,
  status: true,
  paymentStatus: true,
  createdAt: true,
  completedAt: true,
});

export const insertRatingSchema = createInsertSchema(ratings).omit({
  id: true,
  createdAt: true,
});

export const insertSchoolSchema = createInsertSchema(schools).omit({
  id: true,
  createdAt: true,
});

export const insertSubscriptionPackageSchema = createInsertSchema(subscriptionPackages).omit({
  id: true,
  createdAt: true,
});

export const insertUserSubscriptionSchema = createInsertSchema(userSubscriptions).omit({
  id: true,
  createdAt: true,
});

export const insertScholarRideGroupSchema = createInsertSchema(scholarRideGroups).omit({
  id: true,
  createdAt: true,
});

export const insertScholarRideGroupMemberSchema = createInsertSchema(scholarRideGroupMembers).omit({
  id: true,
  joinedAt: true,
});

// Remove duplicate - schemas are already defined below

// Monetization and rates tables
export const appSettings = pgTable("app_settings", {
  id: serial("id").primaryKey(),
  settingKey: text("setting_key").notNull().unique(),
  settingValue: text("setting_value").notNull(),
  category: text("category").notNull(), // 'rates', 'commission', 'features', 'payment'
  description: text("description"),
  updatedBy: integer("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const rideRates = pgTable("ride_rates", {
  id: serial("id").primaryKey(),
  rideType: text("ride_type").notNull(), // 'standard', 'share', 'premium', 'ladies_only'
  baseRate: decimal("base_rate", { precision: 8, scale: 2 }).notNull(),
  perKmRate: decimal("per_km_rate", { precision: 8, scale: 2 }).notNull(),
  perMinuteRate: decimal("per_minute_rate", { precision: 8, scale: 2 }).notNull(),
  minimumFare: decimal("minimum_fare", { precision: 8, scale: 2 }).notNull(),
  surgeMultiplier: decimal("surge_multiplier", { precision: 3, scale: 2 }).default("1.00"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const commissionSettings = pgTable("commission_settings", {
  id: serial("id").primaryKey(),
  userType: text("user_type").notNull(), // 'driver', 'fleet_owner'
  commissionType: text("commission_type").notNull(), // 'percentage', 'fixed'
  commissionValue: decimal("commission_value", { precision: 8, scale: 2 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  effectiveFrom: timestamp("effective_from").defaultNow(),
  updatedBy: integer("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const promotionCodes = pgTable("promotion_codes", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  discountType: text("discount_type").notNull(), // 'percentage', 'fixed'
  discountValue: decimal("discount_value", { precision: 8, scale: 2 }).notNull(),
  maxUses: integer("max_uses").default(1),
  usedCount: integer("used_count").default(0),
  validFrom: timestamp("valid_from").defaultNow(),
  validUntil: timestamp("valid_until"),
  isActive: boolean("is_active").default(true),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for new tables
export const insertAppSettingsSchema = createInsertSchema(appSettings).omit({
  id: true,
  updatedAt: true,
});

export const insertRideRatesSchema = createInsertSchema(rideRates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommissionSettingsSchema = createInsertSchema(commissionSettings).omit({
  id: true,
  effectiveFrom: true,
  updatedAt: true,
});

export const insertPromotionCodesSchema = createInsertSchema(promotionCodes).omit({
  id: true,
  usedCount: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Driver = typeof drivers.$inferSelect;
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type Ride = typeof rides.$inferSelect;
export type InsertRide = z.infer<typeof insertRideSchema>;
export type Rating = typeof ratings.$inferSelect;
export type InsertRating = z.infer<typeof insertRatingSchema>;

export type School = typeof schools.$inferSelect;
export type InsertSchool = z.infer<typeof insertSchoolSchema>;

export type SubscriptionPackage = typeof subscriptionPackages.$inferSelect;
export type InsertSubscriptionPackage = z.infer<typeof insertSubscriptionPackageSchema>;

export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = z.infer<typeof insertUserSubscriptionSchema>;

export type ScholarRideGroup = typeof scholarRideGroups.$inferSelect;
export type InsertScholarRideGroup = z.infer<typeof insertScholarRideGroupSchema>;

export type ScholarRideGroupMember = typeof scholarRideGroupMembers.$inferSelect;
export type InsertScholarRideGroupMember = z.infer<typeof insertScholarRideGroupMemberSchema>;
export type AppSettings = typeof appSettings.$inferSelect;
export type InsertAppSettings = z.infer<typeof insertAppSettingsSchema>;
export type RideRates = typeof rideRates.$inferSelect;
export type InsertRideRates = z.infer<typeof insertRideRatesSchema>;
export type CommissionSettings = typeof commissionSettings.$inferSelect;
export type InsertCommissionSettings = z.infer<typeof insertCommissionSettingsSchema>;
export type PromotionCodes = typeof promotionCodes.$inferSelect;
export type InsertPromotionCodes = z.infer<typeof insertPromotionCodesSchema>;
export type DriverDocument = typeof driverDocuments.$inferSelect;
export type InsertDriverDocument = z.infer<typeof insertDriverDocumentSchema>;
export type BackgroundCheckResult = typeof backgroundCheckResults.$inferSelect;
export type InsertBackgroundCheckResult = z.infer<typeof insertBackgroundCheckResultSchema>;
export type DriverVerificationStep = typeof driverVerificationSteps.$inferSelect;
export type InsertDriverVerificationStep = z.infer<typeof insertDriverVerificationStepSchema>;

// Extended types for API responses
export type UserWithDriver = User & {
  driver?: Driver;
};

export type RideWithDetails = Ride & {
  passenger: User;
  driver?: User & { driver?: Driver };
};

export type DriverWithVerification = Driver & {
  documents?: DriverDocument[];
  backgroundChecks?: BackgroundCheckResult[];
  verificationSteps?: DriverVerificationStep[];
};

// Additional types for new features
export type TrainingModule = typeof trainingModules.$inferSelect;
export type InsertTrainingModule = z.infer<typeof insertTrainingModuleSchema>;
export type DriverTrainingProgress = typeof driverTrainingProgress.$inferSelect;
export type InsertDriverTrainingProgress = z.infer<typeof insertDriverTrainingProgressSchema>;
export type MpesaTransaction = typeof mpesaTransactions.$inferSelect;
export type InsertMpesaTransaction = z.infer<typeof insertMpesaTransactionSchema>;
export type PushToken = typeof pushTokens.$inferSelect;
export type InsertPushToken = z.infer<typeof insertPushTokenSchema>;
export type ChatSession = typeof chatSessions.$inferSelect;
export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

export type DriverWithTraining = Driver & {
  trainingProgress?: DriverTrainingProgress[];
  trainingModules?: TrainingModule[];
};

// Wallet transactions table
export const walletTransactions = pgTable('wallet_transactions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  type: text('type').notNull(), // 'credit', 'debit', 'earning', 'withdrawal'
  description: text('description').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Push notifications table
export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  title: text('title').notNull(),
  body: text('body').notNull(),
  type: text('type').notNull(), // 'ride', 'payment', 'emergency', 'promotion'
  data: jsonb('data'),
  read: boolean('read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

// Emergency contacts table
export const emergencyContacts = pgTable('emergency_contacts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  relationship: text('relationship').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Driver badges table
export const driverBadges = pgTable('driver_badges', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').notNull().references(() => drivers.id),
  badgeType: text('badge_type').notNull(), // 'excellent_service', 'top_rated', 'eco_friendly', 'safety_champion'
  earnedAt: timestamp('earned_at').defaultNow(),
  description: text('description'),
});

// SOS incidents table
export const sosIncidents = pgTable('sos_incidents', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  rideId: integer('ride_id').references(() => rides.id),
  location: jsonb('location').notNull(),
  status: text('status').notNull().default('active'), // 'active', 'resolved', 'false_alarm'
  createdAt: timestamp('created_at').defaultNow(),
  resolvedAt: timestamp('resolved_at'),
});

// Insert schemas for new tables
export const insertWalletTransactionSchema = createInsertSchema(walletTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications, {
  read: z.boolean().optional(),
}).omit({
  id: true,
  createdAt: true,
});

export const insertEmergencyContactSchema = createInsertSchema(emergencyContacts).omit({
  id: true,
  createdAt: true,
});

export const insertDriverBadgeSchema = createInsertSchema(driverBadges).omit({
  id: true,
  earnedAt: true,
});

export const insertSosIncidentSchema = createInsertSchema(sosIncidents).omit({
  id: true,
  createdAt: true,
});

// Insert schemas for verification tables
export const insertDriverDocumentSchema = createInsertSchema(driverDocuments).omit({
  id: true,
  uploadedAt: true,
  verifiedAt: true,
});

export const insertDriverVerificationStepSchema = createInsertSchema(driverVerificationSteps).omit({
  id: true,
  createdAt: true,
});

export const insertBackgroundCheckResultSchema = createInsertSchema(backgroundCheckResults).omit({
  id: true,
  requestedAt: true,
});

// Export types for verification tables
export type DriverDocument = typeof driverDocuments.$inferSelect;
export type InsertDriverDocument = z.infer<typeof insertDriverDocumentSchema>;
export type DriverVerificationStep = typeof driverVerificationSteps.$inferSelect;
export type InsertDriverVerificationStep = z.infer<typeof insertDriverVerificationStepSchema>;
export type BackgroundCheckResult = typeof backgroundCheckResults.$inferSelect;
export type InsertBackgroundCheckResult = z.infer<typeof insertBackgroundCheckResultSchema>;

// Food delivery system tables

// Restaurant partners and stakeholders
export const restaurantPartners = pgTable("restaurant_partners", {
  id: serial("id").primaryKey(),
  businessName: text("business_name").notNull(),
  businessType: text("business_type").notNull(), // 'restaurant', 'food_truck', 'catering', 'cloud_kitchen'
  ownerName: text("owner_name").notNull(),
  ownerEmail: text("owner_email").notNull().unique(),
  ownerPhone: text("owner_phone").notNull().unique(),
  businessRegistrationNumber: text("business_registration_number"),
  taxId: text("tax_id"),
  verificationStatus: text("verification_status").default("pending"), // 'pending', 'approved', 'rejected', 'suspended'
  partnershipType: text("partnership_type").default("commission"), // 'commission', 'fixed_fee', 'hybrid'
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }).default("0.15"), // 15%
  contractStartDate: timestamp("contract_start_date"),
  contractEndDate: timestamp("contract_end_date"),
  monthlyFixedFee: decimal("monthly_fixed_fee", { precision: 8, scale: 2 }),
  supportContactEmail: text("support_contact_email"),
  supportContactPhone: text("support_contact_phone"),
  accountManagerId: integer("account_manager_id").references(() => users.id),
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  verifiedAt: timestamp("verified_at"),
});

// Service type categories for restaurants
export const serviceTypes = pgTable("service_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // 'dine_in', 'takeaway', 'delivery', 'catering'
  description: text("description"),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
});

// Restaurant service offerings (many-to-many)
export const restaurantServiceTypes = pgTable("restaurant_service_types", {
  id: serial("id").primaryKey(),
  restaurantId: integer("restaurant_id").references(() => restaurants.id).notNull(),
  serviceTypeId: integer("service_type_id").references(() => serviceTypes.id).notNull(),
  isAvailable: boolean("is_available").default(true),
  additionalFee: decimal("additional_fee", { precision: 6, scale: 2 }).default("0.00"),
  estimatedTime: integer("estimated_time"), // minutes
  createdAt: timestamp("created_at").defaultNow(),
});

export const restaurants = pgTable("restaurants", {
  id: serial("id").primaryKey(),
  partnerId: integer("partner_id").references(() => restaurantPartners.id),
  name: text("name").notNull(),
  description: text("description"),
  address: text("address").notNull(),
  location: jsonb("location").notNull(), // {lat: number, lng: number}
  phone: text("phone").notNull(),
  email: text("email"),
  cuisineType: text("cuisine_type").notNull(), // 'south_african', 'italian', 'chinese', 'indian', 'fast_food', 'african', 'continental'
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalRatings: integer("total_ratings").default(0),
  isActive: boolean("is_active").default(true),
  deliveryRadius: integer("delivery_radius").default(10), // km radius
  deliveryFee: decimal("delivery_fee", { precision: 8, scale: 2 }).default("25.00"),
  minimumOrder: decimal("minimum_order", { precision: 8, scale: 2 }).default("50.00"),
  estimatedDeliveryTime: integer("estimated_delivery_time").default(30), // in minutes
  openingHours: jsonb("opening_hours").notNull(), // {monday: {open: "08:00", close: "22:00"}, ...}
  imageUrl: text("image_url"),
  bannerImageUrl: text("banner_image_url"),
  paymentMethods: text("payment_methods").array().default(["cash", "card", "mpesa"]),
  dietaryOptions: text("dietary_options").array().default([]), // ['halal', 'vegetarian', 'vegan', 'gluten_free']
  avgPreparationTime: integer("avg_preparation_time").default(20), // minutes
  isVerified: boolean("is_verified").default(false),
  verificationBadges: text("verification_badges").array().default([]), // ['hygiene_certified', 'fast_delivery', 'top_rated']
  specialOffers: text("special_offers"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  restaurantId: integer("restaurant_id").references(() => restaurants.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 8, scale: 2 }).notNull(),
  category: text("category").notNull(), // 'appetizers', 'mains', 'desserts', 'beverages', 'sides'
  imageUrl: text("image_url"),
  isAvailable: boolean("is_available").default(true),
  preparationTime: integer("preparation_time").default(15), // in minutes
  isVegetarian: boolean("is_vegetarian").default(false),
  isVegan: boolean("is_vegan").default(false),
  isHalal: boolean("is_halal").default(false),
  allergens: text("allergens"), // comma-separated list
  createdAt: timestamp("created_at").defaultNow(),
});

export const foodOrders = pgTable("food_orders", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => users.id).notNull(),
  restaurantId: integer("restaurant_id").references(() => restaurants.id).notNull(),
  driverId: integer("driver_id").references(() => users.id),
  items: jsonb("items").notNull(), // Array of {menuItemId, quantity, price, specialInstructions}
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  deliveryFee: decimal("delivery_fee", { precision: 8, scale: 2 }).notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  deliveryAddress: jsonb("delivery_address").notNull(), // {lat, lng, address, notes}
  restaurantAddress: jsonb("restaurant_address").notNull(), // {lat, lng, address}
  status: text("status").notNull().default("pending"), // 'pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled'
  paymentMethod: text("payment_method").notNull(),
  paymentStatus: text("payment_status").default("pending"),
  specialInstructions: text("special_instructions"),
  estimatedDeliveryTime: integer("estimated_delivery_time"),
  orderNumber: text("order_number").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  confirmedAt: timestamp("confirmed_at"),
  readyAt: timestamp("ready_at"),
  pickedUpAt: timestamp("picked_up_at"),
  deliveredAt: timestamp("delivered_at"),
});

// Grocery delivery system tables
export const groceryStores = pgTable("grocery_stores", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  address: text("address").notNull(),
  location: jsonb("location").notNull(), // {lat: number, lng: number}
  phone: text("phone").notNull(),
  email: text("email"),
  storeType: text("store_type").notNull(), // 'supermarket', 'convenience', 'organic', 'butchery', 'bakery', 'pharmacy'
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalRatings: integer("total_ratings").default(0),
  isActive: boolean("is_active").default(true),
  deliveryFee: decimal("delivery_fee", { precision: 8, scale: 2 }).default("30.00"),
  minimumOrder: decimal("minimum_order", { precision: 8, scale: 2 }).default("100.00"),
  estimatedDeliveryTime: integer("estimated_delivery_time").default(45), // in minutes
  openingHours: jsonb("opening_hours").notNull(), // {monday: {open: "06:00", close: "22:00"}, ...}
  imageUrl: text("image_url"),
  freeDeliveryThreshold: decimal("free_delivery_threshold", { precision: 8, scale: 2 }).default("250.00"),
  acceptsEBT: boolean("accepts_ebt").default(false), // Electronic Benefits Transfer
  createdAt: timestamp("created_at").defaultNow(),
});

export const groceryCategories = pgTable("grocery_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  parentCategoryId: integer("parent_category_id"),
  iconName: text("icon_name"), // Icon identifier for UI
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const groceryProducts = pgTable("grocery_products", {
  id: serial("id").primaryKey(),
  storeId: integer("store_id").references(() => groceryStores.id).notNull(),
  categoryId: integer("category_id").references(() => groceryCategories.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 8, scale: 2 }).notNull(),
  originalPrice: decimal("original_price", { precision: 8, scale: 2 }), // For sale items
  unit: text("unit").notNull(), // 'kg', 'g', 'L', 'ml', 'each', 'pack', 'dozen'
  brand: text("brand"),
  barcode: text("barcode"),
  imageUrl: text("image_url"),
  stockQuantity: integer("stock_quantity").default(0),
  isAvailable: boolean("is_available").default(true),
  isOrganic: boolean("is_organic").default(false),
  isOnSale: boolean("is_on_sale").default(false),
  saleEndDate: timestamp("sale_end_date"),
  nutritionInfo: jsonb("nutrition_info"), // {calories, protein, carbs, fat, sodium, etc.}
  allergens: text("allergens"), // comma-separated list
  ingredients: text("ingredients"),
  expiryDate: timestamp("expiry_date"),
  minimumOrderQuantity: integer("minimum_order_quantity").default(1),
  maximumOrderQuantity: integer("maximum_order_quantity"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const groceryOrders = pgTable("grocery_orders", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => users.id).notNull(),
  storeId: integer("store_id").references(() => groceryStores.id).notNull(),
  shopperId: integer("shopper_id").references(() => users.id), // Personal shopper/picker
  driverId: integer("driver_id").references(() => users.id),
  items: jsonb("items").notNull(), // Array of {productId, quantity, price, substitutions, notes}
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  deliveryFee: decimal("delivery_fee", { precision: 8, scale: 2 }).notNull(),
  serviceFee: decimal("service_fee", { precision: 8, scale: 2 }).default("15.00"),
  tip: decimal("tip", { precision: 8, scale: 2 }).default("0.00"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  deliveryAddress: jsonb("delivery_address").notNull(), // {lat, lng, address, deliveryInstructions}
  storeAddress: jsonb("store_address").notNull(), // {lat, lng, address}
  status: text("status").notNull().default("pending"), // 'pending', 'accepted', 'shopping', 'checkout', 'ready', 'picked_up', 'delivered', 'cancelled'
  paymentMethod: text("payment_method").notNull(),
  paymentStatus: text("payment_status").default("pending"),
  deliveryType: text("delivery_type").notNull().default("standard"), // 'standard', 'express', 'scheduled'
  deliveryWindow: jsonb("delivery_window"), // {start: "2024-01-01T09:00", end: "2024-01-01T11:00"}
  shoppingInstructions: text("shopping_instructions"),
  substitutionPreference: text("substitution_preference").default("allow"), // 'allow', 'contact', 'refund'
  estimatedShoppingTime: integer("estimated_shopping_time").default(30), // minutes
  estimatedDeliveryTime: integer("estimated_delivery_time").default(60), // minutes
  orderNumber: text("order_number").notNull(),
  receiptImageUrl: text("receipt_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  acceptedAt: timestamp("accepted_at"),
  shoppingStartedAt: timestamp("shopping_started_at"),
  checkedOutAt: timestamp("checked_out_at"),
  readyAt: timestamp("ready_at"),
  pickedUpAt: timestamp("picked_up_at"),
  deliveredAt: timestamp("delivered_at"),
});

export const groceryShoppers = pgTable("grocery_shoppers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  storeIds: integer("store_ids").array(), // Stores they're authorized to shop at
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalOrders: integer("total_orders").default(0),
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).default("0.00"),
  isVerified: boolean("is_verified").default(false),
  isOnline: boolean("is_online").default(false),
  maxActiveOrders: integer("max_active_orders").default(3),
  currentActiveOrders: integer("current_active_orders").default(0),
  specializations: text("specializations").array(), // 'organic', 'bulk', 'pharmacy', 'alcohol'
  languages: text("languages").array(), // languages spoken
  createdAt: timestamp("created_at").defaultNow(),
});

export const groceryOrderSubstitutions = pgTable("grocery_order_substitutions", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => groceryOrders.id).notNull(),
  originalProductId: integer("original_product_id").references(() => groceryProducts.id).notNull(),
  substituteProductId: integer("substitute_product_id").references(() => groceryProducts.id),
  reason: text("reason").notNull(), // 'out_of_stock', 'damaged', 'expired', 'customer_request'
  shopperId: integer("shopper_id").references(() => users.id).notNull(),
  customerApproved: boolean("customer_approved"),
  substituteQuantity: integer("substitute_quantity"),
  originalPrice: decimal("original_price", { precision: 8, scale: 2 }).notNull(),
  substitutePrice: decimal("substitute_price", { precision: 8, scale: 2 }),
  refundAmount: decimal("refund_amount", { precision: 8, scale: 2 }).default("0.00"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
});

// Parcel delivery system tables
export const parcelDeliveries = pgTable("parcel_deliveries", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").references(() => users.id).notNull(),
  receiverId: integer("receiver_id").references(() => users.id),
  driverId: integer("driver_id").references(() => users.id),
  senderName: text("sender_name").notNull(),
  senderPhone: text("sender_phone").notNull(),
  receiverName: text("receiver_name").notNull(),
  receiverPhone: text("receiver_phone").notNull(),
  pickupAddress: jsonb("pickup_address").notNull(), // {lat, lng, address, notes}
  dropoffAddress: jsonb("dropoff_address").notNull(), // {lat, lng, address, notes}
  packageType: text("package_type").notNull(), // 'document', 'small_package', 'medium_package', 'large_package', 'fragile', 'electronics'
  weight: decimal("weight", { precision: 6, scale: 2 }), // in kg
  dimensions: jsonb("dimensions"), // {length, width, height} in cm
  declaredValue: decimal("declared_value", { precision: 10, scale: 2 }),
  isFragile: boolean("is_fragile").default(false),
  requiresSignature: boolean("requires_signature").default(false),
  deliveryInstructions: text("delivery_instructions"),
  baseFare: decimal("base_fare", { precision: 8, scale: 2 }).notNull(),
  distanceFare: decimal("distance_fare", { precision: 8, scale: 2 }).notNull(),
  weightSurcharge: decimal("weight_surcharge", { precision: 8, scale: 2 }).default("0.00"),
  totalFare: decimal("total_fare", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // 'pending', 'accepted', 'picked_up', 'in_transit', 'delivered', 'failed', 'cancelled'
  paymentMethod: text("payment_method").notNull(),
  paymentStatus: text("payment_status").default("pending"),
  proofOfDelivery: jsonb("proof_of_delivery"), // {photos: [], signature: "", otp: "", deliveredAt: ""}
  trackingNumber: text("tracking_number").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  pickedUpAt: timestamp("picked_up_at"),
  deliveredAt: timestamp("delivered_at"),
});

// Vehicle types for different delivery services
export const vehicleTypes = pgTable("vehicle_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // 'motorcycle', 'sedan', 'suv', 'bakkie', 'van', 'truck'
  description: text("description"),
  maxWeight: decimal("max_weight", { precision: 8, scale: 2 }), // in kg
  maxDimensions: jsonb("max_dimensions"), // {length, width, height} in cm
  baseFare: decimal("base_fare", { precision: 8, scale: 2 }).notNull(),
  perKmRate: decimal("per_km_rate", { precision: 8, scale: 2 }).notNull(),
  suitableFor: text("suitable_for").notNull(), // 'ride_hailing', 'food_delivery', 'parcel_delivery', 'large_delivery'
  isActive: boolean("is_active").default(true),
});

// Update drivers table to include vehicle type
export const driverVehicles = pgTable("driver_vehicles", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").references(() => drivers.id).notNull(),
  vehicleTypeId: integer("vehicle_type_id").references(() => vehicleTypes.id).notNull(),
  registration: text("registration").notNull(),
  model: text("model").notNull(),
  color: text("color"),
  year: integer("year"),
  isPrimary: boolean("is_primary").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for new tables
// Insert schemas for restaurant stakeholder tables
export const insertRestaurantPartnerSchema = createInsertSchema(restaurantPartners).omit({
  id: true,
  createdAt: true,
  verifiedAt: true,
});

export const insertServiceTypeSchema = createInsertSchema(serviceTypes).omit({
  id: true,
});

export const insertRestaurantServiceTypeSchema = createInsertSchema(restaurantServiceTypes).omit({
  id: true,
  createdAt: true,
});

export const insertRestaurantSchema = createInsertSchema(restaurants).omit({
  id: true,
  createdAt: true,
});

export const insertMenuItemSchema = createInsertSchema(menuItems).omit({
  id: true,
  createdAt: true,
});

export const insertFoodOrderSchema = createInsertSchema(foodOrders).omit({
  id: true,
  createdAt: true,
  confirmedAt: true,
  readyAt: true,
  pickedUpAt: true,
  deliveredAt: true,
});

export const insertGroceryStoreSchema = createInsertSchema(groceryStores).omit({
  id: true,
  createdAt: true,
});

export const insertGroceryCategorySchema = createInsertSchema(groceryCategories).omit({
  id: true,
  createdAt: true,
});

export const insertGroceryProductSchema = createInsertSchema(groceryProducts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGroceryOrderSchema = createInsertSchema(groceryOrders).omit({
  id: true,
  createdAt: true,
  acceptedAt: true,
  shoppingStartedAt: true,
  checkedOutAt: true,
  readyAt: true,
  pickedUpAt: true,
  deliveredAt: true,
});

export const insertGroceryShopperSchema = createInsertSchema(groceryShoppers).omit({
  id: true,
  createdAt: true,
});

export const insertGroceryOrderSubstitutionSchema = createInsertSchema(groceryOrderSubstitutions).omit({
  id: true,
  createdAt: true,
  approvedAt: true,
});

export const insertParcelDeliverySchema = createInsertSchema(parcelDeliveries).omit({
  id: true,
  createdAt: true,
  pickedUpAt: true,
  deliveredAt: true,
});

export const insertVehicleTypeSchema = createInsertSchema(vehicleTypes).omit({
  id: true,
});

export const insertDriverVehicleSchema = createInsertSchema(driverVehicles).omit({
  id: true,
  createdAt: true,
});

// Export types for new tables
// Types for restaurant stakeholder tables
export type RestaurantPartner = typeof restaurantPartners.$inferSelect;
export type InsertRestaurantPartner = z.infer<typeof insertRestaurantPartnerSchema>;
export type ServiceType = typeof serviceTypes.$inferSelect;
export type InsertServiceType = z.infer<typeof insertServiceTypeSchema>;
export type RestaurantServiceType = typeof restaurantServiceTypes.$inferSelect;
export type InsertRestaurantServiceType = z.infer<typeof insertRestaurantServiceTypeSchema>;

export type Restaurant = typeof restaurants.$inferSelect;
export type InsertRestaurant = z.infer<typeof insertRestaurantSchema>;
export type MenuItem = typeof menuItems.$inferSelect;
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;
export type FoodOrder = typeof foodOrders.$inferSelect;
export type InsertFoodOrder = z.infer<typeof insertFoodOrderSchema>;
export type GroceryStore = typeof groceryStores.$inferSelect;
export type InsertGroceryStore = z.infer<typeof insertGroceryStoreSchema>;
export type GroceryCategory = typeof groceryCategories.$inferSelect;
export type InsertGroceryCategory = z.infer<typeof insertGroceryCategorySchema>;
export type GroceryProduct = typeof groceryProducts.$inferSelect;
export type InsertGroceryProduct = z.infer<typeof insertGroceryProductSchema>;
export type GroceryOrder = typeof groceryOrders.$inferSelect;
export type InsertGroceryOrder = z.infer<typeof insertGroceryOrderSchema>;
export type GroceryShopper = typeof groceryShoppers.$inferSelect;
export type InsertGroceryShopper = z.infer<typeof insertGroceryShopperSchema>;
export type GroceryOrderSubstitution = typeof groceryOrderSubstitutions.$inferSelect;
export type InsertGroceryOrderSubstitution = z.infer<typeof insertGroceryOrderSubstitutionSchema>;
export type ParcelDelivery = typeof parcelDeliveries.$inferSelect;
export type InsertParcelDelivery = z.infer<typeof insertParcelDeliverySchema>;
export type VehicleType = typeof vehicleTypes.$inferSelect;
export type InsertVehicleType = z.infer<typeof insertVehicleTypeSchema>;
export type DriverVehicle = typeof driverVehicles.$inferSelect;
export type InsertDriverVehicle = z.infer<typeof insertDriverVehicleSchema>;

// Driver training modules
export const trainingModules = pgTable("training_modules", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  videoUrl: text("video_url"),
  quizQuestions: text("quiz_questions"), // JSON array of questions
  isRequired: boolean("is_required").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Driver training progress
export const driverTrainingProgress = pgTable("driver_training_progress", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").notNull().references(() => drivers.id),
  moduleId: integer("module_id").notNull().references(() => trainingModules.id),
  status: text("status").default("not_started"), // not_started, in_progress, completed, failed
  videoWatched: boolean("video_watched").default(false),
  quizScore: integer("quiz_score"),
  quizAttempts: integer("quiz_attempts").default(0),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Payment transactions table (South African payment methods)
export const paymentTransactions = pgTable("payment_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  rideId: integer("ride_id").references(() => rides.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").default("ZAR"),
  paymentMethod: text("payment_method").notNull(),
  paymentProvider: text("payment_provider"),
  transactionReference: text("transaction_reference"),
  externalTransactionId: text("external_transaction_id"),
  status: text("status").default("pending"),
  statusMessage: text("status_message"),
  paymentUrl: text("payment_url"),
  qrCode: text("qr_code"),
  initiatedAt: timestamp("initiated_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  failedAt: timestamp("failed_at"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// M-Pesa transactions
export const mpesaTransactions = pgTable("mpesa_transactions", {
  id: serial("id").primaryKey(),
  rideId: integer("ride_id").references(() => rides.id),
  userId: integer("user_id").notNull().references(() => users.id),
  merchantRequestId: text("merchant_request_id"),
  checkoutRequestId: text("checkout_request_id"),
  phoneNumber: text("phone_number").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").default("pending"), // pending, success, failed, cancelled
  mpesaReceiptNumber: text("mpesa_receipt_number"),
  transactionDate: timestamp("transaction_date"),
  errorCode: text("error_code"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Push notification tokens
export const pushTokens = pgTable("push_tokens", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  token: text("token").notNull(),
  platform: text("platform").notNull(), // ios, android, web
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Live chat sessions
export const chatSessions = pgTable("chat_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  adminId: integer("admin_id").references(() => users.id),
  status: text("status").default("open"), // open, closed, transferred
  priority: text("priority").default("normal"), // low, normal, high, urgent
  category: text("category"), // technical, payment, ride_issue, other
  createdAt: timestamp("created_at").defaultNow(),
  closedAt: timestamp("closed_at"),
});

// Chat messages
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => chatSessions.id),
  senderId: integer("sender_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  messageType: text("message_type").default("text"), // text, image, file, system
  isBot: boolean("is_bot").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for new tables
export const insertTrainingModuleSchema = createInsertSchema(trainingModules).omit({
  id: true,
  createdAt: true,
});

export const insertDriverTrainingProgressSchema = createInsertSchema(driverTrainingProgress).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  initiatedAt: true,
});

export const insertMpesaTransactionSchema = createInsertSchema(mpesaTransactions).omit({
  id: true,
  createdAt: true,
  transactionDate: true,
});

export const insertPushTokenSchema = createInsertSchema(pushTokens).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatSessionSchema = createInsertSchema(chatSessions).omit({
  id: true,
  createdAt: true,
  closedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

// Additional verification types would go here if needed

// Additional types
export type WalletTransaction = typeof walletTransactions.$inferSelect;
export type InsertWalletTransaction = z.infer<typeof insertWalletTransactionSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type EmergencyContact = typeof emergencyContacts.$inferSelect;
export type InsertEmergencyContact = z.infer<typeof insertEmergencyContactSchema>;
export type DriverBadge = typeof driverBadges.$inferSelect;
export type InsertDriverBadge = z.infer<typeof insertDriverBadgeSchema>;
export type SosIncident = typeof sosIncidents.$inferSelect;
export type InsertSosIncident = z.infer<typeof insertSosIncidentSchema>;

// Driver monetization tables
export const driverEarnings = pgTable("driver_earnings", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").notNull().references(() => drivers.id),
  rideId: integer("ride_id").references(() => rides.id),
  baseEarnings: decimal("base_earnings", { precision: 10, scale: 2 }).notNull(),
  bonus: decimal("bonus", { precision: 10, scale: 2 }).default("0.00"),
  commission: decimal("commission", { precision: 10, scale: 2 }).notNull(),
  netEarnings: decimal("net_earnings", { precision: 10, scale: 2 }).notNull(),
  earningsType: text("earnings_type").notNull(), // 'ride', 'bonus', 'referral', 'incentive'
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const driverReferrals = pgTable("driver_referrals", {
  id: serial("id").primaryKey(),
  referrerDriverId: integer("referrer_driver_id").notNull().references(() => drivers.id),
  referredDriverId: integer("referred_driver_id").references(() => drivers.id),
  referredPhone: text("referred_phone"),
  status: text("status").notNull().default("pending"),
  bonusAmount: decimal("bonus_amount", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const driverIncentives = pgTable("driver_incentives", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  incentiveType: text("incentive_type").notNull(),
  requirement: text("requirement").notNull(),
  reward: decimal("reward", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").default(true),
  validFrom: timestamp("valid_from").defaultNow(),
  validUntil: timestamp("valid_until"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Monetization insert schemas
export const insertDriverEarningsSchema = createInsertSchema(driverEarnings).omit({
  id: true,
  createdAt: true,
});

export const insertDriverReferralSchema = createInsertSchema(driverReferrals).omit({
  id: true,
  createdAt: true,
});

// Monetization types
export type DriverEarnings = typeof driverEarnings.$inferSelect;
export type InsertDriverEarnings = z.infer<typeof insertDriverEarningsSchema>;
export type DriverReferral = typeof driverReferrals.$inferSelect;
export type InsertDriverReferral = z.infer<typeof insertDriverReferralSchema>;

// Fleet management tables
export const fleetOwners = pgTable("fleet_owners", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  companyName: text("company_name").notNull(),
  registrationNumber: text("registration_number"),
  taxNumber: text("tax_number"),
  totalVehicles: integer("total_vehicles").default(0),
  activeVehicles: integer("active_vehicles").default(0),
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).default("0.00"),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).default("20.00"),
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const fleetVehicles = pgTable("fleet_vehicles", {
  id: serial("id").primaryKey(),
  fleetOwnerId: integer("fleet_owner_id").notNull().references(() => fleetOwners.id),
  driverId: integer("driver_id").references(() => drivers.id),
  vehicleRegistration: text("vehicle_registration").notNull(),
  vehicleMake: text("vehicle_make").notNull(),
  vehicleModel: text("vehicle_model").notNull(),
  vehicleYear: integer("vehicle_year"),
  vehicleColor: text("vehicle_color"),
  dailyRentalFee: decimal("daily_rental_fee", { precision: 8, scale: 2 }),
  weeklyRentalFee: decimal("weekly_rental_fee", { precision: 8, scale: 2 }),
  monthlyRentalFee: decimal("monthly_rental_fee", { precision: 8, scale: 2 }),
  isAvailable: boolean("is_available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const loyaltyProgram = pgTable("loyalty_program", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  points: integer("points").default(0),
  tier: text("tier").default("Bronze"), // Bronze, Silver, Gold, Platinum
  totalSpent: decimal("total_spent", { precision: 10, scale: 2 }).default("0.00"),
  totalRides: integer("total_rides").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const rideScheduling = pgTable("ride_scheduling", {
  id: serial("id").primaryKey(),
  passengerId: integer("passenger_id").notNull().references(() => users.id),
  pickupLocation: jsonb("pickup_location").notNull(),
  dropoffLocation: jsonb("dropoff_location").notNull(),
  scheduledDateTime: timestamp("scheduled_date_time").notNull(),
  rideType: text("ride_type").notNull(),
  estimatedFare: decimal("estimated_fare", { precision: 8, scale: 2 }),
  status: text("status").default("scheduled"), // scheduled, confirmed, cancelled, completed
  notes: text("notes"),
  reminderSent: boolean("reminder_sent").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const driverShifts = pgTable("driver_shifts", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").notNull().references(() => drivers.id),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  plannedEndTime: timestamp("planned_end_time"),
  totalHours: decimal("total_hours", { precision: 5, scale: 2 }),
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).default("0.00"),
  totalRides: integer("total_rides").default(0),
  status: text("status").default("active"), // active, completed, break
  createdAt: timestamp("created_at").defaultNow(),
});

export const passengerPreferences = pgTable("passenger_preferences", {
  id: serial("id").primaryKey(),
  passengerId: integer("passenger_id").notNull().references(() => users.id),
  preferredTemperature: text("preferred_temperature"), // cool, warm, hot
  musicPreference: text("music_preference"), // none, soft, upbeat
  conversationLevel: text("conversation_level"), // quiet, friendly, chatty
  preferredDriverGender: text("preferred_driver_gender"), // any, male, female
  accessibilityNeeds: text("accessibility_needs").array(),
  allowPets: boolean("allow_pets").default(false),
  smokingAllowed: boolean("smoking_allowed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for new tables
export const insertFleetOwnerSchema = createInsertSchema(fleetOwners).omit({
  id: true,
  createdAt: true,
});

export const insertFleetVehicleSchema = createInsertSchema(fleetVehicles).omit({
  id: true,
  createdAt: true,
});

export const insertLoyaltyProgramSchema = createInsertSchema(loyaltyProgram).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRideSchedulingSchema = createInsertSchema(rideScheduling).omit({
  id: true,
  createdAt: true,
});

export const insertDriverShiftSchema = createInsertSchema(driverShifts).omit({
  id: true,
  createdAt: true,
});

export const insertPassengerPreferencesSchema = createInsertSchema(passengerPreferences).omit({
  id: true,
  createdAt: true,
});

// New types
export type FleetOwner = typeof fleetOwners.$inferSelect;
export type InsertFleetOwner = z.infer<typeof insertFleetOwnerSchema>;
export type FleetVehicle = typeof fleetVehicles.$inferSelect;
export type InsertFleetVehicle = z.infer<typeof insertFleetVehicleSchema>;
export type LoyaltyProgram = typeof loyaltyProgram.$inferSelect;
export type InsertLoyaltyProgram = z.infer<typeof insertLoyaltyProgramSchema>;
export type RideScheduling = typeof rideScheduling.$inferSelect;
export type InsertRideScheduling = z.infer<typeof insertRideSchedulingSchema>;
export type DriverShift = typeof driverShifts.$inferSelect;
export type InsertDriverShift = z.infer<typeof insertDriverShiftSchema>;
export type PassengerPreferences = typeof passengerPreferences.$inferSelect;
export type InsertPassengerPreferences = z.infer<typeof insertPassengerPreferencesSchema>;
