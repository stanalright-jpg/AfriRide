import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertDriverSchema, insertRideSchema, insertRatingSchema } from "@shared/schema";
import { sendEmail, emailTemplates } from "./email";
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
      
      // Basic fare calculation (R)
      let baseFare = 25; // Base fare
      let perKmRate = 15; // Per kilometer
      
      if (rideType === "share") {
        perKmRate = 10; // Discounted for shared rides
      } else if (rideType === "premium") {
        baseFare = 50;
        perKmRate = 25; // Premium rates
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

  // Wallet routes
  app.get("/api/wallet/balance/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const balance = await storage.getWalletBalance(userId);
      res.json(balance);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/wallet/topup", async (req, res) => {
    try {
      const { amount, method } = req.body;
      const userId = req.session.userId;
      
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      // Simulate payment processing
      await storage.addWalletTransaction({
        userId,
        amount,
        type: 'credit',
        description: `Top-up via ${method}`,
      });

      // Create notification
      await storage.createNotification({
        userId,
        title: 'Wallet Top-up Successful',
        body: `R${amount} has been added to your wallet`,
        type: 'payment',
        data: { amount, method },
      });

      // Send confirmation email
      const user = await storage.getUser(userId);
      if (user) {
        const emailTemplate = emailTemplates.walletTopup(user.name, amount, method);
        await sendEmail({
          to: user.email,
          ...emailTemplate,
        });
      }

      res.json({ success: true, message: "Wallet topped up successfully" });
    } catch (error) {
      res.status(500).json({ message: "Payment processing failed" });
    }
  });

  app.get("/api/wallet/transactions/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const transactions = await storage.getWalletTransactions(userId);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // SOS routes
  app.post("/api/sos", async (req, res) => {
    try {
      const { rideId, location } = req.body;
      const userId = req.session.userId;
      
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const incident = await storage.createSOSIncident({
        userId,
        rideId: rideId || null,
        location,
      });

      // Create emergency notification
      await storage.createNotification({
        userId,
        title: 'Emergency Alert Triggered',
        body: 'Emergency services and contacts have been notified',
        type: 'emergency',
        data: { incidentId: incident.id, location },
      });

      // Get emergency contacts and notify them
      const contacts = await storage.getEmergencyContacts(userId);
      
      // Get user details for email
      const user = await storage.getUser(userId);
      if (user) {
        // Send SOS email to user
        const sosTemplate = emailTemplates.sosAlert(
          user.name, 
          typeof location === 'string' ? location : JSON.stringify(location),
          contacts.length
        );
        await sendEmail({
          to: user.email,
          ...sosTemplate,
        });

        // Send alerts to emergency contacts
        for (const contact of contacts) {
          await sendEmail({
            to: contact.email,
            subject: `EMERGENCY: ${user.name} needs help - AfriRide SOS`,
            text: `EMERGENCY ALERT\n\n${user.name} has activated SOS on AfriRide.\n\nLocation: ${typeof location === 'string' ? location : JSON.stringify(location)}\nTime: ${new Date().toLocaleString()}\n\nPlease check on their safety immediately.\n\nAfriRide Emergency Response`,
          });
        }
      }
      
      res.json({ 
        success: true, 
        incidentId: incident.id,
        message: "Emergency alert sent successfully",
        contactsNotified: contacts.length
      });
    } catch (error) {
      res.status(500).json({ message: "Emergency alert failed" });
    }
  });

  // Emergency contacts routes
  app.get("/api/emergency-contacts/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const contacts = await storage.getEmergencyContacts(userId);
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/emergency-contacts", async (req, res) => {
    try {
      const contactData = req.body;
      const userId = req.session.userId;
      
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const contact = await storage.createEmergencyContact({
        ...contactData,
        userId,
      });

      res.json(contact);
    } catch (error) {
      res.status(400).json({ message: "Invalid contact data" });
    }
  });

  // Driver badges routes
  app.get("/api/drivers/badges/:driverId", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const badges = await storage.getDriverBadges(driverId);
      res.json(badges);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/drivers/recent-ratings/:driverId", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const ratings = await storage.getRecentRatingsForDriver(driverId);
      res.json(ratings);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Notifications routes
  app.get("/api/notifications/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/notifications/:notificationId/read", async (req, res) => {
    try {
      const notificationId = parseInt(req.params.notificationId);
      await storage.markNotificationAsRead(notificationId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Trip tracking route for public sharing
  app.get("/api/track/:rideId", async (req, res) => {
    try {
      const rideId = parseInt(req.params.rideId);
      const ride = await storage.getRide(rideId);
      
      if (!ride) {
        return res.status(404).json({ message: "Trip not found" });
      }

      // Return public trip information
      res.json({
        id: ride.id,
        status: ride.status,
        pickupLocation: ride.pickupLocation,
        dropoffLocation: ride.dropoffLocation,
        fare: ride.fare,
        createdAt: ride.createdAt,
        driver: ride.driver ? {
          name: ride.driver.name,
          vehicle: `${ride.driver.driver?.vehicleModel} ${ride.driver.driver?.vehicleColor}`,
          rating: ride.driver.rating,
        } : null,
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // WhatsApp trip sharing route
  app.post("/api/share-trip", async (req, res) => {
    try {
      const { rideId, contactEmails } = req.body;
      const ride = await storage.getRide(rideId);
      
      if (!ride) {
        return res.status(404).json({ message: "Trip not found" });
      }

      const trackingUrl = `${req.protocol}://${req.get('host')}/track/${rideId}`;
      
      // Send sharing emails
      for (const email of contactEmails) {
        const vehicleInfo = ride.driver?.driver ? 
          `${ride.driver.driver.vehicleModel} ${ride.driver.driver.vehicleColor}` : 
          'Unknown vehicle';
        
        const emailTemplate = emailTemplates.tripSharing(
          ride.passenger?.name || 'Someone',
          ride.driver?.name || 'Unknown driver',
          vehicleInfo,
          trackingUrl
        );
        
        await sendEmail({
          to: email,
          ...emailTemplate,
        });
      }

      res.json({ 
        success: true, 
        message: "Trip shared successfully",
        trackingUrl,
        emailsSent: contactEmails.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to share trip" });
    }
  });

  // Quick login routes
  app.get('/api/auth/recent-users', async (req, res) => {
    try {
      const recentUsers = await storage.getRecentUsers();
      res.json(recentUsers);
    } catch (error) {
      console.error('Failed to get recent users:', error);
      res.status(500).json({ error: 'Failed to get recent users' });
    }
  });

  app.get('/api/auth/search-users', async (req, res) => {
    try {
      const { phone } = req.query;
      if (!phone || typeof phone !== 'string' || phone.length < 3) {
        return res.status(400).json({ error: 'Phone number must be at least 3 characters' });
      }
      
      const users = await storage.searchUsersByPhone(phone);
      res.json(users);
    } catch (error) {
      console.error('Failed to search users:', error);
      res.status(500).json({ error: 'Failed to search users' });
    }
  });

  app.post('/api/auth/quick-login', async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Update last login
      await storage.updateUserLastLogin(userId);

      // Get driver info if user is a driver
      let userWithDriver = { ...user };
      if (user.userType === 'driver') {
        const driver = await storage.getDriverByUserId(userId);
        userWithDriver.driver = driver;
      }

      res.json({ 
        user: userWithDriver,
        message: 'Quick login successful' 
      });
    } catch (error) {
      console.error('Quick login failed:', error);
      res.status(500).json({ error: 'Quick login failed' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
