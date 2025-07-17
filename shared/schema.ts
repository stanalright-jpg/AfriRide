import { pgTable, text, serial, integer, boolean, timestamp, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull().unique(),
  password: text("password").notNull(),
  userType: text("user_type").notNull(), // 'passenger' | 'driver'
  isOnline: boolean("is_online").default(false),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalRatings: integer("total_ratings").default(0),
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

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Driver = typeof drivers.$inferSelect;
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type Ride = typeof rides.$inferSelect;
export type InsertRide = z.infer<typeof insertRideSchema>;
export type Rating = typeof ratings.$inferSelect;
export type InsertRating = z.infer<typeof insertRatingSchema>;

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

export const insertSosIncidentSchema = createInsertSchema(sosIncidents, {
  status: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
});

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
