import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navigation from "@/components/navigation";

const cities = [
  { value: "delhi", label: "Delhi NCR" },
  { value: "mumbai", label: "Mumbai" },
  { value: "bangalore", label: "Bangalore" },
  { value: "hyderabad", label: "Hyderabad" },
  { value: "pune", label: "Pune" },
  { value: "chennai", label: "Chennai" },
  { value: "kolkata", label: "Kolkata" },
  { value: "ahmedabad", label: "Ahmedabad" },
];

const features = [
  {
    icon: "fas fa-receipt",
    title: "Transparent pricing",
    description: "See fixed prices before you book. No hidden charges.",
    color: "text-primary"
  },
  {
    icon: "fas fa-user-check",
    title: "Experts only",
    description: "Our professionals are well trained and have on-job expertise.",
    color: "text-accent"
  },
  {
    icon: "fas fa-toolbox",
    title: "Fully equipped",
    description: "We bring everything needed to get the job done well.",
    color: "text-green-600"
  },
  {
    icon: "fas fa-shield-alt",
    title: "100% Quality Assured",
    description: "If you don't love our service, we will make it right.",
    color: "text-yellow-600"
  }
];

export default function Landing() {
  const [selectedCity, setSelectedCity] = useState("");

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="gradient-bg text-primary-foreground py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              Quality home services,<br />
              <span className="text-yellow-300">on demand</span>
            </h1>
            <p className="text-xl lg:text-2xl text-blue-100 mb-12 max-w-3xl mx-auto">
              Experienced, hand-picked Professionals to serve you at your doorstep
            </p>
            
            {/* City Selection */}
            <Card className="max-w-2xl mx-auto shadow-2xl">
              <CardContent className="p-6">
                <div className="text-foreground mb-4">
                  <h3 className="text-lg font-semibold">Where do you need a service?</h3>
                  <p className="text-muted-foreground">Select your city</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <Select value={selectedCity} onValueChange={setSelectedCity}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose your city" />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map((city) => (
                          <SelectItem key={city.value} value={city.value}>
                            {city.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    asChild
                    disabled={!selectedCity}
                    className="sm:px-8"
                    data-testid="button-continue"
                  >
                    <Link href="/api/login">
                      Continue
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Why Urban Company */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">Why Urban Company?</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className={`w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <i className={`${feature.icon} ${feature.color} text-2xl`}></i>
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="text-2xl font-bold text-primary">UC</div>
                <span className="ml-2 text-lg font-semibold">Urban Company</span>
              </div>
              <p className="text-muted-foreground">Quality home services, on demand. Experienced professionals at your doorstep.</p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">AC Service</a></li>
                <li><a href="#" className="hover:text-foreground">Cleaning</a></li>
                <li><a href="#" className="hover:text-foreground">Beauty & Spa</a></li>
                <li><a href="#" className="hover:text-foreground">Repairs</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">About Us</a></li>
                <li><a href="#" className="hover:text-foreground">Careers</a></li>
                <li><a href="#" className="hover:text-foreground">Terms of Service</a></li>
                <li><a href="#" className="hover:text-foreground">Privacy Policy</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground">Contact Us</a></li>
                <li><a href="#" className="hover:text-foreground">Partner with Us</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2023 Urban Company. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
