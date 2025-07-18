import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertDriverSchema, insertRideSchema, insertRatingSchema, insertDriverDocumentSchema, insertBackgroundCheckSchema, insertMpesaTransactionSchema, insertPushTokenSchema, insertChatSessionSchema, insertChatMessageSchema, insertDriverTrainingProgressSchema } from "@shared/schema";
import { sendEmail, emailTemplates } from "./email";
import { mpesaService } from "./mpesa";
import { notificationService } from "./notifications";
import { generateChatResponse, generateContextualResponse, detectIntent } from "./gemini";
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
          femaleOnlyRides: req.body.femaleOnlyRides || false,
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

  // Get available female drivers for female-only rides
  app.get("/api/drivers/female-only", async (req, res) => {
    try {
      const femaleDrivers = await storage.getFemaleDrivers();
      res.json(femaleDrivers);
    } catch (error) {
      console.error("Error fetching female drivers:", error);
      res.status(500).json({ error: "Failed to fetch female drivers" });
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
  // Restaurant endpoints for food delivery service
  app.get("/api/restaurants", async (req, res) => {
    try {
      // Mock restaurants for now - will be replaced with database call
      const mockRestaurants = [
        {
          id: 1,
          name: "Mama's Kitchen",
          description: "Authentic South African cuisine",
          address: "123 Main Street, Johannesburg",
          location: { lat: -26.2041, lng: 28.0473 },
          phone: "+27 11 123 4567",
          email: "info@mamaskitchen.co.za",
          imageUrl: "/api/placeholder/300/200",
          isActive: true,
          deliveryFee: "15.00",
          minimumOrder: "50.00",
          estimatedDeliveryTime: 30,
          rating: "4.5",
          totalOrders: 1250,
          createdAt: new Date().toISOString()
        },
        {
          id: 2,
          name: "Pizza Palace",
          description: "Fresh wood-fired pizzas",
          address: "456 Oak Avenue, Pretoria",
          location: { lat: -25.7479, lng: 28.2293 },
          phone: "+27 12 987 6543",
          email: "orders@pizzapalace.co.za",
          imageUrl: "/api/placeholder/300/200",
          isActive: true,
          deliveryFee: "12.00",
          minimumOrder: "80.00",
          estimatedDeliveryTime: 25,
          rating: "4.2",
          totalOrders: 890,
          createdAt: new Date().toISOString()
        },
        {
          id: 3,
          name: "Burger Junction",
          description: "Gourmet burgers and fries",
          address: "789 Park Road, Cape Town",
          location: { lat: -33.9249, lng: 18.4241 },
          phone: "+27 21 555 0123",
          email: "hello@burgerjunction.co.za",
          imageUrl: "/api/placeholder/300/200",
          isActive: true,
          deliveryFee: "18.00",
          minimumOrder: "60.00",
          estimatedDeliveryTime: 20,
          rating: "4.7",
          totalOrders: 2100,
          createdAt: new Date().toISOString()
        }
      ];
      res.json(mockRestaurants);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
      res.status(500).json({ error: "Failed to fetch restaurants" });
    }
  });

  app.get("/api/restaurants/:id/menu", async (req, res) => {
    try {
      const restaurantId = parseInt(req.params.id);
      // Mock menu items for now
      const mockMenuItems = [
        {
          id: 1,
          restaurantId: 1,
          name: "Boerewors & Pap",
          description: "Traditional South African sausage with maize meal",
          price: "85.00",
          category: "Main Course",
          imageUrl: "/api/placeholder/200/150",
          isAvailable: true,
          preparationTime: 20
        },
        {
          id: 2,
          restaurantId: 1,
          name: "Bunny Chow",
          description: "Curry served in a hollowed-out bread loaf",
          price: "65.00",
          category: "Main Course",
          imageUrl: "/api/placeholder/200/150",
          isAvailable: true,
          preparationTime: 15
        },
        {
          id: 3,
          restaurantId: 2,
          name: "Margherita Pizza",
          description: "Fresh mozzarella, tomato sauce, and basil",
          price: "120.00",
          category: "Pizza",
          imageUrl: "/api/placeholder/200/150",
          isAvailable: true,
          preparationTime: 18
        },
        {
          id: 4,
          restaurantId: 3,
          name: "Classic Beef Burger",
          description: "Juicy beef patty with lettuce, tomato, and cheese",
          price: "95.00",
          category: "Burger",
          imageUrl: "/api/placeholder/200/150",
          isAvailable: true,
          preparationTime: 12
        }
      ];
      
      const filteredItems = mockMenuItems.filter(item => item.restaurantId === restaurantId);
      res.json(filteredItems);
    } catch (error) {
      console.error("Error fetching menu items:", error);
      res.status(500).json({ error: "Failed to fetch menu items" });
    }
  });

  // Food order endpoints
  app.post("/api/food-orders", async (req, res) => {
    try {
      const { userId, restaurantId, items, deliveryAddress, paymentMethod, specialInstructions } = req.body;
      
      // Calculate totals
      const subtotal = items.reduce((sum: number, item: any) => sum + (parseFloat(item.price) * item.quantity), 0);
      const deliveryFee = 15.00; // Default delivery fee
      const total = subtotal + deliveryFee;
      
      // Create food order (mock for now)
      const newOrder = {
        id: Date.now(),
        userId,
        restaurantId,
        items,
        subtotal: subtotal.toFixed(2),
        deliveryFee: deliveryFee.toFixed(2),
        total: total.toFixed(2),
        status: "pending",
        paymentMethod,
        paymentStatus: "pending",
        specialInstructions,
        estimatedDeliveryTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutes from now
        createdAt: new Date().toISOString()
      };
      
      res.json(newOrder);
    } catch (error) {
      console.error("Error creating food order:", error);
      res.status(500).json({ error: "Failed to create food order" });
    }
  });

  // Driver verification and background check endpoints
  app.get("/api/driver/verification/:driverId", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const verificationSteps = await storage.getDriverVerificationSteps(driverId);
      const documents = await storage.getDriverDocuments(driverId);
      const backgroundChecks = await storage.getBackgroundChecks(driverId);
      const driver = await storage.getDriver(driverId);
      
      res.json({
        driver,
        verificationSteps,
        documents,
        backgroundChecks
      });
    } catch (error) {
      console.error("Error fetching verification data:", error);
      res.status(500).json({ error: "Failed to fetch verification data" });
    }
  });

  app.post("/api/driver/documents", async (req, res) => {
    try {
      const document = await storage.createDriverDocument(req.body);
      
      // Check if this completes a verification step
      await storage.updateVerificationStep(req.body.driverId, "document_upload", {
        stepStatus: "completed",
        completedAt: new Date(),
        notes: `${req.body.documentType} uploaded successfully`
      });
      
      res.json(document);
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(400).json({ error: "Invalid document data" });
    }
  });

  app.post("/api/driver/verification/:driverId/initialize", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      await storage.initializeVerificationWorkflow(driverId);
      res.json({ success: true, message: "Verification workflow initialized" });
    } catch (error) {
      console.error("Error initializing verification workflow:", error);
      res.status(500).json({ error: "Failed to initialize verification workflow" });
    }
  });

  app.post("/api/driver/background-check", async (req, res) => {
    try {
      const { driverId, checkType } = req.body;
      
      // Simulate background check initiation
      const backgroundCheck = await storage.createBackgroundCheck({
        driverId,
        checkType,
        provider: "afriride_internal",
        status: "pending",
        requestedAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      });
      
      // For demo purposes, simulate an async background check process
      setTimeout(async () => {
        try {
          // Simulate background check results
          const mockResults = {
            criminal: { result: "clear", score: 95, details: { offenses: 0, clean_record: true } },
            driving_record: { result: "clear", score: 88, details: { violations: 1, points: 2, last_violation: "2022-03-15" } },
            identity: { result: "clear", score: 100, details: { verified: true, confidence: "high" } }
          };
          
          const result = mockResults[checkType as keyof typeof mockResults] || { result: "clear", score: 90, details: {} };
          
          await storage.updateBackgroundCheck(backgroundCheck.id, {
            status: "completed",
            result: result.result,
            score: result.score,
            details: result.details,
            completedAt: new Date()
          });
          
          // Update verification step
          await storage.updateVerificationStep(driverId, "background_check", {
            stepStatus: result.result === "clear" ? "completed" : "failed",
            completedAt: new Date(),
            notes: `${checkType} background check ${result.result}`
          });
          
          console.log(`Background check ${backgroundCheck.id} completed: ${result.result}`);
        } catch (error) {
          console.error("Error completing background check:", error);
        }
      }, 5000); // 5 second delay for demo
      
      res.json({ 
        success: true, 
        backgroundCheckId: backgroundCheck.id,
        message: "Background check initiated successfully"
      });
    } catch (error) {
      console.error("Error initiating background check:", error);
      res.status(500).json({ error: "Failed to initiate background check" });
    }
  });

  app.patch("/api/driver/verification/:driverId", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const { verificationStatus, verificationNotes, backgroundCheckStatus, verificationScore, riskLevel } = req.body;
      
      const driver = await storage.updateDriver(driverId, {
        verificationStatus,
        verificationNotes,
        backgroundCheckStatus,
        verificationScore,
        riskLevel,
        verificationCompletedAt: verificationStatus === "approved" ? new Date() : undefined,
        isVerified: verificationStatus === "approved"
      });
      
      // Create notification for driver
      const driverUser = await storage.getUserByDriverId(driverId);
      if (driverUser) {
        await storage.createNotification({
          userId: driverUser.id,
          title: `Verification ${verificationStatus}`,
          body: verificationStatus === "approved" 
            ? "Congratulations! Your verification is complete. You can now start accepting rides."
            : `Your verification status has been updated to: ${verificationStatus}`,
          type: "verification",
          data: { driverId, verificationStatus }
        });
      }
      
      res.json(driver);
    } catch (error) {
      console.error("Error updating verification status:", error);
      res.status(500).json({ error: "Failed to update verification status" });
    }
  });

  app.get("/api/admin/verification-queue", async (req, res) => {
    try {
      const pendingVerifications = await storage.getPendingVerifications();
      res.json(pendingVerifications);
    } catch (error) {
      console.error("Error fetching verification queue:", error);
      res.status(500).json({ error: "Failed to fetch verification queue" });
    }
  });

  return httpServer;
}
