import { 
  users, drivers, rides, ratings, walletTransactions, notifications, 
  emergencyContacts, driverBadges, sosIncidents,
  type User, type InsertUser, type Driver, type InsertDriver, type Ride, type InsertRide, 
  type Rating, type InsertRating, type UserWithDriver, type RideWithDetails,
  type WalletTransaction, type InsertWalletTransaction, type Notification, type InsertNotification,
  type EmergencyContact, type InsertEmergencyContact, type DriverBadge, type InsertDriverBadge,
  type SosIncident, type InsertSosIncident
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
  private currentUserId: number;
  private currentDriverId: number;
  private currentRideId: number;
  private currentRatingId: number;
  private currentTransactionId: number;
  private currentNotificationId: number;
  private currentContactId: number;
  private currentBadgeId: number;
  private currentSOSId: number;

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
    this.currentUserId = 1;
    this.currentDriverId = 1;
    this.currentRideId = 1;
    this.currentRatingId = 1;
    this.currentTransactionId = 1;
    this.currentNotificationId = 1;
    this.currentContactId = 1;
    this.currentBadgeId = 1;
    this.currentSOSId = 1;
    
    // Seed initial data
    this.seedData();
  }

  private seedData() {
    // Create test passenger
    const passenger: User = {
      id: 1,
      name: "Nomsa Mthembu",
      email: "nomsa@example.com",
      phone: "+27831234567",
      password: "password123",
      userType: "passenger",
      isOnline: false,
      rating: "4.9",
      totalRatings: 50,
      createdAt: new Date(),
    };
    this.users.set(1, passenger);

    // Create test driver
    const driverUser: User = {
      id: 2,
      name: "Thabo Mokoena",
      email: "thabo@example.com",
      phone: "+27827654321",
      password: "password123",
      userType: "driver",
      isOnline: true,
      rating: "4.8",
      totalRatings: 200,
      createdAt: new Date(),
    };
    this.users.set(2, driverUser);

    const driverProfile: Driver = {
      id: 1,
      userId: 2,
      vehicleRegistration: "GP 123 ABC",
      vehicleModel: "Toyota Corolla",
      vehicleColor: "Silver",
      licenseNumber: "DL123456",
      isVerified: true,
      currentLocation: { lat: -26.2041, lng: 28.0473 }, // Johannesburg
      totalEarnings: "12500.00",
      totalTrips: 85,
    };
    this.drivers.set(1, driverProfile);

    this.currentUserId = 3;
    this.currentDriverId = 2;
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

  async createRide(insertRide: InsertRide): Promise<Ride> {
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

  async getUserByPhone(phone: string): Promise<any | undefined> {
    return Array.from(this.users.values()).find(user => user.phone === phone);
  }

  async getActiveSOSIncidents(userId: number): Promise<any[]> {
    return Array.from(this.sosIncidents.values())
      .filter(incident => incident.userId === userId && incident.status === 'active')
      .sort((a, b) => (b.createdAt || new Date()).getTime() - (a.createdAt || new Date()).getTime());
  }

  // Additional data stores for monetization
  private driverEarnings = new Map<number, any>();
  private driverReferrals = new Map<number, any>();
}

export const storage = new MemStorage();
