"use client";

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const categories = ['Political', 'Economic', 'Social', 'Technological', 'Legal', 'Environmental'];

interface FormData {
  factor: string;
  riskLevel: string;
  impactLevel: string;
  timeframe: string;
  oppTh: string;
}

interface PESTLEFormProps {
  onAddEntry: (category: string, data: FormData) => void;
}

export const PESTLEForm = ({ onAddEntry }: PESTLEFormProps) => {
  const [currentCategory, setCurrentCategory] = useState('Political');
  const [formData, setFormData] = useState<FormData>({
    factor: '',
    riskLevel: '',
    impactLevel: '',
    timeframe: '',
    oppTh: ''
  });

  const handleSubmit = () => {
    if (!formData.factor || !formData.riskLevel || !formData.impactLevel || !formData.timeframe || !formData.oppTh) {
      toast({ title: 'Please fill in all fields', variant: 'destructive' });
      return;
    }

    onAddEntry(currentCategory, formData);
    
    setFormData({
      factor: '',
      riskLevel: '',
      impactLevel: '',
      timeframe: '',
      oppTh: ''
    });
  };

  return (
    <div className="bg-card rounded-xl p-6 shadow-[var(--shadow-elevated)] border border-border sticky top-6">
      <h2 className="text-2xl font-bold mb-6">Add Factor</h2>
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="category" className="text-sm font-semibold mb-2">Category</Label>
          <Select value={currentCategory} onValueChange={setCurrentCategory}>
            <SelectTrigger id="category" className="transition-all duration-200 hover:border-primary">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="factor" className="text-sm font-semibold mb-2">Factor Description</Label>
          <Textarea
            id="factor"
            value={formData.factor}
            onChange={(e) => setFormData({ ...formData, factor: e.target.value })}
            placeholder="Describe the external factor..."
            className="resize-none transition-all duration-200 hover:border-primary focus:border-primary"
            rows={3}
          />
        </div>

        <div>
          <Label htmlFor="risk" className="text-sm font-semibold mb-2">Risk Level</Label>
          <Select value={formData.riskLevel} onValueChange={(value) => setFormData({ ...formData, riskLevel: value })}>
            <SelectTrigger id="risk" className="transition-all duration-200 hover:border-primary">
              <SelectValue placeholder="Select risk level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="impact" className="text-sm font-semibold mb-2">Impact Level</Label>
          <Select value={formData.impactLevel} onValueChange={(value) => setFormData({ ...formData, impactLevel: value })}>
            <SelectTrigger id="impact" className="transition-all duration-200 hover:border-primary">
              <SelectValue placeholder="Select impact level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Positive (+ive)">Positive (+ive)</SelectItem>
              <SelectItem value="Neutral (~)">Neutral (~)</SelectItem>
              <SelectItem value="Negative (-ive)">Negative (-ive)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="timeframe" className="text-sm font-semibold mb-2">Time-frame</Label>
          <Select value={formData.timeframe} onValueChange={(value) => setFormData({ ...formData, timeframe: value })}>
            <SelectTrigger id="timeframe" className="transition-all duration-200 hover:border-primary">
              <SelectValue placeholder="Select timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Immediate (0-6 months)">Immediate (0-6 months)</SelectItem>
              <SelectItem value="Short-term (6-12 months)">Short-term (6-12 months)</SelectItem>
              <SelectItem value="Medium-term (1-3 years)">Medium-term (1-3 years)</SelectItem>
              <SelectItem value="Long-term (3+ years)">Long-term (3+ years)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="type" className="text-sm font-semibold mb-2">Type</Label>
          <Select value={formData.oppTh} onValueChange={(value) => setFormData({ ...formData, oppTh: value })}>
            <SelectTrigger id="type" className="transition-all duration-200 hover:border-primary">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Opportunity">Opportunity</SelectItem>
              <SelectItem value="Threat">Threat</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={handleSubmit}
          className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all duration-200 shadow-[var(--shadow-glow)]"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Entry
        </Button>
      </div>
    </div>
  );
};
