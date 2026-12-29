'use client';

import { useEffect } from 'react';
import { readAttribution } from './attribution';

export default function VisitSource() {
  useEffect(() => { readAttribution(); }, []);
  return null;
}
