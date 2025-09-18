import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { Booking } from "@shared/schema";

export default function CustomerDashboard() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const { data: bookings, isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings", { type: "customer" }],
    retry: false,
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  if (authLoading || bookingsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-32 bg-muted rounded"></div>
                ))}
              </div>
              <div className="space-y-4">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-48 bg-muted rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "confirmed":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Customer Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your bookings and favorite services
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Bookings */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Recent Bookings</span>
                  <Button asChild variant="outline" size="sm" data-testid="button-book-service">
                    <Link href="/services">Book Service</Link>
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!bookings || bookings.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <i className="fas fa-calendar text-4xl mb-4"></i>
                    <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
                    <p>Start by booking your first service.</p>
                    <Button asChild className="mt-4" data-testid="button-first-booking">
                      <Link href="/services">Browse Services</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4" data-testid="bookings-list">
                    {bookings.slice(0, 5).map((booking) => (
                      <div key={booking.id} className="border border-border rounded-lg p-4" data-testid={`booking-${booking.id}`}>
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold" data-testid={`text-booking-service-${booking.id}`}>
                              Service Booking
                            </h4>
                            <p className="text-muted-foreground text-sm" data-testid={`text-booking-date-${booking.id}`}>
                              {formatDate(booking.bookingDate)}
                            </p>
                            <p className="text-muted-foreground text-sm" data-testid={`text-booking-address-${booking.id}`}>
                              {booking.address}
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge className={getStatusColor(booking.status)} data-testid={`badge-status-${booking.id}`}>
                              {booking.status}
                            </Badge>
                            <p className="text-sm font-semibold mt-1" data-testid={`text-booking-amount-${booking.id}`}>
                              ₹ {booking.totalAmount}
                            </p>
                          </div>
                        </div>
                        
                        {booking.status === "completed" && (
                          <div className="flex items-center justify-between pt-3 border-t border-border">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm text-muted-foreground">Rate this service:</span>
                              <div className="flex">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <i key={i} className="fas fa-star text-yellow-500 text-sm cursor-pointer hover:text-yellow-600"></i>
                                ))}
                              </div>
                            </div>
                            <Button variant="outline" size="sm" data-testid={`button-rebook-${booking.id}`}>
                              Rebook
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Stats */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild variant="outline" className="w-full justify-start" data-testid="button-quick-book">
                  <Link href="/services">
                    <i className="fas fa-plus mr-2"></i>
                    Book a Service
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start" data-testid="button-view-bookings">
                  <Link href="/dashboard/customer">
                    <i className="fas fa-history mr-2"></i>
                    View All Bookings
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-support">
                  <i className="fas fa-headset mr-2"></i>
                  Contact Support
                </Button>
              </CardContent>
            </Card>

            {/* Booking Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Your Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Total Bookings</span>
                  <span className="font-semibold" data-testid="text-total-bookings">
                    {bookings?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">This Month</span>
                  <span className="font-semibold" data-testid="text-month-bookings">
                    {bookings?.filter(b => 
                      new Date(b.createdAt!).getMonth() === new Date().getMonth()
                    ).length || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Total Spent</span>
                  <span className="font-semibold text-primary" data-testid="text-total-spent">
                    ₹ {bookings?.reduce((sum, booking) => 
                      sum + parseFloat(booking.totalAmount), 0
                    ).toFixed(2) || "0.00"}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Become Provider CTA */}
            <Card className="gradient-bg text-primary-foreground">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">Become a Provider</h3>
                <p className="text-blue-100 text-sm mb-4">
                  Start earning by offering your services to customers in your area.
                </p>
                <Button asChild variant="secondary" size="sm" data-testid="button-become-provider">
                  <Link href="/dashboard/provider">Get Started</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
