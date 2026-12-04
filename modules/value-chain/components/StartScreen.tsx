"use client";

import { useState } from 'react';
import { useSuite } from '@/lib/suite/store';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Factory, Play } from 'lucide-react';

interface StartScreenProps {
  onStart: (playerName: string) => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  const participant = useSuite().participant;
  const [name, setName] = useState(participant?.name ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) onStart(trimmed);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <Card className="max-w-md w-full p-8 space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="p-3 rounded-lg bg-gradient-primary">
            <Factory className="h-10 w-10 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">EcoRide Bikes</h1>
            <p className="text-sm text-muted-foreground">Value Chain Strategy Simulator</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="playerName">Your Name</Label>
            <Input
              id="playerName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              autoFocus
              maxLength={60}
            />
            <p className="text-xs text-muted-foreground">
              Your name will appear on generated reports.
            </p>
          </div>
          <Button type="submit" className="w-full gap-2" size="lg" disabled={!name.trim()}>
            <Play className="h-4 w-4" />
            Start Simulation
          </Button>
        </form>
      </Card>
    </div>
  );
}
