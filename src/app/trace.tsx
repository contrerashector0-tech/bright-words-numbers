import { Header } from '@/components/Header';
import { ScreenShell } from '@/components/ScreenShell';
import TracePractice from '@/components/TracePractice';

export default function TraceScreen() {
  return <ScreenShell><Header title="Trace & write" subtitle="Follow the numbers. Make your mark!" showBack showHome /><TracePractice /></ScreenShell>;
}
