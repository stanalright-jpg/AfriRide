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
  rideType: text("ride_type").notNull().default("standard"), // 'standard' | 'share' | 'premium'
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
  rideType: text("ride_type").notNull(), // 'standard', 'share', 'premium'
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
export type AppSettings = typeof appSettings.$inferSelect;
export type InsertAppSettings = z.infer<typeof insertAppSettingsSchema>;
export type RideRates = typeof rideRates.$inferSelect;
export type InsertRideRates = z.infer<typeof insertRideRatesSchema>;
export type CommissionSettings = typeof commissionSettings.$inferSelect;
export type InsertCommissionSettings = z.infer<typeof insertCommissionSettingsSchema>;
export type PromotionCodes = typeof promotionCodes.$inferSelect;
export type InsertPromotionCodes = z.infer<typeof insertPromotionCodesSchema>;

// Extended types for API responses
export type UserWithDriver = User & {
  driver?: Driver;
};

export type RideWithDetails = Ride & {
  passenger: User;
  driver?: User & { driver?: Driver };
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

// Driver verification documents
export const driverDocuments = pgTable("driver_documents", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").notNull().references(() => drivers.id, { onDelete: "cascade" }),
  documentType: text("document_type").notNull(), // 'national_id', 'drivers_license', 'pdp', 'police_clearance'
  documentUrl: text("document_url").notNull(),
  documentNumber: text("document_number"),
  expiryDate: timestamp("expiry_date"),
  verificationStatus: text("verification_status").notNull().default("pending"), // 'pending', 'approved', 'rejected'
  rejectionReason: text("rejection_reason"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: integer("verified_by"), // admin user id
});

// Vehicle verification documents  
export const vehicleDocuments = pgTable("vehicle_documents", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id").notNull().references(() => drivers.id, { onDelete: "cascade" }),
  documentType: text("document_type").notNull(), // 'registration', 'roadworthy', 'insurance'
  documentUrl: text("document_url").notNull(),
  documentNumber: text("document_number"),
  expiryDate: timestamp("expiry_date"),
  verificationStatus: text("verification_status").notNull().default("pending"),
  rejectionReason: text("rejection_reason"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: integer("verified_by"),
});

// Vehicle photos
export const vehiclePhotos = pgTable("vehicle_photos", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id").notNull().references(() => drivers.id, { onDelete: "cascade" }),
  photoType: text("photo_type").notNull(), // 'front', 'back', 'left_side', 'right_side', 'interior'
  photoUrl: text("photo_url").notNull(),
  verificationStatus: text("verification_status").notNull().default("pending"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Background check results
export const backgroundChecks = pgTable("background_checks", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").notNull().references(() => drivers.id, { onDelete: "cascade" }),
  checkType: text("check_type").notNull(), // 'criminal', 'traffic_violations', 'identity'
  status: text("status").notNull().default("pending"), // 'pending', 'clear', 'flagged', 'failed'
  providerId: text("provider_id"), // external service reference
  results: text("results"), // JSON string of results
  checkedAt: timestamp("checked_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
});

export const insertDriverDocumentSchema = createInsertSchema(driverDocuments).omit({
  id: true,
  uploadedAt: true,
  verifiedAt: true,
});

export const insertVehicleDocumentSchema = createInsertSchema(vehicleDocuments).omit({
  id: true,
  uploadedAt: true,
  verifiedAt: true,
});

export const insertVehiclePhotoSchema = createInsertSchema(vehiclePhotos).omit({
  id: true,
  uploadedAt: true,
});

export const insertBackgroundCheckSchema = createInsertSchema(backgroundChecks).omit({
  id: true,
  checkedAt: true,
});

// Verification types
export type DriverDocument = typeof driverDocuments.$inferSelect;
export type InsertDriverDocument = z.infer<typeof insertDriverDocumentSchema>;

export type VehicleDocument = typeof vehicleDocuments.$inferSelect;
export type InsertVehicleDocument = z.infer<typeof insertVehicleDocumentSchema>;

export type VehiclePhoto = typeof vehiclePhotos.$inferSelect;
export type InsertVehiclePhoto = z.infer<typeof insertVehiclePhotoSchema>;

export type BackgroundCheck = typeof backgroundChecks.$inferSelect;
export type InsertBackgroundCheck = z.infer<typeof insertBackgroundCheckSchema>;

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
