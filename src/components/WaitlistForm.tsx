import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabaseClient";

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
});

type FormValues = z.infer<typeof formSchema>;

const WaitlistForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);

    // Insert into Supabase
    const { error } = await supabase
      .from("waitlist")
      .insert([{ name: values.name, email: values.email }]);

    if (!error) {
      try {
        // Call Edge Function to send email
        const { error: emailError } = await supabase.functions.invoke(
          "send-waitlist-email",
          {
            body: {
              name: values.name,
              email: values.email,
            },
          }
        );

        if (emailError) {
          console.error("Failed to send welcome email:", emailError);
          // Still show success to user since they're on the waitlist
        }

        setIsSubmitted(true);
        toast({
          title: "You're on the list!",
          description: "You'll be notified when Whiff launches.",
        });
      } catch (e) {
        console.error("Error calling Edge Function:", e);
        // Still show success to user since they're on the waitlist
        setIsSubmitted(true);
        toast({
          title: "You're on the list!",
          description: "You'll be notified when Whiff launches.",
        });
      }
    } else {
      toast({
        title: "Submission failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
    setIsSubmitting(false);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {!isSubmitted ? (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="you@example.com"
                      type="email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full bg-black text-white hover:bg-whiff-dark-gray"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Joining waitlist...
                </>
              ) : (
                "Join Waitlist"
              )}
            </Button>
          </form>
        </Form>
      ) : (
        <div className="text-center py-4 space-y-4 animate-fade-in">
          <CheckCircle2 className="mx-auto h-12 w-12 text-whiff-lime" />
          <h3 className="text-xl font-bold">You're on the list!</h3>
          <p className="text-gray-600">
            Thank you for your interest in Whiff. We'll notify you when we
            launch!
          </p>
        </div>
      )}
    </div>
  );
};

export default WaitlistForm;
