import { 
  users, drivers, rides, ratings, walletTransactions, notifications, 
  emergencyContacts, driverBadges, sosIncidents, driverDocuments, driverVerificationSteps, backgroundCheckResults,
  trainingModules, driverTrainingProgress, mpesaTransactions, pushTokens, chatSessions, chatMessages,
  groceryStores, groceryCategories, groceryProducts, groceryOrders, groceryShoppers, groceryOrderSubstitutions,
  type User, type InsertUser, type Driver, type InsertDriver, type Ride, type InsertRide, 
  type Rating, type InsertRating, type UserWithDriver, type RideWithDetails,
  type WalletTransaction, type InsertWalletTransaction, type Notification, type InsertNotification,
  type EmergencyContact, type InsertEmergencyContact, type DriverBadge, type InsertDriverBadge,
  type SosIncident, type InsertSosIncident, type DriverDocument, type InsertDriverDocument,
  type DriverVerificationStep, type InsertDriverVerificationStep, type BackgroundCheckResult, type InsertBackgroundCheckResult,
  type TrainingModule, type InsertTrainingModule,
  type DriverTrainingProgress, type InsertDriverTrainingProgress, type MpesaTransaction, type InsertMpesaTransaction,
  type PushToken, type InsertPushToken, type ChatSession, type InsertChatSession,
  type ChatMessage, type InsertChatMessage, type DriverWithTraining,
  type GroceryStore, type InsertGroceryStore, type GroceryCategory, type InsertGroceryCategory,
  type GroceryProduct, type InsertGroceryProduct, type GroceryOrder, type InsertGroceryOrder,
  type GroceryShopper, type InsertGroceryShopper, type GroceryOrderSubstitution, type InsertGroceryOrderSubstitution
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;
  
  // Driver operations
  createDriver(driver: InsertDriver): Promise<Driver>;
  getDriverByUserId(userId: number): Promise<Driver | undefined>;
  updateDriver(userId: number, updates: Partial<Driver>): Promise<Driver | undefined>;
  getOnlineDrivers(): Promise<(Driver & { user: User })[]>;
  
  // Ride operations
  createRide(ride: InsertRide): Promise<Ride>;
  getRide(id: number): Promise<RideWithDetails | undefined>;
  getRidesByPassenger(passengerId: number): Promise<RideWithDetails[]>;
  getRidesByDriver(driverId: number): Promise<RideWithDetails[]>;
  updateRide(id: number, updates: Partial<Ride>): Promise<Ride | undefined>;
  getActiveRideByPassenger(passengerId: number): Promise<RideWithDetails | undefined>;
  getActiveRideByDriver(driverId: number): Promise<RideWithDetails | undefined>;
  
  // Rating operations
  createRating(rating: InsertRating): Promise<Rating>;
  getRatingsByUser(userId: number): Promise<Rating[]>;
  getRecentRatingsForDriver(driverId: number): Promise<Rating[]>;
  
  // Wallet operations
  getWalletBalance(userId: number): Promise<string>;
  addWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction>;
  getWalletTransactions(userId: number): Promise<WalletTransaction[]>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: number): Promise<Notification[]>;
  markNotificationAsRead(notificationId: number): Promise<void>;
  
  // Emergency operations
  createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact>;
  getEmergencyContacts(userId: number): Promise<EmergencyContact[]>;
  createSOSIncident(incident: InsertSosIncident): Promise<SosIncident>;
  
  // Driver badge operations
  createDriverBadge(badge: InsertDriverBadge): Promise<DriverBadge>;
  getDriverBadges(driverId: number): Promise<DriverBadge[]>;
  checkAndAwardBadges(driverId: number): Promise<void>;
  
  // Driver verification operations
  createDriverDocument(document: InsertDriverDocument): Promise<DriverDocument>;
  getDriverDocuments(driverId: number): Promise<DriverDocument[]>;
  updateDriverDocument(id: number, updates: Partial<DriverDocument>): Promise<DriverDocument | undefined>;
  deleteDriverDocument(id: number): Promise<void>;
  
  // Background check operations
  createBackgroundCheckResult(check: InsertBackgroundCheckResult): Promise<BackgroundCheckResult>;
  getBackgroundCheckResults(driverId: number): Promise<BackgroundCheckResult[]>;
  updateBackgroundCheckResult(id: number, updates: Partial<BackgroundCheckResult>): Promise<BackgroundCheckResult | undefined>;
  
  // Verification workflow operations
  createDriverVerificationStep(step: InsertDriverVerificationStep): Promise<DriverVerificationStep>;
  getDriverVerificationSteps(driverId: number): Promise<DriverVerificationStep[]>;
  updateDriverVerificationStep(id: number, updates: Partial<DriverVerificationStep>): Promise<DriverVerificationStep | undefined>;
  initializeDriverVerificationWorkflow(driverId: number): Promise<void>;
  
  // Driver verification status
  updateDriverVerificationStatus(driverId: number, status: string, notes?: string): Promise<void>;
  getDriverVerificationProgress(driverId: number): Promise<{
    driver: Driver;
    documents: DriverDocument[];
    verificationSteps: DriverVerificationStep[];
    backgroundChecks: BackgroundCheckResult[];
  } | undefined>;
  getPendingDriverVerifications(): Promise<Driver[]>;
  
  // Training module operations
  createTrainingModule(module: InsertTrainingModule): Promise<TrainingModule>;
  getTrainingModules(): Promise<TrainingModule[]>;
  updateTrainingModule(id: number, updates: Partial<TrainingModule>): Promise<TrainingModule | undefined>;
  
  // Driver training progress operations
  createDriverTrainingProgress(progress: InsertDriverTrainingProgress): Promise<DriverTrainingProgress>;
  getDriverTrainingProgress(driverId: number): Promise<DriverTrainingProgress[]>;
  updateDriverTrainingProgress(id: number, updates: Partial<DriverTrainingProgress>): Promise<DriverTrainingProgress | undefined>;
  getDriverWithTraining(driverId: number): Promise<DriverWithTraining | undefined>;
  checkDriverTrainingCompletion(driverId: number): Promise<boolean>;
  
  // M-Pesa transaction operations
  createMpesaTransaction(transaction: InsertMpesaTransaction): Promise<MpesaTransaction>;
  getMpesaTransactionByCheckoutId(checkoutRequestId: string): Promise<MpesaTransaction | undefined>;
  updateMpesaTransaction(checkoutRequestId: string, updates: Partial<MpesaTransaction>): Promise<void>;
  getMpesaTransactions(userId: number): Promise<MpesaTransaction[]>;
  
  // Push notification operations
  createPushToken(token: InsertPushToken): Promise<PushToken>;
  getActivePushTokens(userId: number): Promise<PushToken[]>;
  deactivatePushTokens(userId: number, platform: string): Promise<void>;
  deactivatePushToken(tokenId: number): Promise<void>;
  
  // Chat operations
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  getChatSession(sessionId: number): Promise<ChatSession | undefined>;
  getChatSessions(userId: number): Promise<ChatSession[]>;
  updateChatSession(id: number, updates: Partial<ChatSession>): Promise<ChatSession | undefined>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessages(sessionId: number): Promise<ChatMessage[]>;
  
  // Active ride helpers
  getActiveRideForPassenger(passengerId: number): Promise<RideWithDetails | undefined>;
  getActiveRideForDriver(driverId: number): Promise<RideWithDetails | undefined>;
  
  // Driver rating penalty system
  checkDriverRatingPenalty(driverId: number): Promise<boolean>;
  suspendDriverForLowRating(driverId: number): Promise<void>;
  
  // Scholar ride operations (temporarily stubbed for mem storage)
  getScholarRideGroups(): Promise<any[]>;
  joinScholarRideGroup(studentId: number, groupId: number, pickupPointIndex: number): Promise<any>;
  
  // Subscription operations (temporarily stubbed for mem storage)
  getSubscriptionPackages(): Promise<any[]>;
  createUserSubscription(subscription: any): Promise<any>;
  getUserSubscriptions(userId: number): Promise<any[]>;
  getActiveUserSubscriptions(userId: number): Promise<any[]>;
  
  // Wallet operations
  getUserWalletBalance(userId: number): Promise<number>;
  updateUserWallet(userId: number, amount: number): Promise<void>;
  getUserById(userId: number): Promise<User | undefined>;

  // Grocery store operations
  createGroceryStore(store: InsertGroceryStore): Promise<GroceryStore>;
  getGroceryStores(): Promise<GroceryStore[]>;
  getGroceryStore(id: number): Promise<GroceryStore | undefined>;
  updateGroceryStore(id: number, updates: Partial<GroceryStore>): Promise<GroceryStore | undefined>;
  
  // Grocery category operations
  createGroceryCategory(category: InsertGroceryCategory): Promise<GroceryCategory>;
  getGroceryCategories(): Promise<GroceryCategory[]>;
  getGroceryCategoriesByStore(storeId: number): Promise<GroceryCategory[]>;
  
  // Grocery product operations
  createGroceryProduct(product: InsertGroceryProduct): Promise<GroceryProduct>;
  getGroceryProducts(storeId: number): Promise<GroceryProduct[]>;
  getGroceryProductsByCategory(categoryId: number): Promise<GroceryProduct[]>;
  getGroceryProduct(id: number): Promise<GroceryProduct | undefined>;
  updateGroceryProduct(id: number, updates: Partial<GroceryProduct>): Promise<GroceryProduct | undefined>;
  searchGroceryProducts(storeId: number, query: string): Promise<GroceryProduct[]>;
  
  // Grocery order operations
  createGroceryOrder(order: InsertGroceryOrder): Promise<GroceryOrder>;
  getGroceryOrder(id: number): Promise<GroceryOrder | undefined>;
  getGroceryOrdersByCustomer(customerId: number): Promise<GroceryOrder[]>;
  getGroceryOrdersByShopper(shopperId: number): Promise<GroceryOrder[]>;
  getGroceryOrdersByDriver(driverId: number): Promise<GroceryOrder[]>;
  updateGroceryOrder(id: number, updates: Partial<GroceryOrder>): Promise<GroceryOrder | undefined>;
  getActiveGroceryOrdersByShopper(shopperId: number): Promise<GroceryOrder[]>;
  
  // Grocery shopper operations
  createGroceryShopper(shopper: InsertGroceryShopper): Promise<GroceryShopper>;
  getGroceryShopper(userId: number): Promise<GroceryShopper | undefined>;
  updateGroceryShopper(userId: number, updates: Partial<GroceryShopper>): Promise<GroceryShopper | undefined>;
  getOnlineGroceryShoppers(): Promise<GroceryShopper[]>;
  
  // Grocery order substitution operations
  createGroceryOrderSubstitution(substitution: InsertGroceryOrderSubstitution): Promise<GroceryOrderSubstitution>;
  getGroceryOrderSubstitutions(orderId: number): Promise<GroceryOrderSubstitution[]>;
  updateGroceryOrderSubstitution(id: number, updates: Partial<GroceryOrderSubstitution>): Promise<GroceryOrderSubstitution | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private drivers: Map<number, Driver>;
  private rides: Map<number, Ride>;
  private ratings: Map<number, Rating>;
  private walletTransactions: Map<number, WalletTransaction>;
  private notifications: Map<number, Notification>;
  private emergencyContacts: Map<number, EmergencyContact>;
  private driverBadges: Map<number, DriverBadge>;
  private sosIncidents: Map<number, SosIncident>;
  private driverDocuments: Map<number, DriverDocument>;
  private backgroundChecks: Map<number, BackgroundCheck>;
  private verificationSteps: Map<number, VerificationStep>;
  private trainingModules: Map<number, TrainingModule>;
  private driverTrainingProgress: Map<number, DriverTrainingProgress>;
  private mpesaTransactions: Map<number, MpesaTransaction>;
  private pushTokens: Map<number, PushToken>;
  private chatSessions: Map<number, ChatSession>;
  private chatMessages: Map<number, ChatMessage>;
  private currentUserId: number;
  private currentDriverId: number;
  private currentRideId: number;
  private currentRatingId: number;
  private currentTransactionId: number;
  private currentNotificationId: number;
  private currentContactId: number;
  private currentBadgeId: number;
  private currentSOSId: number;
  private currentDocumentId: number;
  private currentBackgroundCheckId: number;
  private currentVerificationStepId: number;
  private currentTrainingModuleId: number;
  private currentTrainingProgressId: number;
  private currentMpesaTransactionId: number;
  private currentPushTokenId: number;
  private currentChatSessionId: number;
  private currentChatMessageId: number;
  private currentQualityRatingId: number;

  constructor() {
    this.users = new Map();
    this.drivers = new Map();
    this.rides = new Map();
    this.ratings = new Map();
    this.walletTransactions = new Map();
    this.notifications = new Map();
    this.emergencyContacts = new Map();
    this.driverBadges = new Map();
    this.sosIncidents = new Map();
    this.driverDocuments = new Map();
    this.driverVerificationSteps = new Map();
    this.backgroundCheckResults = new Map();
    this.trainingModules = new Map();
    this.driverTrainingProgress = new Map();
    this.mpesaTransactions = new Map();
    this.pushTokens = new Map();
    this.chatSessions = new Map();
    this.chatMessages = new Map();
    this.currentUserId = 1;
    this.currentDriverId = 1;
    this.currentRideId = 1;
    this.currentRatingId = 1;
    this.currentTransactionId = 1;
    this.currentNotificationId = 1;
    this.currentContactId = 1;
    this.currentBadgeId = 1;
    this.currentSOSId = 1;
    this.currentDocumentId = 1;
    this.currentBackgroundCheckId = 1;
    this.currentVerificationStepId = 1;
    this.currentTrainingModuleId = 1;
    this.currentTrainingProgressId = 1;
    this.currentMpesaTransactionId = 1;
    this.currentPushTokenId = 1;
    this.currentChatSessionId = 1;
    this.currentChatMessageId = 1;
    this.currentQualityRatingId = 1;
    
    // Seed initial data
    this.seedData();
    this.seedTrainingModules();
  }

  private seedData() {
    // Create superadmin user "stanalride"
    const superAdminUser: User = {
      id: 1,
      name: "Stanley Admin (stanalride)",
      email: "stanalride@afriride.com",
      phone: "+27000000000",
      password: "stanalride2025", // In real app, this would be hashed
      userType: "superadmin",
      isOnline: true,
      rating: "5.00",
      totalRatings: 0,
      isSuperAdmin: true,
      createdAt: new Date(),
    };
    this.users.set(1, superAdminUser);

    // Create test passenger
    const passenger: User = {
      id: 2,
      name: "Nomsa Mthembu",
      email: "nomsa@example.com",
      phone: "+27831234567",
      password: "password123",
      userType: "passenger",
      gender: "female",
      isOnline: false,
      rating: "4.9",
      totalRatings: 50,
      isSuperAdmin: false,
      createdAt: new Date(),
    };
    this.users.set(2, passenger);

    // Create test driver (male)
    const driverUser: User = {
      id: 3,
      name: "Thabo Mokoena",
      email: "thabo@example.com",
      phone: "+27827654321",
      password: "password123",
      userType: "driver",
      gender: "male",
      isOnline: true,
      rating: "4.8",
      totalRatings: 200,
      isSuperAdmin: false,
      createdAt: new Date(),
    };
    this.users.set(3, driverUser);

    // Create female driver for ladies-only rides
    const femaleDriverUser: User = {
      id: 4,
      name: "Zanele Dlamini",
      email: "zanele@example.com",
      phone: "+27823456789",
      password: "password123",
      userType: "driver",
      gender: "female",
      isOnline: true,
      rating: "4.9",
      totalRatings: 150,
      isSuperAdmin: false,
      createdAt: new Date(),
    };
    this.users.set(4, femaleDriverUser);

    const driverProfile: Driver = {
      id: 1,
      userId: 3,
      vehicleRegistration: "GP 123 ABC",
      vehicleModel: "Toyota Corolla",
      vehicleColor: "Silver",
      licenseNumber: "DL123456",
      isVerified: true,
      currentLocation: { lat: -25.7479, lng: 28.2293 }, // Pretoria
      totalEarnings: "12500.00",
      totalTrips: 85,
    };
    this.drivers.set(1, driverProfile);

    // Female driver profile
    const femaleDriverProfile: Driver = {
      id: 2,
      userId: 4,
      vehicleRegistration: "GP 456 DEF",
      vehicleModel: "Honda Civic",
      vehicleColor: "White",
      licenseNumber: "DL789012",
      isVerified: true,
      currentLocation: { lat: -25.7461, lng: 28.1881 }, // Pretoria
      totalEarnings: "9800.00",
      totalTrips: 62,
    };
    this.drivers.set(2, femaleDriverProfile);

    this.currentUserId = 5;
    this.currentDriverId = 3;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.phone === phone);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      ...insertUser,
      id: this.currentUserId++,
      isOnline: false,
      rating: "0.00",
      totalRatings: 0,
      isSuperAdmin: false,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async createDriver(insertDriver: InsertDriver): Promise<Driver> {
    const driver: Driver = {
      ...insertDriver,
      id: this.currentDriverId++,
      vehicleColor: insertDriver.vehicleColor || null,
      licenseNumber: insertDriver.licenseNumber || null,
      isVerified: false,
      currentLocation: null,
      totalEarnings: "0.00",
      totalTrips: 0,
    };
    this.drivers.set(driver.id, driver);
    return driver;
  }

  async getDriverByUserId(userId: number): Promise<Driver | undefined> {
    return Array.from(this.drivers.values()).find(driver => driver.userId === userId);
  }

  async updateDriver(userId: number, updates: Partial<Driver>): Promise<Driver | undefined> {
    const driver = Array.from(this.drivers.values()).find(d => d.userId === userId);
    if (!driver) return undefined;
    
    const updatedDriver = { ...driver, ...updates };
    this.drivers.set(driver.id, updatedDriver);
    return updatedDriver;
  }

  async getOnlineDrivers(): Promise<(Driver & { user: User })[]> {
    const onlineUsers = Array.from(this.users.values()).filter(user => 
      user.userType === "driver" && user.isOnline
    );
    
    const driversWithUsers: (Driver & { user: User })[] = [];
    for (const user of onlineUsers) {
      const driver = await this.getDriverByUserId(user.id);
      if (driver) {
        driversWithUsers.push({ ...driver, user });
      }
    }
    return driversWithUsers;
  }

  async getAvailableFemaleDrivers(): Promise<(Driver & { user: User })[]> {
    const onlineUsers = Array.from(this.users.values()).filter(user => 
      user.userType === "driver" && user.isOnline && user.gender === "female"
    );
    
    const driversWithUsers: (Driver & { user: User })[] = [];
    for (const user of onlineUsers) {
      const driver = await this.getDriverByUserId(user.id);
      if (driver) {
        driversWithUsers.push({ ...driver, user });
      }
    }
    return driversWithUsers;
  }

  async createRide(insertRide: InsertRide): Promise<Ride> {
    // For ladies-only rides, validate that the passenger is female
    if (insertRide.rideType === "ladies_only") {
      const passenger = await this.getUser(insertRide.passengerId);
      if (!passenger || passenger.gender !== "female") {
        throw new Error("Ladies-only rides are available only for female passengers");
      }
    }

    const ride: Ride = {
      ...insertRide,
      id: this.currentRideId++,
      rideType: insertRide.rideType || "standard",
      driverId: null,
      distance: null,
      duration: null,
      status: "requested",
      paymentStatus: "pending",
      createdAt: new Date(),
      completedAt: null,
    };
    this.rides.set(ride.id, ride);
    return ride;
  }

  async getRide(id: number): Promise<RideWithDetails | undefined> {
    const ride = this.rides.get(id);
    if (!ride) return undefined;
    
    const passenger = await this.getUser(ride.passengerId);
    if (!passenger) return undefined;
    
    let driver: (User & { driver?: Driver }) | undefined;
    if (ride.driverId) {
      const driverUser = await this.getUser(ride.driverId);
      if (driverUser) {
        const driverProfile = await this.getDriverByUserId(ride.driverId);
        driver = { ...driverUser, driver: driverProfile };
      }
    }
    
    return {
      ...ride,
      passenger,
      driver,
    };
  }

  async getRidesByPassenger(passengerId: number): Promise<RideWithDetails[]> {
    const userRides = Array.from(this.rides.values()).filter(ride => ride.passengerId === passengerId);
    const ridesWithDetails: RideWithDetails[] = [];
    
    for (const ride of userRides) {
      const rideDetails = await this.getRide(ride.id);
      if (rideDetails) {
        ridesWithDetails.push(rideDetails);
      }
    }
    
    return ridesWithDetails.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getRidesByDriver(driverId: number): Promise<RideWithDetails[]> {
    const driverRides = Array.from(this.rides.values()).filter(ride => ride.driverId === driverId);
    const ridesWithDetails: RideWithDetails[] = [];
    
    for (const ride of driverRides) {
      const rideDetails = await this.getRide(ride.id);
      if (rideDetails) {
        ridesWithDetails.push(rideDetails);
      }
    }
    
    return ridesWithDetails.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateRide(id: number, updates: Partial<Ride>): Promise<Ride | undefined> {
    const ride = this.rides.get(id);
    if (!ride) return undefined;
    
    const updatedRide = { ...ride, ...updates };
    this.rides.set(id, updatedRide);
    return updatedRide;
  }

  async getActiveRideByPassenger(passengerId: number): Promise<RideWithDetails | undefined> {
    const activeRide = Array.from(this.rides.values()).find(ride => 
      ride.passengerId === passengerId && 
      ['requested', 'accepted', 'picked_up', 'in_progress'].includes(ride.status)
    );
    
    if (!activeRide) return undefined;
    return this.getRide(activeRide.id);
  }

  async getActiveRideByDriver(driverId: number): Promise<RideWithDetails | undefined> {
    const activeRide = Array.from(this.rides.values()).find(ride => 
      ride.driverId === driverId && 
      ['accepted', 'picked_up', 'in_progress'].includes(ride.status)
    );
    
    if (!activeRide) return undefined;
    return this.getRide(activeRide.id);
  }

  async createRating(insertRating: InsertRating): Promise<Rating> {
    const rating: Rating = {
      ...insertRating,
      id: this.currentRatingId++,
      comment: insertRating.comment || null,
      createdAt: new Date(),
    };
    this.ratings.set(rating.id, rating);
    return rating;
  }

  async getRatingsByUser(userId: number): Promise<Rating[]> {
    return Array.from(this.ratings.values()).filter(rating => rating.ratedId === userId);
  }

  async getRecentRatingsForDriver(driverId: number): Promise<Rating[]> {
    return Array.from(this.ratings.values())
      .filter(rating => rating.ratedId === driverId)
      .sort((a, b) => (b.createdAt || new Date()).getTime() - (a.createdAt || new Date()).getTime())
      .slice(0, 10);
  }

  async getWalletBalance(userId: number): Promise<string> {
    const transactions = Array.from(this.walletTransactions.values()).filter(t => t.userId === userId);
    const balance = transactions.reduce((sum, t) => {
      return sum + (t.type === 'credit' ? parseFloat(t.amount) : -parseFloat(t.amount));
    }, 0);
    return balance.toFixed(2);
  }

  async addWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction> {
    const newTransaction: WalletTransaction = {
      ...transaction,
      id: this.currentTransactionId++,
      createdAt: new Date(),
    };
    this.walletTransactions.set(newTransaction.id, newTransaction);
    return newTransaction;
  }

  async getWalletTransactions(userId: number): Promise<WalletTransaction[]> {
    return Array.from(this.walletTransactions.values())
      .filter(t => t.userId === userId)
      .sort((a, b) => (b.createdAt || new Date()).getTime() - (a.createdAt || new Date()).getTime());
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const newNotification: Notification = {
      ...notification,
      id: this.currentNotificationId++,
      read: notification.read || false,
      data: notification.data || null,
      createdAt: new Date(),
    };
    this.notifications.set(newNotification.id, newNotification);
    return newNotification;
  }

  async getNotifications(userId: number): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => (b.createdAt || new Date()).getTime() - (a.createdAt || new Date()).getTime());
  }

  async markNotificationAsRead(notificationId: number): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.read = true;
      this.notifications.set(notificationId, notification);
    }
  }

  async createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact> {
    const newContact: EmergencyContact = {
      ...contact,
      id: this.currentContactId++,
      createdAt: new Date(),
    };
    this.emergencyContacts.set(newContact.id, newContact);
    return newContact;
  }

  async getEmergencyContacts(userId: number): Promise<EmergencyContact[]> {
    return Array.from(this.emergencyContacts.values()).filter(c => c.userId === userId);
  }

  async createSOSIncident(incident: InsertSosIncident): Promise<SosIncident> {
    const newIncident: SosIncident = {
      ...incident,
      id: this.currentSOSId++,
      rideId: incident.rideId || null,
      status: incident.status || 'active',
      createdAt: new Date(),
      resolvedAt: null,
    };
    this.sosIncidents.set(newIncident.id, newIncident);
    return newIncident;
  }

  async createDriverBadge(badge: InsertDriverBadge): Promise<DriverBadge> {
    const newBadge: DriverBadge = {
      ...badge,
      id: this.currentBadgeId++,
      description: badge.description || null,
      earnedAt: new Date(),
    };
    this.driverBadges.set(newBadge.id, newBadge);
    return newBadge;
  }

  async getDriverBadges(driverId: number): Promise<DriverBadge[]> {
    return Array.from(this.driverBadges.values()).filter(b => b.driverId === driverId);
  }

  async checkAndAwardBadges(driverId: number): Promise<void> {
    const driver = Array.from(this.drivers.values()).find(d => d.id === driverId);
    if (!driver) return;

    const existingBadges = await this.getDriverBadges(driverId);
    const recentRatings = await this.getRecentRatingsForDriver(driver.userId);
    
    // Check for excellent service badge (4.8+ average rating)
    if (recentRatings.length >= 5) {
      const avgRating = recentRatings.reduce((sum, r) => sum + r.rating, 0) / recentRatings.length;
      const hasExcellentBadge = existingBadges.some(b => b.badgeType === 'excellent_service');
      
      if (avgRating >= 4.8 && !hasExcellentBadge) {
        await this.createDriverBadge({
          driverId,
          badgeType: 'excellent_service',
          description: `Achieved ${avgRating.toFixed(1)} average rating`,
        });
      }
    }

    // Check for top rated badge (based on total trips and high rating)
    if (driver.totalTrips >= 50) {
      const hasTopRatedBadge = existingBadges.some(b => b.badgeType === 'top_rated');
      if (!hasTopRatedBadge) {
        await this.createDriverBadge({
          driverId,
          badgeType: 'top_rated',
          description: `Completed ${driver.totalTrips} trips with excellent service`,
        });
      }
    }
  }

  // Quick login methods
  async getRecentUsers(): Promise<any[]> {
    const allUsers = Array.from(this.users.values());
    
    const recentUsers = allUsers
      .filter(user => user.userType)
      .sort((a, b) => (b.createdAt || new Date()).getTime() - (a.createdAt || new Date()).getTime())
      .slice(0, 10)
      .map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        userType: user.userType,
        lastLogin: user.createdAt?.toISOString() || new Date().toISOString(),
        verified: user.userType === 'driver' ? true : undefined,
        rating: user.rating ? parseFloat(user.rating) : undefined,
        totalRides: user.userType === 'driver' ? (user.totalRatings || 0) : undefined
      }));

    return recentUsers;
  }

  async searchUsersByPhone(phone: string): Promise<any[]> {
    const allUsers = Array.from(this.users.values());
    
    const matchingUsers = allUsers
      .filter(user => user.phone.includes(phone))
      .slice(0, 5)
      .map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        userType: user.userType,
        lastLogin: user.createdAt?.toISOString() || new Date().toISOString(),
        verified: user.userType === 'driver' ? true : undefined,
        rating: user.rating ? parseFloat(user.rating) : undefined,
        totalRides: user.userType === 'driver' ? (user.totalRatings || 0) : undefined
      }));

    return matchingUsers;
  }

  async updateUserLastLogin(userId: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.createdAt = new Date();
      this.users.set(userId, user);
    }
  }

  // Driver monetization methods
  async getDriverEarnings(driverId: number): Promise<any[]> {
    return Array.from(this.driverEarnings.values())
      .filter(earning => earning.driverId === driverId)
      .sort((a, b) => (b.createdAt || new Date()).getTime() - (a.createdAt || new Date()).getTime());
  }

  async createDriverEarning(earning: any): Promise<any> {
    const id = this.driverEarnings.size + 1;
    const newEarning = {
      id,
      ...earning,
      createdAt: new Date()
    };
    this.driverEarnings.set(id, newEarning);
    return newEarning;
  }

  async createDriverReferral(referral: any): Promise<any> {
    const id = this.driverReferrals.size + 1;
    const newReferral = {
      id,
      ...referral,
      createdAt: new Date()
    };
    this.driverReferrals.set(id, newReferral);
    return newReferral;
  }

  async getDriverReferrals(driverId: number): Promise<any[]> {
    return Array.from(this.driverReferrals.values())
      .filter(referral => referral.referrerDriverId === driverId);
  }



  async getActiveSOSIncidents(userId: number): Promise<any[]> {
    return Array.from(this.sosIncidents.values())
      .filter(incident => incident.userId === userId && incident.status === 'active')
      .sort((a, b) => (b.createdAt || new Date()).getTime() - (a.createdAt || new Date()).getTime());
  }

  // Additional data stores for monetization and superadmin features
  private driverEarnings = new Map<number, any>();
  private driverReferrals = new Map<number, any>();
  private appSettings = new Map<number, any>();
  private rideRates = new Map<number, any>();
  private commissionSettings = new Map<number, any>();
  private promotionCodes = new Map<number, any>();

  // Superadmin methods
  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getAllDrivers(): Promise<any[]> {
    return Array.from(this.drivers.values()).map(driver => {
      const user = this.users.get(driver.userId);
      return { ...driver, user };
    });
  }

  async getAllRides(): Promise<any[]> {
    return Array.from(this.rides.values());
  }

  async suspendUser(userId: number): Promise<boolean> {
    const user = this.users.get(userId);
    if (user) {
      user.isOnline = false;
      this.users.set(userId, user);
      return true;
    }
    return false;
  }

  async updateUserType(userId: number, userType: string): Promise<boolean> {
    const user = this.users.get(userId);
    if (user) {
      user.userType = userType;
      this.users.set(userId, user);
      return true;
    }
    return false;
  }

  // Rates management methods
  async getRideRates(): Promise<any[]> {
    if (this.rideRates.size === 0) {
      this.seedRideRates();
    }
    return Array.from(this.rideRates.values());
  }

  async updateRideRates(rateId: number, updates: any): Promise<any> {
    const rate = this.rideRates.get(rateId);
    if (rate) {
      const updatedRate = { ...rate, ...updates, updatedAt: new Date() };
      this.rideRates.set(rateId, updatedRate);
      return updatedRate;
    }
    return null;
  }

  async getCommissionSettings(): Promise<any[]> {
    if (this.commissionSettings.size === 0) {
      this.seedCommissionSettings();
    }
    return Array.from(this.commissionSettings.values());
  }

  async updateCommissionSettings(settingId: number, updates: any): Promise<any> {
    const setting = this.commissionSettings.get(settingId);
    if (setting) {
      const updatedSetting = { ...setting, ...updates, updatedAt: new Date() };
      this.commissionSettings.set(settingId, updatedSetting);
      return updatedSetting;
    }
    return null;
  }

  async getAppSettings(): Promise<any[]> {
    if (this.appSettings.size === 0) {
      this.seedAppSettings();
    }
    return Array.from(this.appSettings.values());
  }

  async updateAppSetting(settingId: number, value: string, updatedBy: number): Promise<any> {
    const setting = this.appSettings.get(settingId);
    if (setting) {
      const updatedSetting = { 
        ...setting, 
        settingValue: value, 
        updatedBy, 
        updatedAt: new Date() 
      };
      this.appSettings.set(settingId, updatedSetting);
      return updatedSetting;
    }
    return null;
  }

  private seedRideRates() {
    const standardRate = {
      id: 1,
      rideType: "standard",
      baseRate: "15.00",
      perKmRate: "8.50",
      perMinuteRate: "2.00",
      minimumFare: "25.00",
      surgeMultiplier: "1.00",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.rideRates.set(1, standardRate);

    const shareRate = {
      id: 2,
      rideType: "share",
      baseRate: "10.00",
      perKmRate: "6.00",
      perMinuteRate: "1.50",
      minimumFare: "18.00",
      surgeMultiplier: "1.00",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.rideRates.set(2, shareRate);

    const premiumRate = {
      id: 3,
      rideType: "premium",
      baseRate: "25.00",
      perKmRate: "12.00",
      perMinuteRate: "3.50",
      minimumFare: "40.00",
      surgeMultiplier: "1.20",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.rideRates.set(3, premiumRate);
  }

  private seedCommissionSettings() {
    const driverCommission = {
      id: 1,
      userType: "driver",
      commissionType: "percentage",
      commissionValue: "15.00",
      description: "Standard driver commission",
      isActive: true,
      effectiveFrom: new Date(),
      updatedAt: new Date()
    };
    this.commissionSettings.set(1, driverCommission);

    const fleetCommission = {
      id: 2,
      userType: "fleet_owner",
      commissionType: "percentage",
      commissionValue: "20.00",
      description: "Fleet owner commission",
      isActive: true,
      effectiveFrom: new Date(),
      updatedAt: new Date()
    };
    this.commissionSettings.set(2, fleetCommission);
  }

  private seedAppSettings() {
    const settings = [
      {
        id: 1,
        settingKey: "surge_pricing_enabled",
        settingValue: "true",
        category: "rates",
        description: "Enable surge pricing during peak hours",
        updatedAt: new Date()
      },
      {
        id: 2,
        settingKey: "max_surge_multiplier",
        settingValue: "3.0",
        category: "rates",
        description: "Maximum surge pricing multiplier",
        updatedAt: new Date()
      },
      {
        id: 3,
        settingKey: "platform_fee_percentage",
        settingValue: "5.0",
        category: "commission",
        description: "Platform fee percentage on each ride",
        updatedAt: new Date()
      },
      {
        id: 4,
        settingKey: "referral_bonus_amount",
        settingValue: "50.00",
        category: "features",
        description: "Referral bonus amount in ZAR",
        updatedAt: new Date()
      },
      {
        id: 5,
        settingKey: "loyalty_points_per_rand",
        settingValue: "1.0",
        category: "features",
        description: "Loyalty points earned per ZAR spent",
        updatedAt: new Date()
      }
    ];

    settings.forEach(setting => {
      this.appSettings.set(setting.id, setting);
    });
  }

  // Driver verification operations
  async createDriverDocument(document: InsertDriverDocument): Promise<DriverDocument> {
    const id = this.currentDocumentId++;
    const newDocument: DriverDocument = {
      id,
      ...document,
      uploadedAt: new Date(),
      verificationStatus: "pending",
      verifiedAt: null,
      verifiedBy: null,
      verificationNotes: null,
    };
    this.driverDocuments.set(id, newDocument);
    return newDocument;
  }

  async getDriverDocuments(driverId: number): Promise<DriverDocument[]> {
    return Array.from(this.driverDocuments.values())
      .filter(doc => doc.driverId === driverId)
      .sort((a, b) => (b.uploadedAt || new Date()).getTime() - (a.uploadedAt || new Date()).getTime());
  }

  async updateDriverDocument(id: number, updates: Partial<DriverDocument>): Promise<DriverDocument | undefined> {
    const document = this.driverDocuments.get(id);
    if (document) {
      const updatedDocument = { ...document, ...updates };
      if (updates.verificationStatus && updates.verificationStatus !== "pending") {
        updatedDocument.verifiedAt = new Date();
      }
      this.driverDocuments.set(id, updatedDocument);
      return updatedDocument;
    }
    return undefined;
  }

  async deleteDriverDocument(id: number): Promise<void> {
    this.driverDocuments.delete(id);
  }

  // Background check operations
  async createBackgroundCheck(check: InsertBackgroundCheck): Promise<BackgroundCheck> {
    const id = this.currentBackgroundCheckId++;
    const newCheck: BackgroundCheck = {
      id,
      ...check,
      status: "pending",
      result: null,
      resultData: null,
      initiatedAt: new Date(),
      completedAt: null,
      expiresAt: null,
    };
    this.backgroundChecks.set(id, newCheck);
    return newCheck;
  }

  async getBackgroundChecks(driverId: number): Promise<BackgroundCheck[]> {
    return Array.from(this.backgroundChecks.values())
      .filter(check => check.driverId === driverId)
      .sort((a, b) => (b.initiatedAt || new Date()).getTime() - (a.initiatedAt || new Date()).getTime());
  }

  async updateBackgroundCheck(id: number, updates: Partial<BackgroundCheck>): Promise<BackgroundCheck | undefined> {
    const check = this.backgroundChecks.get(id);
    if (check) {
      const updatedCheck = { ...check, ...updates };
      if (updates.status === "completed") {
        updatedCheck.completedAt = new Date();
      }
      this.backgroundChecks.set(id, updatedCheck);
      return updatedCheck;
    }
    return undefined;
  }

  // Verification workflow operations
  async createVerificationStep(step: InsertVerificationStep): Promise<VerificationStep> {
    const id = this.currentVerificationStepId++;
    const newStep: VerificationStep = {
      id,
      ...step,
      stepStatus: "pending",
      completedAt: null,
      notes: null,
    };
    this.verificationSteps.set(id, newStep);
    return newStep;
  }

  async getVerificationSteps(driverId: number): Promise<VerificationStep[]> {
    return Array.from(this.verificationSteps.values())
      .filter(step => step.driverId === driverId)
      .sort((a, b) => a.stepOrder - b.stepOrder);
  }

  async updateVerificationStep(id: number, updates: Partial<VerificationStep>): Promise<VerificationStep | undefined> {
    const step = this.verificationSteps.get(id);
    if (step) {
      const updatedStep = { ...step, ...updates };
      if (updates.stepStatus === "completed") {
        updatedStep.completedAt = new Date();
      }
      this.verificationSteps.set(id, updatedStep);
      return updatedStep;
    }
    return undefined;
  }

  async initializeVerificationWorkflow(driverId: number): Promise<void> {
    const steps = [
      { stepName: "document_upload", stepOrder: 1, requirements: JSON.stringify({
        documents: ["id_document", "drivers_license", "vehicle_registration", "vehicle_insurance"]
      })},
      { stepName: "identity_check", stepOrder: 2, requirements: JSON.stringify({
        checkType: "identity_verification"
      })},
      { stepName: "background_check", stepOrder: 3, requirements: JSON.stringify({
        checkTypes: ["criminal", "driving_record"]
      })},
      { stepName: "interview", stepOrder: 4, requirements: JSON.stringify({
        interviewType: "video_call"
      })},
      { stepName: "final_approval", stepOrder: 5, requirements: JSON.stringify({
        approvalLevel: "admin"
      })}
    ];

    for (const stepData of steps) {
      await this.createVerificationStep({
        driverId,
        ...stepData
      });
    }
  }

  // Driver verification status
  async updateDriverVerificationStatus(driverId: number, status: string, notes?: string): Promise<void> {
    const driver = this.drivers.get(driverId);
    if (driver) {
      const updatedDriver = {
        ...driver,
        verificationStatus: status,
        verificationNotes: notes || driver.verificationNotes,
        verificationCompletedAt: status === "approved" ? new Date() : driver.verificationCompletedAt,
        isVerified: status === "approved"
      };
      this.drivers.set(driverId, updatedDriver);
    }
  }

  async getDriverWithVerification(driverId: number): Promise<DriverWithVerification | undefined> {
    const driver = this.drivers.get(driverId);
    if (!driver) return undefined;

    const documents = await this.getDriverDocuments(driverId);
    const backgroundChecks = await this.getBackgroundChecks(driverId);
    const verificationSteps = await this.getVerificationSteps(driverId);

    return {
      ...driver,
      documents,
      backgroundChecks,
      verificationSteps
    };
  }

  async getPendingVerifications(): Promise<DriverWithVerification[]> {
    const pendingDrivers: DriverWithVerification[] = [];
    
    for (const driver of this.drivers.values()) {
      if (driver.verificationStatus === "pending" || driver.verificationStatus === "in_review") {
        const driverWithVerification = await this.getDriverWithVerification(driver.id);
        if (driverWithVerification) {
          pendingDrivers.push(driverWithVerification);
        }
      }
    }
    
    return pendingDrivers.sort((a, b) => 
      (b.verificationSubmittedAt || new Date()).getTime() - 
      (a.verificationSubmittedAt || new Date()).getTime()
    );
  }

  // Training module operations
  async createTrainingModule(module: InsertTrainingModule): Promise<TrainingModule> {
    const id = this.currentTrainingModuleId++;
    const newModule: TrainingModule = {
      id,
      ...module,
      createdAt: new Date(),
    };
    this.trainingModules.set(id, newModule);
    return newModule;
  }

  async getTrainingModules(): Promise<TrainingModule[]> {
    return Array.from(this.trainingModules.values())
      .sort((a, b) => (a.createdAt || new Date()).getTime() - (b.createdAt || new Date()).getTime());
  }

  async updateTrainingModule(id: number, updates: Partial<TrainingModule>): Promise<TrainingModule | undefined> {
    const module = this.trainingModules.get(id);
    if (module) {
      const updatedModule = { ...module, ...updates };
      this.trainingModules.set(id, updatedModule);
      return updatedModule;
    }
    return undefined;
  }

  // Driver training progress operations
  async createDriverTrainingProgress(progress: InsertDriverTrainingProgress): Promise<DriverTrainingProgress> {
    const id = this.currentTrainingProgressId++;
    const newProgress: DriverTrainingProgress = {
      id,
      ...progress,
      createdAt: new Date(),
      completedAt: null,
    };
    this.driverTrainingProgress.set(id, newProgress);
    return newProgress;
  }

  async getDriverTrainingProgress(driverId: number): Promise<DriverTrainingProgress[]> {
    return Array.from(this.driverTrainingProgress.values())
      .filter(progress => progress.driverId === driverId);
  }

  async updateDriverTrainingProgress(id: number, updates: Partial<DriverTrainingProgress>): Promise<DriverTrainingProgress | undefined> {
    const progress = this.driverTrainingProgress.get(id);
    if (progress) {
      const updatedProgress = { ...progress, ...updates };
      if (updates.status === "completed") {
        updatedProgress.completedAt = new Date();
      }
      this.driverTrainingProgress.set(id, updatedProgress);
      return updatedProgress;
    }
    return undefined;
  }

  async getDriverWithTraining(driverId: number): Promise<DriverWithTraining | undefined> {
    const driver = this.drivers.get(driverId);
    if (!driver) return undefined;

    const trainingProgress = await this.getDriverTrainingProgress(driverId);
    const trainingModules = await this.getTrainingModules();

    return {
      ...driver,
      trainingProgress,
      trainingModules
    };
  }

  async checkDriverTrainingCompletion(driverId: number): Promise<boolean> {
    const requiredModules = await this.getTrainingModules();
    const driverProgress = await this.getDriverTrainingProgress(driverId);
    
    const completedModuleIds = driverProgress
      .filter(p => p.status === "completed")
      .map(p => p.moduleId);

    const requiredModuleIds = requiredModules
      .filter(m => m.isRequired)
      .map(m => m.id);

    return requiredModuleIds.every(id => completedModuleIds.includes(id));
  }

  // M-Pesa transaction operations
  async createMpesaTransaction(transaction: InsertMpesaTransaction): Promise<MpesaTransaction> {
    const id = this.currentMpesaTransactionId++;
    const newTransaction: MpesaTransaction = {
      id,
      ...transaction,
      createdAt: new Date(),
      transactionDate: null,
    };
    this.mpesaTransactions.set(id, newTransaction);
    return newTransaction;
  }

  async getMpesaTransactionByCheckoutId(checkoutRequestId: string): Promise<MpesaTransaction | undefined> {
    return Array.from(this.mpesaTransactions.values())
      .find(transaction => transaction.checkoutRequestId === checkoutRequestId);
  }

  async updateMpesaTransaction(checkoutRequestId: string, updates: Partial<MpesaTransaction>): Promise<void> {
    const transaction = await this.getMpesaTransactionByCheckoutId(checkoutRequestId);
    if (transaction) {
      const updatedTransaction = { ...transaction, ...updates };
      this.mpesaTransactions.set(transaction.id, updatedTransaction);
    }
  }

  async getMpesaTransactions(userId: number): Promise<MpesaTransaction[]> {
    return Array.from(this.mpesaTransactions.values())
      .filter(transaction => transaction.userId === userId)
      .sort((a, b) => (b.createdAt || new Date()).getTime() - (a.createdAt || new Date()).getTime());
  }

  // Push notification operations
  async createPushToken(token: InsertPushToken): Promise<PushToken> {
    const id = this.currentPushTokenId++;
    const newToken: PushToken = {
      id,
      ...token,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.pushTokens.set(id, newToken);
    return newToken;
  }

  async getActivePushTokens(userId: number): Promise<PushToken[]> {
    return Array.from(this.pushTokens.values())
      .filter(token => token.userId === userId && token.isActive);
  }

  async deactivatePushTokens(userId: number, platform: string): Promise<void> {
    for (const token of this.pushTokens.values()) {
      if (token.userId === userId && token.platform === platform) {
        token.isActive = false;
        token.updatedAt = new Date();
        this.pushTokens.set(token.id, token);
      }
    }
  }

  async deactivatePushToken(tokenId: number): Promise<void> {
    const token = this.pushTokens.get(tokenId);
    if (token) {
      token.isActive = false;
      token.updatedAt = new Date();
      this.pushTokens.set(tokenId, token);
    }
  }

  // Chat operations
  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const id = this.currentChatSessionId++;
    const newSession: ChatSession = {
      id,
      ...session,
      createdAt: new Date(),
      closedAt: null,
    };
    this.chatSessions.set(id, newSession);
    return newSession;
  }

  async getChatSession(sessionId: number): Promise<ChatSession | undefined> {
    return this.chatSessions.get(sessionId);
  }

  async getChatSessions(userId: number): Promise<ChatSession[]> {
    return Array.from(this.chatSessions.values())
      .filter(session => session.userId === userId)
      .sort((a, b) => (b.createdAt || new Date()).getTime() - (a.createdAt || new Date()).getTime());
  }

  async getActiveRideForPassenger(passengerId: number): Promise<RideWithDetails | undefined> {
    return this.getActiveRideByPassenger(passengerId);
  }

  async getActiveRideForDriver(driverId: number): Promise<RideWithDetails | undefined> {
    return this.getActiveRideByDriver(driverId);
  }

  async updateChatSession(id: number, updates: Partial<ChatSession>): Promise<ChatSession | undefined> {
    const session = this.chatSessions.get(id);
    if (session) {
      const updatedSession = { ...session, ...updates };
      if (updates.status === "closed") {
        updatedSession.closedAt = new Date();
      }
      this.chatSessions.set(id, updatedSession);
      return updatedSession;
    }
    return undefined;
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const id = this.currentChatMessageId++;
    const newMessage: ChatMessage = {
      id,
      ...message,
      createdAt: new Date(),
    };
    this.chatMessages.set(id, newMessage);
    return newMessage;
  }

  async getChatMessages(sessionId: number): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => message.sessionId === sessionId)
      .sort((a, b) => (a.createdAt || new Date()).getTime() - (b.createdAt || new Date()).getTime());
  }

  // Driver rating penalty system
  async checkDriverRatingPenalty(driverId: number): Promise<boolean> {
    const driver = this.drivers.get(driverId);
    if (!driver) return false;

    // Get ratings from last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentRatings = Array.from(this.ratings.values())
      .filter(rating => 
        rating.ratedId === driver.userId && 
        (rating.createdAt || new Date()) >= thirtyDaysAgo
      );

    if (recentRatings.length < 10) return false; // Need at least 10 ratings

    const averageRating = recentRatings.reduce((sum, rating) => sum + rating.rating, 0) / recentRatings.length;
    
    return averageRating < 3.5; // Suspend if below 3.5 stars
  }

  async suspendDriverForLowRating(driverId: number): Promise<void> {
    const driver = this.drivers.get(driverId);
    if (driver) {
      const updatedDriver = {
        ...driver,
        verificationStatus: "suspended",
        verificationNotes: "Suspended due to low rating (below 3.5 stars over 30 days)",
        isVerified: false
      };
      this.drivers.set(driverId, updatedDriver);

      // Update user status
      const user = this.users.get(driver.userId);
      if (user) {
        user.isOnline = false;
        this.users.set(driver.userId, user);
      }
    }
  }

  // Driver verification operations
  async createDriverDocument(document: InsertDriverDocument): Promise<DriverDocument> {
    const id = this.currentDocumentId++;
    const newDocument: DriverDocument = {
      id,
      ...document,
      uploadedAt: new Date(),
    };
    this.driverDocuments.set(id, newDocument);
    return newDocument;
  }

  async getDriverDocuments(driverId: number): Promise<DriverDocument[]> {
    return Array.from(this.driverDocuments.values())
      .filter(doc => doc.driverId === driverId)
      .sort((a, b) => (b.uploadedAt || new Date()).getTime() - (a.uploadedAt || new Date()).getTime());
  }

  async updateDriverDocument(id: number, updates: Partial<DriverDocument>): Promise<DriverDocument | undefined> {
    const document = this.driverDocuments.get(id);
    if (document) {
      const updatedDocument = { ...document, ...updates };
      if (updates.verificationStatus && updates.verificationStatus !== 'pending') {
        updatedDocument.verifiedAt = new Date();
      }
      this.driverDocuments.set(id, updatedDocument);
      return updatedDocument;
    }
    return undefined;
  }

  async deleteDriverDocument(id: number): Promise<void> {
    this.driverDocuments.delete(id);
  }

  // Background check operations
  async createBackgroundCheckResult(check: InsertBackgroundCheckResult): Promise<BackgroundCheckResult> {
    const id = this.currentBackgroundCheckId++;
    const newCheck: BackgroundCheckResult = {
      id,
      ...check,
      requestedAt: new Date(),
    };
    this.backgroundCheckResults.set(id, newCheck);
    return newCheck;
  }

  async getBackgroundCheckResults(driverId: number): Promise<BackgroundCheckResult[]> {
    return Array.from(this.backgroundCheckResults.values())
      .filter(check => check.driverId === driverId)
      .sort((a, b) => (b.requestedAt || new Date()).getTime() - (a.requestedAt || new Date()).getTime());
  }

  async updateBackgroundCheckResult(id: number, updates: Partial<BackgroundCheckResult>): Promise<BackgroundCheckResult | undefined> {
    const check = this.backgroundCheckResults.get(id);
    if (check) {
      const updatedCheck = { ...check, ...updates };
      if (updates.status === 'completed') {
        updatedCheck.completedAt = new Date();
      }
      this.backgroundCheckResults.set(id, updatedCheck);
      return updatedCheck;
    }
    return undefined;
  }

  // Verification workflow operations
  async createDriverVerificationStep(step: InsertDriverVerificationStep): Promise<DriverVerificationStep> {
    const id = this.currentVerificationStepId++;
    const newStep: DriverVerificationStep = {
      id,
      ...step,
      createdAt: new Date(),
    };
    this.driverVerificationSteps.set(id, newStep);
    return newStep;
  }

  async getDriverVerificationSteps(driverId: number): Promise<DriverVerificationStep[]> {
    return Array.from(this.driverVerificationSteps.values())
      .filter(step => step.driverId === driverId)
      .sort((a, b) => step.stepOrder - step.stepOrder);
  }

  async updateDriverVerificationStep(id: number, updates: Partial<DriverVerificationStep>): Promise<DriverVerificationStep | undefined> {
    const step = this.driverVerificationSteps.get(id);
    if (step) {
      const updatedStep = { ...step, ...updates };
      if (updates.stepStatus === 'completed') {
        updatedStep.completedAt = new Date();
      }
      this.driverVerificationSteps.set(id, updatedStep);
      return updatedStep;
    }
    return undefined;
  }

  async initializeDriverVerificationWorkflow(driverId: number): Promise<void> {
    const verificationSteps = [
      {
        driverId,
        stepName: "document_upload",
        stepOrder: 1,
        requirements: "Upload ID document, driver's license, vehicle registration, and insurance documents",
      },
      {
        driverId,
        stepName: "identity_verification",
        stepOrder: 2,
        requirements: "Verify identity documents and personal information",
      },
      {
        driverId,
        stepName: "background_check",
        stepOrder: 3,
        requirements: "Complete criminal background check and driving record verification",
      },
      {
        driverId,
        stepName: "vehicle_inspection",
        stepOrder: 4,
        requirements: "Submit vehicle photos and complete safety inspection",
      },
      {
        driverId,
        stepName: "final_approval",
        stepOrder: 5,
        requirements: "Admin review and final approval for driver activation",
      },
    ];

    for (const step of verificationSteps) {
      await this.createDriverVerificationStep(step);
    }
  }

  // Driver verification status
  async updateDriverVerificationStatus(driverId: number, status: string, notes?: string): Promise<void> {
    const driver = this.drivers.get(driverId);
    if (driver) {
      const updatedDriver = {
        ...driver,
        verificationStatus: status,
        verificationNotes: notes,
        isVerified: status === 'approved',
      };
      
      if (status === 'approved') {
        updatedDriver.verificationCompletedAt = new Date();
      }
      
      this.drivers.set(driverId, updatedDriver);
    }
  }

  async getDriverVerificationProgress(driverId: number): Promise<{
    driver: Driver;
    documents: DriverDocument[];
    verificationSteps: DriverVerificationStep[];
    backgroundChecks: BackgroundCheckResult[];
  } | undefined> {
    const driver = this.drivers.get(driverId);
    if (!driver) return undefined;

    const documents = await this.getDriverDocuments(driverId);
    const verificationSteps = await this.getDriverVerificationSteps(driverId);
    const backgroundChecks = await this.getBackgroundCheckResults(driverId);

    return {
      driver,
      documents,
      verificationSteps,
      backgroundChecks,
    };
  }

  async getPendingDriverVerifications(): Promise<Driver[]> {
    return Array.from(this.drivers.values())
      .filter(driver => driver.verificationStatus === 'pending' || driver.verificationStatus === 'in_review');
  }

  private seedTrainingModules() {
    const modules = [
      {
        id: 1,
        title: "Driver Safety and Road Rules",
        description: "Essential safety protocols and traffic regulations for professional drivers",
        videoUrl: "https://example.com/training/safety.mp4",
        quizQuestions: JSON.stringify([
          {
            question: "What should you do if a passenger appears intoxicated?",
            options: ["Refuse the ride", "Take the ride but be cautious", "Ask them to sit in front", "Ignore it"],
            correct: 0
          },
          {
            question: "How often should you check your vehicle before driving?",
            options: ["Weekly", "Monthly", "Before every shift", "Only when something feels wrong"],
            correct: 2
          }
        ]),
        isRequired: true,
        createdAt: new Date()
      },
      {
        id: 2,
        title: "Customer Service Excellence",
        description: "Providing exceptional service to ensure 5-star ratings",
        videoUrl: "https://example.com/training/service.mp4",
        quizQuestions: JSON.stringify([
          {
            question: "What's the best way to greet a passenger?",
            options: ["Just start driving", "Say hello and confirm their destination", "Ask about their day", "Play loud music"],
            correct: 1
          }
        ]),
        isRequired: true,
        createdAt: new Date()
      },
      {
        id: 3,
        title: "AfriRide App Navigation",
        description: "Master the driver app features and functions",
        videoUrl: "https://example.com/training/app.mp4",
        quizQuestions: JSON.stringify([
          {
            question: "How do you go online to accept rides?",
            options: ["Open the app", "Tap 'Go Online' button", "Wait for a ride", "Both A and B"],
            correct: 3
          }
        ]),
        isRequired: true,
        createdAt: new Date()
      }
    ];

    modules.forEach(module => {
      this.trainingModules.set(module.id, module);
    });
    
    this.currentTrainingModuleId = modules.length + 1;
  }

  // Scholar ride operations (mock data for now)
  async getScholarRideGroups(): Promise<any[]> {
    return [
      {
        id: 1,
        schoolName: "Pretoria High School",
        schoolArea: "Pretoria Central",
        route: "Central Pretoria to Hatfield",
        pickupPoints: [
          { location: "Pretoria Station", time: "07:00", lat: -25.7479, lng: 28.2293 },
          { location: "Church Square", time: "07:05", lat: -25.7449, lng: 28.2294 },
          { location: "University of Pretoria", time: "07:10", lat: -25.7545, lng: 28.2314 }
        ],
        capacity: 4,
        currentOccupancy: 2,
        scheduleType: "both",
        monthlyPrice: 450,
        driverName: "John Malema",
        driverRating: 4.8
      },
      {
        id: 2,
        schoolName: "Menlo Park High School",
        schoolArea: "Menlo Park",
        route: "Brooklyn to Menlo Park",
        pickupPoints: [
          { location: "Brooklyn Mall", time: "07:15", lat: -25.7615, lng: 28.2417 },
          { location: "Loftus Park", time: "07:20", lat: -25.7442, lng: 28.2225 },
          { location: "Menlo Park Shopping Centre", time: "07:25", lat: -25.7863, lng: 28.2697 }
        ],
        capacity: 6,
        currentOccupancy: 1,
        scheduleType: "morning",
        monthlyPrice: 380,
        driverName: "Sarah Ndlovu",
        driverRating: 4.9
      },
      {
        id: 3,
        schoolName: "University of Pretoria",
        schoolArea: "Hatfield",
        route: "Centurion to UP Campus",
        pickupPoints: [
          { location: "Centurion Mall", time: "06:45", lat: -25.8601, lng: 28.1889 },
          { location: "SuperSport Park", time: "06:55", lat: -25.8428, lng: 28.2370 },
          { location: "UP Main Campus", time: "07:15", lat: -25.7545, lng: 28.2314 }
        ],
        capacity: 4,
        currentOccupancy: 3,
        scheduleType: "both",
        monthlyPrice: 520,
        driverName: "Michael Botha",
        driverRating: 4.7
      }
    ];
  }

  async joinScholarRideGroup(studentId: number, groupId: number, pickupPointIndex: number): Promise<any> {
    // Mock implementation - in real app this would create database records
    return {
      id: Date.now(),
      groupId,
      studentId,
      pickupPointIndex,
      status: "active",
      joinedAt: new Date()
    };
  }

  // Subscription operations (mock data for now)
  async getSubscriptionPackages(): Promise<any[]> {
    return [
      // Weekly packages
      {
        id: 1,
        name: "Standard Weekly",
        description: "7 days of standard rides",
        packageType: "weekly",
        rideType: "standard",
        rideCount: 14,
        price: 420,
        originalPrice: 588,
        discountPercentage: 15,
        validityDays: 7,
        features: ["Standard rides across the city", "Real-time tracking", "24/7 customer support"],
        isPopular: false
      },
      {
        id: 2,
        name: "Premium Weekly",
        description: "7 days of luxury rides",
        packageType: "weekly",
        rideType: "premium",
        rideCount: 10,
        price: 850,
        originalPrice: 1050,
        discountPercentage: 20,
        validityDays: 7,
        features: ["Luxury vehicle rides", "Priority booking", "Professional drivers"],
        isPopular: false
      },
      {
        id: 3,
        name: "Ladies Weekly",
        description: "7 days of safe rides for women",
        packageType: "weekly",
        rideType: "ladies_only",
        rideCount: 12,
        price: 550,
        originalPrice: 672,
        discountPercentage: 18,
        validityDays: 7,
        features: ["Female drivers only", "Enhanced safety features", "Emergency support"],
        isPopular: true
      },
      // Monthly packages
      {
        id: 4,
        name: "Standard Monthly",
        description: "30 days of standard rides",
        packageType: "monthly",
        rideType: "standard",
        rideCount: 60,
        price: 1400,
        originalPrice: 2520,
        discountPercentage: 30,
        validityDays: 30,
        features: ["Standard rides across the city", "Real-time tracking", "24/7 customer support"],
        isPopular: true
      },
      {
        id: 5,
        name: "Premium Monthly",
        description: "30 days of luxury rides",
        packageType: "monthly",
        rideType: "premium",
        rideCount: 40,
        price: 2800,
        originalPrice: 4200,
        discountPercentage: 33,
        validityDays: 30,
        features: ["Luxury vehicle rides", "Priority booking", "Professional drivers"],
        isPopular: false
      },
      // Scholar packages
      {
        id: 6,
        name: "Scholar Weekly",
        description: "Weekly school transport",
        packageType: "scholar_weekly",
        rideType: "scholar",
        rideCount: 10,
        price: 120,
        originalPrice: 150,
        discountPercentage: 20,
        validityDays: 7,
        features: ["Shared rides to school", "Fixed pickup points", "Parent notifications"],
        isPopular: false
      },
      {
        id: 7,
        name: "Scholar Monthly",
        description: "Monthly school transport",
        packageType: "scholar_monthly",
        rideType: "scholar",
        rideCount: 44,
        price: 450,
        originalPrice: 660,
        discountPercentage: 32,
        validityDays: 30,
        features: ["Shared rides to school", "Fixed pickup points", "Parent notifications"],
        isPopular: true
      }
    ];
  }

  async createUserSubscription(subscription: any): Promise<any> {
    // Mock implementation - in real app this would create database record
    return {
      id: Date.now(),
      ...subscription,
      status: "active",
      ridesUsed: 0,
      startDate: new Date(),
      endDate: new Date(Date.now() + subscription.validityDays * 24 * 60 * 60 * 1000),
      createdAt: new Date()
    };
  }

  async getUserSubscriptions(userId: number): Promise<any[]> {
    // Mock implementation - return empty array for now
    return [];
  }

  async getActiveUserSubscriptions(userId: number): Promise<any[]> {
    // Mock implementation - return empty array for now
    return [];
  }

  async getUserWalletBalance(userId: number): Promise<number> {
    const user = this.users.get(userId);
    return user?.walletBalance || 0;
  }

  async updateUserWallet(userId: number, amount: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.walletBalance = (user.walletBalance || 0) + amount;
      this.users.set(userId, user);
    }
  }

  async getUserById(userId: number): Promise<User | undefined> {
    return this.users.get(userId);
  }

  async createQualityRating(rating: any): Promise<any> {
    const id = this.currentQualityRatingId++;
    const newRating = {
      id,
      ...rating,
      createdAt: new Date()
    };
    // In real implementation, this would be stored in database
    return newRating;
  }

  async getCrossSellSuggestions(userId: number, currentService: string): Promise<any[]> {
    // Real implementation would analyze user behavior and return personalized suggestions
    // For now, return empty array until user behavior analytics are implemented
    return [];
  }
}

export const storage = new MemStorage();
