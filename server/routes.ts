import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertDriverSchema, insertRideSchema, insertRatingSchema, insertDriverDocumentSchema, insertBackgroundCheckSchema, insertMpesaTransactionSchema, insertPushTokenSchema, insertChatSessionSchema, insertChatMessageSchema, insertDriverTrainingProgressSchema } from "@shared/schema";
import { sendEmail, emailTemplates } from "./email";
import { mpesaService } from "./mpesa";
import { notificationService } from "./notifications";
import { generateChatResponse, generateContextualResponse, detectIntent } from "./gemini";
import { groceryAPI } from "./grocery-apis";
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
        const driver = await storage.createDriver(driverData);
        
        // Initialize verification workflow for new drivers
        await storage.initializeVerificationWorkflow(driver.id);
      }
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ message: "Invalid registration data" });
    }
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      // Check if user exists
      const user = await storage.getUserByEmail(email);
      if (!user) {
        // Don't reveal if user exists or not for security
        return res.json({ message: "If an account with that email exists, a reset link has been sent." });
      }

      // In a real implementation, you would:
      // 1. Generate a reset token
      // 2. Store it with expiration
      // 3. Send email with reset link
      // For now, we'll just return success
      
      console.log(`Password reset requested for: ${email}`);
      res.json({ message: "If an account with that email exists, a reset link has been sent." });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ message: "Internal server error" });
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

  app.get("/api/drivers/female", async (req, res) => {
    try {
      const femaleDrivers = await storage.getAvailableFemaleDrivers();
      res.json(femaleDrivers);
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
      if (error.message && error.message.includes("Ladies-only rides")) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(400).json({ message: "Invalid ride data" });
      }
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
      } else if (rideType === "ladies_only") {
        baseFare = 30; // Slightly higher base for safety features
        perKmRate = 17; // Premium for female-only service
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

  app.post("/api/notifications/:notificationId/read", async (req, res) => {
    try {
      const notificationId = parseInt(req.params.notificationId);
      await storage.markNotificationAsRead(notificationId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.post("/api/notifications/mark-all-read", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      const notifications = await storage.getNotifications(userId);
      for (const notification of notifications) {
        if (!notification.isRead) {
          await storage.markNotificationAsRead(notification.id);
        }
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notifications as read" });
    }
  });

  // Create notification route (for testing and system notifications)
  app.post("/api/notifications", async (req, res) => {
    try {
      const { userId, title, message, type, data } = req.body;
      
      if (!userId || !title || !message) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const notification = await storage.createNotification({
        userId: parseInt(userId),
        title,
        message,
        type: type || "info",
        isRead: false,
        data: data ? JSON.stringify(data) : null
      });

      res.json(notification);
    } catch (error) {
      console.error("Error creating notification:", error);
      res.status(500).json({ message: "Failed to create notification" });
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

  // Enhanced SOS emergency routes
  app.post('/api/emergency/activate-sos', async (req, res) => {
    try {
      const { serviceId, location, timestamp } = req.body;
      const userId = req.session?.userId;
      
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      // Create SOS incident
      const sosIncident = await storage.createSOSIncident({
        userId,
        location,
        status: 'active'
      });

      // Get user and emergency contacts
      const user = await storage.getUser(userId);
      const emergencyContacts = await storage.getEmergencyContacts(userId);

      if (user && emergencyContacts.length > 0) {
        // Send emergency emails to contacts
        const contactEmails = emergencyContacts.map(contact => contact.email).filter(Boolean);
        
        for (const email of contactEmails) {
          const emergencyTemplate = emailTemplates.emergencyAlert(
            user.name,
            serviceId.toUpperCase(),
            `${location.lat}, ${location.lng}`,
            new Date(timestamp).toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' })
          );
          
          await sendEmail({
            to: email,
            ...emergencyTemplate,
          });
        }
      }

      res.json({ 
        success: true, 
        sosId: sosIncident.id,
        message: 'Emergency services contacted and contacts notified',
        emergencyNumbers: {
          saps: '10111',
          medical: '10177',
          universal: '112'
        }
      });
    } catch (error) {
      console.error('SOS activation failed:', error);
      res.status(500).json({ error: 'Failed to activate emergency services' });
    }
  });

  app.get('/api/emergency/status', async (req, res) => {
    try {
      const userId = req.session?.userId;
      
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const activeSOS = await storage.getActiveSOSIncidents(userId);
      const emergencyContacts = await storage.getEmergencyContacts(userId);

      res.json({ 
        activeSOS: activeSOS[0] || null,
        emergencyContacts
      });
    } catch (error) {
      console.error('Failed to get emergency status:', error);
      res.status(500).json({ error: 'Failed to get emergency status' });
    }
  });

  // Driver monetization routes
  app.get('/api/driver/earnings/:driverId', async (req, res) => {
    try {
      const { driverId } = req.params;
      const userId = req.session?.userId;
      
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const driver = await storage.getDriverByUserId(userId);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      const earnings = await storage.getDriverEarnings(driver.id);
      const totalEarnings = earnings.reduce((sum, e) => sum + parseFloat(e.netEarnings), 0);
      
      // Calculate weekly and monthly earnings
      const now = new Date();
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const weeklyEarnings = earnings
        .filter(e => e.createdAt && e.createdAt >= weekStart)
        .reduce((sum, e) => sum + parseFloat(e.netEarnings), 0);
        
      const monthlyEarnings = earnings
        .filter(e => e.createdAt && e.createdAt >= monthStart)
        .reduce((sum, e) => sum + parseFloat(e.netEarnings), 0);

      const bonuses = earnings
        .filter(e => e.earningsType === 'bonus' || e.earningsType === 'incentive')
        .reduce((sum, e) => sum + parseFloat(e.netEarnings), 0);

      const referralEarnings = earnings
        .filter(e => e.earningsType === 'referral')
        .reduce((sum, e) => sum + parseFloat(e.netEarnings), 0);

      const rides = await storage.getDriverRides(driver.id);
      
      res.json({
        totalEarnings,
        weeklyEarnings,
        monthlyEarnings,
        rideCount: rides.length,
        avgRating: driver.rating ? parseFloat(driver.rating) : 0,
        bonuses,
        referralEarnings
      });
    } catch (error) {
      console.error('Failed to get driver earnings:', error);
      res.status(500).json({ error: 'Failed to get earnings data' });
    }
  });

  app.get('/api/driver/incentives/:driverId', async (req, res) => {
    try {
      const userId = req.session?.userId;
      
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const driver = await storage.getDriverByUserId(userId);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      // Mock incentives data for now
      const incentives = [
        {
          id: 1,
          title: "Complete 20 rides this week",
          description: "Drive 20 trips to earn a performance bonus",
          reward: 100,
          progress: 12,
          target: 20,
          deadline: "Sunday",
          isCompleted: false
        },
        {
          id: 2,
          title: "Maintain 4.8+ rating",
          description: "Keep your rating above 4.8 for 30 days",
          reward: 250,
          progress: 15,
          target: 30,
          deadline: "Month end",
          isCompleted: false
        },
        {
          id: 3,
          title: "Peak hour champion",
          description: "Drive during 80% of peak hours this week",
          reward: 150,
          progress: 5,
          target: 8,
          deadline: "Friday",
          isCompleted: false
        }
      ];

      res.json(incentives);
    } catch (error) {
      console.error('Failed to get incentives:', error);
      res.status(500).json({ error: 'Failed to get incentives' });
    }
  });

  app.post('/api/driver/refer', async (req, res) => {
    try {
      const { phone } = req.body;
      const userId = req.session?.userId;
      
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const driver = await storage.getDriverByUserId(userId);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      // Check if phone number already exists
      const existingUser = await storage.getUserByPhone(phone);
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists with this phone number' });
      }

      // Create referral record
      const referral = await storage.createDriverReferral({
        referrerDriverId: driver.id,
        referredPhone: phone,
        status: 'pending',
        bonusAmount: "50.00"
      });

      // Send referral invitation (in real app, send SMS)
      console.log(`Referral invitation sent to ${phone} from driver ${driver.id}`);

      res.json({ 
        success: true, 
        referralId: referral.id,
        message: 'Referral invitation sent successfully' 
      });
    } catch (error) {
      console.error('Failed to send referral:', error);
      res.status(500).json({ error: 'Failed to send referral' });
    }
  });

  // Superadmin API routes
  app.get("/api/superadmin/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching all users:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/superadmin/drivers", async (req, res) => {
    try {
      const drivers = await storage.getAllDrivers();
      res.json(drivers);
    } catch (error) {
      console.error("Error fetching all drivers:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/superadmin/rides", async (req, res) => {
    try {
      const rides = await storage.getAllRides();
      res.json(rides);
    } catch (error) {
      console.error("Error fetching all rides:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/superadmin/ride-rates", async (req, res) => {
    try {
      const rates = await storage.getRideRates();
      res.json(rates);
    } catch (error) {
      console.error("Error fetching ride rates:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/superadmin/ride-rates/:rateId", async (req, res) => {
    try {
      const rateId = parseInt(req.params.rateId);
      const updates = req.body;
      const updatedRate = await storage.updateRideRates(rateId, updates);
      
      if (updatedRate) {
        res.json(updatedRate);
      } else {
        res.status(404).json({ error: "Rate not found" });
      }
    } catch (error) {
      console.error("Error updating ride rate:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/superadmin/commission-settings", async (req, res) => {
    try {
      const settings = await storage.getCommissionSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching commission settings:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/superadmin/commission-settings/:settingId", async (req, res) => {
    try {
      const settingId = parseInt(req.params.settingId);
      const updates = req.body;
      const updatedSetting = await storage.updateCommissionSettings(settingId, updates);
      
      if (updatedSetting) {
        res.json(updatedSetting);
      } else {
        res.status(404).json({ error: "Setting not found" });
      }
    } catch (error) {
      console.error("Error updating commission setting:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/superadmin/app-settings", async (req, res) => {
    try {
      const settings = await storage.getAppSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching app settings:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/superadmin/app-settings/:settingId", async (req, res) => {
    try {
      const settingId = parseInt(req.params.settingId);
      const { value, updatedBy } = req.body;
      const updatedSetting = await storage.updateAppSetting(settingId, value, updatedBy);
      
      if (updatedSetting) {
        res.json(updatedSetting);
      } else {
        res.status(404).json({ error: "Setting not found" });
      }
    } catch (error) {
      console.error("Error updating app setting:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/superadmin/users/:userId/suspend", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const success = await storage.suspendUser(userId);
      
      if (success) {
        res.json({ success: true, message: "User suspended successfully" });
      } else {
        res.status(404).json({ error: "User not found" });
      }
    } catch (error) {
      console.error("Error suspending user:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Training routes
  app.get("/api/training/modules", async (req, res) => {
    try {
      const modules = await storage.getTrainingModules();
      res.json(modules);
    } catch (error) {
      console.error("Error fetching training modules:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/training/progress/:driverId", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const progress = await storage.getDriverTrainingProgress(driverId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching training progress:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/training/start", async (req, res) => {
    try {
      const { driverId, moduleId } = req.body;
      
      const progressData = insertDriverTrainingProgressSchema.parse({
        driverId: parseInt(driverId),
        moduleId: parseInt(moduleId),
        status: "in_progress",
        videoWatched: false,
        quizScore: null,
        quizAttempts: 0
      });

      const progress = await storage.createDriverTrainingProgress(progressData);
      res.json(progress);
    } catch (error) {
      console.error("Error starting training:", error);
      res.status(500).json({ error: "Failed to start training" });
    }
  });

  app.post("/api/training/complete", async (req, res) => {
    try {
      const { progressId, quizScore, videoWatched } = req.body;
      
      const updates = {
        status: quizScore >= 80 ? "completed" : "failed",
        quizScore: parseInt(quizScore),
        videoWatched: Boolean(videoWatched),
        quizAttempts: 1
      };

      const progress = await storage.updateDriverTrainingProgress(parseInt(progressId), updates);
      res.json(progress);
    } catch (error) {
      console.error("Error completing training:", error);
      res.status(500).json({ error: "Failed to complete training" });
    }
  });

  // M-Pesa payment routes
  app.post("/api/mpesa/initiate", async (req, res) => {
    try {
      const { phoneNumber, amount, rideId, userId } = req.body;
      
      const result = await mpesaService.initiateSTKPush(
        phoneNumber,
        parseFloat(amount),
        rideId ? parseInt(rideId) : undefined,
        parseInt(userId)
      );
      
      res.json(result);
    } catch (error) {
      console.error("Error initiating M-Pesa payment:", error);
      res.status(500).json({ error: "Failed to initiate payment" });
    }
  });

  app.post("/api/mpesa/callback", async (req, res) => {
    try {
      await mpesaService.handleCallback(req.body);
      res.json({ success: true });
    } catch (error) {
      console.error("Error handling M-Pesa callback:", error);
      res.status(500).json({ error: "Callback processing failed" });
    }
  });

  // Push notification routes
  app.post("/api/notifications/register-token", async (req, res) => {
    try {
      const { userId, token, platform } = req.body;
      
      await notificationService.registerPushToken(
        parseInt(userId),
        token,
        platform
      );
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error registering push token:", error);
      res.status(500).json({ error: "Failed to register token" });
    }
  });

  // Chat routes
  app.post("/api/chat/session", async (req, res) => {
    try {
      const { userId, category, priority } = req.body;
      
      const sessionData = insertChatSessionSchema.parse({
        userId: parseInt(userId),
        adminId: null,
        status: "open",
        priority: priority || "normal",
        category: category || "general"
      });

      const session = await storage.createChatSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Error creating chat session:", error);
      res.status(500).json({ error: "Failed to create chat session" });
    }
  });

  app.post("/api/chat/message", async (req, res) => {
    try {
      const { sessionId, senderId, message, messageType, isBot } = req.body;
      
      const messageData = insertChatMessageSchema.parse({
        sessionId: parseInt(sessionId),
        senderId: parseInt(senderId),
        message,
        messageType: messageType || "text",
        isBot: Boolean(isBot)
      });

      const chatMessage = await storage.createChatMessage(messageData);
      
      // Generate AI response if this is a user message (not a bot message)
      if (!isBot) {
        // Get user context for better responses
        const user = await storage.getUser(senderId);
        const session = await storage.getChatSession(sessionId);
        const previousMessages = await storage.getChatMessages(sessionId);
        
        // Get user's current ride for context
        let currentRide = null;
        if (user?.userType === "passenger") {
          const activeRides = await storage.getActiveRideForPassenger(senderId);
          currentRide = activeRides;
        } else if (user?.userType === "driver") {
          const activeRides = await storage.getActiveRideForDriver(senderId);
          currentRide = activeRides;
        }

        // Build conversation history for context
        const conversationHistory = previousMessages.slice(-5).map(msg => ({
          role: msg.isBot ? "assistant" : "user",
          content: msg.message,
          timestamp: msg.createdAt?.toISOString() || new Date().toISOString()
        }));

        // Detect intent for better contextual responses
        const intent = await detectIntent(message);
        
        setTimeout(async () => {
          try {
            let aiResponse;
            
            // Generate contextual response based on intent
            if (intent.intent === "emergency") {
              aiResponse = await generateContextualResponse(message, {
                type: "emergency"
              });
            } else if (intent.intent === "ride_issue") {
              aiResponse = await generateContextualResponse(message, {
                type: "ride_issue",
                details: currentRide
              });
            } else if (intent.intent === "payment_issue") {
              aiResponse = await generateContextualResponse(message, {
                type: "payment_issue"
              });
            } else {
              // General chat response with full context
              aiResponse = await generateChatResponse(
                message,
                conversationHistory,
                {
                  name: user?.name,
                  role: user?.userType,
                  currentRide: currentRide
                }
              );
            }

            await storage.createChatMessage({
              sessionId: parseInt(sessionId),
              senderId: 1, // AI Assistant ID
              message: aiResponse,
              messageType: "text",
              isBot: true
            });
          } catch (error) {
            console.error("AI response generation error:", error);
            // Fallback response if AI fails
            await storage.createChatMessage({
              sessionId: parseInt(sessionId),
              senderId: 1,
              message: "Thank you for contacting AfriRide support. I'm having trouble processing your message right now, but our human support team will assist you shortly.",
              messageType: "text",
              isBot: true
            });
          }
        }, 1500); // Slight delay to simulate typing
      }
      
      res.json(chatMessage);
    } catch (error) {
      console.error("Error sending chat message:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  app.get("/api/chat/messages/:sessionId", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const messages = await storage.getChatMessages(sessionId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Driver Verification Routes
  app.get("/api/driver/verification/:driverId", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const verificationData = await storage.getDriverVerificationProgress(driverId);
      
      if (!verificationData) {
        return res.status(404).json({ message: "Driver not found" });
      }
      
      res.json(verificationData);
    } catch (error) {
      console.error("Error fetching verification data:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/driver/documents/upload", async (req, res) => {
    try {
      const { driverId, documentType, documentUrl, documentNumber, expiryDate } = req.body;
      
      const documentData = insertDriverDocumentSchema.parse({
        driverId: parseInt(driverId),
        documentType,
        documentUrl,
        documentNumber,
        expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      });

      const document = await storage.createDriverDocument(documentData);
      res.json(document);
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(500).json({ error: "Failed to upload document" });
    }
  });

  app.get("/api/driver/documents/:driverId", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const documents = await storage.getDriverDocuments(driverId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/driver/documents/:documentId", async (req, res) => {
    try {
      const documentId = parseInt(req.params.documentId);
      const updates = req.body;
      
      const document = await storage.updateDriverDocument(documentId, updates);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      
      res.json(document);
    } catch (error) {
      console.error("Error updating document:", error);
      res.status(500).json({ error: "Failed to update document" });
    }
  });

  app.post("/api/driver/background-check", async (req, res) => {
    try {
      const { driverId, checkType, provider } = req.body;
      
      // Create background check request
      const backgroundCheck = await storage.createBackgroundCheckResult({
        driverId: parseInt(driverId),
        checkType,
        provider: provider || 'internal',
        status: 'pending',
      });

      // In a real implementation, this would integrate with external services
      // For demo, we'll simulate different results based on checkType
      setTimeout(async () => {
        let result = 'clear';
        let score = 95;
        let details: any = {};

        if (checkType === 'criminal') {
          details = {
            criminalRecord: false,
            convictions: [],
            warrants: false,
            checkedDatabases: ['SAPS', 'DCS', 'SANCTION']
          };
        } else if (checkType === 'driving_record') {
          details = {
            licenseValid: true,
            violations: [],
            suspensions: false,
            points: 0,
            yearsLicensed: 5
          };
        } else if (checkType === 'identity') {
          details = {
            identityVerified: true,
            documentAuthentic: true,
            addressVerified: true,
            phoneVerified: true
          };
        }

        await storage.updateBackgroundCheckResult(backgroundCheck.id, {
          status: 'completed',
          result,
          score,
          details: JSON.stringify(details),
          completedAt: new Date(),
        });
      }, 2000); // Simulate 2-second processing time

      res.json(backgroundCheck);
    } catch (error) {
      console.error("Error initiating background check:", error);
      res.status(500).json({ error: "Failed to initiate background check" });
    }
  });

  app.get("/api/driver/background-checks/:driverId", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const backgroundChecks = await storage.getBackgroundCheckResults(driverId);
      res.json(backgroundChecks);
    } catch (error) {
      console.error("Error fetching background checks:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/driver/verification/initialize", async (req, res) => {
    try {
      const { driverId } = req.body;
      await storage.initializeDriverVerificationWorkflow(parseInt(driverId));
      res.json({ success: true });
    } catch (error) {
      console.error("Error initializing verification:", error);
      res.status(500).json({ error: "Failed to initialize verification workflow" });
    }
  });

  app.put("/api/driver/verification/status", async (req, res) => {
    try {
      const { driverId, status, notes } = req.body;
      await storage.updateDriverVerificationStatus(parseInt(driverId), status, notes);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating verification status:", error);
      res.status(500).json({ error: "Failed to update verification status" });
    }
  });

  app.get("/api/admin/pending-verifications", async (req, res) => {
    try {
      const pendingDrivers = await storage.getPendingDriverVerifications();
      res.json(pendingDrivers);
    } catch (error) {
      console.error("Error fetching pending verifications:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Payment routes
  app.get("/api/payment/methods", async (req, res) => {
    try {
      const { PAYMENT_PROVIDERS_BY_COUNTRY, SA_PAYMENT_PROVIDERS } = await import("./payments");
      const countryCode = req.query.country as string || 'ZA';
      const paymentMethods = PAYMENT_PROVIDERS_BY_COUNTRY[countryCode as keyof typeof PAYMENT_PROVIDERS_BY_COUNTRY] || SA_PAYMENT_PROVIDERS;
      res.json({ paymentMethods, countryCode });
    } catch (error) {
      console.error("Error loading payment methods:", error);
      res.status(500).json({ message: "Failed to load payment methods" });
    }
  });

  // Payment methods endpoint  
  app.get("/api/payment/methods", async (req, res) => {
    try {
      const { PAYMENT_PROVIDERS_BY_COUNTRY } = await import("./payments");
      const { country = 'ZA' } = req.query;
      
      const methods = PAYMENT_PROVIDERS_BY_COUNTRY[country as keyof typeof PAYMENT_PROVIDERS_BY_COUNTRY] || 
                     PAYMENT_PROVIDERS_BY_COUNTRY['ZA'];
      
      res.json({ 
        success: true, 
        methods: methods 
      });
    } catch (error) {
      console.error("Error fetching payment methods:", error);
      res.status(500).json({ success: false, error: "Failed to fetch payment methods" });
    }
  });

  app.post("/api/payment/calculate-fare", async (req, res) => {
    try {
      const { calculateFare } = await import("./payments");
      const { distance, duration, rideType, isRushHour, countryCode } = req.body;
      const fare = calculateFare(
        distance || 5, 
        duration || 15, 
        rideType || 'standard', 
        isRushHour || false, 
        countryCode || 'ZA'
      );
      res.json(fare);
    } catch (error) {
      console.error("Error calculating fare:", error);
      res.status(500).json({ message: "Failed to calculate fare" });
    }
  });

  app.post("/api/payment/initiate", async (req, res) => {
    try {
      const { processPayment } = await import("./payments");
      const { paymentMethod, amount, reference, customerData } = req.body;
      
      if (!paymentMethod || !amount || !reference || !customerData) {
        return res.status(400).json({ message: "Missing required payment data" });
      }

      const result = await processPayment(paymentMethod, amount, reference, customerData);
      res.json(result);
    } catch (error) {
      console.error("Error initiating payment:", error);
      res.status(500).json({ message: "Failed to initiate payment" });
    }
  });

  // Wallet balance endpoint
  app.get("/api/wallet/balance/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const balance = await storage.getUserWalletBalance(parseInt(userId));
      res.json({ balance });
    } catch (error) {
      console.error("Error fetching wallet balance:", error);
      res.status(500).json({ error: "Failed to fetch wallet balance" });
    }
  });

  // Wallet topup endpoint
  app.post("/api/wallet/topup", async (req, res) => {
    try {
      const { userId, amount, paymentMethod } = req.body;
      
      // In real implementation, process payment first
      // For now, just add to wallet balance
      await storage.updateUserWallet(parseInt(userId), parseFloat(amount));
      
      // Add wallet transaction record
      await storage.addWalletTransaction({
        userId: parseInt(userId),
        type: 'credit',
        amount: amount.toString(),
        description: `Wallet topup via ${paymentMethod}`,
        reference: `TOPUP-${Date.now()}`
      });
      
      const newBalance = await storage.getUserWalletBalance(parseInt(userId));
      res.json({ 
        success: true, 
        newBalance,
        message: "Wallet topped up successfully" 
      });
    } catch (error) {
      console.error("Error topping up wallet:", error);
      res.status(500).json({ error: "Failed to top up wallet" });
    }
  });

  // Payment webhooks
  app.post("/api/payment/ozow/notify", async (req, res) => {
    try {
      const { handleOzowNotification } = await import("./payments");
      handleOzowNotification(req, res);
    } catch (error) {
      console.error("Error handling Ozow notification:", error);
      res.status(500).send('Error');
    }
  });

  app.post("/api/payment/payfast/notify", async (req, res) => {
    try {
      const { handlePayFastNotification } = await import("./payments");
      handlePayFastNotification(req, res);
    } catch (error) {
      console.error("Error handling PayFast notification:", error);
      res.status(500).send('Error');
    }
  });

  // Wallet routes
  app.get("/api/wallet/balance/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const balance = await storage.getWalletBalance(userId);
      res.json({ balance: balance || 0 });
    } catch (error) {
      console.error("Error getting wallet balance:", error);
      res.status(500).json({ message: "Failed to get wallet balance" });
    }
  });

  app.post("/api/wallet/topup", async (req, res) => {
    try {
      const { userId, amount, paymentMethod } = req.body;
      // Process topup payment and add to wallet
      const result = await storage.addWalletFunds(userId, amount);
      res.json(result);
    } catch (error) {
      console.error("Error topping up wallet:", error);
      res.status(500).json({ message: "Failed to top up wallet" });
    }
  });

  const httpServer = createServer(app);
  // Scholar rides routes
  app.get("/api/scholar-rides/groups", async (req, res) => {
    try {
      const groups = await storage.getScholarRideGroups();
      res.json(groups);
    } catch (error) {
      console.error("Error fetching scholar ride groups:", error);
      res.status(500).json({ message: "Failed to fetch scholar ride groups" });
    }
  });

  app.post("/api/scholar-rides/join", async (req, res) => {
    try {
      const { groupId, studentId, pickupPointIndex } = req.body;
      
      if (!groupId || !studentId || pickupPointIndex === undefined) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      
      const member = await storage.joinScholarRideGroup(studentId, groupId, pickupPointIndex);
      res.json(member);
    } catch (error) {
      console.error("Error joining scholar ride group:", error);
      res.status(500).json({ message: "Failed to join scholar ride group" });
    }
  });

  // Subscription package routes
  app.get("/api/subscription-packages", async (req, res) => {
    try {
      const packages = await storage.getSubscriptionPackages();
      res.json(packages);
    } catch (error) {
      console.error("Error fetching subscription packages:", error);
      res.status(500).json({ message: "Failed to fetch subscription packages" });
    }
  });

  app.post("/api/subscriptions/purchase", async (req, res) => {
    try {
      const { packageId, userId } = req.body;
      
      if (!packageId || !userId) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      
      // Get package details
      const packages = await storage.getSubscriptionPackages();
      const selectedPackage = packages.find(p => p.id === packageId);
      
      if (!selectedPackage) {
        return res.status(404).json({ message: "Package not found" });
      }
      
      // Create subscription
      const subscription = await storage.createUserSubscription({
        userId,
        packageId,
        validityDays: selectedPackage.validityDays,
        purchasePrice: selectedPackage.price
      });
      
      res.json(subscription);
    } catch (error) {
      console.error("Error purchasing subscription:", error);
      res.status(500).json({ message: "Failed to purchase subscription" });
    }
  });

  app.get("/api/subscriptions/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const subscriptions = await storage.getUserSubscriptions(userId);
      res.json(subscriptions);
    } catch (error) {
      console.error("Error fetching user subscriptions:", error);
      res.status(500).json({ message: "Failed to fetch subscriptions" });
    }
  });

  app.get("/api/subscriptions/active/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const subscriptions = await storage.getActiveUserSubscriptions(userId);
      res.json(subscriptions);
    } catch (error) {
      console.error("Error fetching active subscriptions:", error);
      res.status(500).json({ message: "Failed to fetch active subscriptions" });
    }
  });

  // Grocery delivery routes
  app.get("/api/grocery/stores", async (req, res) => {
    try {
      const { lat, lng, radius } = req.query;
      
      if (!lat || !lng) {
        return res.status(400).json({ message: "Location coordinates required" });
      }

      const latitude = parseFloat(lat as string);
      const longitude = parseFloat(lng as string);
      const searchRadius = radius ? parseFloat(radius as string) : 10;

      // Import grocery API service
      const { groceryAPI } = await import("./grocery-apis");
      const stores = await groceryAPI.getStores(latitude, longitude, searchRadius);
      
      if (stores.length === 0) {
        return res.json({
          message: "No grocery stores found in your area. Please check that API keys are configured.",
          stores: [],
          configured_stores: ["picknpay", "checkers", "woolworths", "spar"].filter(store => process.env[`${store.toUpperCase()}_API_KEY`])
        });
      }

      res.json(stores);
    } catch (error) {
      console.error("Error fetching grocery stores:", error);
      res.status(500).json({ 
        message: "Failed to fetch stores from APIs",
        error: error.message,
        suggestion: "Please ensure grocery store API keys are configured in environment variables"
      });
    }
  });

  app.get("/api/grocery/categories", async (req, res) => {
    try {
      const { storeId, storeLocationId } = req.query;
      
      if (!storeId || !storeLocationId) {
        return res.status(400).json({ message: "Store ID and location ID required" });
      }

      const categories = await groceryAPI.getCategories(storeId as string, storeLocationId as string);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching grocery categories:", error);
      res.status(500).json({ 
        message: "Failed to fetch categories",
        error: error.message,
        suggestion: "Ensure the store API is properly configured and accessible"
      });
    }
  });

  app.get("/api/grocery/products", async (req, res) => {
    try {
      const { storeId, storeLocationId, categoryId, search } = req.query;
      
      if (!storeId || !storeLocationId) {
        return res.status(400).json({ message: "Store ID and location ID required" });
      }

      const products = await groceryAPI.getProducts(
        storeId as string, 
        storeLocationId as string, 
        categoryId as string, 
        search as string
      );
      
      res.json(products);
    } catch (error) {
      console.error("Error fetching grocery products:", error);
      res.status(500).json({ 
        message: "Failed to fetch products",
        error: error.message,
        suggestion: "Ensure the store API is properly configured and accessible"
      });
    }
  });

  // Real-time basket calculation
  app.post("/api/grocery/basket/calculate", async (req, res) => {
    try {
      const { storeId, storeLocationId, items } = req.body;
      
      if (!storeId || !storeLocationId || !items) {
        return res.status(400).json({ message: "Store ID, location ID, and items required" });
      }

      const basketTotal = await groceryAPI.calculateBasketTotal(storeId, storeLocationId, items);
      res.json(basketTotal);
    } catch (error) {
      console.error("Error calculating basket total:", error);
      res.status(500).json({ 
        message: "Failed to calculate basket total",
        error: error.message
      });
    }
  });

  // Create real grocery order
  app.post("/api/grocery/orders", async (req, res) => {
    try {
      const { storeId, storeLocationId, orderData } = req.body;
      
      if (!storeId || !storeLocationId || !orderData) {
        return res.status(400).json({ message: "Store ID, location ID, and order data required" });
      }

      const order = await groceryAPI.createOrder(storeId, storeLocationId, orderData);
      res.json(order);
    } catch (error) {
      console.error("Error creating grocery order:", error);
      res.status(500).json({ 
        message: "Failed to create order",
        error: error.message
      });
    }
  });

  // Get delivery estimate
  app.post("/api/grocery/delivery/estimate", async (req, res) => {
    try {
      const { storeId, storeLocationId, deliveryAddress } = req.body;
      
      if (!storeId || !storeLocationId || !deliveryAddress) {
        return res.status(400).json({ message: "Store ID, location ID, and delivery address required" });
      }

      const estimate = await groceryAPI.getDeliveryEstimate(storeId, storeLocationId, deliveryAddress);
      res.json(estimate);
    } catch (error) {
      console.error("Error getting delivery estimate:", error);
      res.status(500).json({ 
        message: "Failed to get delivery estimate",
        error: error.message
      });
    }
  });

  // Check product availability
  app.post("/api/grocery/availability", async (req, res) => {
    try {
      const { storeId, storeLocationId, productIds } = req.body;
      
      if (!storeId || !storeLocationId || !productIds) {
        return res.status(400).json({ message: "Store ID, location ID, and product IDs required" });
      }

      const availability = await groceryAPI.checkProductAvailability(storeId, storeLocationId, productIds);
      res.json(availability);
    } catch (error) {
      console.error("Error checking product availability:", error);
      res.status(500).json({ 
        message: "Failed to check availability",
        error: error.message
      });
    }
  });

  // Legacy support for mock data (fallback when APIs not configured)
  app.get("/api/grocery/mock-products", async (req, res) => {
    try {
      const allProducts = [
        // Fresh Produce
        { id: 1, storeId: 1, categoryId: 1, name: "Bananas", description: "Fresh yellow bananas", price: "18.99", unit: "kg", brand: "Local Farm", stockQuantity: 50, isAvailable: true, isOrganic: false, isOnSale: false },
        { id: 2, storeId: 1, categoryId: 1, name: "Apples - Red Delicious", description: "Crisp red apples", price: "32.99", unit: "kg", brand: "Ceres", stockQuantity: 30, isAvailable: true, isOrganic: true, isOnSale: true, originalPrice: "39.99" },
        { id: 3, storeId: 1, categoryId: 1, name: "Potatoes", description: "Fresh white potatoes", price: "25.50", unit: "2kg bag", brand: "Local Farm", stockQuantity: 25, isAvailable: true, isOrganic: false, isOnSale: false },
        { id: 4, storeId: 1, categoryId: 1, name: "Tomatoes", description: "Ripe red tomatoes", price: "45.00", unit: "kg", brand: "Local Farm", stockQuantity: 20, isAvailable: true, isOrganic: false, isOnSale: false },
        
        // Dairy & Eggs
        { id: 5, storeId: 1, categoryId: 3, name: "Fresh Milk", description: "Full cream fresh milk", price: "19.99", unit: "1L", brand: "Clover", stockQuantity: 40, isAvailable: true, isOrganic: false, isOnSale: false },
        { id: 6, storeId: 1, categoryId: 3, name: "Cheese - Cheddar", description: "Mature cheddar cheese", price: "85.99", unit: "500g", brand: "Fairview", stockQuantity: 15, isAvailable: true, isOrganic: false, isOnSale: true, originalPrice: "95.99" },
        { id: 7, storeId: 1, categoryId: 3, name: "Eggs", description: "Free range large eggs", price: "42.99", unit: "18 pack", brand: "Farmer Angus", stockQuantity: 30, isAvailable: true, isOrganic: true, isOnSale: false },
        
        // Meat & Seafood
        { id: 8, storeId: 1, categoryId: 2, name: "Chicken Breast", description: "Fresh chicken breast fillets", price: "89.99", unit: "kg", brand: "Country Fair", stockQuantity: 12, isAvailable: true, isOrganic: false, isOnSale: false },
        { id: 9, storeId: 1, categoryId: 2, name: "Beef Mince", description: "Premium beef mince", price: "125.00", unit: "kg", brand: "Chalmar", stockQuantity: 8, isAvailable: true, isOrganic: false, isOnSale: false },
        
        // Bakery
        { id: 10, storeId: 1, categoryId: 4, name: "White Bread", description: "Fresh white sliced bread", price: "16.99", unit: "700g loaf", brand: "Sasko", stockQuantity: 35, isAvailable: true, isOrganic: false, isOnSale: false },
        { id: 11, storeId: 1, categoryId: 4, name: "Croissants", description: "Butter croissants", price: "24.99", unit: "4 pack", brand: "Woolworths", stockQuantity: 20, isAvailable: true, isOrganic: false, isOnSale: true, originalPrice: "29.99" },
        
        // Pantry
        { id: 12, storeId: 1, categoryId: 5, name: "Rice - Basmati", description: "Premium basmati rice", price: "65.99", unit: "2kg", brand: "Tastic", stockQuantity: 25, isAvailable: true, isOrganic: false, isOnSale: false },
        { id: 13, storeId: 1, categoryId: 5, name: "Pasta - Spaghetti", description: "Durum wheat spaghetti", price: "18.50", unit: "500g", brand: "Fatti's & Moni's", stockQuantity: 40, isAvailable: true, isOrganic: false, isOnSale: false },
        
        // Beverages
        { id: 14, storeId: 1, categoryId: 6, name: "Coca Cola", description: "Classic Coca Cola", price: "19.99", unit: "2L", brand: "Coca Cola", stockQuantity: 50, isAvailable: true, isOrganic: false, isOnSale: false },
        { id: 15, storeId: 1, categoryId: 6, name: "Orange Juice", description: "100% pure orange juice", price: "28.99", unit: "1L", brand: "Liqui Fruit", stockQuantity: 20, isAvailable: true, isOrganic: false, isOnSale: true, originalPrice: "32.99" }
      ];

      let filteredProducts = allProducts;

      if (storeId) {
        filteredProducts = filteredProducts.filter(p => p.storeId === parseInt(storeId));
      }

      if (categoryId) {
        filteredProducts = filteredProducts.filter(p => p.categoryId === parseInt(categoryId));
      }

      if (search) {
        const searchTerm = search.toLowerCase();
        filteredProducts = filteredProducts.filter(p => 
          p.name.toLowerCase().includes(searchTerm) || 
          p.description.toLowerCase().includes(searchTerm) ||
          p.brand.toLowerCase().includes(searchTerm)
        );
      }

      res.json(filteredProducts);
    } catch (error) {
      console.error("Error fetching grocery products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.post("/api/grocery/orders", async (req, res) => {
    try {
      const orderData = req.body;
      
      // Generate a unique order number if not provided
      if (!orderData.orderNumber) {
        orderData.orderNumber = `GR${Date.now()}`;
      }

      // For now, just return success with sample order data
      // In a real implementation, this would save to database
      const order = {
        id: Math.floor(Math.random() * 10000),
        ...orderData,
        status: "pending",
        createdAt: new Date().toISOString()
      };

      res.json(order);
    } catch (error) {
      console.error("Error creating grocery order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Advanced AI-powered routes
  app.post("/api/ai/grocery-recommendations", async (req, res) => {
    try {
      const { userHistory, preferences, budget } = req.body;
      const { generateGroceryRecommendations } = await import("./gemini");
      
      const recommendations = await generateGroceryRecommendations(userHistory, preferences, budget);
      res.json(recommendations);
    } catch (error) {
      console.error("Error generating grocery recommendations:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  app.post("/api/ai/voice-order", async (req, res) => {
    try {
      const { audioTranscript, userContext } = req.body;
      const { processVoiceOrder } = await import("./gemini");
      
      const result = await processVoiceOrder(audioTranscript, userContext);
      res.json(result);
    } catch (error) {
      console.error("Error processing voice order:", error);
      res.status(500).json({ message: "Failed to process voice order" });
    }
  });

  app.post("/api/ai/smart-shopping-list", async (req, res) => {
    try {
      const { householdSize, dietaryPreferences, weeklyBudget, previousOrders } = req.body;
      const { generateSmartShoppingList } = await import("./gemini");
      
      const shoppingList = await generateSmartShoppingList(householdSize, dietaryPreferences, weeklyBudget, previousOrders);
      res.json(shoppingList);
    } catch (error) {
      console.error("Error generating smart shopping list:", error);
      res.status(500).json({ message: "Failed to generate shopping list" });
    }
  });

  app.post("/api/ai/delivery-optimization", async (req, res) => {
    try {
      const { rideRequests, driverLocations, trafficData } = req.body;
      const { predictDeliveryOptimization } = await import("./gemini");
      
      const optimization = await predictDeliveryOptimization(rideRequests, driverLocations, trafficData);
      res.json(optimization);
    } catch (error) {
      console.error("Error optimizing delivery routes:", error);
      res.status(500).json({ message: "Failed to optimize routes" });
    }
  });

  app.post("/api/ai/produce-quality", async (req, res) => {
    try {
      const { imageBase64, productType } = req.body;
      const { analyzeProduceQuality } = await import("./gemini");
      
      const analysis = await analyzeProduceQuality(imageBase64, productType);
      res.json(analysis);
    } catch (error) {
      console.error("Error analyzing produce quality:", error);
      res.status(500).json({ message: "Failed to analyze produce quality" });
    }
  });

  // Competitive pricing system (5% below competitors)
  app.get("/api/pricing/competitive", async (req, res) => {
    try {
      const competitorPrices = {
        uber: {
          rideBase: 25.00,
          ridePerKm: 8.50,
          foodDelivery: 12.00,
          groceryDelivery: 15.00,
          parcelDelivery: 20.00,
          scooterDelivery: 8.00
        },
        bolt: {
          rideBase: 22.00,
          ridePerKm: 7.80,
          foodDelivery: 10.50,
          groceryDelivery: 14.00,
          parcelDelivery: 18.00,
          scooterDelivery: 7.50
        },
        mrDelivery: {
          foodDelivery: 11.50,
          groceryDelivery: 13.50,
          parcelDelivery: 19.00,
          scooterDelivery: 8.50
        }
      };

      // Calculate 5% discount from lowest competitor prices with scooter rates
      const afriridePricing = {
        rideBase: Math.min(competitorPrices.uber.rideBase, competitorPrices.bolt.rideBase) * 0.95,
        ridePerKm: Math.min(competitorPrices.uber.ridePerKm, competitorPrices.bolt.ridePerKm) * 0.95,
        foodDelivery: Math.min(competitorPrices.uber.foodDelivery, competitorPrices.bolt.foodDelivery, competitorPrices.mrDelivery.foodDelivery) * 0.95,
        groceryDelivery: Math.min(competitorPrices.uber.groceryDelivery, competitorPrices.bolt.groceryDelivery, competitorPrices.mrDelivery.groceryDelivery) * 0.95,
        parcelDelivery: Math.min(competitorPrices.uber.parcelDelivery, competitorPrices.bolt.parcelDelivery, competitorPrices.mrDelivery.parcelDelivery) * 0.95,
        scooterDelivery: Math.min(competitorPrices.uber.scooterDelivery, competitorPrices.bolt.scooterDelivery, competitorPrices.mrDelivery.scooterDelivery) * 0.95,
        lastUpdated: new Date().toISOString()
      };

      res.json({
        afriride: afriridePricing,
        competitors: competitorPrices,
        savings: {
          rideBase: (competitorPrices.bolt.rideBase - afriridePricing.rideBase).toFixed(2),
          ridePerKm: (competitorPrices.bolt.ridePerKm - afriridePricing.ridePerKm).toFixed(2),
          foodDelivery: (competitorPrices.mrDelivery.foodDelivery - afriridePricing.foodDelivery).toFixed(2),
          groceryDelivery: (competitorPrices.bolt.groceryDelivery - afriridePricing.groceryDelivery).toFixed(2),
          parcelDelivery: (competitorPrices.bolt.parcelDelivery - afriridePricing.parcelDelivery).toFixed(2),
          scooterDelivery: (competitorPrices.bolt.scooterDelivery - afriridePricing.scooterDelivery).toFixed(2)
        }
      });
    } catch (error) {
      console.error("Error fetching competitive pricing:", error);
      res.status(500).json({ message: "Failed to fetch pricing" });
    }
  });

  // Vehicle age verification (11 year limit) with scooter support
  app.post("/api/drivers/verify-vehicle-age", async (req, res) => {
    try {
      const { vehicleYear, vehicleType = "car", currentYear = new Date().getFullYear() } = req.body;
      
      const vehicleAge = currentYear - vehicleYear;
      const maxAge = vehicleType === "scooter" ? 8 : 11; // Stricter age limit for scooters
      const isEligible = vehicleAge <= maxAge;
      
      const vehicleTypeInfo = {
        car: { maxAge: 11, benefits: ["4+ passengers", "Weather protection", "Large cargo space"] },
        scooter: { maxAge: 8, benefits: ["Fast urban delivery", "70% lower fuel costs", "Easy parking", "Eco-friendly"] },
        motorcycle: { maxAge: 10, benefits: ["Medium cargo capacity", "Traffic maneuverability", "Fuel efficient"] },
        bakkie: { maxAge: 12, benefits: ["Large cargo capacity", "Grocery bulk orders", "Furniture delivery"] }
      };
      
      res.json({
        vehicleAge,
        maxAge,
        vehicleType,
        isEligible,
        message: isEligible 
          ? `${vehicleType.charAt(0).toUpperCase() + vehicleType.slice(1)} is ${vehicleAge} years old and eligible for AfriRide`
          : `${vehicleType.charAt(0).toUpperCase() + vehicleType.slice(1)} is ${vehicleAge} years old. Maximum age allowed is ${maxAge} years`,
        vehicleInfo: vehicleTypeInfo[vehicleType as keyof typeof vehicleTypeInfo],
        recommendations: isEligible ? [
          `Perfect for ${vehicleType === "scooter" ? "food & parcel delivery" : vehicleType === "bakkie" ? "grocery & large parcel delivery" : "all services"}`,
          "Complete safety inspection",
          "Register for appropriate service certifications"
        ] : [
          "Consider upgrading to a newer vehicle",
          vehicleType === "scooter" ? "Scooters have stricter age requirements due to safety" : "Check if vehicle qualifies for special exemptions",
          "Contact support for vehicle replacement options"
        ]
      });
    } catch (error) {
      console.error("Error verifying vehicle age:", error);
      res.status(500).json({ message: "Failed to verify vehicle age" });
    }
  });

  // Multi-service driver training with scooter integration
  app.get("/api/drivers/training/multi-service", async (req, res) => {
    try {
      const { driverId } = req.query;
      
      const trainingModules = [
        {
          id: 1,
          service: "rides",
          title: "Professional Ride Services",
          duration: 45,
          topics: ["Customer service", "Vehicle maintenance", "Safety protocols", "Route optimization"],
          certification: "Ride Service Certified",
          vehicleTypes: ["sedan", "hatchback", "SUV"],
          required: true
        },
        {
          id: 2,
          service: "food",
          title: "Food Delivery Excellence",
          duration: 30,
          topics: ["Food safety", "Temperature control", "Restaurant partnerships", "Quality assurance", "Scooter thermal bags"],
          certification: "Food Handler Certified",
          vehicleTypes: ["scooter", "motorcycle", "car"],
          required: false
        },
        {
          id: 3,
          service: "grocery",
          title: "Grocery Shopping & Delivery",
          duration: 60,
          topics: ["Produce selection", "Customer substitutions", "Inventory management", "Cold chain", "Scooter cargo management"],
          certification: "Personal Shopper Certified",
          vehicleTypes: ["scooter", "motorcycle", "car", "bakkie"],
          required: false
        },
        {
          id: 4,
          service: "parcel",
          title: "Secure Parcel Delivery",
          duration: 25,
          topics: ["Package handling", "Proof of delivery", "Security protocols", "Fragile items", "Scooter courier techniques"],
          certification: "Courier Certified",
          vehicleTypes: ["scooter", "motorcycle", "car"],
          required: false
        },
        {
          id: 5,
          service: "scooter",
          title: "Scooter Operations & Safety",
          duration: 35,
          topics: ["Traffic navigation", "Weather conditions", "Load balancing", "Fuel efficiency", "Urban mobility"],
          certification: "Scooter Operator Certified",
          vehicleTypes: ["scooter"],
          required: true
        }
      ];

      res.json({
        modules: trainingModules,
        estimatedCompletion: "3-5 hours",
        certificationLevels: [
          { level: "Basic", services: ["rides"], vehicleTypes: ["car"], earnings: "Standard rates" },
          { level: "Courier", services: ["food", "parcel"], vehicleTypes: ["scooter", "motorcycle"], earnings: "+15% bonus" },
          { level: "Advanced", services: ["rides", "food"], vehicleTypes: ["car", "scooter"], earnings: "+20% bonus" },
          { level: "Expert", services: ["rides", "food", "grocery"], vehicleTypes: ["car", "scooter", "bakkie"], earnings: "+30% bonus" },
          { level: "Master", services: ["rides", "food", "grocery", "parcel"], vehicleTypes: ["car", "scooter", "motorcycle", "bakkie"], earnings: "+40% bonus" }
        ],
        scooterBenefits: [
          "Faster delivery times in congested areas",
          "Lower fuel costs (up to 70% savings)",
          "Easier parking and navigation",
          "Environmental sustainability bonus",
          "Higher delivery volume capacity"
        ]
      });
    } catch (error) {
      console.error("Error fetching training modules:", error);
      res.status(500).json({ message: "Failed to fetch training modules" });
    }
  });

  // Performance optimization insights
  app.get("/api/analytics/performance-insights", async (req, res) => {
    try {
      const insights = {
        deliveryEfficiency: {
          current: 87,
          target: 95,
          improvement: "Route optimization can save 12 minutes per delivery",
          recommendations: [
            "Use AI route planning for multi-stop deliveries",
            "Group nearby orders for batch delivery",
            "Implement predictive traffic analysis"
          ]
        },
        customerSatisfaction: {
          current: 4.6,
          target: 4.8,
          improvement: "Focus on communication and delivery time accuracy",
          recommendations: [
            "Send proactive delivery updates",
            "Improve ETA accuracy with real-time tracking",
            "Train drivers in customer service excellence"
          ]
        },
        fuelSavings: {
          current: 15,
          target: 25,
          improvement: "R150 savings per driver per week possible",
          recommendations: [
            "Optimize delivery clustering",
            "Use electric vehicles in high-density areas",
            "Implement eco-driving training"
          ]
        },
        crossSelling: {
          current: 12,
          target: 30,
          improvement: "18% increase in average order value possible",
          recommendations: [
            "Suggest complementary services during booking",
            "Offer bundle discounts for multiple services",
            "Use AI to predict customer needs"
          ]
        }
      };

      res.json(insights);
    } catch (error) {
      console.error("Error fetching performance insights:", error);
      res.status(500).json({ message: "Failed to fetch insights" });
    }
  });

  // Driver partnerships and onboarding
  app.post("/api/partnerships/supermarket", async (req, res) => {
    try {
      const partnerships = [
        {
          id: 1,
          name: "Pick n Pay",
          status: "active",
          commissionRate: 3.5,
          bulkDiscounts: true,
          priorityPickup: true,
          dedicatedZones: ["Menlyn Park", "Brooklyn Mall", "Centurion Mall"],
          contactPerson: "Sarah Mbeki",
          phone: "+27 12 345 6789",
          email: "partnerships@picknpay.co.za"
        },
        {
          id: 2,
          name: "Checkers",
          status: "negotiating",
          commissionRate: 4.0,
          bulkDiscounts: true,
          priorityPickup: false,
          dedicatedZones: ["Hatfield Plaza", "Woodlands Boulevard"],
          contactPerson: "Michael van der Merwe",
          phone: "+27 12 456 7890",
          email: "business@checkers.co.za"
        },
        {
          id: 3,
          name: "Woolworths Food",
          status: "pending",
          commissionRate: 5.0,
          bulkDiscounts: false,
          priorityPickup: true,
          dedicatedZones: ["Sandton City", "V&A Waterfront"],
          contactPerson: "Amanda Johnson",
          phone: "+27 11 567 8901",
          email: "corporate@woolworths.co.za"
        }
      ];
      
      res.json(partnerships);
    } catch (error) {
      console.error("Error fetching partnerships:", error);
      res.status(500).json({ message: "Failed to fetch partnerships" });
    }
  });

  // Quality assurance system
  app.post("/api/quality/rating", async (req, res) => {
    try {
      const { orderId, serviceType, ratings, feedback, photos } = req.body;
      
      // Sample quality assurance data
      const qualityReport = {
        orderId,
        serviceType,
        overallScore: ratings.overall || 0,
        categories: {
          freshness: ratings.freshness || 0,
          packaging: ratings.packaging || 0,
          delivery: ratings.delivery || 0,
          communication: ratings.communication || 0
        },
        feedback,
        photos: photos || [],
        timestamp: new Date().toISOString(),
        followUpRequired: ratings.overall < 4,
        compensationOffered: ratings.overall < 3
      };

      res.json(qualityReport);
    } catch (error) {
      console.error("Error processing quality rating:", error);
      res.status(500).json({ message: "Failed to process rating" });
    }
  });

  // Revenue optimization features
  app.get("/api/revenue/cross-sell", async (req, res) => {
    try {
      const { userId, currentService } = req.query;
      
      const crossSellSuggestions = {
        ride: [
          { service: "grocery", message: "Pick up groceries on your way home?", discount: 10 },
          { service: "food", message: "Hungry? Order food to your destination", discount: 15 }
        ],
        grocery: [
          { service: "ride", message: "Need a ride after delivery?", discount: 20 },
          { service: "parcel", message: "Send a gift with your groceries", discount: 5 }
        ],
        food: [
          { service: "grocery", message: "Get groceries delivered tomorrow", discount: 12 },
          { service: "ride", message: "Book your ride home now", discount: 18 }
        ],
        parcel: [
          { service: "ride", message: "Need a ride to the pickup location?", discount: 25 },
          { service: "grocery", message: "Add groceries to your delivery", discount: 8 }
        ]
      };

      res.json(crossSellSuggestions[currentService] || []);
    } catch (error) {
      console.error("Error generating cross-sell suggestions:", error);
      res.status(500).json({ message: "Failed to generate suggestions" });
    }
  });

  return httpServer;
}
