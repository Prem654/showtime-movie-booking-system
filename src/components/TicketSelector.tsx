import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TicketSelectorProps {
  count: number;
  onChange: (count: number) => void;
  max?: number;
  min?: number;
}

const TicketSelector = ({ count, onChange, max = 10, min = 1 }: TicketSelectorProps) => {
  const handleDecrement = () => {
    if (count > min) {
      onChange(count - 1);
    }
  };

  const handleIncrement = () => {
    if (count < max) {
      onChange(count + 1);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={handleDecrement}
        disabled={count <= min}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <span className="text-foreground font-semibold w-8 text-center">{count}</span>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={handleIncrement}
        disabled={count >= max}
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default TicketSelector;
