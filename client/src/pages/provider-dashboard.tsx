import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Booking, ServiceProvider } from "@shared/schema";

const providerSchema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  experience: z.number().min(0, "Experience cannot be negative"),
  serviceAreas: z.array(z.string()).min(1, "Select at least one service area"),
});

type ProviderFormData = z.infer<typeof providerSchema>;

const serviceAreas = [
  "Koramangala", "BTM Layout", "HSR Layout", "Whitefield", "Electronic City",
  "Indiranagar", "Jayanagar", "Marathahalli", "Sarjapur", "Bellandur"
];

export default function ProviderDashboard() {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const { toast } = useToast();
  const [isSetupOpen, setIsSetupOpen] = useState(false);

  const { data: provider, isLoading: providerLoading } = useQuery<ServiceProvider>({
    queryKey: ["/api/providers/me"],
    retry: false,
  });

  const { data: bookings, isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings", { type: "provider" }],
    retry: false,
    enabled: !!provider,
  });

  const form = useForm<ProviderFormData>({
    resolver: zodResolver(providerSchema),
    defaultValues: {
      businessName: "",
      description: "",
      experience: 0,
      serviceAreas: [],
    },
  });

  const createProviderMutation = useMutation({
    mutationFn: async (data: ProviderFormData) => {
      const response = await apiRequest("POST", "/api/providers", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Provider Profile Created",
        description: "Your service provider profile has been created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/providers/me"] });
      setIsSetupOpen(false);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: error.message || "Failed to create provider profile.",
        variant: "destructive",
      });
    },
  });

  const updateBookingMutation = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/bookings/${bookingId}`, { status });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Booking Updated",
        description: "Booking status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: error.message || "Failed to update booking.",
        variant: "destructive",
      });
    },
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

  if (authLoading || providerLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 bg-muted rounded"></div>
              ))}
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

  // Show setup form if not a provider yet
  if (!provider) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">Become a Service Provider</h1>
            <p className="text-xl text-muted-foreground">
              Join thousands of professionals earning with Urban Company
            </p>
          </div>

          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Setup Your Provider Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => createProviderMutation.mutate(data))} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your business or professional name" {...field} data-testid="input-business-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe your services and expertise"
                            {...field}
                            data-testid="textarea-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="experience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Years of Experience</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-experience"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="serviceAreas"
                    render={() => (
                      <FormItem>
                        <FormLabel>Service Areas</FormLabel>
                        <div className="grid grid-cols-2 gap-3">
                          {serviceAreas.map((area) => (
                            <FormField
                              key={area}
                              control={form.control}
                              name="serviceAreas"
                              render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(area)}
                                      onCheckedChange={(checked) => {
                                        const updatedAreas = checked
                                          ? [...(field.value || []), area]
                                          : field.value?.filter((value) => value !== area) || [];
                                        field.onChange(updatedAreas);
                                      }}
                                      data-testid={`checkbox-area-${area}`}
                                    />
                                  </FormControl>
                                  <FormLabel className="text-sm font-normal">
                                    {area}
                                  </FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={createProviderMutation.isPending}
                    data-testid="button-create-profile"
                  >
                    {createProviderMutation.isPending ? "Creating Profile..." : "Create Provider Profile"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Provider Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {provider.businessName || "Professional"}
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Total Bookings</p>
                  <p className="text-2xl font-bold" data-testid="text-total-bookings">
                    {bookings?.length || 0}
                  </p>
                </div>
                <i className="fas fa-calendar text-primary text-2xl"></i>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">This Month</p>
                  <p className="text-2xl font-bold" data-testid="text-month-bookings">
                    {bookings?.filter(b => 
                      new Date(b.createdAt!).getMonth() === new Date().getMonth()
                    ).length || 0}
                  </p>
                </div>
                <i className="fas fa-chart-line text-green-500 text-2xl"></i>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Earnings</p>
                  <p className="text-2xl font-bold" data-testid="text-earnings">
                    ₹ {bookings?.filter(b => b.status === "completed")
                      .reduce((sum, booking) => sum + parseFloat(booking.totalAmount), 0)
                      .toFixed(2) || "0.00"}
                  </p>
                </div>
                <i className="fas fa-rupee-sign text-yellow-500 text-2xl"></i>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Rating</p>
                  <p className="text-2xl font-bold" data-testid="text-rating">
                    {provider.rating || "New"}
                  </p>
                </div>
                <i className="fas fa-star text-yellow-500 text-2xl"></i>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upcoming Bookings */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              {!bookings || bookings.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <i className="fas fa-calendar text-4xl mb-4"></i>
                  <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
                  <p>Your bookings will appear here once customers start booking your services.</p>
                </div>
              ) : (
                <div className="space-y-4" data-testid="provider-bookings">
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

                      {booking.status === "pending" && (
                        <div className="flex space-x-2 pt-3 border-t border-border">
                          <Button
                            size="sm"
                            onClick={() => updateBookingMutation.mutate({ bookingId: booking.id, status: "confirmed" })}
                            disabled={updateBookingMutation.isPending}
                            data-testid={`button-accept-${booking.id}`}
                          >
                            Accept
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateBookingMutation.mutate({ bookingId: booking.id, status: "cancelled" })}
                            disabled={updateBookingMutation.isPending}
                            data-testid={`button-decline-${booking.id}`}
                          >
                            Decline
                          </Button>
                        </div>
                      )}

                      {booking.status === "confirmed" && (
                        <div className="flex space-x-2 pt-3 border-t border-border">
                          <Button
                            size="sm"
                            onClick={() => updateBookingMutation.mutate({ bookingId: booking.id, status: "in_progress" })}
                            disabled={updateBookingMutation.isPending}
                            data-testid={`button-start-${booking.id}`}
                          >
                            Start Service
                          </Button>
                        </div>
                      )}

                      {booking.status === "in_progress" && (
                        <div className="flex space-x-2 pt-3 border-t border-border">
                          <Button
                            size="sm"
                            onClick={() => updateBookingMutation.mutate({ bookingId: booking.id, status: "completed" })}
                            disabled={updateBookingMutation.isPending}
                            data-testid={`button-complete-${booking.id}`}
                          >
                            Mark Complete
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Profile Management */}
          <Card>
            <CardHeader>
              <CardTitle>Profile & Availability</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Business Info */}
              <div>
                <h4 className="font-semibold mb-3">Business Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Business Name:</span>
                    <span data-testid="text-business-name">{provider.businessName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Experience:</span>
                    <span data-testid="text-experience">{provider.experience}+ years</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Reviews:</span>
                    <span data-testid="text-total-reviews">{provider.totalReviews}</span>
                  </div>
                </div>
              </div>

              {/* Service Areas */}
              <div>
                <h4 className="font-semibold mb-3">Service Areas</h4>
                <div className="flex flex-wrap gap-2">
                  {provider.serviceAreas?.map((area, index) => (
                    <Badge key={index} variant="secondary" data-testid={`badge-area-${index}`}>
                      {area}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button variant="outline" className="w-full" data-testid="button-edit-profile">
                  <i className="fas fa-edit mr-2"></i>
                  Edit Profile
                </Button>
                <Button variant="outline" className="w-full" data-testid="button-manage-services">
                  <i className="fas fa-cog mr-2"></i>
                  Manage Services
                </Button>
                <Button variant="outline" className="w-full" data-testid="button-view-analytics">
                  <i className="fas fa-chart-bar mr-2"></i>
                  View Analytics
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
