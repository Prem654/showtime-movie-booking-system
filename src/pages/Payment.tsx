import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { format } from "date-fns";
import { 
  CreditCard, 
  Smartphone, 
  Check, 
  Loader2, 
  ArrowLeft,
  Ticket,
  MapPin,
  Calendar,
  Clock,
  Armchair
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { useCreateBooking, useProcessPayment } from "@/hooks/useBookings";
import { toast } from "@/hooks/use-toast";
import Header from "@/components/Header";

interface BookingDetails {
  movie: {
    id: string;
    title: string;
    poster_url: string | null;
    language: string | null;
    duration: string | null;
  };
  theater: {
    id: string;
    name: string;
    location: string;
  };
  showtime: {
    id: string;
    show_time: string;
    price: number;
  };
  selectedDate: string;
  selectedSeats: string[];
  totalAmount: number;
  ticketCount: number;
}

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const createBooking = useCreateBooking();
  const processPayment = useProcessPayment();

  const [paymentMethod, setPaymentMethod] = useState<string>("credit");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingReference, setBookingReference] = useState<string>("");

  // Card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

  // UPI state
  const [upiId, setUpiId] = useState("");

  const bookingDetails = location.state as BookingDetails | null;

  useEffect(() => {
    if (!bookingDetails) {
      navigate("/");
    }
    if (!user) {
      navigate("/auth");
    }
  }, [bookingDetails, user, navigate]);

  if (!bookingDetails || !user) {
    return null;
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(" ") : value;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (v.length >= 2) {
      return v.substring(0, 2) + "/" + v.substring(2, 4);
    }
    return v;
  };

  const handlePayment = async () => {
    // Validate payment details
    if (paymentMethod === "credit" || paymentMethod === "debit") {
      if (cardNumber.replace(/\s/g, "").length < 16) {
        toast({ title: "Invalid card number", variant: "destructive" });
        return;
      }
      if (cardExpiry.length < 5) {
        toast({ title: "Invalid expiry date", variant: "destructive" });
        return;
      }
      if (cardCvv.length < 3) {
        toast({ title: "Invalid CVV", variant: "destructive" });
        return;
      }
      if (!cardName.trim()) {
        toast({ title: "Please enter cardholder name", variant: "destructive" });
        return;
      }
    } else if (paymentMethod === "upi") {
      if (!upiId.includes("@")) {
        toast({ title: "Invalid UPI ID", variant: "destructive" });
        return;
      }
    }

    setIsProcessing(true);

    try {
      // Create the booking
      const booking = await createBooking.mutateAsync({
        movie_id: bookingDetails.movie.id,
        seat_numbers: bookingDetails.selectedSeats,
        show_date: bookingDetails.selectedDate,
        show_time: bookingDetails.showtime.show_time,
        total_amount: bookingDetails.totalAmount,
      });

      // Process the payment
      const paidBooking = await processPayment.mutateAsync(booking.id);
      
      setBookingReference(paidBooking.booking_reference || booking.id.slice(0, 8).toUpperCase());
      setIsSuccess(true);

      toast({
        title: "🎉 Payment Successful!",
        description: "Your tickets have been booked successfully.",
      });
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12 max-w-2xl">
          <Card className="bg-card border-border">
            <CardContent className="py-12 text-center space-y-6">
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                <Check className="h-10 w-10 text-green-500" />
              </div>
              
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Booking Confirmed!</h2>
                <p className="text-muted-foreground">Your tickets have been booked successfully.</p>
              </div>

              <div className="bg-secondary/50 rounded-lg p-6 text-left space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-border">
                  <span className="text-muted-foreground">Booking Reference</span>
                  <span className="text-xl font-bold text-primary">{bookingReference}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Movie</span>
                  <span className="text-foreground font-medium">{bookingDetails.movie.title}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Theater</span>
                  <span className="text-foreground">{bookingDetails.theater.name}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Date & Time</span>
                  <span className="text-foreground">
                    {format(new Date(bookingDetails.selectedDate), "dd MMM yyyy")} • {bookingDetails.showtime.show_time}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Seats</span>
                  <span className="text-foreground">{bookingDetails.selectedSeats.join(", ")}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Payment Method</span>
                  <span className="text-foreground capitalize">{paymentMethod === "upi" ? "UPI" : `${paymentMethod} Card`}</span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-foreground">Total Paid</span>
                  <span className="text-primary">₹{bookingDetails.totalAmount}</span>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => navigate("/bookings")}>
                  View My Bookings
                </Button>
                <Button className="flex-1" onClick={() => navigate("/")}>
                  Book More Tickets
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Payment Methods */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Select Payment Method</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  {/* Credit Card */}
                  <div className={`border rounded-lg p-4 transition-colors ${paymentMethod === "credit" ? "border-primary bg-primary/5" : "border-border"}`}>
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="credit" id="credit" />
                      <Label htmlFor="credit" className="flex items-center gap-2 cursor-pointer flex-1">
                        <CreditCard className="h-5 w-5 text-primary" />
                        <span className="font-medium text-foreground">Credit Card</span>
                      </Label>
                    </div>
                    
                    {paymentMethod === "credit" && (
                      <div className="mt-4 pl-7 space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="cardNumber">Card Number</Label>
                          <Input
                            id="cardNumber"
                            placeholder="1234 5678 9012 3456"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                            maxLength={19}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="expiry">Expiry Date</Label>
                            <Input
                              id="expiry"
                              placeholder="MM/YY"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                              maxLength={5}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="cvv">CVV</Label>
                            <Input
                              id="cvv"
                              placeholder="123"
                              type="password"
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                              maxLength={4}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="cardName">Cardholder Name</Label>
                          <Input
                            id="cardName"
                            placeholder="John Doe"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Debit Card */}
                  <div className={`border rounded-lg p-4 transition-colors ${paymentMethod === "debit" ? "border-primary bg-primary/5" : "border-border"}`}>
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="debit" id="debit" />
                      <Label htmlFor="debit" className="flex items-center gap-2 cursor-pointer flex-1">
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium text-foreground">Debit Card</span>
                      </Label>
                    </div>
                    
                    {paymentMethod === "debit" && (
                      <div className="mt-4 pl-7 space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="debitCardNumber">Card Number</Label>
                          <Input
                            id="debitCardNumber"
                            placeholder="1234 5678 9012 3456"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                            maxLength={19}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="debitExpiry">Expiry Date</Label>
                            <Input
                              id="debitExpiry"
                              placeholder="MM/YY"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                              maxLength={5}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="debitCvv">CVV</Label>
                            <Input
                              id="debitCvv"
                              placeholder="123"
                              type="password"
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                              maxLength={4}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="debitCardName">Cardholder Name</Label>
                          <Input
                            id="debitCardName"
                            placeholder="John Doe"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* UPI */}
                  <div className={`border rounded-lg p-4 transition-colors ${paymentMethod === "upi" ? "border-primary bg-primary/5" : "border-border"}`}>
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="upi" id="upi" />
                      <Label htmlFor="upi" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Smartphone className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium text-foreground">UPI</span>
                      </Label>
                    </div>
                    
                    {paymentMethod === "upi" && (
                      <div className="mt-4 pl-7 space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="upiId">UPI ID</Label>
                          <Input
                            id="upiId"
                            placeholder="yourname@upi"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Enter your UPI ID (e.g., mobile@paytm, name@okhdfcbank)
                        </p>
                      </div>
                    )}
                  </div>
                </RadioGroup>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePayment}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      Pay ₹{bookingDetails.totalAmount}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Booking Summary */}
          <div>
            <Card className="bg-card border-border sticky top-8">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <Ticket className="h-5 w-5 text-primary" />
                  Booking Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <img
                    src={bookingDetails.movie.poster_url || "/placeholder.svg"}
                    alt={bookingDetails.movie.title}
                    className="w-20 h-28 object-cover rounded-lg"
                  />
                  <div>
                    <h3 className="font-semibold text-foreground">{bookingDetails.movie.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {bookingDetails.movie.language} • {bookingDetails.movie.duration}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-foreground font-medium">{bookingDetails.theater.name}</p>
                      <p className="text-muted-foreground">{bookingDetails.theater.location}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-foreground">
                      {format(new Date(bookingDetails.selectedDate), "EEEE, dd MMMM yyyy")}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-foreground">{bookingDetails.showtime.show_time}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Armchair className="h-4 w-4 text-muted-foreground" />
                    <span className="text-foreground">{bookingDetails.selectedSeats.join(", ")}</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Tickets ({bookingDetails.ticketCount} × ₹{bookingDetails.showtime.price})
                    </span>
                    <span className="text-foreground">₹{bookingDetails.totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Convenience Fee</span>
                    <span className="text-foreground">₹0</span>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span className="text-foreground">Total Amount</span>
                  <span className="text-primary">₹{bookingDetails.totalAmount}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
