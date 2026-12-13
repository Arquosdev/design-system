import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldRow } from '../../components/field-row/field-row.web';
import { Input } from '../../components/input/input.web';
import { Textarea } from '../../components/textarea/textarea.web';
import specification from '../../components/field-row/field-row.spec.md?raw';
import { choices, docsDe } from '../fiche';

const meta = {
  title: 'Composants/Métier/FieldRow',
  component: FieldRow,
  parameters: docsDe(specification),
  args: { label: 'Charge utile (kg)', value: '630' },
  argTypes: {
    kind: choices(['text', 'number', 'choice', 'multi'], "L'éditeur qui s'ouvre au clic."),
    status: choices(['filled', 'missing', 'to_check'], "L'état de la DONNÉE."),
    save: choices(
      ['saving', 'ok', 'error'],
      "Où en est l'ENREGISTREMENT de la dernière correction.",
    ),
  },
} satisfies Meta<typeof FieldRow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Cliquer la valeur ouvre la saisie, sans quitter la page. */
export const Defaut: Story = {
  render: function Rendu(args) {
    const [value, setValue] = React.useState(args.value);
    return (
      <div className="max-w-[520px]">
        <FieldRow {...args} value={value} onSave={(v) => setValue(v)} />
      </div>
    );
  },
};

/**
 * Une valeur absente s'annonce en toutes lettres. Un tiret laisse croire à une
 * donnée sans objet ; « Non renseigné » dit qu'il manque quelque chose — et la
 * ligne reste cliquable pour le combler.
 */
export const NonRenseignee: Story = { ...Defaut, args: { label: 'Année d’installation', value: null } };

/**
 * `kind="date"` — **le seul genre dont l'affichage n'est pas le stockage.**
 *
 * La ligne reçoit `value="1978-03-04"` et affiche « 04/03/1978 » ; `onSave`
 * rend `'1978-03-04'`. Ouvrir la ligne donne un `DateField` : on tape, ou on
 * déroule le calendrier.
 *
 * C'est ce décalage qui débloque les treize attributs de date de `web`, restés
 * non modifiables depuis qu'un `Input` nu les a fait entrer dans le mauvais
 * mois.
 */
export const Date_: Story = {
  ...Defaut,
  args: { label: 'Date de mise en service', value: '1978-03-04', kind: 'date' },
};

/** Une date qu'on n'a pas encore. L'éditeur s'ouvre sur le mois courant. */
export const DateNonRenseignee: Story = {
  ...Defaut,
  args: { label: 'Date de dernière visite', value: null, kind: 'date' },
};

/** Sans `onSave`, ou avec `readOnly` : le soulignement pointillé disparaît. */
export const LectureSeule: Story = {
  args: { label: 'Taux de connaissance', value: '82 %', readOnly: true },
};

/**
 * Le menu s'ouvre sur la valeur du champ. La ligne affiche un libellé
 * (« Moyen »), le menu manipule des valeurs en base (`moyen`) : sans la
 * traduction, le navigateur cocherait la première option.
 */
export const AChoix: Story = {
  ...Defaut,
  args: {
    label: 'État global',
    value: 'Moyen',
    kind: 'choice',
    options: [
      { value: 'bon', label: 'Bon' },
      { value: 'moyen', label: 'Moyen' },
      { value: 'mauvais', label: 'Mauvais' },
    ],
  },
};

export const ChoixMultiple: Story = {
  ...Defaut,
  args: {
    label: 'Types de service',
    value: ['passant'],
    kind: 'multi',
    options: [
      { value: 'passant', label: 'Passant' },
      { value: 'equerre', label: "D'équerre" },
      { value: 'simple', label: 'Simple' },
    ],
  },
};

/** Le retour d'enregistrement appartient à la ligne : un bandeau en bas d'écran
 *  ne dirait pas QUEL champ a échoué. */
export const Enregistrement: Story = {
  render: () => (
    <div className="max-w-[520px]">
      <FieldRow label="Charge utile (kg)" value="630" onSave={() => {}} save="saving" />
      <FieldRow label="Vitesse (m/s)" value="1" onSave={() => {}} save="ok" />
      <FieldRow label="Marque" value="ORONA" onSave={() => {}} save="error" />
    </div>
  ),
};

/**
 * Deux pictos discrets, et ils ne disent pas la même chose : **la photo dit où**
 * la valeur a été lue — la plaque, l'étiquette ; **le schéma dit comment** la
 * mesure se prend.
 */
export const PhotoEtSchema: Story = {
  render: () => (
    <div className="max-w-[520px]">
      <FieldRow
        label="Charge utile (kg)"
        value="630"
        onSave={() => {}}
        photos={[{ name: 'Plaque de charge' }, { name: 'Boîte à boutons cabine' }]}
        onViewPhotos={() => {}}
      />
      <FieldRow
        label="Réservation adhérence (mm)"
        value="1 250"
        onSave={() => {}}
        schematics={[{ name: 'MA2RCT SCH RESERVATION ADHERENCE' }]}
        onViewSchematics={() => {}}
      />
    </div>
  ),
};

/** La recherche vient d'y emmener : la ligne défile sous les yeux et s'allume. */
export const Designee: Story = { args: { label: 'Module GSM', value: 'Oui', landmark: true } };

/**
 * Les trois aspects d'une valeur, sur la même grille : pointillés (se corrige),
 * bleu (un autre objet, s'ouvre), texte simple (calculé, se lit). Le vide qui se
 * corrige dit « Ajouter ».
 */
export const TroisAspects: Story = {
  render: () => (
    <div className="max-w-[520px]">
      <FieldRow label="Marque" value="Otis" onSave={() => {}} />
      <FieldRow label="Vitesse" value={null} onSave={() => {}} />
      <FieldRow label="Immeuble" value="Les Allées du Maine B" href="#immeuble" />
      <FieldRow label="Taux de connaissance" value="82 %" />
    </div>
  ),
};

/**
 * L'état « saisie » d'un panneau de création : la même grille, le champ ouvert.
 * Sous 640 px, le libellé passe au-dessus.
 */
export const Saisie: Story = {
  render: () => (
    <div className="max-w-[480px]">
      <FieldRow mode="input" label="Numéro d’équipement" htmlFor="s-numero" required>
        <Input id="s-numero" defaultValue="ASC-0412" />
      </FieldRow>
      <FieldRow mode="input" label="Numéro de série" htmlFor="s-serie">
        <Input id="s-serie" />
      </FieldRow>
      <FieldRow mode="input" label="Société de maintenance précédente" htmlFor="s-presta" error="Ce nom est trop long." errorId="s-presta-refus">
        <Input id="s-presta" aria-invalid aria-describedby="s-presta-refus" />
      </FieldRow>
      <FieldRow mode="input" label="Consignes d’accès" htmlFor="s-acces">
        <Textarea id="s-acces" rows={4} />
      </FieldRow>
    </div>
  ),
};

/**
 * `info` — **l'aide du champ, en bulle.** Une petite icône à droite du libellé ; au survol,
 * au focus clavier ou au clic, une bulle sombre dit ce qu'il faut savoir. Rien sous le
 * champ : sous lui ne restent que le refus et un état.
 */
export const AvecSonAide: Story = {
  render: function Rendu() {
    const [technicien, setTechnicien] = React.useState('');
    return (
      <div className="max-w-[520px]">
        <FieldRow
          label="Taux de connaissance"
          value="82 %"
          readOnly
          info="La part des emplacements photo attendus qui ont leur photo."
        />
        <FieldRow
          mode="input"
          label="Technicien"
          htmlFor="aide-technicien"
          info="Proposée en journée au secteur, à celui qui connaît l’équipement et au plus proche, la nuit et le week-end à l’astreinte : le premier technicien qui la prend l’a."
        >
          <Input id="aide-technicien" value={technicien} onChange={(e) => setTechnicien(e.target.value)} />
        </FieldRow>
      </div>
    );
  },
};
