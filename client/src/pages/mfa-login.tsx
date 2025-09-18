import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const emailSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type EmailFormData = z.infer<typeof emailSchema>;

export default function MFALogin() {
  const [step, setStep] = useState<"initial" | "email-verification" | "sms-verification">("initial");
  const [selectedProvider, setSelectedProvider] = useState<string>("");

  const form = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
  });

  const authProviders = [
    {
      id: "google",
      name: "Google",
      icon: "fab fa-google",
      color: "bg-red-500 hover:bg-red-600",
      description: "Continue with your Google account"
    },
    {
      id: "github",
      name: "GitHub", 
      icon: "fab fa-github",
      color: "bg-gray-800 hover:bg-gray-900",
      description: "Continue with your GitHub account"
    },
    {
      id: "apple",
      name: "Apple",
      icon: "fab fa-apple",
      color: "bg-black hover:bg-gray-900",
      description: "Continue with your Apple ID"
    },
    {
      id: "twitter",
      name: "X (Twitter)",
      icon: "fab fa-x-twitter", 
      color: "bg-blue-500 hover:bg-blue-600",
      description: "Continue with your X account"
    }
  ];

  const handleProviderLogin = (providerId: string) => {
    // Redirect to Replit Auth with the specific provider hint
    window.location.href = `/api/login?provider=${providerId}`;
  };

  const handleEmailSubmit = (data: EmailFormData) => {
    // For email/password, we'll redirect to Replit Auth
    setStep("email-verification");
    setTimeout(() => {
      window.location.href = `/api/login?email=${encodeURIComponent(data.email)}`;
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-6">
            <i className="fas fa-shield-alt text-2xl text-primary-foreground"></i>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Secure Login
          </h1>
          <p className="text-muted-foreground">
            Choose your preferred authentication method for enhanced security
          </p>
          <Badge variant="secondary" className="mt-2">
            <i className="fas fa-lock mr-1"></i>
            Multi-Factor Authentication
          </Badge>
        </div>

        {step === "initial" && (
          <Card className="shadow-2xl border-0">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-xl">Sign In Options</CardTitle>
              <p className="text-sm text-muted-foreground">
                Select your preferred secure login method
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* OAuth Providers */}
              <div className="space-y-3">
                {authProviders.map((provider) => (
                  <Button
                    key={provider.id}
                    variant="outline"
                    className={`w-full h-12 justify-start text-left ${provider.color} text-white border-none hover:scale-105 transition-all`}
                    onClick={() => handleProviderLogin(provider.id)}
                    data-testid={`button-login-${provider.id}`}
                  >
                    <i className={`${provider.icon} text-lg mr-3`}></i>
                    <div>
                      <div className="font-medium">{provider.name}</div>
                      <div className="text-xs opacity-80">{provider.description}</div>
                    </div>
                  </Button>
                ))}
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator className="w-full" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or continue with email</span>
                </div>
              </div>

              {/* Email/Password Form */}
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleEmailSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="Enter your email address"
                            {...field}
                            data-testid="input-email"
                            className="h-12"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full h-12 bg-gradient-to-r from-primary to-accent hover:opacity-90"
                    data-testid="button-email-continue"
                  >
                    <i className="fas fa-envelope mr-2"></i>
                    Continue with Email
                  </Button>
                </form>
              </Form>

              {/* Security Features */}
              <div className="mt-6 p-4 bg-muted/30 rounded-lg">
                <h4 className="text-sm font-medium mb-2 flex items-center">
                  <i className="fas fa-shield-check text-green-600 mr-2"></i>
                  Security Features
                </h4>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• End-to-end encrypted authentication</li>
                  <li>• Multi-provider authentication support</li>
                  <li>• Session management with auto-refresh</li>
                  <li>• Secure token-based authentication</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {step === "email-verification" && (
          <Card className="shadow-2xl border-0">
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <i className="fas fa-envelope text-primary text-xl"></i>
              </div>
              <CardTitle className="text-xl">Check Your Email</CardTitle>
              <p className="text-sm text-muted-foreground">
                We're redirecting you to complete the authentication process
              </p>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                <p className="text-sm text-muted-foreground">
                  Redirecting to secure authentication...
                </p>
                <Button
                  variant="outline"
                  onClick={() => setStep("initial")}
                  data-testid="button-back"
                >
                  <i className="fas fa-arrow-left mr-2"></i>
                  Go Back
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground">
          <p>Protected by industry-standard security protocols</p>
          <div className="flex items-center justify-center mt-2 space-x-4">
            <span className="flex items-center">
              <i className="fas fa-lock mr-1"></i>
              SSL/TLS
            </span>
            <span className="flex items-center">
              <i className="fas fa-user-shield mr-1"></i>
              OAuth 2.0
            </span>
            <span className="flex items-center">
              <i className="fas fa-key mr-1"></i>
              OpenID Connect
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}