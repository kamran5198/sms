"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { clearResult, usePersistentState } from '@/lib/suite/store';
import { GameState, GameEvent, EventOption, Decision } from '@/modules/value-chain/types/game';
import { generateEvent } from '@/modules/value-chain/utils/eventGenerator';
import { toast } from 'sonner';

interface GameContextType {
  gameState: GameState;
  viewingQuarter: number;
  hasStarted: boolean;
  startGame: (playerName: string) => void;
  makeDecision: (decision: Decision) => void;
  handleEventChoice: (option: EventOption) => void;
  nextQuarter: () => void;
  goToPreviousQuarter: () => void;
  goToNextQuarter: () => void;
  resetGame: () => void;
  getViewingQuarterData: () => { kpis: typeof initialGameState.kpis; activities: typeof initialGameState.activities; eventChoice?: string; eventTitle?: string; eventDescription?: string; eventChoiceDescription?: string; eventChoiceOutcome?: string };
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const initialGameState: GameState = {
  quarter: 1,
  totalQuarters: 12,
  companyName: "EcoRide Bikes",
  playerName: "",
  kpis: {
    profitMargin: 15,
    efficiency: 60,
    customerSatisfaction: 70,
    innovationIndex: 50,
    employeeMorale: 65,
    cashReserves: 500,
  },
  activities: {
    inboundLogistics: { level: 3, efficiency: 60, lastDecision: "Standard supplier contracts" },
    operations: { level: 3, efficiency: 65, lastDecision: "Moderate automation" },
    outboundLogistics: { level: 3, efficiency: 60, lastDecision: "Regional distribution" },
    marketingSales: { level: 3, efficiency: 55, lastDecision: "Digital marketing focus" },
    services: { level: 2, efficiency: 50, lastDecision: "Basic warranty coverage" },
    procurement: { level: 3, efficiency: 60, lastDecision: "Multiple suppliers" },
    technology: { level: 2, efficiency: 45, lastDecision: "Incremental R&D" },
    humanResources: { level: 3, efficiency: 60, lastDecision: "Standard training programs" },
    administration: { level: 3, efficiency: 65, lastDecision: "Balanced budget allocation" },
  },
  currentEvent: null,
  resolvedEvent: null,
  history: [],
  isGameOver: false,
};

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState, , ready] = usePersistentState<GameState>('value-chain:game', initialGameState);
  const [viewingQuarter, setViewingQuarter] = usePersistentState('value-chain:viewing', 1);
  const [hasStarted, setHasStarted] = usePersistentState('value-chain:started', false);

  const startGame = (playerName: string) => {
    setGameState({ ...initialGameState, playerName, currentEvent: generateEvent(initialGameState) });
    setViewingQuarter(1);
    setHasStarted(true);
    toast.success(`Welcome ${playerName}! Let's optimize EcoRide Bikes' value chain.`);
  };

  const makeDecision = (decision: Decision) => {
    setGameState(prev => {
      const newKpis = { ...prev.kpis };
      
      // Apply KPI changes
      Object.entries(decision.impact).forEach(([key, value]) => {
        if (value !== undefined) {
          newKpis[key as keyof typeof newKpis] += value;
          // Clamp values
          if (key !== 'cashReserves' && key !== 'profitMargin') {
            newKpis[key as keyof typeof newKpis] = Math.max(0, Math.min(100, newKpis[key as keyof typeof newKpis]));
          }
        }
      });

      // Update activity state
      const newActivities = { ...prev.activities };
      if (decision.activity in newActivities) {
        newActivities[decision.activity] = {
          ...newActivities[decision.activity],
          lastDecision: decision.action,
        };
      }

      toast.success("Decision implemented successfully");
      return { ...prev, kpis: newKpis, activities: newActivities };
    });
  };

  const handleEventChoice = (option: EventOption) => {
    setGameState(prev => {
      const newKpis = { ...prev.kpis };
      
      // Apply consequences
      Object.entries(option.consequences.kpiChanges).forEach(([key, value]) => {
        if (value !== undefined) {
          newKpis[key as keyof typeof newKpis] += value;
          // Clamp values
          if (key !== 'cashReserves' && key !== 'profitMargin') {
            newKpis[key as keyof typeof newKpis] = Math.max(0, Math.min(100, newKpis[key as keyof typeof newKpis]));
          }
        }
      });

      toast.info(option.consequences.message);

      const resolvedEvent = prev.currentEvent
        ? {
            title: prev.currentEvent.title,
            description: prev.currentEvent.description,
            choiceLabel: option.label,
            choiceDescription: option.description,
            choiceOutcome: option.consequences.message,
          }
        : null;

      return {
        ...prev,
        kpis: newKpis,
        currentEvent: null,
        resolvedEvent,
        history: prev.history,
      };
    });
  };

  const nextQuarter = () => {
    setGameState(prev => {
      const newQuarter = prev.quarter + 1;
      const isGameOver = newQuarter > prev.totalQuarters;

      // Add current quarter to history
      const newHistory = [...prev.history, {
        quarter: prev.quarter,
        kpis: prev.kpis,
        activities: prev.activities,
        decisions: Object.values(prev.activities).map(a => a.lastDecision),
        events: prev.resolvedEvent ? [prev.resolvedEvent.title] : (prev.currentEvent ? [prev.currentEvent.title] : []),
        eventTitle: prev.resolvedEvent?.title ?? prev.currentEvent?.title,
        eventDescription: prev.resolvedEvent?.description ?? prev.currentEvent?.description,
        eventChoice: prev.resolvedEvent?.choiceLabel,
        eventChoiceDescription: prev.resolvedEvent?.choiceDescription,
        eventChoiceOutcome: prev.resolvedEvent?.choiceOutcome,
      }];

      if (isGameOver) {
        toast.success("Simulation complete! View your final results.");
        return { ...prev, isGameOver: true, history: newHistory, resolvedEvent: null };
      }

      // Generate new event for next quarter
      const newEvent = generateEvent({ ...prev, quarter: newQuarter });
      toast.info(`Quarter ${newQuarter} begins`);

      setViewingQuarter(newQuarter);

      return {
        ...prev,
        quarter: newQuarter,
        currentEvent: newEvent,
        resolvedEvent: null,
        history: newHistory,
      };
    });
  };

  const goToPreviousQuarter = () => {
    setViewingQuarter(prev => Math.max(1, prev - 1));
  };

  const goToNextQuarter = () => {
    setViewingQuarter(prev => Math.min(gameState.quarter, prev + 1));
  };

  const getViewingQuarterData = () => {
    if (viewingQuarter === gameState.quarter) {
      return {
        kpis: gameState.kpis,
        activities: gameState.activities,
        eventChoice: gameState.resolvedEvent?.choiceLabel,
        eventTitle: gameState.resolvedEvent?.title ?? gameState.currentEvent?.title,
        eventDescription: gameState.resolvedEvent?.description ?? gameState.currentEvent?.description,
        eventChoiceDescription: gameState.resolvedEvent?.choiceDescription,
        eventChoiceOutcome: gameState.resolvedEvent?.choiceOutcome,
      };
    }

    const historicalData = gameState.history.find(h => h.quarter === viewingQuarter);
    if (historicalData) {
      return {
        kpis: historicalData.kpis,
        activities: historicalData.activities,
        eventChoice: historicalData.eventChoice,
        eventTitle: historicalData.eventTitle,
        eventDescription: historicalData.eventDescription,
        eventChoiceDescription: historicalData.eventChoiceDescription,
        eventChoiceOutcome: historicalData.eventChoiceOutcome,
      };
    }

    return { kpis: gameState.kpis, activities: gameState.activities, eventChoice: undefined };
  };

  const resetGame = () => {
    setGameState(initialGameState);
    setViewingQuarter(1);
    setHasStarted(false);
    clearResult('value-chain');
    toast.info("Game reset. Enter your name to begin again.");
  };

  return (
    <GameContext.Provider value={{ 
      gameState, 
      viewingQuarter,
      hasStarted,
      startGame, 
      makeDecision, 
      handleEventChoice, 
      nextQuarter,
      goToPreviousQuarter,
      goToNextQuarter,
      getViewingQuarterData,
      resetGame 
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}
