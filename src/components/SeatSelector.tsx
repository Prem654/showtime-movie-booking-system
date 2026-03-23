import { useState, useEffect } from "react";

interface SeatSelectorProps {
  maxSeats: number;
  selectedSeats: string[];
  onSeatsChange: (seats: string[]) => void;
  bookedSeats?: string[];
}

const seatRows = ["A", "B", "C", "D", "E", "F", "G", "H"];
const seatsPerRow = 12;

// Generate some random booked seats for demonstration
const generateBookedSeats = (): string[] => {
  const booked: string[] = [];
  seatRows.forEach(row => {
    for (let i = 1; i <= seatsPerRow; i++) {
      if (Math.random() < 0.25) {
        booked.push(`${row}${i}`);
      }
    }
  });
  return booked;
};

const SeatSelector = ({ 
  maxSeats, 
  selectedSeats, 
  onSeatsChange,
  bookedSeats: propBookedSeats
}: SeatSelectorProps) => {
  const [bookedSeats] = useState<string[]>(propBookedSeats || generateBookedSeats);

  const handleSeatClick = (seatId: string) => {
    if (bookedSeats.includes(seatId)) return;
    
    if (selectedSeats.includes(seatId)) {
      onSeatsChange(selectedSeats.filter(s => s !== seatId));
    } else if (selectedSeats.length < maxSeats) {
      onSeatsChange([...selectedSeats, seatId]);
    }
  };

  const getSeatStatus = (seatId: string) => {
    if (bookedSeats.includes(seatId)) return "booked";
    if (selectedSeats.includes(seatId)) return "selected";
    return "available";
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Screen */}
      <div className="w-full max-w-md">
        <div className="h-2 bg-gradient-to-r from-transparent via-primary/50 to-transparent rounded-full mb-2" />
        <p className="text-xs text-muted-foreground text-center tracking-widest">SCREEN</p>
      </div>

      {/* Seats Grid */}
      <div className="grid gap-2">
        {seatRows.map((row) => (
          <div key={row} className="flex items-center gap-2">
            <span className="w-6 text-sm font-medium text-muted-foreground">{row}</span>
            <div className="flex gap-1">
              {Array.from({ length: seatsPerRow }, (_, i) => {
                const seatNum = i + 1;
                const seatId = `${row}${seatNum}`;
                const status = getSeatStatus(seatId);
                
                // Add aisle gap
                const hasAisle = seatNum === 4 || seatNum === 9;
                
                return (
                  <div key={seatId} className={`flex ${hasAisle ? "mr-2" : ""}`}>
                    <button
                      onClick={() => handleSeatClick(seatId)}
                      disabled={status === "booked"}
                      className={`
                        w-7 h-7 rounded-t-lg text-xs font-medium transition-all duration-200
                        flex items-center justify-center
                        ${status === "booked" 
                          ? "bg-muted text-muted-foreground cursor-not-allowed opacity-50" 
                          : status === "selected"
                          ? "bg-primary text-primary-foreground scale-105 shadow-md"
                          : "bg-transparent border-2 border-green-500 text-green-500 hover:bg-green-500/10"
                        }
                      `}
                      title={status === "booked" ? "Seat unavailable" : `Seat ${seatId}`}
                    >
                      {seatNum}
                    </button>
                  </div>
                );
              })}
            </div>
            <span className="w-6 text-sm font-medium text-muted-foreground">{row}</span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-t-lg border-2 border-green-500" />
          <span className="text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-t-lg bg-primary" />
          <span className="text-muted-foreground">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-t-lg bg-muted opacity-50" />
          <span className="text-muted-foreground">Filled</span>
        </div>
      </div>

      {/* Selection Info */}
      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Selected: <span className="text-foreground font-medium">{selectedSeats.length}</span> / {maxSeats} seats
        </p>
        {selectedSeats.length > 0 && (
          <p className="text-sm text-primary font-medium mt-1">
            Seats: {selectedSeats.sort().join(", ")}
          </p>
        )}
      </div>
    </div>
  );
};

export default SeatSelector;
