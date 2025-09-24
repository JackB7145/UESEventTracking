import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Calendar, MapPin, QrCode, LogOut } from 'lucide-react';
import { useAuth } from './AuthContext';

interface DashboardProps {
  onNavigateToRegister: () => void;
}

export function Dashboard({ onNavigateToRegister }: DashboardProps) {
  const { user, events, logout } = useAuth();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1>Event Tracker</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <Button onClick={onNavigateToRegister} className="flex items-center gap-2">
              <QrCode className="h-4 w-4" />
              Register Event
            </Button>
            <Button variant="outline" onClick={logout} className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2>Your Events</h2>
          <p className="text-muted-foreground">
            Track all the events you've attended
          </p>
        </div>

        {events.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <QrCode className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3>No events registered yet</h3>
              <p className="text-muted-foreground mb-6">
                Start by registering for your first event using a barcode
              </p>
              <Button onClick={onNavigateToRegister}>
                Register Your First Event
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <Card key={event.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="line-clamp-2">{event.name}</CardTitle>
                    <Badge variant="secondary">Attended</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(event.date)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{event.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <QrCode className="h-4 w-4" />
                    <span className="font-mono text-sm">{event.barcode}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-12">
          <Card>
            <CardHeader>
              <CardTitle>Event Statistics</CardTitle>
              <CardDescription>Your event participation summary</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{events.length}</div>
                  <div className="text-sm text-muted-foreground">Total Events</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {events.filter(e => new Date(e.date) > new Date()).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Upcoming Events</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {new Set(events.map(e => e.location)).size}
                  </div>
                  <div className="text-sm text-muted-foreground">Unique Venues</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}