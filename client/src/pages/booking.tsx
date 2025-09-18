import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Service, ServiceProvider } from "@shared/schema";

const bookingSchema = z.object({
  bookingDate: z.string().min(1, "Please select a date"),
  timeSlot: z.string().min(1, "Please select a time slot"),
  address: z.string().min(10, "Please provide a complete address"),
  phoneNumber: z.string().min(10, "Please provide a valid phone number"),
  notes: z.string().optional(),
});

type BookingFormData = z.infer<typeof bookingSchema>;

const timeSlots = [
  { value: "09:00", label: "9:00 AM - 11:00 AM" },
  { value: "11:00", label: "11:00 AM - 1:00 PM" },
  { value: "14:00", label: "2:00 PM - 4:00 PM" },
  { value: "16:00", label: "4:00 PM - 6:00 PM" },
  { value: "18:00", label: "6:00 PM - 8:00 PM" },
];

export default function Booking() {
  const { serviceId, providerId } = useParams<{ serviceId: string; providerId: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: service, isLoading: serviceLoading } = useQuery<Service>({
    queryKey: ["/api/services", serviceId],
    enabled: !!serviceId,
  });

  const { data: provider, isLoading: providerLoading } = useQuery<ServiceProvider>({
    queryKey: ["/api/providers", providerId],
    enabled: !!providerId,
  });

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      bookingDate: "",
      timeSlot: "",
      address: "",
      phoneNumber: "",
      notes: "",
    },
  });

  const createBookingMutation = useMutation({
    mutationFn: async (data: BookingFormData) => {
      const bookingDate = new Date(`${data.bookingDate}T${data.timeSlot}:00`);
      
      const response = await apiRequest("POST", "/api/bookings", {
        providerId,
        serviceId,
        bookingDate: bookingDate.toISOString(),
        address: data.address,
        phoneNumber: data.phoneNumber,
        totalAmount: service?.basePrice,
        notes: data.notes,
      });
      
      return response.json();
    },
    onSuccess: (booking) => {
      toast({
        title: "Booking Created",
        description: "Your booking has been created successfully. Proceed to payment.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      setLocation(`/checkout/${booking.id}`);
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
        title: "Booking Failed",
        description: error.message || "Failed to create booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const isLoading = serviceLoading || providerLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96 bg-muted rounded"></div>
              <div className="h-96 bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!service || !provider) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="p-12 text-center">
            <div className="text-muted-foreground">
              <i className="fas fa-exclamation-triangle text-4xl mb-4"></i>
              <h3 className="text-lg font-semibold mb-2">Invalid booking request</h3>
              <p>The service or provider you selected is not available.</p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Book Your Service</h1>
          <p className="text-muted-foreground">
            Fill in your details to book {service.name} with {provider.businessName || "Professional"}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booking Form */}
          <Card>
            <CardHeader>
              <CardTitle>Booking Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => createBookingMutation.mutate(data))} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="bookingDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Date</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            min={new Date().toISOString().split('T')[0]}
                            {...field}
                            data-testid="input-booking-date"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="timeSlot"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Time Slot</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-time-slot">
                              <SelectValue placeholder="Choose a time slot" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {timeSlots.map((slot) => (
                              <SelectItem key={slot.value} value={slot.value}>
                                {slot.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Complete Address</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter your complete address including landmark"
                            {...field}
                            data-testid="textarea-address"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input
                            type="tel"
                            placeholder="Enter your phone number"
                            {...field}
                            data-testid="input-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Any specific requirements or instructions"
                            {...field}
                            data-testid="textarea-notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={createBookingMutation.isPending}
                    data-testid="button-create-booking"
                  >
                    {createBookingMutation.isPending ? "Creating Booking..." : "Proceed to Payment"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Booking Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Service Details */}
              <div>
                <h4 className="font-semibold mb-3">Service Details</h4>
                <div className="bg-muted/30 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h5 className="font-medium" data-testid="text-summary-service">
                        {service.name}
                      </h5>
                      <p className="text-sm text-muted-foreground">
                        Duration: {service.duration} minutes
                      </p>
                    </div>
                    <span className="text-lg font-semibold text-primary" data-testid="text-summary-price">
                      ₹ {service.basePrice}
                    </span>
                  </div>
                  {service.description && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {service.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Provider Details */}
              <div>
                <h4 className="font-semibold mb-3">Professional Details</h4>
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <i className="fas fa-user text-primary"></i>
                  </div>
                  <div>
                    <h5 className="font-medium" data-testid="text-summary-provider">
                      {provider.businessName || "Professional"}
                    </h5>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <i className="fas fa-star text-yellow-500 mr-1"></i>
                        <span>{provider.rating || "New"}</span>
                      </div>
                      <span>•</span>
                      <span>{provider.experience || 0}+ years exp</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center text-sm mb-2">
                  <span>Service Charge</span>
                  <span>₹ {service.basePrice}</span>
                </div>
                <div className="flex justify-between items-center text-sm mb-2">
                  <span>Platform Fee</span>
                  <span>₹ 0</span>
                </div>
                <div className="flex justify-between items-center font-semibold text-lg border-t pt-2">
                  <span>Total Amount</span>
                  <span className="text-primary">₹ {service.basePrice}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
