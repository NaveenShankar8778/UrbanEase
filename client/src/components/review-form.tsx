import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const reviewSchema = z.object({
  rating: z.number().min(1, "Please select a rating").max(5, "Rating must be between 1 and 5"),
  comment: z.string().min(10, "Please provide a detailed review of at least 10 characters"),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface ReviewFormProps {
  bookingId: string;
  providerId: string;
  onSubmit: (data: ReviewFormData & { bookingId: string; providerId: string }) => void;
  isLoading?: boolean;
  trigger?: React.ReactNode;
}

export default function ReviewForm({ 
  bookingId, 
  providerId, 
  onSubmit, 
  isLoading = false, 
  trigger 
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      comment: "",
    },
  });

  const handleSubmit = (data: ReviewFormData) => {
    onSubmit({
      ...data,
      rating,
      bookingId,
      providerId,
    });
    setIsOpen(false);
    form.reset();
    setRating(0);
  };

  const defaultTrigger = (
    <Button variant="outline" size="sm" data-testid="button-write-review">
      <i className="fas fa-star mr-2"></i>
      Write Review
    </Button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Write a Review</DialogTitle>
        </DialogHeader>
        
        <Card>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rating</FormLabel>
                      <FormControl>
                        <div className="flex items-center space-x-1">
                          {Array.from({ length: 5 }).map((_, index) => {
                            const starValue = index + 1;
                            return (
                              <button
                                key={index}
                                type="button"
                                className={`text-2xl transition-colors ${
                                  starValue <= (hoveredRating || rating)
                                    ? "text-yellow-500"
                                    : "text-gray-300"
                                }`}
                                onMouseEnter={() => setHoveredRating(starValue)}
                                onMouseLeave={() => setHoveredRating(0)}
                                onClick={() => {
                                  setRating(starValue);
                                  field.onChange(starValue);
                                }}
                                data-testid={`star-${starValue}`}
                              >
                                <i className="fas fa-star"></i>
                              </button>
                            );
                          })}
                          <span className="ml-2 text-sm text-muted-foreground">
                            {rating > 0 && `${rating} star${rating > 1 ? 's' : ''}`}
                          </span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="comment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Review</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Share your experience with this service..."
                          {...field}
                          rows={4}
                          data-testid="textarea-review"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex space-x-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setIsOpen(false)}
                    data-testid="button-cancel-review"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={isLoading || rating === 0}
                    data-testid="button-submit-review"
                  >
                    {isLoading ? "Submitting..." : "Submit Review"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
