export const COLORS = {
  foreground: '#0a3d4a',
  background: '#ffffff',
  primary: '#0d5c6e',
  accentLight: '#7dd3e8',
  accentDark: '#0a4a5c',
} as const;

export const SECTIONS = [
  {
    id: 'cafe',
    title: 'XSpace Cafe',
    subtitle: 'Where creativity flows',
    description: 'A modern café designed for inspiration and connection. Enjoy specialty coffee in a space that sparks creativity.',
  },
  {
    id: 'cowork',
    title: 'Co-Working',
    subtitle: 'Work together, grow together',
    description: 'Flexible workspaces for teams and individuals. High-speed internet, meeting rooms, and a vibrant community.',
  },
  {
    id: 'workshop',
    title: 'Workshop',
    subtitle: 'Learn. Create. Innovate.',
    description: 'Regular workshops and events covering technology, design, and entrepreneurship. Expand your skills.',
  },
  {
    id: 'about',
    title: 'About XSpace',
    subtitle: 'Our Philosophy',
    description: 'XSpace is more than a place—it\'s a movement. We believe in the power of shared spaces to transform ideas into reality.',
  },
] as const;

export const BLADE_COLORS = {
  blade1: '#7dd3e8', // Light cyan - top right
  blade2: '#0a4a5c', // Dark teal - bottom right
  blade3: '#0d5c6e', // Deep teal - bottom left
  blade4: '#0d5c6e', // Deep teal - top left
} as const;
