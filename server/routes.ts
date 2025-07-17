import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertDriverSchema, insertRideSchema, insertRatingSchema } from "@shared/schema";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const driverLocationSchema = z.object({
  lat: z.number(),
  lng: z.number(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" });
      }
      
      const existingPhone = await storage.getUserByPhone(userData.phone);
      if (existingPhone) {
        return res.status(400).json({ message: "User already exists with this phone number" });
      }
      
      const user = await storage.createUser(userData);
      
      // If registering as driver, create driver profile
      if (userData.userType === "driver" && req.body.vehicleRegistration && req.body.vehicleModel) {
        const driverData = insertDriverSchema.parse({
          userId: user.id,
          vehicleRegistration: req.body.vehicleRegistration,
          vehicleModel: req.body.vehicleModel,
          vehicleColor: req.body.vehicleColor || "",
          licenseNumber: req.body.licenseNumber || "",
        });
        await storage.createDriver(driverData);
      }
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ message: "Invalid registration data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      let userWithDriver = { ...user, password: undefined };
      if (user.userType === "driver") {
        const driver = await storage.getDriverByUserId(user.id);
        userWithDriver = { ...userWithDriver, driver };
      }
      
      res.json({ user: userWithDriver });
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ message: "Invalid login data" });
    }
  });

  // User routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const user = await storage.getUser(id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/users/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { isOnline } = req.body;
      
      const user = await storage.updateUser(id, { isOnline });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Driver routes
  app.patch("/api/drivers/:userId/location", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const location = driverLocationSchema.parse(req.body);
      
      const driver = await storage.updateDriver(userId, { currentLocation: location });
      if (!driver) {
        return res.status(404).json({ message: "Driver not found" });
      }
      
      res.json(driver);
    } catch (error) {
      res.status(400).json({ message: "Invalid location data" });
    }
  });

  app.get("/api/drivers/online", async (req, res) => {
    try {
      const drivers = await storage.getOnlineDrivers();
      res.json(drivers);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Ride routes
  app.post("/api/rides", async (req, res) => {
    try {
      const rideData = insertRideSchema.parse(req.body);
      const ride = await storage.createRide(rideData);
      const rideWithDetails = await storage.getRide(ride.id);
      res.json(rideWithDetails);
    } catch (error) {
      console.error("Create ride error:", error);
      res.status(400).json({ message: "Invalid ride data" });
    }
  });

  app.get("/api/rides/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const ride = await storage.getRide(id);
      if (!ride) {
        return res.status(404).json({ message: "Ride not found" });
      }
      res.json(ride);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/rides/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      const ride = await storage.updateRide(id, updates);
      if (!ride) {
        return res.status(404).json({ message: "Ride not found" });
      }
      
      const rideWithDetails = await storage.getRide(id);
      res.json(rideWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/rides/passenger/:passengerId", async (req, res) => {
    try {
      const passengerId = parseInt(req.params.passengerId);
      const rides = await storage.getRidesByPassenger(passengerId);
      res.json(rides);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/rides/driver/:driverId", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const rides = await storage.getRidesByDriver(driverId);
      res.json(rides);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/rides/passenger/:passengerId/active", async (req, res) => {
    try {
      const passengerId = parseInt(req.params.passengerId);
      const ride = await storage.getActiveRideByPassenger(passengerId);
      res.json(ride || null);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/rides/driver/:driverId/active", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const ride = await storage.getActiveRideByDriver(driverId);
      res.json(ride || null);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Rating routes
  app.post("/api/ratings", async (req, res) => {
    try {
      const ratingData = insertRatingSchema.parse(req.body);
      const rating = await storage.createRating(ratingData);
      res.json(rating);
    } catch (error) {
      res.status(400).json({ message: "Invalid rating data" });
    }
  });

  // Utility routes for fare calculation
  app.post("/api/calculate-fare", async (req, res) => {
    try {
      const { distance, rideType } = req.body;
      
      // Basic fare calculation (KSh)
      let baseFare = 50; // Base fare
      let perKmRate = 30; // Per kilometer
      
      if (rideType === "share") {
        perKmRate = 20; // Discounted for shared rides
      } else if (rideType === "premium") {
        baseFare = 100;
        perKmRate = 50; // Premium rates
      }
      
      const fare = baseFare + (distance * perKmRate);
      
      res.json({ 
        fare: Math.round(fare),
        breakdown: {
          baseFare,
          distanceFare: Math.round(distance * perKmRate),
          total: Math.round(fare)
        }
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid fare calculation data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
