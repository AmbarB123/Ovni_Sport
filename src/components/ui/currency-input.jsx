import React from 'react';
import { Input } from '@/components/ui/input';

const CurrencyInput = React.forwardRef(({ value, onValueChange, ...props }, ref) => {
  const handleValueChange = (e) => {
    const rawValue = e.target.value;
    const numericValue = rawValue.replace(/[^0-9]/g, '');
    onValueChange(numericValue);
  };

  const formatValue = (val) => {
    if (!val) return '';
    const numberValue = Number(val);
    return new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numberValue);
  };

  const formattedValue = formatValue(value);

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
      <Input
        ref={ref}
        type="text"
        inputMode="numeric"
        value={formattedValue}
        onChange={handleValueChange}
        className="pl-6"
        {...props}
      />
    </div>
  );
});

CurrencyInput.displayName = 'CurrencyInput';

export { CurrencyInput };