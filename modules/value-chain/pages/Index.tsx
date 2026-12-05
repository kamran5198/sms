"use client";

import { useEffect } from 'react';
import { useGame } from '@/modules/value-chain/contexts/GameContext';
import { reportResult } from '@/lib/suite/store';
import { KPIPanel } from '@/modules/value-chain/components/KPIPanel';
import { EventCard } from '@/modules/value-chain/components/EventCard';
import { ActivityPanel } from '@/modules/value-chain/components/ActivityPanel';
import { QuarterProgress } from '@/modules/value-chain/components/QuarterProgress';
import { ResultsScreen } from '@/modules/value-chain/components/ResultsScreen';
import { StartScreen } from '@/modules/value-chain/components/StartScreen';
import { Button } from '@/components/ui/button';
import { Factory } from 'lucide-react';

const Index = () => {
  const { gameState, viewingQuarter, hasStarted, startGame, handleEventChoice, nextQuarter, goToPreviousQuarter, goToNextQuarter, getViewingQuarterData, resetGame } = useGame();

  useEffect(() => {
    if (!hasStarted || gameState.isGameOver || gameState.quarter < 2) return;
    reportResult('value-chain', {
      status: 'in-progress',
      headline: `Quarter ${gameState.quarter} of ${gameState.totalQuarters}: margin ${gameState.kpis.profitMargin.toFixed(1)}%, cash $${Math.round(gameState.kpis.cashReserves)}K.`,
    });
  }, [hasStarted, gameState.quarter, gameState.isGameOver, gameState.kpis, gameState.totalQuarters]);

  if (!hasStarted) {
    return <StartScreen onStart={startGame} />;
  }

  const viewingData = getViewingQuarterData();

  if (gameState.isGameOver) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <ResultsScreen gameState={gameState} onReset={resetGame} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b sticky top-[57px] z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-primary">
                <Factory className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">{gameState.companyName}</h1>
                <p className="text-sm text-muted-foreground">Value Chain Strategy Simulator</p>
              </div>
            </div>
            
            <Button 
              onClick={resetGame}
              variant="outline"
            >
              Restart Simulation
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Quarter Progress */}
        <QuarterProgress 
          currentQuarter={gameState.quarter}
          viewingQuarter={viewingQuarter}
          totalQuarters={gameState.totalQuarters}
          onNextQuarter={nextQuarter}
          onPreviousView={goToPreviousQuarter}
          onNextView={goToNextQuarter}
          disabled={!!gameState.currentEvent}
          companyName={gameState.companyName}
          playerName={gameState.playerName}
          kpis={viewingData.kpis}
          activities={viewingData.activities}
          eventChoice={viewingData.eventChoice}
          eventTitle={viewingData.eventTitle}
          eventDescription={viewingData.eventDescription}
          eventChoiceDescription={viewingData.eventChoiceDescription}
          eventChoiceOutcome={viewingData.eventChoiceOutcome}
        />

        {/* Side by Side Layout: KPIs + Event/Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - KPIs (Sticky) */}
          <div className="space-y-6">
            <section className="lg:sticky lg:top-24">
              <h2 className="text-2xl font-bold mb-4">Key Performance Indicators</h2>
              <KPIPanel kpis={viewingData.kpis} />
            </section>
          </div>

          {/* Right Column - Event & Activities */}
          <div className="space-y-6">
            {/* Event Card (if active and viewing current quarter) */}
            {gameState.currentEvent && viewingQuarter === gameState.quarter && (
              <section>
                <h2 className="text-2xl font-bold mb-4">Quarter Event</h2>
                <EventCard 
                  event={gameState.currentEvent}
                  onChoice={handleEventChoice}
                />
              </section>
            )}

            {/* Activity Management */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Value Chain Activities</h2>
              <ActivityPanel activities={viewingData.activities} eventChoice={viewingData.eventChoice} />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
