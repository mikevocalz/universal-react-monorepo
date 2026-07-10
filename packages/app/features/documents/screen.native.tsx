'use client';
import * as WebBrowser from 'expo-web-browser';
import { DocumentsScreen as Shared } from './screen.shared';

export function DocumentsScreen() {
  // iOS in-app browser renders PDFs with built-in search (§11 search-in-document).
  return <Shared onOpenPdf={(d) => d.pdfUrl && void WebBrowser.openBrowserAsync(d.pdfUrl)} />;
}
