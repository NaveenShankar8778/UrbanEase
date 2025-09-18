import {
  users,
  serviceCategories,
  services,
  serviceProviders,
  providerServices,
  bookings,
  reviews,
  type User,
  type UpsertUser,
  type ServiceCategory,
  type InsertServiceCategory,
  type Service,
  type InsertService,
  type ServiceProvider,
  type InsertServiceProvider,
  type ProviderService,
  type InsertProviderService,
  type Booking,
  type InsertBooking,
  type Review,
  type InsertReview,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, like, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User>;

  // Service categories
  getServiceCategories(): Promise<ServiceCategory[]>;
  createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory>;

  // Services
  getServices(categoryId?: string): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;

  // Service providers
  getServiceProviders(serviceId?: string, city?: string): Promise<ServiceProvider[]>;
  getServiceProvider(id: string): Promise<ServiceProvider | undefined>;
  getProviderByUserId(userId: string): Promise<ServiceProvider | undefined>;
  createServiceProvider(provider: InsertServiceProvider): Promise<ServiceProvider>;
  updateServiceProvider(id: string, provider: Partial<InsertServiceProvider>): Promise<ServiceProvider>;

  // Provider services
  getProviderServices(providerId: string): Promise<ProviderService[]>;
  createProviderService(providerService: InsertProviderService): Promise<ProviderService>;

  // Bookings
  getBookings(customerId?: string, providerId?: string): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: string, booking: Partial<InsertBooking>): Promise<Booking>;

  // Reviews
  getReviews(providerId?: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId,
        stripeSubscriptionId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Service categories
  async getServiceCategories(): Promise<ServiceCategory[]> {
    return await db.select().from(serviceCategories).orderBy(asc(serviceCategories.name));
  }

  async createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory> {
    const [newCategory] = await db.insert(serviceCategories).values(category).returning();
    return newCategory;
  }

  // Services
  async getServices(categoryId?: string): Promise<Service[]> {
    const query = db.select().from(services);
    if (categoryId) {
      query.where(eq(services.categoryId, categoryId));
    }
    return await query.orderBy(asc(services.name));
  }

  async getService(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  // Service providers
  async getServiceProviders(serviceId?: string, city?: string): Promise<ServiceProvider[]> {
    let query = db
      .select({
        id: serviceProviders.id,
        userId: serviceProviders.userId,
        businessName: serviceProviders.businessName,
        description: serviceProviders.description,
        experience: serviceProviders.experience,
        rating: serviceProviders.rating,
        totalReviews: serviceProviders.totalReviews,
        isActive: serviceProviders.isActive,
        serviceAreas: serviceProviders.serviceAreas,
        availability: serviceProviders.availability,
        createdAt: serviceProviders.createdAt,
        updatedAt: serviceProviders.updatedAt,
      })
      .from(serviceProviders)
      .where(eq(serviceProviders.isActive, true));

    if (serviceId) {
      query = query
        .innerJoin(providerServices, eq(providerServices.providerId, serviceProviders.id))
        .where(
          and(
            eq(serviceProviders.isActive, true),
            eq(providerServices.serviceId, serviceId),
            eq(providerServices.isActive, true)
          )
        );
    }

    const providers = await query.orderBy(desc(serviceProviders.rating));

    if (city) {
      return providers.filter(provider => 
        provider.serviceAreas?.some(area => 
          area.toLowerCase().includes(city.toLowerCase())
        )
      );
    }

    return providers;
  }

  async getServiceProvider(id: string): Promise<ServiceProvider | undefined> {
    const [provider] = await db.select().from(serviceProviders).where(eq(serviceProviders.id, id));
    return provider;
  }

  async getProviderByUserId(userId: string): Promise<ServiceProvider | undefined> {
    const [provider] = await db.select().from(serviceProviders).where(eq(serviceProviders.userId, userId));
    return provider;
  }

  async createServiceProvider(provider: InsertServiceProvider): Promise<ServiceProvider> {
    const [newProvider] = await db.insert(serviceProviders).values(provider).returning();
    return newProvider;
  }

  async updateServiceProvider(id: string, provider: Partial<InsertServiceProvider>): Promise<ServiceProvider> {
    const [updatedProvider] = await db
      .update(serviceProviders)
      .set({ ...provider, updatedAt: new Date() })
      .where(eq(serviceProviders.id, id))
      .returning();
    return updatedProvider;
  }

  // Provider services
  async getProviderServices(providerId: string): Promise<ProviderService[]> {
    return await db
      .select()
      .from(providerServices)
      .where(and(eq(providerServices.providerId, providerId), eq(providerServices.isActive, true)));
  }

  async createProviderService(providerService: InsertProviderService): Promise<ProviderService> {
    const [newProviderService] = await db.insert(providerServices).values(providerService).returning();
    return newProviderService;
  }

  // Bookings
  async getBookings(customerId?: string, providerId?: string): Promise<Booking[]> {
    let query = db.select().from(bookings);
    
    if (customerId) {
      query = query.where(eq(bookings.customerId, customerId));
    } else if (providerId) {
      query = query.where(eq(bookings.providerId, providerId));
    }

    return await query.orderBy(desc(bookings.createdAt));
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking;
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async updateBooking(id: string, booking: Partial<InsertBooking>): Promise<Booking> {
    const [updatedBooking] = await db
      .update(bookings)
      .set({ ...booking, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return updatedBooking;
  }

  // Reviews
  async getReviews(providerId?: string): Promise<Review[]> {
    let query = db.select().from(reviews);
    
    if (providerId) {
      query = query.where(eq(reviews.providerId, providerId));
    }

    return await query.orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    
    // Update provider rating
    if (review.providerId) {
      const allReviews = await this.getReviews(review.providerId);
      const averageRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
      
      await db
        .update(serviceProviders)
        .set({
          rating: averageRating.toFixed(2),
          totalReviews: allReviews.length,
          updatedAt: new Date(),
        })
        .where(eq(serviceProviders.id, review.providerId));
    }

    return newReview;
  }
}

export const storage = new DatabaseStorage();
