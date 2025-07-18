import { db } from "./db";
import { 
  users, drivers, rides, ratings, walletTransactions, notifications, 
  emergencyContacts, driverBadges, sosIncidents, driverDocuments, 
  backgroundCheckResults, driverVerificationSteps, trainingModules, 
  driverTrainingProgress, mpesaTransactions, pushTokens, chatSessions, chatMessages
} from "@shared/schema";
import type { 
  User, InsertUser, Driver, InsertDriver, Ride, InsertRide, Rating, InsertRating,
  WalletTransaction, InsertWalletTransaction, Notification, InsertNotification,
  EmergencyContact, InsertEmergencyContact, DriverBadge, InsertDriverBadge,
  SosIncident, InsertSosIncident, DriverDocument, InsertDriverDocument,
  BackgroundCheckResult, InsertBackgroundCheckResult, DriverVerificationStep, InsertDriverVerificationStep,
  TrainingModule, InsertTrainingModule, DriverTrainingProgress, InsertDriverTrainingProgress,
  MpesaTransaction, InsertMpesaTransaction, PushToken, InsertPushToken,
  ChatSession, InsertChatSession, ChatMessage, InsertChatMessage,
  RideWithDetails, DriverWithTraining
} from "@shared/schema";
import { eq, desc, and, or, sql } from "drizzle-orm";
import type { IStorage } from "./storage";

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  // Driver operations
  async createDriver(driver: InsertDriver): Promise<Driver> {
    const [newDriver] = await db.insert(drivers).values(driver).returning();
    return newDriver;
  }

  async getDriverByUserId(userId: number): Promise<Driver | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.userId, userId));
    return driver || undefined;
  }

  async updateDriver(userId: number, updates: Partial<Driver>): Promise<Driver | undefined> {
    const [driver] = await db.update(drivers).set(updates).where(eq(drivers.userId, userId)).returning();
    return driver || undefined;
  }

  async getOnlineDrivers(): Promise<(Driver & { user: User })[]> {
    const result = await db
      .select()
      .from(drivers)
      .innerJoin(users, eq(drivers.userId, users.id))
      .where(eq(users.isOnline, true));
    
    return result.map(row => ({
      ...row.drivers,
      user: row.users
    }));
  }

  // Ride operations
  async createRide(ride: InsertRide): Promise<Ride> {
    const [newRide] = await db.insert(rides).values(ride).returning();
    return newRide;
  }

  async getRide(id: number): Promise<RideWithDetails | undefined> {
    const result = await db
      .select()
      .from(rides)
      .leftJoin(users, eq(rides.passengerId, users.id))
      .leftJoin(drivers, eq(rides.driverId, drivers.id))
      .where(eq(rides.id, id));

    if (!result[0]) return undefined;

    const ride = result[0].rides;
    const passenger = result[0].users;
    const driver = result[0].drivers;

    return {
      ...ride,
      passenger,
      driver
    } as RideWithDetails;
  }

  async getRidesByPassenger(passengerId: number): Promise<RideWithDetails[]> {
    const result = await db
      .select()
      .from(rides)
      .leftJoin(users, eq(rides.passengerId, users.id))
      .leftJoin(drivers, eq(rides.driverId, drivers.id))
      .where(eq(rides.passengerId, passengerId))
      .orderBy(desc(rides.createdAt));

    return result.map(row => ({
      ...row.rides,
      passenger: row.users,
      driver: row.drivers
    })) as RideWithDetails[];
  }

  async getRidesByDriver(driverId: number): Promise<RideWithDetails[]> {
    const result = await db
      .select()
      .from(rides)
      .leftJoin(users, eq(rides.passengerId, users.id))
      .leftJoin(drivers, eq(rides.driverId, drivers.id))
      .where(eq(rides.driverId, driverId))
      .orderBy(desc(rides.createdAt));

    return result.map(row => ({
      ...row.rides,
      passenger: row.users,
      driver: row.drivers
    })) as RideWithDetails[];
  }

  async updateRide(id: number, updates: Partial<Ride>): Promise<Ride | undefined> {
    const [ride] = await db.update(rides).set(updates).where(eq(rides.id, id)).returning();
    return ride || undefined;
  }

  async getActiveRideByPassenger(passengerId: number): Promise<RideWithDetails | undefined> {
    const result = await db
      .select()
      .from(rides)
      .leftJoin(users, eq(rides.passengerId, users.id))
      .leftJoin(drivers, eq(rides.driverId, drivers.id))
      .where(
        and(
          eq(rides.passengerId, passengerId),
          or(
            eq(rides.status, "requested"),
            eq(rides.status, "accepted"),
            eq(rides.status, "in_progress")
          )
        )
      );

    if (!result[0]) return undefined;

    return {
      ...result[0].rides,
      passenger: result[0].users,
      driver: result[0].drivers
    } as RideWithDetails;
  }

  async getActiveRideByDriver(driverId: number): Promise<RideWithDetails | undefined> {
    const result = await db
      .select()
      .from(rides)
      .leftJoin(users, eq(rides.passengerId, users.id))
      .leftJoin(drivers, eq(rides.driverId, drivers.id))
      .where(
        and(
          eq(rides.driverId, driverId),
          or(
            eq(rides.status, "accepted"),
            eq(rides.status, "in_progress")
          )
        )
      );

    if (!result[0]) return undefined;

    return {
      ...result[0].rides,
      passenger: result[0].users,
      driver: result[0].drivers
    } as RideWithDetails;
  }

  // Rating operations
  async createRating(rating: InsertRating): Promise<Rating> {
    const [newRating] = await db.insert(ratings).values(rating).returning();
    return newRating;
  }

  async getRatingsByUser(userId: number): Promise<Rating[]> {
    return await db.select().from(ratings).where(eq(ratings.raterId, userId));
  }

  async getRecentRatingsForDriver(driverId: number): Promise<Rating[]> {
    return await db
      .select()
      .from(ratings)
      .where(eq(ratings.driverId, driverId))
      .orderBy(desc(ratings.createdAt))
      .limit(10);
  }

  // Wallet operations
  async getWalletBalance(userId: number): Promise<string> {
    const result = await db
      .select({ balance: sql<string>`COALESCE(SUM(CASE WHEN type = 'credit' THEN amount ELSE -amount END), 0)` })
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, userId));
    
    return result[0]?.balance || "0.00";
  }

  async addWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction> {
    const [newTransaction] = await db.insert(walletTransactions).values(transaction).returning();
    return newTransaction;
  }

  async getWalletTransactions(userId: number): Promise<WalletTransaction[]> {
    return await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, userId))
      .orderBy(desc(walletTransactions.createdAt));
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async getNotifications(userId: number): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(notificationId: number): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, notificationId));
  }

  // Emergency operations
  async createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact> {
    const [newContact] = await db.insert(emergencyContacts).values(contact).returning();
    return newContact;
  }

  async getEmergencyContacts(userId: number): Promise<EmergencyContact[]> {
    return await db.select().from(emergencyContacts).where(eq(emergencyContacts.userId, userId));
  }

  async createSOSIncident(incident: InsertSosIncident): Promise<SosIncident> {
    const [newIncident] = await db.insert(sosIncidents).values(incident).returning();
    return newIncident;
  }

  // Driver badge operations
  async createDriverBadge(badge: InsertDriverBadge): Promise<DriverBadge> {
    const [newBadge] = await db.insert(driverBadges).values(badge).returning();
    return newBadge;
  }

  async getDriverBadges(driverId: number): Promise<DriverBadge[]> {
    return await db.select().from(driverBadges).where(eq(driverBadges.driverId, driverId));
  }

  async checkAndAwardBadges(driverId: number): Promise<void> {
    // Implementation for badge awarding logic
  }

  // Driver verification operations
  async createDriverDocument(document: InsertDriverDocument): Promise<DriverDocument> {
    const [newDocument] = await db.insert(driverDocuments).values(document).returning();
    return newDocument;
  }

  async getDriverDocuments(driverId: number): Promise<DriverDocument[]> {
    return await db.select().from(driverDocuments).where(eq(driverDocuments.driverId, driverId));
  }

  async updateDriverDocument(id: number, updates: Partial<DriverDocument>): Promise<DriverDocument | undefined> {
    const [document] = await db.update(driverDocuments).set(updates).where(eq(driverDocuments.id, id)).returning();
    return document || undefined;
  }

  async deleteDriverDocument(id: number): Promise<void> {
    await db.delete(driverDocuments).where(eq(driverDocuments.id, id));
  }

  // Background check operations
  async createBackgroundCheckResult(check: InsertBackgroundCheckResult): Promise<BackgroundCheckResult> {
    const [newCheck] = await db.insert(backgroundCheckResults).values(check).returning();
    return newCheck;
  }

  async getBackgroundCheckResults(driverId: number): Promise<BackgroundCheckResult[]> {
    return await db.select().from(backgroundCheckResults).where(eq(backgroundCheckResults.driverId, driverId));
  }

  async updateBackgroundCheckResult(id: number, updates: Partial<BackgroundCheckResult>): Promise<BackgroundCheckResult | undefined> {
    const [check] = await db.update(backgroundCheckResults).set(updates).where(eq(backgroundCheckResults.id, id)).returning();
    return check || undefined;
  }

  // Verification workflow operations
  async createDriverVerificationStep(step: InsertDriverVerificationStep): Promise<DriverVerificationStep> {
    const [newStep] = await db.insert(driverVerificationSteps).values(step).returning();
    return newStep;
  }

  async getDriverVerificationSteps(driverId: number): Promise<DriverVerificationStep[]> {
    return await db.select().from(driverVerificationSteps).where(eq(driverVerificationSteps.driverId, driverId));
  }

  async updateDriverVerificationStep(id: number, updates: Partial<DriverVerificationStep>): Promise<DriverVerificationStep | undefined> {
    const [step] = await db.update(driverVerificationSteps).set(updates).where(eq(driverVerificationSteps.id, id)).returning();
    return step || undefined;
  }

  async initializeDriverVerificationWorkflow(driverId: number): Promise<void> {
    const steps = [
      { stepName: "document_upload", stepOrder: 1, requirements: "Upload required documents" },
      { stepName: "identity_check", stepOrder: 2, requirements: "Identity verification" },
      { stepName: "background_check", stepOrder: 3, requirements: "Background check" },
      { stepName: "interview", stepOrder: 4, requirements: "Video interview" },
      { stepName: "final_approval", stepOrder: 5, requirements: "Admin approval" }
    ];

    for (const stepData of steps) {
      await this.createDriverVerificationStep({
        driverId,
        ...stepData
      });
    }
  }

  // Driver verification status
  async updateDriverVerificationStatus(driverId: number, status: string, notes?: string): Promise<void> {
    const updates: Partial<Driver> = {
      verificationStatus: status,
      verificationNotes: notes,
      isVerified: status === "approved"
    };
    
    if (status === "approved") {
      updates.verificationCompletedAt = new Date();
    }

    await db.update(drivers).set(updates).where(eq(drivers.id, driverId));
  }

  async getDriverVerificationProgress(driverId: number): Promise<{
    driver: Driver;
    documents: DriverDocument[];
    verificationSteps: DriverVerificationStep[];
    backgroundChecks: BackgroundCheckResult[];
  } | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, driverId));
    if (!driver) return undefined;

    const documents = await this.getDriverDocuments(driverId);
    const verificationSteps = await this.getDriverVerificationSteps(driverId);
    const backgroundChecks = await this.getBackgroundCheckResults(driverId);

    return {
      driver,
      documents,
      verificationSteps,
      backgroundChecks
    };
  }

  async getPendingDriverVerifications(): Promise<Driver[]> {
    return await db
      .select()
      .from(drivers)
      .where(
        or(
          eq(drivers.verificationStatus, "pending"),
          eq(drivers.verificationStatus, "in_review")
        )
      );
  }

  // Training module operations
  async createTrainingModule(module: InsertTrainingModule): Promise<TrainingModule> {
    const [newModule] = await db.insert(trainingModules).values(module).returning();
    return newModule;
  }

  async getTrainingModules(): Promise<TrainingModule[]> {
    return await db.select().from(trainingModules).orderBy(trainingModules.createdAt);
  }

  async updateTrainingModule(id: number, updates: Partial<TrainingModule>): Promise<TrainingModule | undefined> {
    const [module] = await db.update(trainingModules).set(updates).where(eq(trainingModules.id, id)).returning();
    return module || undefined;
  }

  // Driver training progress operations
  async createDriverTrainingProgress(progress: InsertDriverTrainingProgress): Promise<DriverTrainingProgress> {
    const [newProgress] = await db.insert(driverTrainingProgress).values(progress).returning();
    return newProgress;
  }

  async getDriverTrainingProgress(driverId: number): Promise<DriverTrainingProgress[]> {
    return await db.select().from(driverTrainingProgress).where(eq(driverTrainingProgress.driverId, driverId));
  }

  async updateDriverTrainingProgress(id: number, updates: Partial<DriverTrainingProgress>): Promise<DriverTrainingProgress | undefined> {
    const [progress] = await db.update(driverTrainingProgress).set(updates).where(eq(driverTrainingProgress.id, id)).returning();
    return progress || undefined;
  }

  async getDriverWithTraining(driverId: number): Promise<DriverWithTraining | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, driverId));
    if (!driver) return undefined;

    const progress = await this.getDriverTrainingProgress(driverId);
    const modules = await this.getTrainingModules();

    return {
      ...driver,
      trainingProgress: progress,
      trainingModules: modules
    } as DriverWithTraining;
  }

  async checkDriverTrainingCompletion(driverId: number): Promise<boolean> {
    const modules = await this.getTrainingModules();
    const progress = await this.getDriverTrainingProgress(driverId);
    
    const requiredModules = modules.filter(m => m.isRequired);
    const completedRequired = progress.filter(p => 
      requiredModules.some(m => m.id === p.moduleId) && p.isCompleted
    );

    return completedRequired.length >= requiredModules.length;
  }

  // M-Pesa transaction operations
  async createMpesaTransaction(transaction: InsertMpesaTransaction): Promise<MpesaTransaction> {
    const [newTransaction] = await db.insert(mpesaTransactions).values(transaction).returning();
    return newTransaction;
  }

  async getMpesaTransactionByCheckoutId(checkoutRequestId: string): Promise<MpesaTransaction | undefined> {
    const [transaction] = await db.select().from(mpesaTransactions).where(eq(mpesaTransactions.checkoutRequestId, checkoutRequestId));
    return transaction || undefined;
  }

  async updateMpesaTransaction(checkoutRequestId: string, updates: Partial<MpesaTransaction>): Promise<void> {
    await db.update(mpesaTransactions).set(updates).where(eq(mpesaTransactions.checkoutRequestId, checkoutRequestId));
  }

  async getMpesaTransactions(userId: number): Promise<MpesaTransaction[]> {
    return await db.select().from(mpesaTransactions).where(eq(mpesaTransactions.userId, userId));
  }

  // Push notification operations
  async createPushToken(token: InsertPushToken): Promise<PushToken> {
    const [newToken] = await db.insert(pushTokens).values(token).returning();
    return newToken;
  }

  async getActivePushTokens(userId: number): Promise<PushToken[]> {
    return await db.select().from(pushTokens).where(
      and(
        eq(pushTokens.userId, userId),
        eq(pushTokens.isActive, true)
      )
    );
  }

  async deactivatePushTokens(userId: number, platform: string): Promise<void> {
    await db.update(pushTokens).set({ isActive: false }).where(
      and(
        eq(pushTokens.userId, userId),
        eq(pushTokens.platform, platform)
      )
    );
  }

  async deactivatePushToken(tokenId: number): Promise<void> {
    await db.update(pushTokens).set({ isActive: false }).where(eq(pushTokens.id, tokenId));
  }

  // Chat operations
  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const [newSession] = await db.insert(chatSessions).values(session).returning();
    return newSession;
  }

  async getChatSession(sessionId: number): Promise<ChatSession | undefined> {
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, sessionId));
    return session || undefined;
  }

  async getChatSessions(userId: number): Promise<ChatSession[]> {
    return await db.select().from(chatSessions).where(eq(chatSessions.userId, userId));
  }

  async updateChatSession(id: number, updates: Partial<ChatSession>): Promise<ChatSession | undefined> {
    const [session] = await db.update(chatSessions).set(updates).where(eq(chatSessions.id, id)).returning();
    return session || undefined;
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db.insert(chatMessages).values(message).returning();
    return newMessage;
  }

  async getChatMessages(sessionId: number): Promise<ChatMessage[]> {
    return await db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId));
  }

  // Active ride helpers
  async getActiveRideForPassenger(passengerId: number): Promise<RideWithDetails | undefined> {
    return this.getActiveRideByPassenger(passengerId);
  }

  async getActiveRideForDriver(driverId: number): Promise<RideWithDetails | undefined> {
    return this.getActiveRideByDriver(driverId);
  }

  // Driver rating penalty system
  async checkDriverRatingPenalty(driverId: number): Promise<boolean> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, driverId));
    if (!driver) return false;

    const [user] = await db.select().from(users).where(eq(users.id, driver.userId));
    if (!user) return false;

    const rating = parseFloat(user.rating);
    return rating < 3.0 && user.totalRatings >= 10;
  }

  async suspendDriverForLowRating(driverId: number): Promise<void> {
    await db.update(drivers).set({
      verificationStatus: "suspended",
      verificationNotes: "Suspended due to low rating"
    }).where(eq(drivers.id, driverId));
  }

  // Background check operations
  async createBackgroundCheck(check: InsertBackgroundCheckResult): Promise<BackgroundCheckResult> {
    const [newCheck] = await db.insert(backgroundCheckResults).values(check).returning();
    return newCheck;
  }

  async getBackgroundChecks(driverId: number): Promise<BackgroundCheckResult[]> {
    return await db.select().from(backgroundCheckResults)
      .where(eq(backgroundCheckResults.driverId, driverId))
      .orderBy(desc(backgroundCheckResults.requestedAt));
  }

  async updateBackgroundCheck(id: number, updates: Partial<BackgroundCheckResult>): Promise<BackgroundCheckResult | undefined> {
    const [check] = await db.update(backgroundCheckResults).set(updates).where(eq(backgroundCheckResults.id, id)).returning();
    return check || undefined;
  }

  // Driver verification step operations
  async getDriverVerificationSteps(driverId: number): Promise<DriverVerificationStep[]> {
    return await db.select().from(driverVerificationSteps)
      .where(eq(driverVerificationSteps.driverId, driverId))
      .orderBy(driverVerificationSteps.stepOrder);
  }

  async updateVerificationStep(driverId: number, stepName: string, updates: Partial<DriverVerificationStep>): Promise<void> {
    await db.update(driverVerificationSteps).set(updates).where(
      and(
        eq(driverVerificationSteps.driverId, driverId),
        eq(driverVerificationSteps.stepName, stepName)
      )
    );
  }

  async initializeVerificationWorkflow(driverId: number): Promise<void> {
    const verificationSteps = [
      {
        driverId,
        stepName: "document_upload",
        stepOrder: 1,
        requirements: "Upload required documents (ID, License, Vehicle Registration, Insurance, PrDP)",
        stepStatus: "pending" as const
      },
      {
        driverId,
        stepName: "identity_check",
        stepOrder: 2,
        requirements: "Verify identity against official records",
        stepStatus: "pending" as const
      },
      {
        driverId,
        stepName: "background_check",
        stepOrder: 3,
        requirements: "Complete criminal and driving record checks",
        stepStatus: "pending" as const
      },
      {
        driverId,
        stepName: "vehicle_inspection",
        stepOrder: 4,
        requirements: "Vehicle inspection and safety check",
        stepStatus: "pending" as const
      },
      {
        driverId,
        stepName: "training_completion",
        stepOrder: 5,
        requirements: "Complete driver training modules",
        stepStatus: "pending" as const
      }
    ];

    await db.insert(driverVerificationSteps).values(verificationSteps);
  }

  // Admin verification operations
  async getPendingVerifications(): Promise<(Driver & { user: User })[]> {
    const result = await db
      .select()
      .from(drivers)
      .innerJoin(users, eq(drivers.userId, users.id))
      .where(or(
        eq(drivers.verificationStatus, "pending"),
        eq(drivers.verificationStatus, "in_review")
      ));
    
    return result.map(row => ({
      ...row.drivers,
      user: row.users
    }));
  }

  async getUserByDriverId(driverId: number): Promise<User | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, driverId));
    if (!driver) return undefined;
    
    const [user] = await db.select().from(users).where(eq(users.id, driver.userId));
    return user || undefined;
  }

  async getDriver(driverId: number): Promise<Driver | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, driverId));
    return driver || undefined;
  }

  // Document operations with database
  async createDriverDocument(document: InsertDriverDocument): Promise<DriverDocument> {
    const [newDocument] = await db.insert(driverDocuments).values(document).returning();
    return newDocument;
  }

  async getDriverDocuments(driverId: number): Promise<DriverDocument[]> {
    return await db.select().from(driverDocuments)
      .where(eq(driverDocuments.driverId, driverId))
      .orderBy(desc(driverDocuments.uploadedAt));
  }

  async updateDriverDocument(id: number, updates: Partial<DriverDocument>): Promise<DriverDocument | undefined> {
    const [document] = await db.update(driverDocuments).set(updates).where(eq(driverDocuments.id, id)).returning();
    return document || undefined;
  }

  async deleteDriverDocument(id: number): Promise<void> {
    await db.delete(driverDocuments).where(eq(driverDocuments.id, id));
  }

  // Background check results (legacy compatibility)
  async createBackgroundCheckResult(check: InsertBackgroundCheckResult): Promise<BackgroundCheckResult> {
    return this.createBackgroundCheck(check);
  }

  async getBackgroundCheckResults(driverId: number): Promise<BackgroundCheckResult[]> {
    return this.getBackgroundChecks(driverId);
  }

  async updateBackgroundCheckResult(id: number, updates: Partial<BackgroundCheckResult>): Promise<BackgroundCheckResult | undefined> {
    return this.updateBackgroundCheck(id, updates);
  }

  // Verification workflow operations
  async createDriverVerificationStep(step: InsertDriverVerificationStep): Promise<DriverVerificationStep> {
    const [newStep] = await db.insert(driverVerificationSteps).values(step).returning();
    return newStep;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getAllDrivers(): Promise<Driver[]> {
    return await db.select().from(drivers);
  }

  async getChatMessagesBetween(userId1: number, userId2: number): Promise<ChatMessage[]> {
    return await db.select().from(chatMessages).where(
      or(
        and(eq(chatMessages.senderId, userId1), eq(chatMessages.receiverId, userId2)),
        and(eq(chatMessages.senderId, userId2), eq(chatMessages.receiverId, userId1))
      )
    ).orderBy(chatMessages.sentAt);
  }

  async markChatMessagesAsRead(sessionId: number, userId: number): Promise<void> {
    await db.update(chatMessages).set({ 
      isRead: true, 
      readAt: new Date() 
    }).where(
      and(
        eq(chatMessages.sessionId, sessionId),
        eq(chatMessages.receiverId, userId)
      )
    );
  }

  // Female-only ride support
  async getFemaleDrivers(): Promise<any[]> {
    try {
      const result = await db
        .select()
        .from(drivers)
        .innerJoin(users, eq(drivers.userId, users.id))
        .where(
          and(
            eq(users.gender, 'female'),
            eq(drivers.femaleOnlyRides, true)
          )
        );

      return result.map(row => ({
        ...row.drivers,
        user: {
          name: row.users.name || '',
          rating: row.users.rating || '4.8',
          totalRatings: row.users.totalRatings || 127,
          phone: row.users.phone || ''
        },
        currentLocation: row.drivers.currentLocation || { lat: -25.7479, lng: 28.2293 },
        distance: Math.floor(Math.random() * 10) + 1,
        estimatedArrival: Math.floor(Math.random() * 15) + 3
      }));
    } catch (error) {
      console.error('Database error in getFemaleDrivers:', error);
      // Return empty array if no female drivers available or database error
      return [];
    }
  }

  // Stub methods for interface compatibility
  async checkDriverRatingPenalty(driverId: number): Promise<boolean> {
    return false;
  }

  async suspendDriverForLowRating(driverId: number): Promise<void> {
    // Implementation for database storage can be added later
  }
}