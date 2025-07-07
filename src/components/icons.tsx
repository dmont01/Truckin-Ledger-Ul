import { Truck } from 'lucide-react';

export const TruckinLedgerIcon = ({ className }: { className?: string }) => (
    <div className={`flex items-center justify-center bg-primary text-primary-foreground rounded-lg p-2 ${className}`}>
        <Truck className="h-6 w-6" />
    </div>
);
