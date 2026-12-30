import type { Meta, StoryObj } from '@storybook/react-vite';

import { Icon } from '../../components/icon/icon.web';
import { iconSize, icons, type IconRole } from '../../src/icons';
import { Fondation, Section } from '../atelier';

const meta: Meta = {
  title: 'Fondations/Icônes',
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof meta>;

const GROUPES: { title: string; roles: IconRole[] }[] = [
  { title: 'Se déplacer', roles: ['next', 'previous', 'expand', 'collapse', 'go', 'close'] },
  {
    title: 'Agir',
    roles: ['search', 'add', 'edit', 'delete', 'download', 'filter', 'moreActions', 'dictate', 'stop'],
  },
  {
    title: 'Dire un état',
    roles: ['compliant', 'check', 'discrepancy', 'blocking', 'warning', 'info', 'notApplicable', 'offline', 'sync', 'syncPaused'],
  },
  { title: 'Photos', roles: ['photo', 'photos', 'takePhoto', 'photoUnavailable', 'switchCamera'] },
  { title: 'Le métier', roles: ['document', 'tag', 'safety', 'maintenance', 'measure', 'aiAssist', 'aiAgent'] },
];

export const Icones: Story = {
  name: 'Icônes',
  render: () => (
    <Fondation
      title="Icônes"
      what="Le jeu officiel est Phosphor, et l'on passe toujours par un rôle — jamais par le nom du dessin. C'est ce qui permet de changer une icône partout d'un coup, et ce qui a manqué le jour où « rechercher » a été dessiné deux fois, différemment."
    >
      <Section
        title="La règle"
        what="Le rôle dit ce qu'on veut faire, le dessin n'est qu'une conséquence. Si le rôle manque, l'ajouter dans `src/icons.ts` plutôt qu'importer Phosphor dans une app."
      >
        <pre className="overflow-x-auto rounded-md border border-border-soft bg-bg-muted p-base text-caption text-text">
{`<Icon role="delete" size="sm" />   {/* ✅ le rôle */}
<Trash size={16} />                   {/* ❌ le dessin */}`}
        </pre>
      </Section>

      <Section
        title={`Le vocabulaire — ${Object.keys(icons).length} rôles`}
        what="Groupés par intention. C'est la planche à regarder avant d'écrire un écran : si le rôle cherché y figure, le prendre."
      >
        <div className="flex flex-col gap-xl">
          {GROUPES.map((g) => (
            <div key={g.title}>
              <h3 className="mb-md text-caption font-bold uppercase tracking-wide text-text-muted">
                {g.title}
              </h3>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-sm">
                {g.roles.map((role) => (
                  <div
                    key={role}
                    className="flex flex-col items-center gap-xs rounded-md border border-border-soft p-md text-center"
                  >
                    <Icon role={role} size="lg" className="text-text" />
                    <code className="break-all text-caption font-semibold text-text">{role}</code>
                    <code className="text-caption text-text-muted">{icons[role]}</code>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Tailles"
        what="`md` (18) est le défaut. L'échelle est calibrée sur l'usage réel du mobile : ne pas en ajouter, prendre l'échelon voisin."
      >
        <div className="flex items-end gap-xl">
          {(Object.keys(iconSize) as (keyof typeof iconSize)[]).map((t) => (
            <div key={t} className="flex flex-col items-center gap-xs">
              <Icon role="discrepancy" size={t} />
              <code className="text-caption tabular-nums text-text-muted">
                {t} · {iconSize[t]}
              </code>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Deux tons, plein, au trait"
        what="Une chose est en deux tons, un signe reste au trait : la pièce en décide, aucun écran ne choisit un dessin. `active` (plein) dit un état, comme un onglet sélectionné ou un statut."
      >
        <div className="flex items-center gap-xl">
          {(['default', 'active', 'subtle'] as const).map((g) => (
            <div key={g} className="flex flex-col items-center gap-xs">
              <div className="flex items-center gap-base">
                <Icon role="compliant" weight={g} size="xl" className="text-success" />
                <Icon role="building" weight={g} size="xl" />
                <Icon role="add" weight={g} size="xl" />
              </div>
              <code className="text-caption text-text-muted">{g}</code>
            </div>
          ))}
        </div>
      </Section>
    </Fondation>
  ),
};
