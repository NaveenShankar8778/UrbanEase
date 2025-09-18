import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Service } from "@shared/schema";

interface ServiceCardProps {
  service: Service;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  const getServiceImage = (serviceName: string) => {
    // Map service names to appropriate Unsplash images
    const imageMap: Record<string, string> = {
      "ac": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      "cleaning": "https://images.unsplash.com/photo-1563298723-dcfebaa392e3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      "massage": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      "painting": "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      "beauty": "https://images.unsplash.com/photo-1604654894610-df63bc536371?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      "housekeeping": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      "water": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
    };

    const serviceLower = serviceName.toLowerCase();
    for (const [key, url] of Object.entries(imageMap)) {
      if (serviceLower.includes(key)) {
        return url;
      }
    }
    return "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200";
  };

  return (
    <Link href={`/services/${service.id}`}>
      <Card className="service-card bg-card rounded-xl overflow-hidden shadow-sm cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1" data-testid={`service-card-${service.id}`}>
        <img 
          src={service.imageUrl || getServiceImage(service.name)} 
          alt={service.name}
          className="w-full h-48 object-cover"
          data-testid={`img-service-${service.id}`}
        />
        <CardContent className="p-4">
          <h3 className="font-semibold text-lg mb-1" data-testid={`text-service-name-${service.id}`}>
            {service.name}
          </h3>
          <p className="text-muted-foreground text-sm mb-2" data-testid={`text-service-price-${service.id}`}>
            Starting from ₹ {service.basePrice}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <i className="fas fa-star text-yellow-500 text-sm"></i>
              <span className="text-sm font-medium">4.8</span>
              <span className="text-muted-foreground text-sm">(1k+ reviews)</span>
            </div>
            <Badge variant="secondary" className="text-xs">
              {service.duration} mins
            </Badge>
          </div>
          {service.description && (
            <p className="text-muted-foreground text-xs mt-2 line-clamp-2" data-testid={`text-service-description-${service.id}`}>
              {service.description}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
