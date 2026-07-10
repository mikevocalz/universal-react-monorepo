'use client';
import { DocumentsScreen as Shared } from './screen.shared';

export function DocumentsScreen() {
  // Browser PDF viewer ships find-in-document natively (§11).
  return <Shared onOpenPdf={(d) => d.pdfUrl && window.open(d.pdfUrl, '_blank', 'noopener')} />;
}
