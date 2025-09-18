import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Service, ServiceProvider } from "@shared/schema";

export default function ServiceDetails() {
  const { id } = useParams<{ id: string }>();

  const { data: service, isLoading: serviceLoading } = useQuery<Service>({
    queryKey: ["/api/services", id],
    enabled: !!id,
  });

  const { data: providers, isLoading: providersLoading } = useQuery<ServiceProvider[]>({
    queryKey: ["/api/providers", { serviceId: id }],
    enabled: !!id,
  });

  const isLoading = serviceLoading || providersLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/2"></div>
            <div className="h-64 bg-muted rounded"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-48 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="p-12 text-center">
            <div className="text-muted-foreground">
              <i className="fas fa-exclamation-triangle text-4xl mb-4"></i>
              <h3 className="text-lg font-semibold mb-2">Service not found</h3>
              <p>The service you're looking for doesn't exist.</p>
              <Button asChild className="mt-4">
                <Link href="/services">Browse Services</Link>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Service Header */}
        <div className="mb-8">
          <nav className="text-sm text-muted-foreground mb-4">
            <Link href="/services" className="hover:text-foreground">Services</Link>
            <span className="mx-2">/</span>
            <span>{service.name}</span>
          </nav>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="text-service-name">
                {service.name}
              </h1>
              <p className="text-muted-foreground text-lg mb-6" data-testid="text-service-description">
                {service.description}
              </p>
              
              <div className="flex items-center space-x-6 mb-6">
                <div>
                  <span className="text-sm text-muted-foreground block">Starting from</span>
                  <span className="text-2xl font-bold text-primary" data-testid="text-service-price">
                    ₹ {service.basePrice}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground block">Duration</span>
                  <span className="text-lg font-semibold" data-testid="text-service-duration">
                    {service.duration} mins
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <Badge variant="secondary">
                  <i className="fas fa-shield-alt mr-1"></i>
                  30-day warranty
                </Badge>
                <Badge variant="secondary">
                  <i className="fas fa-tools mr-1"></i>
                  Fully equipped
                </Badge>
              </div>
            </div>
            
            <div>
              {service.imageUrl ? (
                <img 
                  src={service.imageUrl} 
                  alt={service.name}
                  className="w-full h-64 object-cover rounded-xl"
                  data-testid="img-service"
                />
              ) : (
                <div className="w-full h-64 bg-muted rounded-xl flex items-center justify-center">
                  <i className="fas fa-tools text-4xl text-muted-foreground"></i>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Available Providers */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Available Professionals ({providers?.length || 0})
          </h2>
          
          {!providers || providers.length === 0 ? (
            <Card className="p-8 text-center">
              <div className="text-muted-foreground">
                <i className="fas fa-user-times text-4xl mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">No professionals available</h3>
                <p>This service is currently not available in your area.</p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="providers-grid">
              {providers.map((provider) => (
                <Card key={provider.id} className="hover:shadow-lg transition-shadow" data-testid={`provider-${provider.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4 mb-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <i className="fas fa-user text-primary"></i>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg" data-testid={`text-provider-name-${provider.id}`}>
                          {provider.businessName || "Professional"}
                        </h3>
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <div className="flex items-center">
                            <i className="fas fa-star text-yellow-500 mr-1"></i>
                            <span data-testid={`text-provider-rating-${provider.id}`}>
                              {provider.rating || "New"}
                            </span>
                          </div>
                          <span>•</span>
                          <span data-testid={`text-provider-reviews-${provider.id}`}>
                            {provider.totalReviews || 0} reviews
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {provider.description && (
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {provider.description}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        <i className="fas fa-briefcase mr-1"></i>
                        {provider.experience || 0}+ years exp
                      </div>
                      <Button asChild size="sm" data-testid={`button-book-${provider.id}`}>
                        <Link href={`/booking/${service.id}/${provider.id}`}>
                          Book Now
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
