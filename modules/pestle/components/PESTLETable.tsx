"use client";

import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface Entry {
  id: number;
  factor: string;
  riskLevel: string;
  impactLevel: string;
  timeframe: string;
  oppTh: string;
}

interface PESTLETableProps {
  category: string;
  entries: Entry[];
  onDelete: (category: string, id: number) => void;
}

export const PESTLETable = ({ category, entries, onDelete }: PESTLETableProps) => {
  const getRiskBadgeVariant = (level: string) => {
    if (level === 'High') return 'destructive';
    if (level === 'Medium') return 'secondary';
    return 'default';
  };

  const getImpactBadgeVariant = (level: string) => {
    if (level === 'Positive (+ive)') return 'default';
    if (level === 'Negative (-ive)') return 'destructive';
    return 'secondary';
  };

  const getTypeBadgeVariant = (type: string) => {
    return type === 'Opportunity' ? 'default' : 'destructive';
  };

  return (
    <div className="mb-8 animate-fade-in">
      <h3 className="text-xl font-bold mb-4 pb-2 border-b-2 border-primary/20">
        {category}
      </h3>
      
      {entries.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground italic bg-muted/30 rounded-xl border-2 border-dashed border-border">
          No entries yet for this category
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden shadow-[var(--shadow-card)]">
          <Table>
            <TableHeader>
              <TableRow className="bg-gradient-to-r from-primary to-secondary hover:from-primary hover:to-secondary">
                <TableHead className="text-primary-foreground font-bold">Factor</TableHead>
                <TableHead className="text-primary-foreground font-bold">Risk</TableHead>
                <TableHead className="text-primary-foreground font-bold">Impact</TableHead>
                <TableHead className="text-primary-foreground font-bold">Time-frame</TableHead>
                <TableHead className="text-primary-foreground font-bold">Type</TableHead>
                <TableHead className="text-primary-foreground font-bold text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry, idx) => (
                <TableRow 
                  key={entry.id} 
                  className={`transition-all duration-200 hover:bg-muted/50 ${idx % 2 === 0 ? 'bg-muted/20' : ''}`}
                >
                  <TableCell className="font-medium">{entry.factor}</TableCell>
                  <TableCell>
                    <Badge variant={getRiskBadgeVariant(entry.riskLevel)}>
                      {entry.riskLevel}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getImpactBadgeVariant(entry.impactLevel)}>
                      {entry.impactLevel}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{entry.timeframe}</TableCell>
                  <TableCell>
                    <Badge variant={getTypeBadgeVariant(entry.oppTh)}>
                      {entry.oppTh}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      onClick={() => onDelete(category, entry.id)}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};
