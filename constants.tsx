import { StreamingService } from './types';

export const RESELLERS = ['Admin', 'Revendedor 1', 'Revendedor 2'];

export const STREAMING_SERVICES: StreamingService[] = [
  {
    name: 'Netflix',
    description: 'Disfruta de series, películas y mucho más en cualquier dispositivo.',
    prices: [3500, 4200, 5000, 5800],
    maxScreens: 4,
    accentColor: 'border-red-500',
  },
  {
    name: 'Disney+',
    description: 'Las mejores historias de Disney, Pixar, Marvel, Star Wars y National Geographic.',
    prices: [3000, 3400, 3800, 4200],
    maxScreens: 4,
    accentColor: 'border-blue-500',
  },
  {
    name: 'Prime Video',
    description: 'Disfruta de Amazon Originals exclusivos y miles de películas y series populares.',
    prices: [4000, 8000, 12000],
    maxScreens: 3,
    accentColor: 'border-cyan-400',
  },
];
