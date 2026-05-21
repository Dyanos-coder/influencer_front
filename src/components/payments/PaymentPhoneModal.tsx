'use client';

import { useMemo, useState } from 'react';

type CountryOption = {
  code: string;
  name: string;
  dialCode: string;
};

const COUNTRIES: CountryOption[] = [
  { code: 'BJ', name: 'Benin', dialCode: '+229' },
  { code: 'TG', name: 'Togo', dialCode: '+228' },
  { code: 'CI', name: 'Cote d\'Ivoire', dialCode: '+225' },
  { code: 'SN', name: 'Senegal', dialCode: '+221' },
  { code: 'GH', name: 'Ghana', dialCode: '+233' },
  { code: 'NG', name: 'Nigeria', dialCode: '+234' },
  { code: 'CM', name: 'Cameroun', dialCode: '+237' },
  { code: 'FR', name: 'France', dialCode: '+33' }
];

interface PaymentPhoneModalProps {
  isOpen: boolean;
  baseAmount: number;
  totalAmount?: number;
  feePercentage?: number;
  onClose: () => void;
  onConfirm: (phoneNumber: string) => Promise<void> | void;
  isProcessing?: boolean;
}

export default function PaymentPhoneModal({
  isOpen,
  baseAmount,
  totalAmount,
  feePercentage = 5,
  onClose,
  onConfirm,
  isProcessing = false
}: PaymentPhoneModalProps) {
  const [selectedCountryCode, setSelectedCountryCode] = useState('BJ');
  const [phoneInput, setPhoneInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selectedCountry = useMemo(
    () => COUNTRIES.find((c) => c.code === selectedCountryCode) || COUNTRIES[0],
    [selectedCountryCode]
  );

  const feeAmount = baseAmount * (feePercentage / 100);
  const computedTotalAmount = totalAmount ?? (baseAmount + feeAmount);

  const formatFcfa = (value: number) => {
    const rounded = Math.round(value);
    return `${rounded.toLocaleString('fr-FR')} FCFA`;
  };

  if (!isOpen) return null;

  const handleConfirm = async () => {
    const cleaned = phoneInput.replace(/\s+/g, '').replace(/^0+/, '');

    if (!cleaned || cleaned.length < 6) {
      setError('Veuillez entrer un numero valide.');
      return;
    }

    setError(null);
    const fullPhone = `${selectedCountry.dialCode}${cleaned}`;
    await onConfirm(fullPhone);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
        <h3 className="mb-2 text-lg font-bold text-text-primary">Paiement de la campagne</h3>
        <div className="mb-4 rounded-lg border border-border bg-muted/40 p-3">
          <div className="flex items-center justify-between text-sm text-text-secondary">
            <span>Montant de base</span>
            <span className="font-semibold text-text-primary">{formatFcfa(baseAmount)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-sm text-text-secondary">
            <span>Frais ({feePercentage}%)</span>
            <span className="font-semibold text-warning">+{formatFcfa(feeAmount).replace(' FCFA', '')} FCFA</span>
          </div>
         
        </div>

        <div className="mb-3">
          <label className="mb-1 block text-sm font-medium text-text-primary">Pays</label>
          <select
            value={selectedCountryCode}
            onChange={(e) => setSelectedCountryCode(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
            disabled={isProcessing}
          >
            {COUNTRIES.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name} ({country.dialCode})
              </option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <label className="mb-1 block text-sm font-medium text-text-primary">Numero de telephone</label>
          <div className="flex items-center gap-2">
            <div className="rounded-lg border border-border bg-muted px-3 py-2 text-sm font-medium text-text-primary">
              {selectedCountry.dialCode}
            </div>
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="ex: 97000000"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
              disabled={isProcessing}
            />
          </div>
        </div>

        {error && <p className="mb-3 text-sm text-error">{error}</p>}

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-text-primary"
          >
            Annuler
          </button>
          <button
            onClick={handleConfirm}
            disabled={isProcessing}
            className="rounded-lg bg-brand-accent px-4 py-2 text-sm font-semibold text-brand-accent-foreground"
          >
            {isProcessing ? 'Traitement...' : 'Payer maintenant'}
          </button>
        </div>
      </div>
    </div>
  );
}