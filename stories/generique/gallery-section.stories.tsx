import type { Meta, StoryObj } from '@storybook/react-vite';

import { GallerySection } from '../../components/gallery-section/gallery-section.web';
import specification from '../../components/gallery-section/gallery-section.spec.md?raw';
import { PhotoTile } from '../../components/photo-tile/photo-tile.web';
import { GroupLink } from '../../components/surface/surface.web';
import { docsDe } from '../fiche';

/** Une fausse photo de relevé, prise téléphone tenu droit. */
const photo = (fond: string, texte: string) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1400">` +
      `<rect width="1080" height="1400" fill="${fond}"/>` +
      `<text x="540" y="700" font-family="sans-serif" font-size="120" fill="#ffffff" text-anchor="middle">${texte}</text>` +
      `</svg>`,
  );

const meta = {
  title: 'Composants/Générique/GallerySection',
  component: GallerySection,
  parameters: { ...docsDe(specification), layout: 'padded' },
} satisfies Meta<typeof GallerySection>;

export default meta;
type Story = StoryObj;

export const Defaut: Story = {
  render: () => (
    <GallerySection title="Photos" actions={<GroupLink>Toutes les photos</GroupLink>}>
      <PhotoTile name="Façade de l’immeuble" url={photo('#0D5AB7', 'Façade')} />
      <PhotoTile name="Machinerie" url={photo('#232B2F', 'Machinerie')} />
      <PhotoTile name="Cabine" url={photo('#4A6572', 'Cabine')} />
      <PhotoTile name="Plaque constructeur" url={undefined} />
    </GallerySection>
  ),
};
