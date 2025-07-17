import { users, drivers, rides, ratings, type User, type InsertUser, type Driver, type InsertDriver, type Ride, type InsertRide, type Rating, type InsertRating, type UserWithDriver, type RideWithDetails } from "@shared/schema";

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
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private drivers: Map<number, Driver>;
  private rides: Map<number, Ride>;
  private ratings: Map<number, Rating>;
  private currentUserId: number;
  private currentDriverId: number;
  private currentRideId: number;
  private currentRatingId: number;

  constructor() {
    this.users = new Map();
    this.drivers = new Map();
    this.rides = new Map();
    this.ratings = new Map();
    this.currentUserId = 1;
    this.currentDriverId = 1;
    this.currentRideId = 1;
    this.currentRatingId = 1;
    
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
      createdAt: new Date(),
    };
    this.ratings.set(rating.id, rating);
    return rating;
  }

  async getRatingsByUser(userId: number): Promise<Rating[]> {
    return Array.from(this.ratings.values()).filter(rating => rating.ratedId === userId);
  }
}

export const storage = new MemStorage();
