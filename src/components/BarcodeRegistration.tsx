import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { ArrowLeft, QrCode, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from './AuthContext';

interface BarcodeRegistrationProps {
  onNavigateBack: () => void;
}

export function BarcodeRegistration({ onNavigateBack }: BarcodeRegistrationProps) {
  const [barcode, setBarcode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const { registerEvent } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const success = await registerEvent(barcode);
      if (success) {
        setMessage({ 
          type: 'success', 
          text: 'Event registered successfully! You can view it in your dashboard.' 
        });
        setBarcode('');
      } else {
        setMessage({ 
          type: 'error', 
          text: 'Invalid barcode, event not found, or already registered.' 
        });
      }
    } catch (err) {
      setMessage({ 
        type: 'error', 
        text: 'Registration failed. Please try again.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sampleBarcodes = ['TC2024001', 'WR2024002', 'NE2024003'];

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={onNavigateBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <QrCode className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Register for Event</CardTitle>
              <CardDescription>
                Enter the barcode from your event ticket or invitation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="barcode">Event Barcode</Label>
                  <Input
                    id="barcode"
                    type="text"
                    placeholder="Enter barcode (e.g., TC2024001)"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value.toUpperCase())}
                    className="font-mono"
                    required
                  />
                </div>

                {message && (
                  <div className={`flex items-center gap-2 p-3 rounded-md ${
                    message.type === 'success' 
                      ? 'bg-green-50 text-green-700 border border-green-200' 
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}>
                    {message.type === 'success' ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    <span className="text-sm">{message.text}</span>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading || !barcode.trim()}
                >
                  {isLoading ? 'Registering...' : 'Register Event'}
                </Button>
              </form>

              <div className="mt-6 p-4 bg-muted rounded-md">
                <h4 className="mb-2">Demo Barcodes</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Try these sample barcodes for testing:
                </p>
                <div className="space-y-2">
                  {sampleBarcodes.map((code) => (
                    <Button
                      key={code}
                      variant="outline"
                      size="sm"
                      className="w-full justify-start font-mono"
                      onClick={() => setBarcode(code)}
                    >
                      {code}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}