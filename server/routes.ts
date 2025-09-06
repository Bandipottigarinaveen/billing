import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertPlanSchema, insertSupportTicketSchema, insertTicketMessageSchema } from "@shared/schema";

// Initialize Stripe only if API key is available
let stripe: Stripe | null = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-08-27.basil",
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Plan routes
  app.get('/api/plans', async (req, res) => {
    try {
      const plans = await storage.getPlans();
      res.json(plans);
    } catch (error) {
      console.error("Error fetching plans:", error);
      res.status(500).json({ message: "Failed to fetch plans" });
    }
  });

  // Seed demo plans (for demo purposes)
  app.post('/api/seed-plans', async (req, res) => {
    try {
      const demoPlans = [
        {
          name: "Starter",
          description: "Perfect for individuals getting started",
          price: "9.99",
          stripePriceId: null,
          features: ["Up to 5 users", "10GB storage", "Email support", "Basic API access"],
          maxUsers: 5,
          storage: "10GB",
          support: "Email"
        },
        {
          name: "Professional", 
          description: "Ideal for growing teams and businesses",
          price: "29.99",
          stripePriceId: null,
          features: ["Up to 25 users", "100GB storage", "Priority support", "Full API access", "Advanced analytics"],
          maxUsers: 25,
          storage: "100GB", 
          support: "Priority"
        },
        {
          name: "Enterprise",
          description: "For large organizations with advanced needs",
          price: "99.99",
          stripePriceId: null,
          features: ["Unlimited users", "1TB storage", "24/7 phone support", "Full API + Premium features", "Custom analytics", "Dedicated account manager"],
          maxUsers: null,
          storage: "1TB",
          support: "24/7 Phone"
        }
      ];

      const createdPlans = [];
      for (const planData of demoPlans) {
        const plan = await storage.createPlan(planData);
        createdPlans.push(plan);
      }

      res.json({ message: "Demo plans created successfully", plans: createdPlans });
    } catch (error) {
      console.error("Error creating demo plans:", error);
      res.status(500).json({ message: "Failed to create demo plans" });
    }
  });

  app.post('/api/plans', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const planData = insertPlanSchema.parse(req.body);
      const plan = await storage.createPlan(planData);
      res.json(plan);
    } catch (error) {
      console.error("Error creating plan:", error);
      res.status(500).json({ message: "Failed to create plan" });
    }
  });

  // Subscription routes
  app.get('/api/subscription', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const subscription = await storage.getUserSubscription(userId);
      res.json(subscription);
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  app.post('/api/create-subscription', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { planId } = req.body;
      
      let user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const plan = await storage.getPlan(planId);
      if (!plan) {
        return res.status(404).json({ message: "Plan not found" });
      }

      // Check if user already has an active subscription
      const existingSubscription = await storage.getUserSubscription(userId);
      if (existingSubscription && existingSubscription.status === 'active') {
        return res.status(400).json({ message: "User already has an active subscription" });
      }

      // For demo mode, create subscription directly without payment processing
      const currentDate = new Date();
      const nextMonth = new Date(currentDate);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      // Save subscription to database
      const subscription = await storage.createSubscription({
        userId,
        planId,
        stripeSubscriptionId: `demo_sub_${Date.now()}`,
        status: 'active',
        currentPeriodStart: currentDate,
        currentPeriodEnd: nextMonth,
      });

      // Create a demo invoice record
      await storage.createInvoice({
        userId,
        subscriptionId: subscription.id,
        stripeInvoiceId: `demo_inv_${Date.now()}`,
        number: `INV-${Date.now().toString().slice(-6)}`,
        amount: plan.price,
        currency: 'usd',
        status: 'paid',
        paidAt: currentDate,
        dueDate: currentDate,
        invoiceUrl: '#'
      });

      res.json({
        subscriptionId: subscription.id,
        success: true,
        message: "Subscription created successfully!"
      });
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Failed to create subscription" });
    }
  });

  // Invoice routes
  app.get('/api/invoices', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const invoices = await storage.getUserInvoices(userId);
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  // Support ticket routes
  app.get('/api/tickets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      let tickets;
      if (user?.isAdmin) {
        tickets = await storage.getAllTickets();
      } else {
        tickets = await storage.getUserTickets(userId);
      }
      
      res.json(tickets);
    } catch (error) {
      console.error("Error fetching tickets:", error);
      res.status(500).json({ message: "Failed to fetch tickets" });
    }
  });

  app.post('/api/tickets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ticketData = insertSupportTicketSchema.parse({
        ...req.body,
        userId,
      });
      
      const ticket = await storage.createTicket(ticketData);
      res.json(ticket);
    } catch (error) {
      console.error("Error creating ticket:", error);
      res.status(500).json({ message: "Failed to create ticket" });
    }
  });

  app.get('/api/tickets/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ticketId = req.params.id;
      
      const ticket = await storage.getTicket(ticketId);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      const user = await storage.getUser(userId);
      // Users can only see their own tickets, admins can see all
      if (ticket.userId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }

      const messages = await storage.getTicketMessages(ticketId);
      res.json({ ticket, messages });
    } catch (error) {
      console.error("Error fetching ticket:", error);
      res.status(500).json({ message: "Failed to fetch ticket" });
    }
  });

  app.post('/api/tickets/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ticketId = req.params.id;
      
      const ticket = await storage.getTicket(ticketId);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      const user = await storage.getUser(userId);
      if (ticket.userId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }

      const messageData = insertTicketMessageSchema.parse({
        ...req.body,
        ticketId,
        userId,
      });
      
      const message = await storage.addTicketMessage(messageData);
      
      // Update ticket status if it was resolved
      if (req.body.resolveTicket && user?.isAdmin) {
        await storage.updateTicket(ticketId, { status: 'resolved' });
      }
      
      res.json(message);
    } catch (error) {
      console.error("Error adding message:", error);
      res.status(500).json({ message: "Failed to add message" });
    }
  });

  app.put('/api/tickets/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ticketId = req.params.id;
      
      const user = await storage.getUser(userId);
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const ticket = await storage.updateTicket(ticketId, req.body);
      res.json(ticket);
    } catch (error) {
      console.error("Error updating ticket:", error);
      res.status(500).json({ message: "Failed to update ticket" });
    }
  });

  // Admin analytics routes
  app.get('/api/admin/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const [totalUsers, activeSubscriptions, pendingTickets, monthlyRevenue] = await Promise.all([
        storage.getTotalUsers(),
        storage.getActiveSubscriptions(),
        storage.getPendingTickets(),
        storage.getMonthlyRevenue(),
      ]);

      res.json({
        totalUsers,
        activeSubscriptions,
        pendingTickets,
        monthlyRevenue,
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Webhook for Stripe events
  app.post('/api/webhook/stripe', async (req, res) => {
    if (!stripe) {
      console.log('Stripe webhook received but Stripe is not configured');
      return res.status(503).json({ message: "Payment processing is not configured" });
    }

    const sig = req.headers['stripe-signature'];
    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig as string, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch (err: any) {
      console.log(`Webhook signature verification failed.`, err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'invoice.payment_succeeded':
        const invoice = event.data.object as Stripe.Invoice;
        // Update invoice status in database
        break;
      case 'customer.subscription.updated':
        const subscription = event.data.object as Stripe.Subscription;
        // Update subscription status in database
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  });

  const httpServer = createServer(app);
  return httpServer;
}
