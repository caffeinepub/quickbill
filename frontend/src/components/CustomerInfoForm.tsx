import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Phone } from 'lucide-react';

interface CustomerInfo {
  name: string;
  whatsapp: string;
}

interface CustomerInfoFormProps {
  values: CustomerInfo;
  onChange: (values: CustomerInfo) => void;
  errors: Partial<CustomerInfo>;
}

export function CustomerInfoForm({ values, onChange, errors }: CustomerInfoFormProps) {
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...values, name: e.target.value });
  };

  const handleWhatsAppChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow only digits and a leading '+'
    const cleaned = raw.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
    onChange({ ...values, whatsapp: cleaned });
  };

  return (
    <div className="space-y-4">
      {/* Customer Name */}
      <div className="space-y-1.5">
        <Label htmlFor="customer-name" className="text-sm font-medium text-foreground">
          Customer Name
        </Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            id="customer-name"
            type="text"
            placeholder="e.g. John Smith"
            value={values.name}
            onChange={handleNameChange}
            className={`pl-9 min-tap ${errors.name ? 'border-destructive focus-visible:ring-destructive' : ''}`}
          />
        </div>
        {errors.name && (
          <p className="text-xs text-destructive mt-1">{errors.name}</p>
        )}
      </div>

      {/* WhatsApp Number */}
      <div className="space-y-1.5">
        <Label htmlFor="whatsapp-number" className="text-sm font-medium text-foreground">
          WhatsApp Number
        </Label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            id="whatsapp-number"
            type="tel"
            placeholder="e.g. +1234567890"
            value={values.whatsapp}
            onChange={handleWhatsAppChange}
            className={`pl-9 min-tap ${errors.whatsapp ? 'border-destructive focus-visible:ring-destructive' : ''}`}
          />
        </div>
        {errors.whatsapp && (
          <p className="text-xs text-destructive mt-1">{errors.whatsapp}</p>
        )}
        <p className="text-xs text-muted-foreground">
          Include country code (e.g. +1 for US)
        </p>
      </div>
    </div>
  );
}
