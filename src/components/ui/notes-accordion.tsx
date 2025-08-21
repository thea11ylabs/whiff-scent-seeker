import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { cn } from '@/lib/utils';

interface NotesAccordionProps {
  topNotes?: string;
  middleNotes?: string;
  baseNotes?: string;
  className?: string;
}

export const NotesAccordion: React.FC<NotesAccordionProps> = ({
  topNotes,
  middleNotes,
  baseNotes,
  className
}) => {
  // Filter out empty notes
  const notes = [
    { label: 'Base Notes', content: baseNotes, value: 'base' },
    { label: 'Middle Notes', content: middleNotes, value: 'middle' },
    { label: 'Top Notes', content: topNotes, value: 'top' }
  ].filter(note => note.content && note.content !== 'nan' && note.content.trim() !== '');

  if (notes.length === 0) {
    return null;
  }

  return (
    <div className={cn('', className)}>
      <Accordion type="multiple" className="space-y-2">
        {notes.map((note) => (
          <AccordionItem
            key={note.value}
            value={note.value}
            className="border border-gray-200 rounded-lg bg-gray-50/50"
          >
            <AccordionTrigger className="px-3 py-2 text-sm font-medium text-gray-700 hover:no-underline hover:bg-gray-100 rounded-lg [&[data-state=open]]:rounded-b-none">
              {note.label}
            </AccordionTrigger>
            <AccordionContent className="px-3 pb-3 pt-1 text-sm text-gray-700 bg-white rounded-b-lg border-t border-gray-200">
              {note.content}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};
